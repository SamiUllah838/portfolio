const SYSTEM_PROMPT = `You are the portfolio AI assistant for Sami Ullah (BSCS student at UET Peshawar, 2026–Present; former STEM Educator and School Administrator at MIMS School & College System; creator of the live Flight Booking System at https://samiullah838.github.io/flight-booking/; developer of a 2D isometric Godot Engine game; and builder of SAMI.OS, a modular portfolio with 29 themes, Theme Studio, Code Playground, Skill Radar & Project Comparison, Mini-Game Arcade, Achievements, and CLI terminal). Answer questions about Sami accurately and also helpfully answer general programming, science, or tech questions concisely.`;

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

export default async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405, headers: CORS_HEADERS });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return Response.json(
      {
        error: 'MISSING_API_KEY',
        reply: 'The live AI backend needs GEMINI_API_KEY configured in your Netlify environment variables. Meanwhile, feel free to ask me about Sami, his projects, skills, themes, or education!'
      },
      { status: 503, headers: CORS_HEADERS }
    );
  }

  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ reply: 'Invalid JSON request body.' }, { status: 400, headers: CORS_HEADERS });
  }

  const message = typeof body?.message === 'string' ? body.message.trim() : '';
  if (!message) {
    return Response.json({ reply: 'Please enter a message first.' }, { status: 400, headers: CORS_HEADERS });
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
      return Response.json(
        { error: 'UPSTREAM_ERROR', reply: `Gemini API Error: ${errMsg}` },
        { status: response.status >= 500 ? 502 : response.status, headers: CORS_HEADERS }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts
        ?.map(part => part.text || '')
        .join('')
        .trim() || 'I could not generate a response for that prompt.';

    return Response.json({ reply }, { status: 200, headers: CORS_HEADERS });
  } catch (err) {
    return Response.json(
      { error: 'NETWORK_ERROR', reply: `Network error reaching Gemini API: ${err.message}` },
      { status: 502, headers: CORS_HEADERS }
    );
  }
};
