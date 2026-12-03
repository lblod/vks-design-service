# Handoff: LDkit SPARQL-JSON engine for `getVariables`

## Context

`getVariables` uses [LDkit](https://ldkit.io) against an endpoint being migrated to. That endpoint
answers CONSTRUCT (quads) queries with a **SPARQL 1.1 results document**
(`application/sparql-results+json`, rows of `?s ?p ?o`) instead of an RDF quad serialisation, and with a
non-compliant `Content-Type`. `lib/db/sparql-json-engine.ts` adapts LDkit to this.

All changes are uncommitted on `fix/get-sign-ordering`. Key files:
`lib/db/sparql-json-engine.ts`, `lib/db/test-lens.ts` (scratch scaffolding), `lib/db/variables.ts`,
`lib/schemas/variable.ts`, `package.json` (adds `ldkit`, `asynciterator`, `@rdfjs/types`).

## Current engine design (done, working)

`SparqlJsonQueryEngine extends QueryEngine` and reuses LDkit's own SPARQL-JSON handling instead of
re-encoding the payload into RDF/JSON:

- `type !== 'quads'` → `super.queryAndResolve(...)`.
- quads → `super.queryBindings(query, context)`: LDkit's `BindingsJsonResolver` parses the results
  document (the same resolver SELECT uses), so there is no custom JSON parsing.
- each `Bindings` row (`?s ?p ?o`) is mapped to a quad via `DataFactory` from `ldkit/rdf`, returned as a
  `MappingIterator`.
- empty results need care — see "Iterator hang" below.

We removed: manual HTTP status / content-type handling, body-cancel logic, the RDF/JSON rebuild, the
bespoke term mapping, the fake-engine `Object.assign(query)` hack, and the double parse.

> `lib/db/test-lens.ts` hardcodes the source and overrides `fetch` (form-encodes the query, forces
> `Accept: application/sparql-results+json`, keeps a `console.log`). This is intentional debugging
> scaffolding, not something to clean up as part of the engine work.

## Lessons learned

### Iterator hang (empty results)

A stream whose underlying source is **already ended** cannot be piped into a lazy consumer that only
listens for `end`. In asynciterator 3.10, `new ArrayIterator([])` closes itself synchronously in the
constructor and sets `readable = true`, which the setter forces back to `false` (`!this.done`). LDkit's
`quadsToGraph` only resolves on the stream's `end` listener, and `end` is either emitted before the
listener is attached or removed by `_end()` — so the promise never settles → hang.

Important: this bites twice over. `await super.queryBindings(...)` returns an **already-ended**
`MappingIterator` when there are no rows. Wrapping *that* in another `MappingIterator` reproduces the
bug (the `done` source is closed at construction, scheduling `end` before the caller subscribes).

Fix used: when `bindings.done`, swap in `new ArrayIterator([], { autoStart: false })` — it does not close
in the constructor and only closes on first read, mimicking LDkit's own `TreeIterator` (which is why
`QuadsJsonResolver` never had this problem). Verified with a mock (empty and non-empty both settle).
A custom iterator class is **not** needed.

Other gotchas from earlier sessions:
- Don't `response.body.cancel()` *after* `response.json()` — the body is locked; cancel only in the
  non-consumed branch.
- `QuadsJsonResolver` requires a plain-object top level (`json?.constructor === Object`); an array fails
  even when empty. (Not an issue with the bindings path.)

### Potential language-tag parsing issue

LDkit's `TermFactory.fromJson` (in the bundled `rdf-*.js`) reads a `lang` key, but standard SPARQL 1.1
JSON uses `xml:lang`. Language-tagged literals therefore come out as plain `xsd:string` with an empty
language. Datatypes are preserved. This affects any bindings-based path (SELECT and our engine alike).
No impact today (`variableSchema` string fields only use `.value`), but it would matter for any future
language-sensitive field. Fixing it in our code would mean re-encoding the payload, which this design
deliberately avoids. **Worth confirming against the real endpoint** whether it emits `xml:lang` or the
non-standard `lang`.

### Feature request idea (for upstream LDkit)

The engine already separates querying from parsing — every resolver is `resolve(response: Response)` and
`resolve(type, response)` dispatches on `Content-Type`. The awkwardness is only the public surface:
`resolve`/`getResponseTypes`/the resolver classes aren't re-exported from the package entry, and the
`resolvers` map is a private const with no injection point. A small change (export those symbols, and
optionally allow overriding/merging the resolver map on `QueryEngine`) would let consumers fetch with
any content type and reuse the stock parsers. This is "export a few more functions" tier, not a rework.
Separate from the two bugs above, which exporting parsers would not fix.

## Validation / constraints

- Validate with `npx tsc --noEmit -p tsconfig.json` and `npx eslint <file>` only.
- **Do not run the tests** unless explicitly asked. The files under `tests/db/` and `tests/services/` are
  exploratory scaffolding and already produce `tsc` "used before assigned" errors; ignore them.
- Do not write new tests unless asked.

## Cleanup before commit

- Remove debug `console.log`s (`variables.ts`) and the scratch `test-lens.ts` / custom `fetch`.
- If the custom fetch ever becomes permanent, use `getMowSparqlEndpoint()`, `encodeURIComponent` the
  body, and preserve headers.
- Consider dropping the `variableSchema` `.nullable()` coupling (LDkit decodes absent optional props to
  `null`) via decode options or `null → undefined` post-processing.
