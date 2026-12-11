import z from 'zod';
import {
  jsonApiManyRelationshipData,
  jsonApiResourceObject,
} from '../jsonapi-schema';
import { VARIABLE_TYPE } from './variable';
import {
  TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
  trafficSignalListItemSchema,
} from './traffic-signal-list-item';

export const MEASURE_CONCEPT_TYPE = 'measure-concepts' as const;
export const measureConceptSchema = z.strictObject({
  uri: z.string(),
  id: z.string(),
  label: z.string(),
  templateString: z.string(),
  rawTemplateString: z.string(),
  variables: z.array(z.string()),
  signalConceptListItems: z.array(trafficSignalListItemSchema).default([]),
});

export type MeasureConcept = z.infer<typeof measureConceptSchema>;
export const measureConceptJsonSchema = jsonApiResourceObject({
  type: MEASURE_CONCEPT_TYPE,
  attributes: measureConceptSchema.omit({
    variables: true,
    signalConceptListItems: true,
  }),
  relationships: z.object({
    variables: jsonApiManyRelationshipData(VARIABLE_TYPE),
    signalConceptListItems: jsonApiManyRelationshipData(
      TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
    ),
  }),
});

export function measureConceptToJson(measureConcept: MeasureConcept) {
  return measureConceptJsonSchema.decode({
    type: MEASURE_CONCEPT_TYPE,
    id: measureConcept.id,
    attributes: {
      uri: measureConcept.uri,
      label: measureConcept.label,
      'raw-template-string': measureConcept.rawTemplateString,
      'template-string': measureConcept.templateString,
    },
    relationships: {
      variables: {
        data: measureConcept.variables.map((variable) => ({
          id: variable,
          type: VARIABLE_TYPE,
        })),
      },
      'signal-concept-list-items': {
        data: measureConcept.signalConceptListItems.map((item) => ({
          id: item.id,
          type: TRAFFIC_SIGNAL_LIST_ITEM_TYPE,
        })),
      },
    },
  });
}
