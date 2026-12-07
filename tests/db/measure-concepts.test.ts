import { beforeEach, describe, expect } from 'vitest';
import { getMeasureConcepts } from '../../lib/db/measure-concepts.ts';
import { seedDB } from '../db-utils.ts';
import { dbtest } from '../test-setup.ts';
import { mockMowMeasure } from '../fixtures/mock-mow-measure.ts';

const MEASURE_CONCEPT_URI =
  'http://data.lblod.info/traffic-measure-concepts/61C04A18E324910008000067';

describe('getMeasureConcepts', () => {
  beforeEach(async () => seedDB(mockMowMeasure));

  dbtest(
    'returns the signal-concept list items with their positions',
    async () => {
      const [measureConcept] = await getMeasureConcepts({
        uris: [MEASURE_CONCEPT_URI],
      });

      expect(measureConcept).toBeDefined();
      expect(measureConcept?.signalConceptListItems).toEqual([
        {
          id: '6820c200-9258-11f0-a587-ad6e78ccafc6',
          uri: 'http://data.lblod.info/traffic-signal-list-items/6820c200-9258-11f0-a587-ad6e78ccafc6',
          position: 0,
          signalConcept: expect.objectContaining({
            uri: 'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/1c6110b80aad28134ee6cc79cf506a65a0488d1c649841e152ffbdb5031bb5ee',
            id: '1c6110b80aad28134ee6cc79cf506a65a0488d1c649841e152ffbdb5031bb5ee',
          }),
        },
        {
          id: '6822bdd0-9258-11f0-a587-ad6e78ccafc6',
          uri: 'http://data.lblod.info/traffic-signal-list-items/6822bdd0-9258-11f0-a587-ad6e78ccafc6',
          position: 1,
          signalConcept: expect.objectContaining({
            uri: 'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/950eeeaa70a8d7b9c29056a248fa0e673881f37a10fdce925e969828af827272',
            id: '950eeeaa70a8d7b9c29056a248fa0e673881f37a10fdce925e969828af827272',
          }),
        },
      ]);
    },
  );

  dbtest('orders the list items by ascending position', async () => {
    const [measureConcept] = await getMeasureConcepts({
      uris: [MEASURE_CONCEPT_URI],
    });

    const positions =
      measureConcept?.signalConceptListItems.map((item) => item.position) ?? [];
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });
});
