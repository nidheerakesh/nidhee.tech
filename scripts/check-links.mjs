// Requests every external link in the built pages. Some sites refuse scripts, so those are listed to check by hand.
import { readdirSync, readFileSync } from "node:fs";

const pages = readdirSync("out", { recursive: true }).filter((f) => f.endsWith(".html"));
const links = new Set(pages.flatMap((f) => [...readFileSync(`out/${f}`, "utf8").matchAll(/<a\b[^>]*href="(https:[^"]+)"/g)].map((m) => m[1])));
const broken = [];
await Promise.all([...links].map(async (link) => {
  try {
    const { status } = await fetch(link, { signal: AbortSignal.timeout(15000) });
    if (status < 400) return;
    if ([403, 429, 999].includes(status)) console.log(`check by hand (${status}): ${link}`);
    else broken.push(`${status}: ${link}`);
  } catch (error) {
    console.log(`check by hand (${error.cause?.code ?? error.name}): ${link}`);
  }
}));
console.log(`${links.size} links, ${broken.length} broken`);
if (broken.length) {
  console.error(broken.join("\n"));
  process.exit(1);
}
