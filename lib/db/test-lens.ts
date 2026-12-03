import { createLens, createNamespace } from 'ldkit';
import { dcterms, ldkit } from 'ldkit/namespaces';
import { getMowSparqlEndpoint } from '../environment';
import { query } from 'mu';
import { SparqlJsonQueryEngine } from './sparql-json-engine.ts';

const ext = createNamespace({
  iri: 'http://mu.semte.ch/vocabularies/ext/',
  prefix: 'ext:',
  terms: ['correspondsTo'],
} as const);
const variable = createNamespace({
  iri: 'http://lblod.data.gift/vocabularies/variables/',
  prefix: 'variable:',
  terms: ['Variable'],
} as const);
const mu = createNamespace({
  iri: 'http://mu.semte.ch/vocabularies/core/',
  prefix: 'mu:',
  terms: ['uuid'],
} as const);
const mobiliteit = createNamespace({
  iri: 'https://data.vlaanderen.be/ns/mobiliteit#',
  prefix: 'mobiliteit:',
  terms: ['codelijst'],
} as const);

const VariableSchema = {
  '@type': variable.Variable,
  id: mu.uuid,
  label: dcterms.title,
  type: dcterms.type,
  codelist: {
    '@id': mobiliteit.codelijst,
    '@type': ldkit.IRI,
    '@optional': true,
  },
  correspondingSignVar: {
    '@id': ext.correspondsTo,
    '@type': ldkit.IRI,
    '@inverse': true,
    '@optional': true,
  },
} as const;

export const variableLens = createLens(VariableSchema, {
  sources: ['https://dev.roadsigns.lblod.info/sparql'],
  engine: new SparqlJsonQueryEngine(),
  logQuery: (query) => {
    console.log(query);
  },

  async fetch(input, init) {
    if (init) {
      // The endpoint expects the query form-encoded and speaks SPARQL JSON
      // results rather than an RDF quad serialisation.
      const headers =
        init.headers instanceof Headers
          ? Object.fromEntries(init.headers.entries())
          : (init.headers ?? {});
      const newInit = {
        ...init,
        method: 'POST',
        headers: {
          // ...headers,
          Accept: 'application/sparql-results+json,*/*;q=0.9',
          'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        },
        body: `query=${init.body}`,
      };
      console.log(newInit);
      return fetch(input, newInit);
    }
    return fetch(input, init);
  },
});
