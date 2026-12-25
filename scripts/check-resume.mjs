// Stops a deploy if the résumé is missing, unreadable or has a phone number in it.
import { readFile } from "node:fs/promises";
import { extractText, getDocumentProxy } from "unpdf";
import { hasPhone } from "./phone.mjs";

const file = process.argv[2] ?? "public/NidhiRakesh_Resume.pdf";

try {
  const pdf = await getDocumentProxy(new Uint8Array(await readFile(file)));
  const { text } = await extractText(pdf, { mergePages: true });
  if (text.trim().length < 200) throw new Error("has no readable text");
  if (hasPhone(text)) throw new Error("contains what looks like a phone number");
  for (let n = 1; n <= pdf.numPages; n++) {
    const links = await (await pdf.getPage(n)).getAnnotations();
    if (links.some((link) => /^(tel|sms):|wa\.me/i.test(link.url ?? link.unsafeUrl ?? ""))) throw new Error("links to a phone number");
  }
  console.log(`${file}: readable, no phone number`);
} catch (error) {
  console.error(`${file}: ${error.message}`);
  process.exit(1);
}
