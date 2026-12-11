import request from 'supertest';
import { beforeEach, describe, expect } from 'vitest';
import { myapp } from '../../app.ts';
import { validate } from '../validate-jsonapi.ts';
import { seedDB, AWV_LDES_GRAPH } from '../db-utils.ts';
import { dbtest } from '../test-setup.ts';
import { signalisationDesignWithMeasure } from '../fixtures/signalisation-design-with-measure.ts';
import { seedSession, withSession } from '../fixtures/session.ts';
describe('/ar-designs route', () => {
  beforeEach(async () => {
    await seedDB(signalisationDesignWithMeasure, { graph: AWV_LDES_GRAPH });
    await seedSession();
  });
  dbtest('route exists', async () => {
    const response = await withSession(request(myapp).get('/ar-designs'));
    expect(response.statusCode).toEqual(200);
  });
  dbtest('route returns valid jsonApi response', async () => {
    const response = await withSession(request(myapp).get('/ar-designs'));
    const body = response.body;
    expect(response.statusCode).toEqual(200);
    const valid = validate(body);
    expect(valid, JSON.stringify(validate.errors, undefined, 2)).toBeTruthy();
  });
});
