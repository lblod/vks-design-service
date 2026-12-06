import z from 'zod';
import {
  TRAFFIC_SIGNAL_CONCEPT_TYPE,
  trafficSignalConceptSchema,
  trafficSignalConceptWithIncludes,
} from './traffic-signal-concept';
import {
  jsonApiRelationshipData,
  jsonApiResourceObject,
} from '../jsonapi-schema';

export const TRAFFIC_SIGNAL_LIST_ITEM_TYPE =
  'traffic-signal-list-items' as const;
export const trafficSignalListItemSchema = z.strictObject({
  uri: z.string(),
  id: z.string(),
  position: z.number().int(),
  signalConcept: trafficSignalConceptSchema,
});

export type TrafficSignalListItem = z.infer<typeof trafficSignalListItemSchema>;
export const trafficSignalListItemJsonSchema = jsonApiResourceObject({
  type: TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
  attributes: trafficSignalListItemSchema.omit({ signalConcept: true }),
  relationships: z.object({
    trafficSignalConcept: jsonApiRelationshipData(TRAFFIC_SIGNAL_CONCEPT_TYPE),
  }),
});

export function trafficSignalListItemToJson(
  trafficSignalListItem: TrafficSignalListItem,
) {
  return trafficSignalListItemJsonSchema.decode({
    type: TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
    id: trafficSignalListItem.id,
    attributes: {
      uri: trafficSignalListItem.uri,
      position: trafficSignalListItem.position,
    },
    relationships: {
      'traffic-signal-concept': {
        data: {
          type: TRAFFIC_SIGNAL_CONCEPT_TYPE,
          id: trafficSignalListItem.signalConcept.id,
        },
      },
    },
  });
}
export function trafficSignalListItemWithIncludes(
  trafficSignalListItem: TrafficSignalListItem,
) {
  return [
    trafficSignalListItemToJson(trafficSignalListItem),
    ...trafficSignalConceptWithIncludes(trafficSignalListItem.signalConcept),
  ];
}
