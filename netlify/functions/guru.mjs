export default async (req) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const { prompt } = await req.json();
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY is missing in Netlify settings" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return new Response(JSON.stringify({ error: "Please enter a question or quiz request." }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    const instruction =
      "You are Guru AI, a clear, accurate Class 11th NEET PCB (Physics, Chemistry, Biology) study mentor. Explain concepts concisely or generate requested practice MCQs with answers:\n\n" +
      prompt.trim();

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: instruction }] }]
        })
      }
    );

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (response.ok && text) {
      return new Response(JSON.stringify({ reply: text }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(
      JSON.stringify({ error: data?.error?.message || "No response from Gemini API." }),
      {
        status: response.status || 502,
        headers: { "Content-Type": "application/json" }
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: "Server error while contacting Guru AI." }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};
