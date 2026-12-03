import { describe, it } from 'vitest';
import VariableInstancesService from '../../lib/services/variable-instances.ts';
import type { MeasureConcept } from '../../lib/schemas/measure-concept.ts';

/**
 * Isolated test for `VariableInstancesService.getVariableInstances`.
 *
 * The purpose of this test is NOT to assert on the output, but to be able to
 * run the function in isolation and inspect/log whatever the underlying
 * libraries (mu / ldkit / zod / ...) return.
 *
 * To experiment, adjust the `ARGS` object below. The fields map directly onto
 * the function's arguments:
 *
 *   - `measureConcept.variables`       => variable URIs looked up via `getVariables`
 *   - `measureConcept.uri` / `.id` /   => metadata, not used for the lookup itself
 *     `.label` / ...                      but kept complete so the type checks
 *   - `measureDesign.trafficSignals`   => signal instance URIs used to resolve
 *                                         values for variables that have a
 *                                         `correspondingSignVar`
 *
 * The placeholders below are intentionally dummy URIs. Replace them with real
 * IRIs from the triplestore you want to poke at.
 */
const ARGS = {
  measureConcept: {
    // TODO: replace with the real measure-concept URI you want to inspect
    uri: 'http://example.org/traffic-measure-concepts/placeholder',
    id: 'placeholder-id',
    label: 'Placeholder measure concept',
    templateString: '${placeholderVariable}',
    rawTemplateString: '${placeholderVariable}',
    // TODO: replace with real variable URIs (e.g. the ones found on the
    // measure concept via the mobiliteit#variabele relationship)
    variables: [
      'http://example.org/variables/placeholder-variable-1',
      'http://example.org/variables/placeholder-variable-2',
    ],
    signalConcepts: [],
  } satisfies MeasureConcept,
  measureDesign: {
    // TODO: replace with real traffic-signal (ontwerpverkeersteken) instance URIs
    trafficSignals: [
      'http://example.org/traffic-signals/placeholder-signal-1',
      'http://example.org/traffic-signals/placeholder-signal-2',
    ],
  },
};

function log(label: string, value: unknown) {
  console.log(`\n===== ${label} =====`);
  console.dir(value, { depth: null, colors: true });
}

describe('VariableInstancesService.getVariableInstances (exploratory)', () => {
  it('runs the function in isolation and logs the full response', async () => {
    log('ARGS passed to getVariableInstances', ARGS);

    let result: Awaited<
      ReturnType<typeof VariableInstancesService.getVariableInstances>
    >;
    let error: unknown;

    try {
      result = await VariableInstancesService.getVariableInstances(ARGS);
    } catch (e) {
      error = e;
    }

    if (error) {
      log('getVariableInstances threw an error', error);
      console.error(
        '\nFull error stack:\n',
        error instanceof Error ? error.stack : String(error),
      );
    } else {
      log('Raw result', result);
      log('Serialized result (JSON)', JSON.stringify(result, null, 2));
      log('Number of variable instances', result?.length);
      result?.forEach((variableInstance, index) => {
        log(`Variable instance #${index}`, variableInstance);
      });
    }

    // Exploratory test only: intentionally no assertions on the output.
    // A failure here (thrown error) is still surfaced via the logs above.
  });
});
