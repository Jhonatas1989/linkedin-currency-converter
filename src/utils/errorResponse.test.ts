import { describe, it, expect } from 'vitest';
import { errorResponse } from './errorResponse';

describe('errorResponse', () => {
  it('returns a response with the error message in the body', async () => {
    const res = errorResponse('Something went wrong', 400);
    const body = await res.json() as { error: string };
    expect(body).toEqual({ error: 'Something went wrong' });
  });

  it('sets the correct HTTP status code', () => {
    expect(errorResponse('Not found', 404).status).toBe(404);
    expect(errorResponse('Server error', 500).status).toBe(500);
  });

  it('sets Content-Type to application/json', () => {
    const res = errorResponse('error', 400);
    expect(res.headers.get('Content-Type')).toBe('application/json');
  });
});
