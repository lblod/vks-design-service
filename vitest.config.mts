import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // ... Specify options here.
    testTimeout: 50000,
    hookTimeout: 50000,
    env: {
      MU_SPARQL_ENDPOINT: 'http://database:8890/sparql',
      // Explicitly select the session-group auth strategy used by the
      // middleware so that seeding the session in `tests/fixtures/session.ts`
      // is enough to authenticate the route tests. This must be available when
      // the application modules (and thus `lib/environment.ts`) are first
      // loaded, which is why it is set here rather than inside a fixture.
      AUTH_CHECK_TYPE: 'session_group',
      // DEBUG: 'testcontainers:*',
      TESTCONTAINERS_RYUK_DISABLED: 'true',
      TESTCONTAINERS_DOCKER_SOCKET_OVERRIDE: '/run/docker.sock',
    },
  },
});
