export default async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method not allowed', { status: 405 });
  }

  const { message } = await req.json();
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return Response.json({ reply: 'Server missing GEMINI_API_KEY.' }, { status: 500 });
  }

  const systemPrompt = `You are the portfolio AI assistant for Sami Ullah (BSCS student at UET Peshawar, former STEM Educator at MIMS School & College System, creator of the Flight Booking System at https://samiullah838.github.io/flight-booking/, and developer of a 2D isometric Godot game). Answer questions about Sami accurately and also helpfully answer general programming, science, or tech questions concisely.`;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser: ${message}` }] }]
        })
      }
    );

    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Could not generate a reply.';
    return Response.json({ reply });
  } catch {
    return Response.json({ reply: 'Error connecting to AI service.' }, { status: 500 });
  }
};
