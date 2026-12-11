import { update } from 'mu';

/**
 * Graph the AR-design (and measure-design) data lives in. The queries in
 * `lib/db/ar-designs.ts` and `lib/db/measure-designs.ts` read exclusively from
 * `GRAPH <http://mu.semte.ch/graphs/awv/ldes>`, so design fixtures must be
 * seeded into this named graph rather than the default graph.
 */
export const AWV_LDES_GRAPH = 'http://mu.semte.ch/graphs/awv/ldes';
export const PUBLIC_GRAPH = 'http://mu.semte.ch/graphs/public';

export async function wipeDB() {
  const wipeDBStr = `
    DELETE {?s ?p ?v.} WHERE {?s ?p ?v.}
    `;
  try {
    await update(wipeDBStr);
  } catch (e) {
    console.log(e);
    throw e;
  }
}

export interface SeedDBOptions {
  /**
   * Optional named graph the triples are inserted into. When omitted the
   * triples are inserted into the default graph, as before.
   */
  graph?: string;
}

/**
 * Wipe the database and insert the given N-Triples.
 *
 * @param nTriples A single N-Triples string or an array of them.
 * @param [opts] If `opts.graph` is set, the triples are inserted into that
 *   named graph instead of the default graph.
 */
export async function seedDB(
  nTriples: string | string[],
  opts: SeedDBOptions = {},
) {
  try {
    const wrap = (triples: string) =>
      `INSERT DATA { GRAPH <${opts.graph ?? PUBLIC_GRAPH}> { ${triples} } }`;
    const queryStr = Array.isArray(nTriples)
      ? nTriples.map(wrap).join(';')
      : wrap(nTriples);
    await wipeDB();
    await update(queryStr, { sudo: true });
  } catch (e) {
    console.log(e);
    throw e;
  }
}
