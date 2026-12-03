import { describe, it } from 'vitest';
import { getVariables } from '../../lib/db/variables.ts';
import type { GetQueryOpts } from '../../lib/db/schema-query.ts';

/**
 * Isolated test for `getVariables` from `lib/db/variables.ts`.
 *
 * The purpose of this test is NOT to assert on the output, but to be able to
 * run the function in isolation and inspect/log whatever the underlying
 * libraries (mu / ldkit / zod / ...) return.
 *
 * To experiment, adjust the `ARGS` object below. `getVariables` accepts a
 * `GetQueryOpts` object with one of two mutually exclusive lookup modes:
 *
 *   - `{ uris: string[] }` => looks variables up by IRI via `variableLens.findByIris`
 *   - `{ ids: string[] }`  => looks variables up by their `mu:uuid` id
 *
 * (plus optional `page` / `sort` / `filter` query params). Only set one of
 * `uris` or `ids` at a time — the type is a discriminated union.
 *
 * The placeholders below are intentionally dummy IRIs. Replace them with real
 * ones from the triplestore you want to poke at. To switch to id-based lookup,
 * comment out the `uris` entry and uncomment the `ids` one.
 */
const ARGS = {
  // TODO: replace with real variable URIs you want to inspect
  // uris: ['http://data.lblod.info/variables/6A21709307C2F327047E9B33'],
  uris: [
    'http://data.lblod.info/mappings/61979C6FB48EDB000B000001',
    'asdsdaffsa',
  ],
  // TODO: to look up by id instead, comment out `uris` above and use this:
  // ids: ['placeholder-id-1', 'placeholder-id-2'],
} satisfies GetQueryOpts;

function log(label: string, value: unknown) {
  console.log(`\n===== ${label} =====`);
  console.dir(value, { depth: null, colors: true });
}

describe('getVariables (exploratory)', () => {
  it('runs the function in isolation and logs the full response', async () => {
    log('ARGS passed to getVariables', ARGS);

    let result: Awaited<ReturnType<typeof getVariables>>;
    let error: unknown;

    try {
      result = await getVariables(ARGS);
    } catch (e) {
      error = e;
    }

    if (error) {
      log('getVariables threw an error', error);
      console.error(
        '\nFull error stack:\n',
        error instanceof Error ? error.stack : String(error),
      );
    } else {
      log('Raw result', result);
      log('Serialized result (JSON)', JSON.stringify(result, null, 2));
      log('Number of variables', result?.length);
      result?.forEach((variable, index) => {
        log(`Variable #${index}`, variable);
      });
    }

    // Exploratory test only: intentionally no assertions on the output.
    // A failure here (thrown error) is still surfaced via the logs above.
  });
});
