import { rm } from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { Readable } from 'node:stream';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTrackerHandler, loadCatalog } from '../../tools/tracker/server';
import type { TrackerCatalog } from '../../tools/tracker/types';
import { createTrackerFixture } from '../tracker-fixtures';

let fixtureRoot: string;
beforeEach(async () => {
  fixtureRoot = await createTrackerFixture();
});
afterEach(async () => {
  await rm(fixtureRoot, { recursive: true, force: true });
});

type Handler = ReturnType<typeof createTrackerHandler>;

async function invoke(
  handler: Handler,
  options: {
    url?: string;
    method?: string;
    body?: unknown;
    raw?: string;
    host?: string;
    origin?: string;
    token?: string;
    remoteAddress?: string;
    contentType?: string;
    declaredLength?: string;
  },
) {
  const body =
    options.raw ?? (options.body ? JSON.stringify(options.body) : '');
  const request = Readable.from([
    Buffer.from(body),
  ]) as unknown as IncomingMessage;
  Object.assign(request, {
    url: options.url ?? '/api/tracker',
    method: options.method ?? 'GET',
    headers: {
      host: options.host ?? '127.0.0.1:5174',
      origin: options.origin ?? 'http://127.0.0.1:5174',
      'x-tracker-token': options.token ?? '',
      'content-type': options.contentType ?? 'application/json',
      'content-length':
        options.declaredLength ?? String(Buffer.byteLength(body)),
    },
    socket: { remoteAddress: options.remoteAddress ?? '127.0.0.1' },
  });
  let status = 0;
  let data = '';
  let headers: Record<string, string> = {};
  const response = {
    writeHead(code: number, value: Record<string, string>) {
      status = code;
      headers = value;
    },
    end(value: string) {
      data = value;
    },
  } as unknown as ServerResponse;
  await handler(request, response);
  return {
    status,
    headers,
    json: JSON.parse(data) as TrackerCatalog & { error: string; code: string },
  };
}

describe('tracker HTTP boundary — medium, filesystem and in-memory HTTP streams', () => {
  it('issues a token and saves a same-origin authenticated action, without permissive CORS', async () => {
    const handler = createTrackerHandler(fixtureRoot);
    const initial = await invoke(handler, {});
    expect(initial.status).toBe(200);
    expect(initial.headers['Cache-Control']).toBe('no-store');
    expect(initial.headers['Access-Control-Allow-Origin']).toBeUndefined();
    expect(initial.json.csrfToken).toMatch(/^[a-f\d]{64}$/);
    const saved = await invoke(handler, {
      url: '/api/tracker/actions',
      method: 'POST',
      token: initial.json.csrfToken,
      body: {
        targetId: 'F01',
        kind: 'prioritize',
        expectedRevision: initial.json.revision,
      },
    });
    expect(saved.status).toBe(200);
    expect(saved.json.history).toHaveLength(1);
  });

  it('rejects external addresses, hostile hosts, cross-origin writes and missing tokens', async () => {
    const handler = createTrackerHandler(fixtureRoot);
    const initial = await invoke(handler, {});
    expect(
      (await invoke(handler, { remoteAddress: '192.168.1.25' })).status,
    ).toBe(403);
    expect(
      (await invoke(handler, { host: 'attacker.example:5174' })).status,
    ).toBe(403);
    expect(
      (await invoke(handler, { host: 'localhost.attacker.example' })).status,
    ).toBe(403);
    for (const options of [
      { origin: 'https://attacker.example', token: initial.json.csrfToken },
      { token: '' },
      { token: 'é'.repeat(64) },
    ]) {
      const rejected = await invoke(handler, {
        ...options,
        method: 'POST',
        url: '/api/tracker/actions',
        body: {
          targetId: 'F01',
          kind: 'prioritize',
          expectedRevision: initial.json.revision,
        },
      });
      expect(rejected.status).toBe(403);
    }
    expect((await loadCatalog(fixtureRoot)).history).toHaveLength(0);
  });

  it('rejects malformed JSON, large declared and streamed bodies, and non-JSON actions', async () => {
    const handler = createTrackerHandler(fixtureRoot);
    const initial = await invoke(handler, {});
    const common = {
      method: 'POST',
      url: '/api/tracker/actions',
      token: initial.json.csrfToken,
    };
    expect((await invoke(handler, { ...common, raw: '{ broken' })).status).toBe(
      400,
    );
    expect(
      (await invoke(handler, { ...common, raw: '{}', declaredLength: '65537' }))
        .status,
    ).toBe(413);
    expect(
      (
        await invoke(handler, {
          ...common,
          raw: ' '.repeat(65537),
          declaredLength: '0',
        })
      ).status,
    ).toBe(413);
    expect(
      (
        await invoke(handler, {
          ...common,
          raw: '{}',
          contentType: 'text/plain',
        })
      ).status,
    ).toBe(415);
    expect((await loadCatalog(fixtureRoot)).history).toHaveLength(0);
  });

  it('returns source documents only by catalog ID and hides underlying filesystem errors', async () => {
    const handler = createTrackerHandler(fixtureRoot);
    const catalog = await loadCatalog(fixtureRoot);
    const source = catalog.sources.find(
      (entry) => entry.path === 'docs/open-decisions.md',
    )!;
    expect(
      (await invoke(handler, { url: `/api/tracker/document?id=${source.id}` }))
        .status,
    ).toBe(200);
    expect(
      (
        await invoke(handler, {
          url: '/api/tracker/document?id=..%2F..%2Fpackage.json',
        })
      ).status,
    ).toBe(404);
    await rm(path.join(fixtureRoot, 'docs'), { recursive: true });
    const failure = await invoke(handler, {});
    expect(failure.status).toBe(500);
    expect(failure.json.error).not.toContain(fixtureRoot);
  });
});
