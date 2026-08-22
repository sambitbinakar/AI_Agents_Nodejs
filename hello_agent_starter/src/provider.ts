type Provider = "gemini" | "groq" | "openai";

type HelloOutput = {
  ok: string;
  provider: Provider;
  model: string;
  message: string;
};

type GeminiGenerateContent = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
};

async function helloGemini(): Promise<HelloOutput> {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error("Google api key is not present !");

  const model = "gemini-2.5-flash-lite";

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              text: "say hello from gemini",
            },
          ],
        },
      ],
    }),
  });
  if (!response.ok)
    throw new Error(
      `Failed to call Gemini API: ${response.status}:${await response.text()}`,
    );

  const json = (await response.json()) as GeminiGenerateContent;

  const message =
    json.candidates?.[0]?.content?.parts?.[0]?.text ?? "No message received";
  return {
    ok: "success",
    provider: "gemini",
    model: model,
    message: String(message).trim(),
  };
}

type OpenAiChatCompletion = {
  choices?: Array<{ message?: { content?: string } }>;
};

async function helloGroq(): Promise<HelloOutput> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("Groq api key is not present !");

  const model = "qwen/qwen3.6-27b";
  const url = `https://api.groq.com/openai/v1/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "user",
          content: "say hello from groq",
        },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok)
    throw new Error(
      `Failed to call Groq API: ${response.status}:${await response.text()}`,
    );

  const json = (await response.json()) as OpenAiChatCompletion;

  const message = json.choices?.[0]?.message?.content ?? "No message received";
  return {
    ok: "success",
    provider: "groq",
    model: model,
    message: String(message).trim(),
  };
}

async function helloOpenAI(): Promise<HelloOutput> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OpenAI api key is not present !");

  const model = "gpt-3.5-turbo";
  const url = `https://api.openai.com/v1/chat/completions`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "user",
          content: "say hello from openai",
        },
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok)
    throw new Error(
      `Failed to call OpenAI API: ${response.status}:${await response.text()}`,
    );

  const json = (await response.json()) as OpenAiChatCompletion;

  const message = json.choices?.[0]?.message?.content ?? "No message received";
  return {
    ok: "success",
    provider: "openai",
    model: model,
    message: String(message).trim(),
  };
}

export async function selectAndHello(): Promise<HelloOutput> {
  const forced = (process.env.PROVIDER || "").toLowerCase();
  console.log(forced)
  if (forced === "gemini") return helloGemini();
  if (forced === "groq") return helloGroq();
  if (forced === "openai") return helloOpenAI();
  if (forced) throw new Error(`Unknown provider: ${forced}`);

  if (process.env.GOOGLE_API_KEY) {
    try {
      return await helloGemini();
    } catch {}
  }
  if (process.env.GROQ_API_KEY) {
    try {
      return await helloGroq();
    } catch {}
  }
  if (process.env.OPENAI_API_KEY) {
    try {
      return await helloOpenAI();
    } catch {}
  }
  throw new Error("No provider is available")
}
