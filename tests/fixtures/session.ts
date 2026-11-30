/**
 * Test fixture for authenticating requests against the route tests.
 *
 * TLDR: we mock the mu-identifier by seeding a fake session in the db
 *
 * AI USAGE: this code and documentation were generated with deepseek,
 * but tested and reviewed by @abeforgit
 *
 * The documentation is accurate, and despite its length is actually useful to read
 * if you want to understand how we're mocking the mu-identifier.
 *
 * ## Why this exists
 *
 * `app.ts` mounts the `identifyAdministrativeUnit` middleware (see
 * `lib/middleware.ts`) in front of the actual router. That middleware inspects
 * every request and rejects it with a `401` unless:
 *
 *  1. the request carries a `mu-session-id` header, and
 *  2. that session (looked up in the triplestore) can be resolved to an
 *     administrative unit (`besluit:Bestuurseenheid`).
 *
 * The route tests use supertest against the app object directly, so there is no
 * `mu-identifier`/`mu-dispatcher` in front of it to create such a session. We
 * therefore have to seed a realistic session ourselves and pass its id on every
 * request. Without it every route short-circuits to `401` before reaching its
 * controller.
 *
 * ## What gets seeded
 *
 * The default auth strategy is `session_group` (`lib/environment.ts`). Its
 * lookup query (in `queryAdministrativeUnit`) requires, with `sudo`:
 *
 *   GRAPH <http://mu.semte.ch/graphs/sessions> {
 *     <session> ext:sessionGroup ?administrativeUnit ;
 *               ext:sessionRole ?role .
 *     FILTER(?role in ("GelinktNotuleren-lezer", "GelinktNotuleren-schrijver",
 *                      "GelinktNotuleren-publiceerder",
 *                      "GelinktNotuleren-ondertekenaar", "IRGN-schrijver"))
 *   }
 *   GRAPH <http://mu.semte.ch/graphs/public> {
 *     ?administrativeUnit a besluit:Bestuurseenheid
 *   }
 *
 * On top of that, the design queries (e.g. `getARDesigns`) join the
 * administrative unit to the OVO of the design's `onderdeel:HeeftBetrokkene`
 * relationship, via:
 *
 *   GRAPH <http://mu.semte.ch/graphs/public> {
 *     <administrativeUnit> owl:sameAs ?ovoUri
 *   }
 *
 * So the seeded session points, through `ext:sessionGroup`, at a
 * `besluit:Bestuurseenheid` that is linked (`owl:sameAs`) to the OVO URI
 * (`https://data.vlaanderen.be/id/organisatie/OVO000550`) which the design
 * fixtures associate with their signalisation designs.
 *
 * ## Usage
 *
 * ```ts
 * import request from 'supertest';
 * import { myapp } from '../app.ts';
 * import { seedSession, withSession } from './fixtures/session.ts';
 *
 * // Call after the stack is up and after seedDB seeded the design data:
 * //   seedDB wipes the store, so the session must be seeded afterwards.
 * beforeEach(async () => {
 *   await seedDB(fixture);
 *   await seedSession();
 * });
 *
 * dbtest('example', async () => {
 *   const response = await withSession(request(myapp).get('/ar-designs'));
 *   expect(response.statusCode).toEqual(200);
 * });
 * ```
 *
 * The functions build on `update` from `mu`, so they must be called after the
 * testcontainers stack is up (i.e. from within a `dbtest`/`beforeEach`, not at
 * module load time).
 */
import type request from 'supertest';
import { update } from 'mu';

/**
 * Fixed id used for the seeded session. We use a real-looking URI so the
 * middleware's `sparqlEscapeUri` produces valid SPARQL. Tests send this value
 * in the `mu-session-id` header.
 */
export const TEST_SESSION_ID =
  'http://mu.semte.ch/tests/sessions/00000000-0000-0000-0000-000000000001';

/**
 * Administrative unit the session belongs to. It must be typed as a
 * `besluit:Bestuurseenheid`, because that is what `queryAdministrativeUnit`
 * looks for. The middleware returns the full URI of this resource, which is
 * then used as the `administrativeUnit` in the design queries.
 */
export const TEST_ADMINISTRATIVE_UNIT_URI =
  'https://data.lblod.info/id/bestuurseenheden/00000000-0000-0000-0000-000000000002';

/**
 * OVO (organisatie) URI the design fixtures reference via their
 * `onderdeel:HeeftBetrokkene` relationship. The administrative unit links to
 * it through `owl:sameAs`. The `ar-designs` query only returns designs whose
 * OVO matches the OVO of the authenticated unit, so this value must be kept in
 * sync with the fixtures that contain an `HeeftBetrokkene` relationship (see
 * `tests/fixtures/one-design-with-signs.ts`).
 */
export const TEST_ORGANISATIE_OVO_URI =
  'https://data.vlaanderen.be/id/organisatie/OVO000550';

/**
 * Role granted to the session. It must be one of the roles the middleware
 * accepts (see the `FILTER(?role in (...))` in `lib/middleware.ts`). We reuse
 * the generic `IRGN-schrijver` role rather than a `GelinktNotuleren-*` one,
 * because this service is about road-sign designs rather than meeting notes.
 */
export const TEST_SESSION_ROLE = 'IRGN-schrijver';

/**
 * Seed the session and the administrative unit it belongs to into the
 * triplestore, in the graphs the middleware and design queries expect.
 *
 * Virtuoso stores each graph as a set, so re-inserting the same triples is
 * harmless. Still, call this *after* `seedDB`, because `seedDB` wipes the
 * entire store and would otherwise remove the session.
 */
export async function seedSession(): Promise<void> {
  await update(
    `
    PREFIX ext: <http://mu.semte.ch/vocabularies/ext/>
    PREFIX besluit: <http://data.vlaanderen.be/ns/besluit#>
    PREFIX owl: <http://www.w3.org/2002/07/owl#>
    PREFIX musession: <http://mu.semte.ch/vocabularies/session/>

    INSERT DATA {
      GRAPH <http://mu.semte.ch/graphs/sessions> {
        <${TEST_SESSION_ID}>
          a musession:Session ;
          ext:sessionGroup <${TEST_ADMINISTRATIVE_UNIT_URI}> ;
          ext:sessionRole "${TEST_SESSION_ROLE}" .
      }

      GRAPH <http://mu.semte.ch/graphs/public> {
        <${TEST_ADMINISTRATIVE_UNIT_URI}>
          a besluit:Bestuurseenheid ;
          owl:sameAs <${TEST_ORGANISATIE_OVO_URI}> .
      }
    }
  `,
    { sudo: true },
  );
}

/**
 * Attach the seeded session id to a supertest request as the `mu-session-id`
 * header. Handy so tests don't have to repeat the header name or the constant:
 *
 * ```ts
 * const response = await withSession(request(myapp).get('/ar-designs'));
 * ```
 *
 * Any other headers already set on the request are preserved.
 */
export function withSession(req: request.Test): request.Test {
  return req.set('mu-session-id', TEST_SESSION_ID);
}
