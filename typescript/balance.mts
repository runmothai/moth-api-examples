// balance.mts: read the account's balance and its last 30 days of spending.
//   MOTH_API_KEY=moth_... npx tsx typescript/balance.mts
type Usage = {
  balance_usd: string; spent_usd: string; requests: number;
  by_model: { model: string; requests: number; spent_usd: string }[];
};

const apiKey = process.env.MOTH_API_KEY;
if (!apiKey) throw new Error("Set MOTH_API_KEY");
const res = await fetch("https://api.runmoth.ai/v1/usage", { headers: { Authorization: `Bearer ${apiKey}` } });
if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
const usage = (await res.json()) as Usage;

console.log(`Balance   $${Number(usage.balance_usd).toFixed(2)}`);
console.log(`Spent     $${Number(usage.spent_usd).toFixed(2)} in the last 30 days, over ${usage.requests} calls`);
for (const m of usage.by_model.slice(0, 5)) {
  console.log(`  ${m.model.padEnd(30)} ${String(m.requests).padStart(6)} calls   $${Number(m.spent_usd).toFixed(4)}`);
}
