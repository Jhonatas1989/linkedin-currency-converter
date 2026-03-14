const JSON_HEADERS = { 'Content-Type': 'application/json' };

/**
 * Builds a JSON error Response with a consistent shape.
 * @param message - Human-readable error description
 * @param status  - HTTP status code (e.g. 400, 404)
 * @returns Response with body `{ error: message }`
 */
export function errorResponse(message: string, status: number): Response {
  return new Response(
    JSON.stringify({ error: message }),
    { status, headers: JSON_HEADERS },
  );
}
