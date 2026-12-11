export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { message } = req.body || {};
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ reply: 'Server missing GEMINI_API_KEY.' });
  }

  const systemPrompt = `You are the portfolio AI assistant for Sami Ullah (BSCS student at UET Peshawar, former STEM Educator at MIMS School & College System, developer of the live Flight Booking System at https://samiullah838.github.io/flight-booking/, and creator of a 2D isometric Godot game). Answer questions about Sami accurately and also helpfully answer general programming, science, or tech questions concisely.`;

  try {
    const response = await fetch(
      `https://googleapis.com{apiKey}`,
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
    return res.status(200).json({ reply });
  } catch {
    return res.status(500).json({ reply: 'Error connecting to AI service.' });
  }
}
