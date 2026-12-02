// chat.mts: ask a chat model one question and print the answer as it is written, then what the call cost.
//   npm install
//   MOTH_API_KEY=moth_... npx tsx typescript/chat.mts "Your question"
import OpenAI from "openai";

const MODEL = process.env.MOTH_MODEL ?? "gemini-3.8-flash"; // any chat model ID from the catalog

const apiKey = process.env.MOTH_API_KEY;
if (!apiKey) throw new Error("Set MOTH_API_KEY");
const client = new OpenAI({ baseURL: "https://api.runmoth.ai/v1", apiKey });
const prompt = process.argv.slice(2).join(" ") || "In two sentences, why do moths fly toward light?";

const stream = await client.chat.completions.create({
  model: MODEL,
  messages: [{ role: "user", content: prompt }],
  max_tokens: 300,
  stream: true,
  stream_options: { include_usage: true }, // adds one last chunk with the token counts and the charge
});
for await (const chunk of stream) {
  if (chunk.choices.length) {
    process.stdout.write(chunk.choices[0].delta.content ?? "");
  } else if (chunk.usage) {
    const micros = (chunk as { charged_micros?: number }).charged_micros; // Moth's own field, in millionths of a dollar
    console.log(`\n${chunk.usage.prompt_tokens} tokens in, ${chunk.usage.completion_tokens} tokens out`);
    if (micros !== undefined) console.log("Cost in dollars", micros / 1_000_000);
  }
}
