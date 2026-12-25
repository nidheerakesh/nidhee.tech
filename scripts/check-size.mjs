// Fails when the home page's scripts grow past the budget.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const LIMIT_KB = 180;
const html = readFileSync("out/index.html", "utf8");
// Browsers that run the site never fetch the "nomodule" polyfills.
const scripts = [...html.matchAll(/<script\b[^>]*>/g)].map(([tag]) => tag).filter((tag) => !/nomodule/i.test(tag));
const files = new Set(scripts.map((tag) => tag.match(/src="([^"]+)"/)?.[1]).filter(Boolean));
if (files.size === 0) throw new Error("No scripts found in out/index.html");
const total = [...files].reduce((sum, file) => sum + gzipSync(readFileSync(`out${file.split("?")[0]}`)).length, 0) / 1024;
console.log(`Home page scripts: ${total.toFixed(1)} KB of ${LIMIT_KB} KB`);
if (total > LIMIT_KB) process.exit(1);
