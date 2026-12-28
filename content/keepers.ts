import type { Placed } from "@/components/doodles";
import type { SectionId } from "./types";

/** Who keeps each layer company on the sweet side: a plush toy, what it says when squeezed, and drawings piped in icing. */
export const keepers: Record<SectionId, { plush: string; says: string; doodles: readonly Placed[] }> = {
  projects: {
    plush: "bear", says: "0.958 F1 on malware. Grr. I checked it twice.",
    doodles: [["bug", 76, 9, 6, -10, "pink"], ["graph", 88, 19, 6.5, 8, "lilac"], ["heart", 73, 29, 4, -14, "pink"], ["laptop", 85, 42, 6.5, -6, "mint"], ["star", 74, 54, 4.5, 12, "butter"], ["lock", 88, 66, 5.5, 8, "lilac"], ["loop", 75, 77, 5.5, 0, "pink"]],
  },
  experience: {
    plush: "bunny", says: "She ran operations for two clubs. I only run from foxes.",
    doodles: [["boba", 77, 14, 6.5, 10, "pink"], ["plane", 88, 32, 6, -6, "lilac"], ["sparkle", 73, 47, 4, 0, "butter"]],
  },
  "open-source": {
    plush: "octopus", says: "6 merged pull requests, 8 arms. We make a good team.",
    doodles: [["braces", 77, 10, 6.5, -8, "lilac"], ["branch", 89, 27, 5.5, 10, "mint"], ["atom", 74, 42, 6.5, 6, "pink"], ["heart", 87, 57, 4, 14, "pink"]],
  },
  research: {
    plush: "cat", says: "The simple model won, and she said so. Respect.",
    doodles: [["atom", 77, 13, 7, -8, "lilac"], ["key", 88, 33, 5.5, 12, "butter"], ["graph", 73, 48, 5.5, -6, "mint"]],
  },
  awards: {
    plush: "star", says: "Girlathon 4.0 winner! I was there in spirit.",
    doodles: [["trophy", 77, 12, 7, 8, "butter"], ["sparkle", 90, 30, 4.5, 0, "pink"], ["flower", 74, 46, 5.5, -10, "pink"]],
  },
  about: {
    plush: "strawberry", says: "She bakes for fun. I am a little nervous.",
    doodles: [["cat", 76, 9, 6.5, -8, "pink"], ["whisk", 89, 25, 6, 10, "butter"], ["bow", 73, 39, 5, -12, "pink"], ["flower", 87, 54, 5.5, 8, "lilac"]],
  },
};
