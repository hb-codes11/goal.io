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

  // Rate limit check
  const ip = req.headers['x-forwarded-for']?.split(',')[0] || req.socket?.remoteAddress || 'unknown';
  if (!checkRateLimit(ip)) {
    return res.status(429).json({ error: 'Too many requests. Please wait.' });
  }

  const { matchId } = req.query;
  if (!matchId || !/^\d+$/.test(matchId)) {
    return res.status(400).json({ error: 'Invalid match ID' });
  }

  try {
    // Parallel fetch match + H2H data
    const [matchRes, h2hRes] = await Promise.all([
      fetch(`https://api.football-data.org/v4/matches/${matchId}`, {
        headers: { 'X-Auth-Token': process.env.FOOTBALL_API_KEY }
      }),
      fetch(`https://api.football-data.org/v4/matches/${matchId}/head2head?limit=5`, {
        headers: { 'X-Auth-Token': process.env.FOOTBALL_API_KEY }
      })
    ]);

    const matchData = await matchRes.json();
    const h2hData = h2hRes.ok ? await h2hRes.json() : { matches: [] };

    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json({ match: matchData, h2h: h2hData });
  } catch (err) {
    console.error('match detail error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}
