export type SectionId = "projects" | "experience" | "open-source" | "research" | "awards" | "about";

/** `label` is the plain name. `sweet` and `dark` are how each side words it. */
export interface Section { id: SectionId; label: string; sweet: string; dark: string; layer: string }

export interface Metric { label: string; value: string; caveat?: string }
export interface Link { label: string; href: string }

export interface Project {
  slug: string;
  title: string;
  kind: string;
  summary: string;
  /** The one result shown beside the title. */
  headline: string;
  /** What a reader needs beside the headline to read it fairly. */
  note?: string;
  year: number;
  featured: boolean;
  stack: string[];
  links: Link[];
  metrics: Metric[];
  problem?: string;
  how?: string[];
  limitations?: string[];
  role?: string;
  history?: string;
  award?: string;
}

export interface Role { title: string; place: string; when?: string; points?: string[] }
export interface Pull { project: string; what: string; href: string }
export interface Award { event: string; host?: string; result: string; year?: number; group: "Hackathons" | "Contests and programmes" }
export interface Certification { name: string; issuer: string; date: string; href: string }

export interface Figures {
  mergedPrs: number;
  prRepos: number;
  contributions: number;
  leetcodeSolved: number;
  codeforcesRating: number;
  codechefRating: number;
  topRepos: { repo: string; merged: number }[];
}
