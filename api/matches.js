const rateLimit = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000; // 1 minute
  const maxReqs = 30; // 30 requests per minute per IP

  // Prune expired rate limit entries
  if (rateLimit.size > 500) {
    for (const [key, value] of rateLimit.entries()) {
      if (now - value.start > windowMs) {
        rateLimit.delete(key);
      }
    }
  }
  
  if (!rateLimit.has(ip)) {
    rateLimit.set(ip, { count: 1, start: now });
    return true;
  }
  
  const data = rateLimit.get(ip);
  if (now - data.start > windowMs) {
    rateLimit.set(ip, { count: 1, start: now });
    return true;
  }
  
  if (data.count >= maxReqs) return false;
  data.count++;
  return true;
}

export default async function handler(req, res) {
  // CORS headers
  const allowed = [
    'https://goal-io.vercel.app',
    'http://localhost:5173',
    'http://localhost:3000'
  ];
  const origin = req.headers.origin;
  if (allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  // Rate limit check
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait.' });
  }

  // Validate status parameter
  const allowedStatus = ['IN_PLAY','SCHEDULED','FINISHED','PAUSED','SUSPENDED','POSTPONED','CANCELLED'];
  const { competition = 'WC', status } = req.query;
  
  if (status && !allowedStatus.includes(status)) {
    return res.status(400).json({ error: 'Invalid status parameter' });
  }

  // Validate competition code
  const allowedComps = ['WC','PL','BL1','SA','PD','FL1','CL'];
  if (!allowedComps.includes(competition)) {
    return res.status(400).json({ error: 'Invalid competition' });
  }

  try {
    let url = `https://api.football-data.org/v4/competitions/${competition}/matches`;
    if (status) url += `?status=${status}`;

    const response = await fetch(url, {
      headers: { 'X-Auth-Token': process.env.FOOTBALL_API_KEY }
    });

    if (!response.ok) {
      // Never expose upstream error details to client
      return res.status(502).json({ error: 'Data service unavailable' });
    }

    const data = await response.json();

    // Sort matches by date order
    if (data.matches?.length > 0) {
      data.matches.sort((a, b) => {
        if (status === 'FINISHED') {
          return new Date(b.utcDate) - new Date(a.utcDate); // newest first
        }
        return new Date(a.utcDate) - new Date(b.utcDate); // soonest first
      });
    }

    // Set cache control headers
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json(data);

  } catch (err) {
    // Error logging and generic response
    console.error('matches error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}