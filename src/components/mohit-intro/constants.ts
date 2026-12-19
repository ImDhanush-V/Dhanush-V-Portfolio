import * as THREE from "three";

export interface WorkTimelinePoint {
  point: THREE.Vector3;
  year: string;
  title: string;
  subtitle: string;
  position: "left" | "right";
}

export const INTRO_WORK_TIMELINE: WorkTimelinePoint[] = [
  {
    point: new THREE.Vector3(0, 0, 0),
    year: "2021–2024",
    title: "CHRIST University",
    subtitle: "BSc CS, Maths & Electronics",
    position: "right",
  },
  {
    point: new THREE.Vector3(-4, -4, -3),
    year: "2025",
    title: "CHRIST University",
    subtitle: "MSc Data Analytics",
    position: "left",
  },
  {
    point: new THREE.Vector3(-3, -1, -6),
    year: "2025",
    title: "St. John's Medical",
    subtitle: "Technical Coordinator & Dev",
    position: "left",
  },
  {
    point: new THREE.Vector3(0, -1, -10),
    year: "2025–2026",
    title: "SJMC & RGUHS",
    subtitle: "Co-PI & Study Coordinator",
    position: "left",
  },
  {
    point: new THREE.Vector3(1, 1, -12),
    year: "Present",
    title: "Building...",
    subtitle: "Creative & Data Systems",
    position: "right",
  },
];

export interface IntroProject {
  title: string;
  date: string;
  subtext: string;
  url?: string;
  featured?: boolean;
}

export const INTRO_PROJECTS: IntroProject[] = [
  {
    title: "MCQ Insight",
    date: "Live Tool",
    subtext:
      "Browser tool where doctors upload an exam in Excel and get transparent psychometric item diagnostics.",
    url: "https://mcqinsight.netlify.app",
    featured: true,
  },
  {
    title: "ChefNet",
    date: "AI / Full-Stack",
    subtext:
      "Food image classification, nutrition analysis and recipes powered by Gemini 2.5 Flash & Flask.",
    url: "https://chefnet.onrender.com",
  },
  {
    title: "SIP-Wise",
    date: "Quant Finance",
    subtext:
      "Markowitz mean-variance portfolio optimizer across Indian mutual funds with 1,000+ Monte Carlo paths.",
    url: "https://github.com/ImDhanush-V/SIP-Wise",
    featured: true,
  },
  {
    title: "SMOG Dog",
    date: "IoT Telemetry",
    subtext:
      "IoT air quality monitor achieving 95% accuracy in PM2.5 and CO detection with cloud telemetry.",
    url: "https://github.com/ImDhanush-V/Smog-DOG",
  },
  {
    title: "CBME Evaluation",
    date: "Research",
    subtext:
      "Multicentre mixed-methods Kirkpatrick evaluation across 12+ medical colleges in Karnataka (N=300).",
  },
  {
    title: "Open edX Automation",
    date: "SJMC",
    subtext:
      "Python & Playwright workflows automating 500+ ABHA uploads and saving 15+ hours per week.",
  },
];
