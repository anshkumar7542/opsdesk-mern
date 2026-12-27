import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import Incident from '../src/models/Incident.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/opsdesk_test';

let server;
let baseUrl;
let createdIncidentId;

describe('OpsDesk REST API integration tests', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    await connectDatabase(TEST_DB_URI);
    await Incident.deleteMany({});

    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await mongoose.connection.dropDatabase();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await disconnectDatabase();
  });

  it('GET /api/health returns service health and connected DB status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });

  it('POST /api/incidents rejects invalid payloads with field errors', async () => {
    const res = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Hi',
        description: 'Too short',
        service: 'A',
        severity: 'extreme',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.ok(body.details.title);
    assert.ok(body.details.description);
    assert.ok(body.details.service);
    assert.ok(body.details.severity);
  });

  it('GET /api/incidents/stats returns zeroed counts cleanly on empty collection', async () => {
    await Incident.deleteMany({});
    const res = await fetch(`${baseUrl}/api/incidents/stats`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.total, 0);
    assert.equal(body.data.resolutionRate, 0);
    assert.equal(Number.isNaN(body.data.resolutionRate), false);
    assert.equal(body.data.criticalActive, 0);
  });

  it('POST /api/incidents creates an incident and initializes timeline note', async () => {
    const res = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'API gateway 502 spike in eu-west',
        description: 'Upstream pods returning 502 errors after autoscaling event during peak load.',
        service: 'API Gateway',
        severity: 'critical',
        status: 'open',
        assignee: 'Dev Ops',
        environment: 'production',
        tags: ['gateway', '502', 'GATEWAY'],
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.match(body.data.key, /^OPS-/);
    assert.deepEqual(body.data.tags, ['gateway', '502']);
    assert.equal(body.data.notes.length, 1);
    createdIncidentId = body.data._id;
  });

  it('GET /api/incidents filters, searches, and returns pagination metadata', async () => {
    const res = await fetch(`${baseUrl}/api/incidents?severity=critical&search=gateway&page=1&limit=10`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.length, 1);
    assert.equal(body.pagination.total, 1);
    assert.equal(body.pagination.page, 1);
  });

  it('GET /api/incidents/:id returns 400 for malformed ObjectId', async () => {
    const res = await fetch(`${baseUrl}/api/incidents/not-a-valid-id`);
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /invalid/i);
  });

  it('PATCH /api/incidents/:id updates status, sets resolvedAt, and logs transition', async () => {
    const res = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.status, 'resolved');
    assert.ok(body.data.resolvedAt);
    assert.equal(body.data.notes.length, 2);
  });

  it('PATCH /api/incidents/:id rejects empty update payloads with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
  });

  it('PATCH /api/incidents/:id clears resolvedAt when reopening a resolved incident', async () => {
    const reopenRes = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'open' }),
    });
    const reopenBody = await reopenRes.json();

    assert.equal(reopenRes.status, 200);
    assert.equal(reopenBody.data.status, 'open');
    assert.equal(reopenBody.data.resolvedAt, null);

    // Restore resolved state for subsequent stats assertion
    const resolveRes = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'resolved' }),
    });
    assert.equal(resolveRes.status, 200);
  });

  it('GET /api/incidents sorts by severity rank and escapes regex search safely', async () => {
    const lowRes = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Minor log formatting cleanup',
        description: 'Standardize timestamp format on development worker logs.',
        service: 'Log Worker',
        severity: 'low',
        status: 'open',
      }),
    });
    const lowBody = await lowRes.json();
    assert.equal(lowRes.status, 201);

    const sortRes = await fetch(`${baseUrl}/api/incidents?sort=severity&limit=10`);
    const sortBody = await sortRes.json();
    assert.equal(sortRes.status, 200);
    assert.equal(sortBody.data[0].severity, 'critical');
    assert.equal(sortBody.data[sortBody.data.length - 1].severity, 'low');

    const regexRes = await fetch(
      `${baseUrl}/api/incidents?search=${encodeURIComponent('(gateway.*[502')}`
    );
    const regexBody = await regexRes.json();
    assert.equal(regexRes.status, 200);
    assert.equal(regexBody.data.length, 0);

    await fetch(`${baseUrl}/api/incidents/${lowBody.data._id}`, { method: 'DELETE' });
  });

  it('POST /api/incidents/:id/notes appends a comment note', async () => {
    const res = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        author: 'Priya',
        message: 'Rolled back autoscaler target threshold and monitored for 15 minutes.',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.equal(body.data.notes.length, 5);
    assert.equal(body.data.notes.at(-1).type, 'comment');
  });

  it('GET /api/incidents/stats aggregates counts accurately', async () => {
    const res = await fetch(`${baseUrl}/api/incidents/stats`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.total, 1);
    assert.equal(body.data.resolved, 1);
    assert.equal(body.data.criticalActive, 0);
    assert.equal(body.data.resolutionRate, 100);
    assert.equal(body.data.bySeverity.critical, 1);
  });

  it('DELETE /api/incidents/:id removes incident and returns 404 on refetch', async () => {
    const delRes = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`, {
      method: 'DELETE',
    });
    const delBody = await delRes.json();

    assert.equal(delRes.status, 200);
    assert.equal(delBody.success, true);

    const getRes = await fetch(`${baseUrl}/api/incidents/${createdIncidentId}`);
    assert.equal(getRes.status, 404);
  });

  it('returns 404 JSON for unknown routes', async () => {
    const res = await fetch(`${baseUrl}/api/nonexistent`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
  });

  it('POST /api/incidents rejects malformed JSON payload with HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ "title": "Short"',
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.success, false);
    assert.match(body.message, /malformed json/i);
  });

  it('DELETE and POST /notes reject invalid ObjectId with HTTP 400', async () => {
    const delRes = await fetch(`${baseUrl}/api/incidents/not-a-valid-id`, {
      method: 'DELETE',
    });
    const delBody = await delRes.json();
    assert.equal(delRes.status, 400);
    assert.equal(delBody.success, false);
    assert.match(delBody.message, /invalid/i);

    const noteRes = await fetch(`${baseUrl}/api/incidents/not-a-valid-id/notes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: 'QA', message: 'Should fail validation' }),
    });
    const noteBody = await noteRes.json();
    assert.equal(noteRes.status, 400);
    assert.equal(noteBody.success, false);
  });

  it('POST /api/incidents rejects non-string tags and PATCH rejects non-object body', async () => {
    const tagRes = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Invalid tag type test',
        description: 'Testing strict string check on tags array.',
        service: 'Tag Service',
        tags: ['valid', 42, null],
      }),
    });
    const tagBody = await tagRes.json();
    assert.equal(tagRes.status, 400);
    assert.equal(tagBody.success, false);
    assert.ok(tagBody.details.tags);

    const patchRes = await fetch(`${baseUrl}/api/incidents/507f1f77bcf86cd799439011`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(['not', 'an', 'object']),
    });
    const patchBody = await patchRes.json();
    assert.equal(patchRes.status, 400);
    assert.equal(patchBody.success, false);
    assert.match(patchBody.message, /json object/i);
  });

  it('POST /api/incidents normalizes duplicate tags across create and read', async () => {
    const res = await fetch(`${baseUrl}/api/incidents`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Duplicate tag normalization test',
        description: 'Testing trimmed lowercase deduplication for incident tags.',
        service: 'Tag Service',
        tags: ['GATEWAY', 'gateway', '  gateway  ', '  '],
      }),
    });
    const body = await res.json();
    assert.equal(res.status, 201);
    assert.deepEqual(body.data.tags, ['gateway']);

    const getRes = await fetch(`${baseUrl}/api/incidents/${body.data._id}`);
    const getBody = await getRes.json();
    assert.equal(getRes.status, 200);
    assert.deepEqual(getBody.data.tags, ['gateway']);

    await fetch(`${baseUrl}/api/incidents/${body.data._id}`, { method: 'DELETE' });
  });
});

