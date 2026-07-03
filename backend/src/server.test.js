import test from 'node:test';
import assert from 'node:assert/strict';

process.env.NODE_ENV = 'test';

import { app } from './server.js';

function startTestServer() {
  return new Promise((resolve) => {
    const server = app.listen(0, () => {
      const address = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

test('returns a JSON 404 for unknown routes', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const response = await fetch(`${baseUrl}/does-not-exist`);
    assert.equal(response.status, 404);
    const body = await response.json();
    assert.equal(body.message, 'Route not found.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('returns a JSON 500 for uncaught errors', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    app.get('/test-error', (_req, _res, next) => {
      next(new Error('boom'));
    });

    const response = await fetch(`${baseUrl}/test-error`);
    assert.equal(response.status, 500);
    const body = await response.json();
    assert.equal(body.message, 'Internal server error.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
