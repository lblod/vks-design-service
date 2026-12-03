import * as z from 'zod';
import { variableSchema } from '../schemas/variable.ts';
import { type GetQueryOpts } from './schema-query.ts';
import { variableLens } from './test-lens.ts';

export async function getVariables(opts: GetQueryOpts = {}) {
  const { uris, ids } = opts;
  let results;
  if (uris) {
    results = await variableLens.findByIris(uris);
  } else if (ids) {
    //TODO replace this with iri search
    results = await variableLens.find({ where: { id: { $in: ids } } });
  } else {
    return [];
  }
  console.log('results', results);
  const mapped = results.map((r) => ({ ...r, uri: r.$id }));

  return z.array(variableSchema).decode(mapped);
}
