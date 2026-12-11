import { beforeEach, describe, expect } from 'vitest';
import { getTrafficSignalConcepts } from '../../lib/db/traffic-signal-concepts.ts';
import { seedDB } from '../db-utils.ts';
import { dbtest } from '../test-setup.ts';
import { mockMowSign } from '../fixtures/mock-mow-sign.ts';

const SIGN_CONCEPT_URI =
  'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535';

describe('getTrafficSignalConcepts', () => {
  beforeEach(async () => seedDB(mockMowSign));

  dbtest('returns a non-empty response for the sign concept uri', async () => {
    const signalConcepts = await getTrafficSignalConcepts({
      uris: [SIGN_CONCEPT_URI],
    });

    expect(signalConcepts).not.toHaveLength(0);
    console.dir(signalConcepts);
    expect(signalConcepts).toEqual([
      expect.objectContaining({
        uri: SIGN_CONCEPT_URI,
        id: '439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535',
        code: 'B9',
      }),
    ]);
  });
});
