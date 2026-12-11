import * as z from 'zod';
import {
  idValuesClause,
  uriValuesClause,
  type GetQueryOpts,
} from './schema-query.ts';
import { getMowSparqlEndpoint } from '../environment.ts';
import { measureConceptSchema } from '../schemas/measure-concept.ts';
import { objectify } from '../utils/sparql.ts';
import { query } from 'mu';
import { getTrafficSignalConcepts } from './traffic-signal-concepts.ts';

type MeasureConceptBinding = {
  id: string;
  uri: string;
  label: string;
  rawTemplateString: string;
  templateString: string;
  variables: string;
  listItems: string;
};

export async function getMeasureConcepts(opts: GetQueryOpts = {}) {
  const { ids, uris } = opts;

  const result = await query<MeasureConceptBinding>(
    /* sparql */ `
    PREFIX rdf: <http://www.w3.org/1999/02/22-rdf-syntax-ns#>
    PREFIX mobiliteit: <https://data.vlaanderen.be/ns/mobiliteit#>
    PREFIX ext: <http://mu.semte.ch/vocabularies/ext/>
    PREFIX mu: <http://mu.semte.ch/vocabularies/core/>
    PREFIX skos: <http://www.w3.org/2004/02/skos/core#>
    PREFIX schema: <http://schema.org/>
    PREFIX dct: <http://purl.org/dc/terms/>

    SELECT 
      ?id 
      ?uri
      ?label
      ?rawTemplateString 
      ?templateString
      (GROUP_CONCAT(DISTINCT str(?variable); SEPARATOR=",") as ?variables) 
      (GROUP_CONCAT(
        DISTINCT CONCAT(
          str(?position), "|",
          str(?listItemId), "|",
          str(?listItem), "|",
          str(?signalConcept)
        );
        SEPARATOR=","
      ) as ?listItems)
    WHERE {
      ?uri 
        a mobiliteit:Mobiliteitmaatregelconcept;
        mu:uuid ?id;
        skos:prefLabel ?label;
        mobiliteit:heeftVerkeerstekenLijstItem ?listItem;
        mobiliteit:Mobiliteitsmaatregelconcept.template ?template.
      ?listItem 
        schema:item ?signalConcept;
        mu:uuid ?listItemId;
        schema:position ?position.
      ?template 
        a mobiliteit:Template;
        rdf:value ?rawTemplateString;
        ext:preview ?templateString.

      {
        ?template mobiliteit:variabele ?variable.
      }
      UNION {
        ?template mobiliteit:variabele/mobiliteit:template/mobiliteit:variabele ?variable.
      }
      FILTER NOT EXISTS {
        ?variable dct:type "instruction".
      }

      ${ids ? idValuesClause(ids) : ''}
      ${uris ? uriValuesClause(uris) : ''}
    } 
    GROUP BY ?id ?uri ?label ?rawTemplateString ?templateString
  `,
    { endpoint: getMowSparqlEndpoint() },
  );

  const bindings = result.results.bindings;
  const objectified = bindings.map(objectify);

  const listItemsByUri = objectified.map((obj) => {
    const rawListItems = obj['listItems'] ?? '';
    return rawListItems
      .split(',')
      .filter((entry) => entry.length > 0)
      .map((entry) => {
        const [position, id, uri, conceptUri] = entry.split('|');
        return {
          position: Number(position),
          id: id ?? '',
          uri: uri ?? '',
          conceptUri: conceptUri ?? '',
        };
      });
  });

  const conceptUris = [
    ...new Set(listItemsByUri.flat().map((item) => item.conceptUri)),
  ];
  const signalConcepts =
    conceptUris.length > 0
      ? await getTrafficSignalConcepts({ uris: conceptUris })
      : [];
  const conceptByUri = new Map(
    signalConcepts.map((concept) => [concept.uri, concept]),
  );

  return z.array(measureConceptSchema).parse(
    objectified.map((obj, index) => {
      const { listItems: _listItems, ...rest } = obj;
      return {
        ...rest,
        variables: obj['variables']?.split(','),
        signalConceptListItems: (listItemsByUri[index] ?? [])
          .toSorted((a, b) => a.position - b.position)
          .map((item) => ({
            id: item.id,
            uri: item.uri,
            position: item.position,
            signalConcept: conceptByUri.get(item.conceptUri),
          }))
          .filter((item) => item.signalConcept !== undefined),
      };
    }),
  );
}

export async function getMeasureConceptByUri(uri: string) {
  return getMeasureConcepts({ uris: [uri] }).then((concepts) => concepts[0]);
}
