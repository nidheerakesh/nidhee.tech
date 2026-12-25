import type { Link } from "./types";

export const profile = {
  name: "Nidhi Rakesh",
  statement:
    "I build graph machine learning that catches fraud and malware, and I'm looking for ML or security engineering internships.",
  resume: "/NidhiRakesh_Resume.pdf",
  email: "nidhirakesh2712@gmail.com",
  about: [
    "I study Computer Science with AI and Data Science at IIIT Kottayam. The problems I like best are the ones where the evidence is all connected: accounts passing money along, code calling other code, people whose skills fit together.",
    "I also contribute to quantum software, and I build apps for people most software forgets, mainly in Malayalam.",
  ],
  why: {
    short: "I bake and I dance, so my portfolio is a cake that twirls.",
    long: [
      "Baking is my hobby. A cake is also a fair picture of how I like to work: built in layers, and measured before it goes in the oven.",
      "I also dance. That is why the cake twirls when you switch sides. One side is sweet and the other is a developer's terminal, and both are me.",
    ],
  },
  next: "An internship in machine learning or security engineering, on a team that measures its work honestly. I want to become an engineer whose detection systems people can question and still trust.",
  education: { place: "IIIT Kottayam", degree: "B.Tech in Computer Science (AI and Data Science)", when: "Aug 2024 to May 2028", grade: "CGPA 8.43 out of 10" },
  skills: [
    { name: "Languages", items: ["Python", "C", "C++", "TypeScript", "JavaScript", "SQL"] },
    { name: "ML and data", items: ["PyTorch", "PyTorch Geometric", "scikit-learn", "XGBoost", "NumPy", "Pandas", "Cirq"] },
    { name: "Web", items: ["React", "Node.js", "FastAPI", "Firebase", "Vite"] },
    { name: "Tools", items: ["Git", "Linux", "Docker", "LaTeX"] },
  ],
  links: [
    { label: "GitHub", href: "https://github.com/nidheerakesh" },
    { label: "LinkedIn", href: "https://linkedin.com/in/nidhi-rakesh-677a28311" },
    { label: "Codolio", href: "https://codolio.com/profile/nidhirakesh05" },
  ] satisfies Link[],
};
