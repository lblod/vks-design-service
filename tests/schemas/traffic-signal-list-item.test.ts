import { describe, expect, it } from 'vitest';
import {
  TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
  trafficSignalListItemToJson,
  trafficSignalListItemWithIncludes,
  type TrafficSignalListItem,
} from '../../lib/schemas/traffic-signal-list-item.ts';
import {
  TRAFFIC_SIGNAL_CONCEPT_TYPE,
  type TrafficSignalConcept,
} from '../../lib/schemas/traffic-signal-concept.ts';
import { TRAFFIC_SIGNAL_CONCEPT_TYPES } from '../../lib/constants.ts';

const signalConcept: TrafficSignalConcept = {
  uri: 'http://data.vlaanderen.be/id/concept/Verkeersbordconcept/1c6110b80aad28134ee6cc79cf506a65a0488d1c649841e152ffbdb5031bb5ee',
  id: '1c6110b80aad28134ee6cc79cf506a65a0488d1c649841e152ffbdb5031bb5ee',
  meaning: 'Beperking van de maximumsnelheid',
  code: 'C43',
  image: 'http://mobiliteit.vo.data.gift/images/some-image',
  type: TRAFFIC_SIGNAL_CONCEPT_TYPES.ROAD_SIGN,
  categories: [],
  instructions: [],
  mainSigns: [],
};

const listItem: TrafficSignalListItem = {
  uri: 'http://data.lblod.info/traffic-signal-list-items/6820c200-9258-11f0-a587-ad6e78ccafc6',
  id: '6820c200-9258-11f0-a587-ad6e78ccafc6',
  position: 0,
  signalConcept,
};

describe('trafficSignalListItemToJson', () => {
  it('serializes as a traffic-signal-list-items resource', () => {
    const json = trafficSignalListItemToJson(listItem);
    expect(json.type).toEqual(TRAFFIC_SIGNAL_LIST_ITEM_TYPE);
    expect(json.id).toEqual(listItem.id);
  });

  it('exposes position as a number', () => {
    const json = trafficSignalListItemToJson(listItem);
    expect(json.attributes.position).toEqual(0);
    expect(typeof json.attributes.position).toEqual('number');
  });

  it('links to the signal concept via its id', () => {
    const json = trafficSignalListItemToJson(listItem);
    expect(json.relationships['traffic-signal-concept'].data).toEqual({
      type: TRAFFIC_SIGNAL_CONCEPT_TYPE,
      id: signalConcept.id,
    });
  });
});

describe('trafficSignalListItemWithIncludes', () => {
  it('includes the list item and its signal concept', () => {
    const included = trafficSignalListItemWithIncludes(listItem);
    const listItemJson = included.find(
      (resource) => resource.type === TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
    );
    const conceptJson = included.find(
      (resource) => resource.type === TRAFFIC_SIGNAL_CONCEPT_TYPE,
    );
    expect(listItemJson?.id).toEqual(listItem.id);
    expect(conceptJson?.id).toEqual(signalConcept.id);
  });
});
