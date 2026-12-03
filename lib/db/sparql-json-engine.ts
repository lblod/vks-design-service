import { QueryEngine, type QueryContext } from 'ldkit';
import { DataFactory } from 'ldkit/rdf';
import {
  ArrayIterator,
  MappingIterator,
  type AsyncIterator,
} from 'asynciterator';
import type * as RDF from '@rdfjs/types';

type Resolved<T extends 'boolean' | 'bindings' | 'quads'> = {
  boolean: boolean;
  bindings: RDF.ResultStream<RDF.Bindings>;
  quads: RDF.ResultStream<RDF.Quad>;
}[T];

/**
 * A {@link QueryEngine} that tolerates endpoints answering CONSTRUCT (quads)
 * queries with a SPARQL 1.1 results document (`application/sparql-results+json`)
 * instead of an RDF quad serialisation.
 *
 * LDkit already knows how to parse SPARQL JSON results documents: that is what
 * its `BindingsJsonResolver` does for SELECT queries. Since the endpoint reports
 * the CONSTRUCT results as `?s ?p ?o` binding rows, quads queries are resolved
 * by delegating to LDkit's bindings resolver and mapping each row to a quad,
 * rather than re-encoding the payload into RDF/JSON.
 */
export class SparqlJsonQueryEngine extends QueryEngine {
  protected async queryAndResolve<T extends 'boolean' | 'bindings' | 'quads'>(
    type: T,
    query: string,
    context?: QueryContext,
  ): Promise<Resolved<T>> {
    // Bindings and boolean queries are handled by the default engine.
    if (type !== 'quads') {
      return super.queryAndResolve(type, query, context);
    }

    // Reuse LDkit's own SPARQL JSON parsing: it asks for (and understands)
    // `application/sparql-results+json` and returns a stream of bindings.
    const bindings = await super.queryBindings(query, context);

    // Empty results arrive as an already-ended bindings stream. Handing that
    // straight to a `MappingIterator` produces a stream whose `end` event fires
    // before LDkit's `quadsToGraph` subscribes (an asynciterator quirk with
    // pre-ended sources). LDkit's own quads resolver avoids this by using an
    // iterator that only closes on its first read; a non-auto-started
    // `ArrayIterator` behaves the same way.
    const source = (
      (bindings as unknown as { done: boolean }).done
        ? new ArrayIterator<RDF.Bindings>([], { autoStart: false })
        : bindings
    ) as AsyncIterator<RDF.Bindings>;

    const dataFactory = new DataFactory();
    const quadStream = new MappingIterator(
      source,
      (row: RDF.Bindings): RDF.Quad => {
        const s = row.get('s');
        const p = row.get('p');
        const o = row.get('o');
        if (!s || !p || !o) {
          throw new Error(
            `Expected 's', 'p' and 'o' bindings to build a quad, got: ${[...row.keys()].map((key) => key.value).join(', ')}`,
          );
        }
        return dataFactory.quad(
          s as RDF.NamedNode | RDF.BlankNode,
          p as RDF.NamedNode,
          o as RDF.Quad_Object,
        );
      },
    );

    return quadStream as unknown as Resolved<T>;
  }
}
