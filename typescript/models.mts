// models.mts: list every model with Moth's price. The list is public, so it needs no key.
//   npx tsx typescript/models.mts            every model
//   npx tsx typescript/models.mts video      one kind: chat, image, video or music
type Model = {
  id: string; modality: "chat" | "image" | "video" | "music"; status: string;
  pricing: { input_usd_per_mtok?: string; output_usd_per_mtok?: string; unit?: string; unit_usd?: string };
};

const kind = process.argv[2];
const res = await fetch("https://api.runmoth.ai/v1/models");
if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
const { data } = (await res.json()) as { data: Model[] };

for (const m of data) {
  if (kind && m.modality !== kind) continue;
  const p = m.pricing;
  const price = m.modality === "chat"
    ? `$${Number(p.input_usd_per_mtok).toFixed(3)} in, $${Number(p.output_usd_per_mtok).toFixed(3)} out, per million tokens`
    : `$${Number(p.unit_usd).toFixed(4)} per ${p.unit}`;
  console.log(m.id.padEnd(34), m.modality.padEnd(6), m.status.padEnd(10), price);
}
