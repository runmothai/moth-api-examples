// song.mts: start a song, wait for it and save it in the current folder.
//   MOTH_API_KEY=moth_... npx tsx typescript/song.mts "What the song is about"
import { writeFile } from "node:fs/promises";

const HOST = "https://api.runmoth.ai";
const API = `${HOST}/v1`;
const apiKey = process.env.MOTH_API_KEY;
if (!apiKey) throw new Error("Set MOTH_API_KEY");
const auth = { Authorization: `Bearer ${apiKey}` };
const MODEL = process.env.MOTH_MODEL ?? "suno-v6-mini"; // any music model ID from the catalog
const EXT: Record<string, string> = { "audio/mpeg": "mp3", "audio/wav": "wav", "audio/mp4": "m4a", "audio/ogg": "ogg" };

type Job = {
  id: string; status: "queued" | "running" | "succeeded" | "failed"; progress: number;
  held_usd: string; charged_usd: string | null; error?: unknown;
  outputs: { index: number; url: string; content_type: string }[];
};

const prompt = process.argv.slice(2).join(" ") || "A calm night, one lamp, a moth finding its way";
const res = await fetch(`${API}/jobs`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ model: MODEL, prompt, style: "slow ambient piano", instrumental: true }),
});
if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
let job = (await res.json()) as Job;
console.log("Started", job.id, "holding", job.held_usd, "dollars");

while (job.status === "queued" || job.status === "running") {
  await new Promise((r) => setTimeout(r, 10000));
  job = (await (await fetch(`${API}/jobs/${job.id}`, { headers: auth })).json()) as Job;
  console.log(job.status, `${Math.round(job.progress * 100)}%`);
}

if (job.status === "failed") throw new Error(`The job failed and cost nothing: ${JSON.stringify(job.error)}`);

for (const out of job.outputs) {
  const data = await fetch(HOST + out.url, { headers: auth });
  if (!data.ok) throw new Error(`${data.status}: ${await data.text()}`);
  const name = `${job.id}-${out.index}.${EXT[out.content_type] ?? "bin"}`;
  await writeFile(name, Buffer.from(await data.arrayBuffer()));
  console.log("Saved", name);
}
console.log("Charged", job.charged_usd, "dollars");
