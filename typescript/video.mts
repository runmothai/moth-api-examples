// video.mts: start a short video clip, wait for it and save it in the current folder.
//   MOTH_API_KEY=moth_... npx tsx typescript/video.mts "Your prompt"
import { writeFile } from "node:fs/promises";

const HOST = "https://api.runmoth.ai";
const API = `${HOST}/v1`;
const apiKey = process.env.MOTH_API_KEY;
if (!apiKey) throw new Error("Set MOTH_API_KEY");
const auth = { Authorization: `Bearer ${apiKey}` };
const MODEL = process.env.MOTH_MODEL ?? "hailuo-02"; // any video model ID from the catalog
const SECONDS = 6; // one of the model's `durations`. A clip is charged per second

type Job = {
  id: string; status: "queued" | "running" | "succeeded" | "failed"; progress: number;
  held_usd: string; charged_usd: string | null; error?: unknown;
  outputs: { index: number; url: string; content_type: string }[];
};

const prompt = process.argv.slice(2).join(" ") || "A white moth circling a lamp at night, slow camera";
const res = await fetch(`${API}/jobs`, {
  method: "POST",
  headers: { ...auth, "Content-Type": "application/json" },
  body: JSON.stringify({ model: MODEL, prompt, duration_seconds: SECONDS, aspect_ratio: "16:9" }),
});
if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
let job = (await res.json()) as Job;
console.log("Started", job.id, "holding", job.held_usd, "dollars");

// A clip takes a few minutes, so read the job every ten seconds.
while (job.status === "queued" || job.status === "running") {
  await new Promise((r) => setTimeout(r, 10000));
  job = (await (await fetch(`${API}/jobs/${job.id}`, { headers: auth })).json()) as Job;
  console.log(job.status, `${Math.round(job.progress * 100)}%`);
}

if (job.status === "failed") throw new Error(`The job failed and cost nothing: ${JSON.stringify(job.error)}`);

for (const out of job.outputs) {
  const data = await fetch(HOST + out.url, { headers: auth });
  if (!data.ok) throw new Error(`${data.status}: ${await data.text()}`);
  const name = `${job.id}-${out.index}.${out.content_type === "video/mp4" ? "mp4" : "bin"}`;
  await writeFile(name, Buffer.from(await data.arrayBuffer()));
  console.log("Saved", name);
}
console.log("Charged", job.charged_usd, "dollars");
