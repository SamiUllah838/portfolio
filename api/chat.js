const SYSTEM_PROMPT = `You are the portfolio AI assistant for Sami Ullah (BSCS student at UET Peshawar, 2026–Present; former STEM Educator and School Administrator at MIMS School & College System; creator of the live Flight Booking System at https://samiullah838.github.io/flight-booking/; developer of a 2D isometric Godot Engine game; and builder of SAMI.OS, a modular portfolio with 29 themes, Theme Studio, Code Playground, Skill Radar & Project Comparison, Mini-Game Arcade, Achievements, and CLI terminal). Answer questions about Sami accurately and also helpfully answer general programming, science, or tech questions concisely.`;

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: 'MISSING_API_KEY',
      reply: 'The live AI backend needs GEMINI_API_KEY configured in your Vercel environment variables. Meanwhile, feel free to ask me about Sami, his projects, skills, themes, or education!'
    });
  }

  const body = typeof req.body === 'string' ? safeJsonParse(req.body) : (req.body || {});
  const message = typeof body?.message === 'string' ? body.message.trim() : '';

  if (!message) {
    return res.status(400).json({ reply: 'Please enter a message first.' });
  }

  const history = Array.isArray(body?.history)
    ? body.history
        .filter(item => item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string')
        .slice(-8)
        .map(item => ({ role: item.role, parts: [{ text: item.text.slice(0, 1200) }] }))
    : [];

  const contents = [...history, { role: 'user', parts: [{ text: message.slice(0, 2000) }] }];
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents
      })
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const errMsg = data?.error?.message || `HTTP ${response.status}`;
      return res.status(response.status >= 500 ? 502 : response.status).json({
        error: 'UPSTREAM_ERROR',
        reply: `Gemini API Error: ${errMsg}`
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('')
        .trim() || 'Could not generate a reply.';

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(502).json({
      error: 'NETWORK_ERROR',
      reply: `Error connecting to Gemini API: ${err.message}`
    });
  }
}

function safeJsonParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}
