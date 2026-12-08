import { handleDispatchRequest } from '../server/handler';

interface VercelRequest {
  method?: string;
  body?: unknown;
  headers: Record<string, string | string[] | undefined>;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (body: unknown) => void;
}

/**
 * Vercel serverless entry point for POST /api/dispatch.
 */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const forwarded = req.headers['x-forwarded-for'];
  const clientIp = Array.isArray(forwarded)
    ? (forwarded[0] ?? 'unknown')
    : (forwarded?.split(',')[0]?.trim() ?? 'unknown');

  const result = await handleDispatchRequest(req.body ?? {}, clientIp);
  res.status(result.status).json(result.body);
}
