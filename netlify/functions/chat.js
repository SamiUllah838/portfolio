export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const { message } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json({ reply: 'Server missing GEMINI_API_KEY.' }, { status: 500 });
  }

  const systemPrompt = `You are the portfolio AI assistant for Sami Ullah (BSCS student at UET Peshawar, former STEM Educator at MIMS School & College System, creator of the Flight Booking System, and developer of a 2D isometric Godot game). Answer questions about Sami accurately and also helpfully answer general programming, science, or tech questions concisely.`;

  const endpoint =
    'https://googleapis.com' +
    '/v1beta/models/gemini-2.5-flash:generateContent?key=' +
    apiKey;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const errMsg = data?.error?.message || `HTTP ${response.status}`;
      return Response.json({ reply: `Gemini API Error: ${errMsg}` });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No text returned.';
    return Response.json({ reply });
  } catch (err) {
    return Response.json({ reply: `Network Error: ${err.message}` }, { status: 500 });
  }
};
