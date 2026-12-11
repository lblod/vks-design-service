import { describe, expect, it } from 'vitest';
import {
  measureConceptToJson,
  type MeasureConcept,
} from '../../lib/schemas/measure-concept.ts';
import {
  includesForMeasureDesign,
  type MeasureDesign,
} from '../../lib/schemas/measure-design.ts';
import { TRAFFIC_SIGNAL_LIST_ITEM_TYPE } from '../../lib/schemas/traffic-signal-list-item.ts';
import { TRAFFIC_SIGNAL_CONCEPT_TYPE } from '../../lib/schemas/traffic-signal-concept.ts';
import type { TrafficSignalConcept } from '../../lib/schemas/traffic-signal-concept.ts';
import { TRAFFIC_SIGNAL_CONCEPT_TYPES } from '../../lib/constants.ts';

const C43: TrafficSignalConcept = {
  uri: 'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/c43',
  id: 'c43',
  meaning: 'C43 meaning',
  code: 'C43',
  image: '',
  type: TRAFFIC_SIGNAL_CONCEPT_TYPES.ROAD_SIGN,
  categories: [],
  instructions: [],
  mainSigns: [],
};

const C45: TrafficSignalConcept = {
  uri: 'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/c45',
  id: 'c45',
  meaning: 'C45 meaning',
  code: 'C45',
  image: '',
  type: TRAFFIC_SIGNAL_CONCEPT_TYPES.ROAD_SIGN,
  categories: [],
  instructions: [],
  mainSigns: [],
};

const measureConcept: MeasureConcept = {
  uri: 'http://data.lblod.info/traffic-measure-concepts/mc',
  id: 'mc',
  label: 'C43-C45',
  templateString: 'template',
  rawTemplateString: 'raw',
  variables: [],
  signalConceptListItems: [
    {
      uri: 'http://data.lblod.info/traffic-signal-list-items/li-0',
      id: 'li-0',
      position: 0,
      signalConcept: C43,
    },
    {
      uri: 'http://data.lblod.info/traffic-signal-list-items/li-1',
      id: 'li-1',
      position: 1,
      signalConcept: C45,
    },
  ],
};

describe('measureConceptToJson', () => {
  it('exposes a signal-concept-list-items relationship instead of signal-concepts', () => {
    const json = measureConceptToJson(measureConcept);
    expect(json.relationships).toHaveProperty('signal-concept-list-items');
    expect(json.relationships).not.toHaveProperty('signal-concepts');
  });

  it('links the relationship to traffic-signal-list-items in position order', () => {
    // NOTE: this is not a strict JSON api requirement, as the spec assigns no meaning to the order of a relationship
    // It's done for "neatness", and this test is a signal for when we break it. But the test can then be removed.
    const json = measureConceptToJson(measureConcept);
    expect(json.relationships['signal-concept-list-items'].data).toEqual([
      { type: TRAFFIC_SIGNAL_LIST_ITEM_TYPE, id: 'li-0' },
      { type: TRAFFIC_SIGNAL_LIST_ITEM_TYPE, id: 'li-1' },
    ]);
  });
});

describe('includesForMeasureDesign', () => {
  it('includes the list items and their signal concepts', () => {
    const measureDesign: MeasureDesign = {
      uri: 'http://example.org/md',
      id: 'md',
      measureConcept,
      variableInstances: [],
      trafficSignals: [],
      unusedSignalConcepts: [],
      unIncludedSignalConcepts: [],
    };

    const included = includesForMeasureDesign(measureDesign);

    const listItems = included.filter(
      (resource) => resource.type === TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
    );
    expect(listItems).toEqual([
      expect.objectContaining({
        id: 'li-0',
        attributes: expect.objectContaining({ position: 0 }),
      }),
      expect.objectContaining({
        id: 'li-1',
        attributes: expect.objectContaining({ position: 1 }),
      }),
    ]);

    const conceptIds = included
      .filter((resource) => resource.type === TRAFFIC_SIGNAL_CONCEPT_TYPE)
      .map((resource) => resource.id);
    expect(conceptIds).toContain('c43');
    expect(conceptIds).toContain('c45');
  });
});
