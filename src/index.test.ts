import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { join } from 'path';
import worker from './index';
import type { Env } from './types/currency.types';

// Load the real CSV so the integration tests exercise the full conversion pipeline
const RATES_CSV = readFileSync(join(process.cwd(), 'data/exchange_rates_with_iso.csv'), 'utf-8');
const env: Env = { RATES_CSV };

async function get(path: string): Promise<Response> {
  return worker.fetch(new Request(`https://api.example.com${path}`), env);
}

describe('GET /', () => {
  it('returns 200', async () => {
    const res = await get('/');
    expect(res.status).toBe(200);
  });

  it('returns API metadata with required fields', async () => {
    const res = await get('/');
    const body = await res.json() as Record<string, unknown>;
    expect(body.name).toBe('Currency Converter API');
    expect(body.version).toBe('1.0.0');
    expect(typeof body.description).toBe('string');
    expect(Array.isArray(body.endpoints)).toBe(true);
    expect(typeof body.notes).toBe('string');
  });

  it('responds with Content-Type application/json', async () => {
    const res = await get('/');
    expect(res.headers.get('Content-Type')).toBe('application/json');
  });
});

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const res = await get('/health');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ status: 'ok' });
  });
});

describe('GET /convert', () => {
  it('converts USD to EUR and returns the expected shape', async () => {
    const res = await get('/convert?amount=100&from=USD&to=EUR');
    expect(res.status).toBe(200);
    const body = await res.json() as Record<string, unknown>;
    expect(body.from).toBe('USD');
    expect(body.to).toBe('EUR');
    expect(body.amount).toBe(100);
    expect(typeof body.convertedAmount).toBe('number');
    expect(typeof body.exchangeRate).toBe('number');
    expect(typeof body.timestamp).toBe('string');
  });

  it('converts EUR to USD', async () => {
    const res = await get('/convert?amount=50&from=EUR&to=USD');
    expect(res.status).toBe(200);
    const body = await res.json() as Record<string, unknown>;
    expect(body.from).toBe('EUR');
    expect(body.to).toBe('USD');
    expect(typeof body.convertedAmount).toBe('number');
  });

  it('accepts lowercase currency codes', async () => {
    const res = await get('/convert?amount=10&from=usd&to=eur');
    expect(res.status).toBe(200);
  });

  it('returns 400 when a required parameter is missing', async () => {
    const res = await get('/convert?amount=100&from=USD');
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toContain('Missing required parameters');
  });

  it('returns 400 for a non-USD currency pair', async () => {
    const res = await get('/convert?amount=100&from=EUR&to=JPY');
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toContain('Only conversions involving USD');
  });

  it('returns 400 for an unknown currency code', async () => {
    const res = await get('/convert?amount=100&from=USD&to=XYZ');
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toContain('Unknown currency code');
  });

  it('returns 400 for a non-positive amount', async () => {
    const res = await get('/convert?amount=-5&from=USD&to=EUR');
    expect(res.status).toBe(400);
    const body = await res.json() as { error: string };
    expect(body.error).toContain('amount must be a positive number');
  });
});

describe('unknown routes', () => {
  it('returns 404 with error body', async () => {
    const res = await get('/unknown');
    expect(res.status).toBe(404);
    const body = await res.json() as { error: string };
    expect(body.error).toBe('Not found');
  });
});
