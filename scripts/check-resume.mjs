// Stops a deploy if the résumé is missing, unreadable or has a phone number in it.
import { readFile } from "node:fs/promises";
import { extractText } from "unpdf";

const file = process.argv[2] ?? "public/NidhiRakesh_Resume.pdf";

try {
  const { text } = await extractText(new Uint8Array(await readFile(file)), { mergePages: true });
  if (text.trim().length < 200) throw new Error("has no readable text");
  const runs = text.match(/\+?\d[\d\s().-]{8,}\d/g) ?? [];
  // Ten digits or more, unless the run is only years such as "2025 - 2026".
  const phone = runs.some((run) => run.replace(/\D/g, "").length >= 10 && !/^(\s*(19|20)\d\d[\s.()-]*)+$/.test(run));
  if (phone) throw new Error("contains what looks like a phone number");
  console.log(`${file}: readable, no phone number`);
} catch (error) {
  console.error(`${file}: ${error.message}`);
  process.exit(1);
}
