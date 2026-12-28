import type { ArtName } from "@/components/art";
import type { Placed } from "@/components/doodles";
import type { SectionId } from "./types";

interface Toy { name: ArtName; called: string; says: string; side?: "sweet" | "dark" }

/** Who keeps each page company: a toy, what it says when squeezed, and a few drawings beside the heading. */
export const keepers: Record<SectionId, { toys: Toy[]; doodles: readonly Placed[] }> = {
  projects: {
    toys: [{ name: "bear", called: "bear", says: "0.958 F1 on malware. Grr. I checked it twice." }],
    doodles: [["bug", 6, 26, 5, -10, "pink"], ["star", 42, 2, 3.5, 12, "butter"], ["laptop", 68, 40, 5.5, -6, "mint"]],
  },
  experience: {
    toys: [{ name: "bunny", called: "bunny", says: "Operations for two clubs. I only run from foxes." }],
    doodles: [["boba", 10, 20, 5.5, 10, "pink"], ["sparkle", 44, 4, 3.5, 0, "butter"], ["plane", 68, 36, 5.5, -6, "lilac"]],
  },
  "open-source": {
    toys: [{ name: "octopus", called: "octopus", says: "6 merged pull requests, 8 arms. We make a good team." }],
    doodles: [["braces", 6, 24, 5.5, -8, "lilac"], ["heart", 42, 4, 3, 14, "pink"], ["branch", 70, 30, 5, 10, "mint"]],
  },
  research: {
    toys: [{ name: "cat", called: "cat", says: "The simple model won, and the page says so. Respect." }],
    doodles: [["atom", 8, 18, 6, -8, "lilac"], ["key", 44, 46, 4.5, 12, "butter"], ["graph", 72, 14, 5, -6, "mint"]],
  },
  awards: {
    toys: [{ name: "star", called: "star", says: "Girlathon 4.0 winner! I was there in spirit." }],
    doodles: [["trophy", 6, 16, 6, -8, "butter"], ["sparkle", 46, 6, 3.5, 0, "pink"], ["flower", 70, 34, 5, 10, "pink"]],
  },
  about: {
    toys: [
      { name: "strawberry", called: "strawberry", says: "There is baking going on. I am a little nervous.", side: "sweet" },
      { name: "duck", called: "rubber duck", says: "Quack. Explain it to me line by line.", side: "dark" },
    ],
    doodles: [["flower", 8, 18, 5.5, -8, "butter"], ["bow", 42, 2, 4, 10, "pink"], ["cat", 70, 32, 5, 8, "lilac"]],
  },
};
