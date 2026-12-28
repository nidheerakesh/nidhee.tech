import type { Section } from "./types";

// Top to bottom. `sweet` and `dark` are the headings on each side. The cake and the laptop on the cover have six places, in `components/art.tsx`.
export const sections: Section[] = [
  { id: "projects", label: "Projects", sweet: "Projects", dark: "ls projects/", layer: "Top layer" },
  { id: "experience", label: "Experience", sweet: "Experience", dark: "cat experience.md", layer: "Second layer" },
  { id: "open-source", label: "Open source", sweet: "Open source", dark: "git log -\u2060-\u2060merged", layer: "Third layer" },
  { id: "research", label: "Research", sweet: "Research", dark: "cat research.md", layer: "Fourth layer" },
  { id: "awards", label: "Awards", sweet: "Awards", dark: "sort -r awards.txt", layer: "Fifth layer" },
  { id: "about", label: "About", sweet: "About me", dark: "whoami", layer: "The base" },
];
