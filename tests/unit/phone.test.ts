import { expect, test } from "vitest";
import { hasPhone } from "@/scripts/phone.mjs";

test.each(["+91-98765-43210", "9876543210", "+91\u201198765\u201143210", "98765\u201343210", "(+91) 98765/43210", "98765\u00a043210"])(
  "finds %s", (text) => expect(hasPhone(`Nidhi ${text} Kerala`)).toBe(true));

test.each(["05.2024 - 08.2025", "08 2024 - 05 2028", "2024 - 2028 7.50", "2025 \u2013 2026", "203,769 transactions, 0.958 F1", "Aug 2024 \u2013 May 2028"])(
  "allows %s", (text) => expect(hasPhone(text)).toBe(false));
