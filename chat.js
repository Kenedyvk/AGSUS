export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { message, context } = req.body || {};
  if (!message) return res.status(400).json({ error: "Missing message" });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return res.status(500).json({ error: "Missing OPENAI_API_KEY" });

  // Instruções: assistente focado no edital + estudo
  const system = `
Você é um tutor do concurso AgSUS 26 UGP/UAC.
Responda em português do Brasil, direto e prático.
Se a pergunta pedir informação que não está no contexto, diga que precisa consultar o edital/retificação e aponte o link oficial.
`;

  try {
    const r = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5",
        input: [
          { role: "system", content: system },
          { role: "user", content: `Pergunta: ${message}\n\nContexto (JSON do site): ${JSON.stringify(context).slice(0, 120000)}` }
        ],
        max_output_tokens: 500
      })
    });

    if (!r.ok) {
      const txt = await r.text();
      return res.status(500).json({ error: "OpenAI error", details: txt.slice(0, 2000) });
    }

    const data = await r.json();

    // Extrai texto de saída (forma robusta)
    const out = (data.output || []).flatMap(o => o.content || []).map(c => c.text).filter(Boolean).join("\n").trim();
    return res.status(200).json({ reply: out || "Não consegui gerar uma resposta agora." });

  } catch (e) {
    return res.status(500).json({ error: "Server error", details: String(e) });
  }
}