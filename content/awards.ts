import type { Award, Certification } from "./types";

export const awards: Award[] = [
  { result: "Winner", event: "Girlathon 4.0", host: "GDG MACE", year: 2026, group: "Hackathons" },
  { result: "Finalist", event: "India Runs on Voice", host: "Scaler x Wispr Flow", year: 2026, group: "Hackathons" },
  { result: "Finalist", event: "FinShield Hackathon", host: "Bank of India and IIT Hyderabad", year: 2025, group: "Hackathons" },
  { result: "Finalist", event: "Beach Hack Season 7", host: "Hackathon", group: "Hackathons" },
  { result: "Finalist", event: "AlgoUtsav", host: "NIT Rourkela", group: "Contests and programmes" },
  { result: "Finalist", event: "Shaastra CTF", host: "IIT Madras", year: 2026, group: "Contests and programmes" },
  { result: "Selected", event: "Amazon ML Summer School", host: "Amazon", year: 2026, group: "Contests and programmes" },
  { result: "4 solved", event: "ICPC India Preliminary", host: "ICPC", year: 2026, group: "Contests and programmes" },
];

// Shown as soon as the first entry is added. Needs a name, issuer, date and link.
export const certifications: Certification[] = [];
