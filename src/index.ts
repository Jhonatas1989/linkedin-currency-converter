/**
 * Currency Converter API — Cloudflare Worker entry point.
 *
 * Routes:
 *   GET /         → 200 API info
 *   GET /health   → 200 { status: 'ok' }
 *   GET /convert  → 200 ConvertResponse | 400 error
 *   *             → 404 error
 */

import { Env } from './types/currency.types';
import { parseRates } from './services/exchangeRateService';
import { convert } from './services/conversionService';
import { validateConvertParams } from './utils/validation';
import { errorResponse } from './utils/errorResponse';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export default {
  fetch(request: Request, env: Env): Response {
    const url = new URL(request.url);

    if (url.pathname === '/') {
      return new Response(
        JSON.stringify({
          name: 'Currency Converter API',
          version: '1.0.0',
          description: 'Converts amounts between USD and supported currencies using Treasury exchange rates.',
          endpoints: [
            {
              method: 'GET',
              path: '/',
              description: 'API information',
            },
            {
              method: 'GET',
              path: '/health',
              description: 'Health check',
            },
            {
              method: 'GET',
              path: '/convert',
              description: 'Convert an amount between currencies',
              params: {
                amount: 'number — the monetary value to convert',
                from: 'string — source currency ISO code (e.g. USD)',
                to: 'string — target currency ISO code (e.g. EUR)',
              },
            },
          ],
          notes: 'Only conversions involving USD are supported (USD→X or X→USD).',
        }),
        { headers: JSON_HEADERS },
      );
    }

    if (url.pathname === '/health') {
      return new Response(
        JSON.stringify({ status: 'ok' }),
        { headers: JSON_HEADERS },
      );
    }

    if (url.pathname === '/convert') {
      try {
        const params = validateConvertParams(url);
        const rates = parseRates(env.RATES_CSV);
        const { convertedAmount, exchangeRate } = convert(rates, params);

        const body = JSON.stringify({
          from: params.from,
          to: params.to,
          amount: params.amount,
          convertedAmount,
          exchangeRate,
          timestamp: new Date().toISOString(),
        });

        return new Response(body, { headers: JSON_HEADERS });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Bad request';
        return errorResponse(message, 400);
      }
    }

    return errorResponse('Not found', 404);
  },
};
