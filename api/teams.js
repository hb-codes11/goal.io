const rateLimit = new Map();

function checkRateLimit(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxReqs = 30;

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
  const d = rateLimit.get(ip);
  if (now - d.start > windowMs) { 
    rateLimit.set(ip, { count: 1, start: now }); 
    return true; 
  }
  if (d.count >= maxReqs) return false;
  d.count++; 
  return true;
}

export default async function handler(req, res) {
  const allowed = ['https://goal-io.vercel.app','http://localhost:5173','http://localhost:3000'];
  const origin = req.headers.origin;
  if (allowed.includes(origin)) res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) return res.status(429).json({ error: 'Too many requests. Please wait.' });

  // Validate team ID format
  const { teamId } = req.query;
  if (teamId && !/^\d+$/.test(teamId)) return res.status(400).json({ error: 'Invalid team ID' });

  try {
    const url = teamId
      ? `https://api.football-data.org/v4/teams/${teamId}`
      : `https://api.football-data.org/v4/competitions/WC/teams`;
    const response = await fetch(url, {
      headers: { 'X-Auth-Token': process.env.FOOTBALL_API_KEY }
    });
    if (!response.ok) return res.status(502).json({ error: 'Data service unavailable' });
    const data = await response.json();
    res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
    res.status(200).json(data);
  } catch (err) {
    console.error('teams error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}