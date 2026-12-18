import { NextApiRequest, NextApiResponse } from 'next';
import { requireAuth, logApiFailure } from '@/utils/api-auth';
import { resultServiceBase } from '@/lib/server/paymentLookup';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // ⚠️ NO DEFAULT ADDRESS. This used to fall back to https://stabledrop.me, which is the static
  //    site and answers 405: a checkout's verification then polled that for 30 seconds and called
  //    it a timeout. Say what is missing instead. (On the boxes Caddy sends /api/results straight
  //    to resultservice and this route is not reached; it serves local development.)
  const REPORT_SERVICE_URL = resultServiceBase();
  if (!REPORT_SERVICE_URL) {
    return res.status(503).json({ error: 'REPORT_SERVICE_URL is not set, so payments cannot be looked up here' });
  }

  try {
    const authToken = requireAuth(req);

    console.log('Report results request');
    console.log('Auth token:', authToken ? 'Present' : 'Missing');

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
      'Cookie': req.headers.cookie || ''
    };

    // ⚠️ NO SERVICE KEY. On the boxes Caddy sends this path straight to resultservice, so a lookup
    //    never carries one. resultservice reads any key as a request for dispute details and
    //    refuses one it does not recognise (401), which made every poll of a funded payment fail
    //    here and the merchant's page call it a timeout (2026-12-18).

    console.log('Calling Report Service:', `${REPORT_SERVICE_URL}/api/results`);

    const response = await fetch(`${REPORT_SERVICE_URL}/api/results`, {
      method: 'POST',
      headers,
      body: JSON.stringify(req.body)
    });

    const responseData = await response.json();
    console.log('Report Service response status:', response.status);

    res.status(response.status).json(responseData);
  } catch (error) {
    logApiFailure('Report results API error:', error);
    if (error instanceof Error && error.message === 'Authentication required') {
      res.status(401).json({ error: 'Authentication required' });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
