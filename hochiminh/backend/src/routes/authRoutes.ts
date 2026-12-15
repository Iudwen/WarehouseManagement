import { NextFunction, Request, Response, Router } from 'express';

const router = Router();

router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  const authUrl = process.env.CENTRAL_AUTH_API_URL;
  if (!authUrl) {
    res.status(503).json({ message: 'Central authentication endpoint is not configured.' });
    return;
  }

  try {
    const upstream = await fetch(authUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
      signal: AbortSignal.timeout(5000),
    });
    const rawBody = await upstream.text();
    let responseBody: unknown;
    try {
      responseBody = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      responseBody = { message: rawBody || 'Invalid response from Central authentication.' };
    }
    res.status(upstream.status).json(responseBody);
  } catch (error) {
    next(error);
  }
});

export default router;
