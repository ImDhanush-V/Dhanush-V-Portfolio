import type { ProcessStep } from "./types";

export const PROCESS_STEPS: ProcessStep[] = [
  {
    num: "01",
    id: "understand",
    title: "Understand",
    shortSummary: "Clarify domain constraints, stakeholders, and measurable outcomes.",
    body: "Every build starts with listening closely—mapping clinical, operational, or user bottlenecks and translating technical requirements into clear, actionable criteria.",
    visualBase: "./images/editorial/process-understand.jpg",
    alt: "Minimalist studio desk with architectural notebook and silver pen",
  },
  {
    num: "02",
    id: "explore",
    title: "Explore",
    shortSummary: "Prototype data models, interfaces, and motion directions early.",
    body: "Rapid experiments across data diagnostics, quantitative simulations, and interactive 3D visual prototypes validate what actually works before heavy engineering begins.",
    visualBase: "./images/editorial/sakura-sky.jpg",
    alt: "Vibrant Akihabara anime district lights",
  },
  {
    num: "03",
    id: "build",
    title: "Build",
    shortSummary: "Ship clean full-stack systems with transparent live milestones.",
    body: "End-to-end implementation across Next.js, Python, automated Playwright checks, and GPU-safe motion—delivered iteratively so progress stays tangible.",
    visualBase: "./images/editorial/workspace-code.jpg",
    alt: "Dual-monitor dark developer workstation running code",
  },
  {
    num: "04",
    id: "refine",
    title: "Refine",
    shortSummary: "Audit accuracy, accessibility, and performance under real use.",
    body: "Instrumenting telemetry, validating statistical rigor, tuning frame budgets, and polishing every interaction until the product feels effortless.",
    visualBase: "./images/editorial/kyoto-lantern.jpg",
    alt: "Warm twilight pagoda along Kyoto lantern street",
  },
];
