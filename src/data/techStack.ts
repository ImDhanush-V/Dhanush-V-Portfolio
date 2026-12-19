import type { SkillGroup, TechStackItem } from "./types";

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "programming",
    category: "Programming",
    items: ["Python", "SQL", "JavaScript", "C++"],
  },
  {
    id: "data-ml",
    category: "Data & ML",
    items: ["Pandas", "NumPy", "Scikit-learn", "TensorFlow", "Keras", "SciPy", "Tableau"],
  },
  {
    id: "analytics",
    category: "Analytics",
    items: ["EDA", "Statistical Analysis", "Hypothesis Testing", "Regression", "Time-Series Analysis"],
  },
  {
    id: "backend-deployment",
    category: "Backend & Deployment",
    items: ["FastAPI", "Flask", "REST APIs", "Docker"],
  },
  {
    id: "data-infrastructure",
    category: "Data & Infrastructure",
    items: ["MySQL", "MongoDB", "Firebase", "Git"],
  },
  {
    id: "automation-testing",
    category: "Automation & Testing",
    items: ["Playwright", "K6", "Postman"],
  },
];

export const TECH_STACK: TechStackItem[] = [
  { id: "python", label: "Python", category: "Programming & Data" },
  { id: "sql", label: "SQL", category: "Data Pipelines" },
  { id: "javascript", label: "JavaScript", category: "Web Engineering" },
  { id: "cpp", label: "C++", category: "Embedded & IoT" },
  { id: "pandas", label: "Pandas / NumPy", category: "Data & Simulation" },
  { id: "sklearn", label: "Scikit-learn / TF", category: "ML & Modeling" },
  { id: "fastapi", label: "FastAPI / Flask", category: "Backend APIs" },
  { id: "playwright", label: "Playwright", category: "E2E & Automation" },
  { id: "k6", label: "K6 & Postman", category: "Load & API Testing" },
  { id: "docker", label: "Docker", category: "Deployment" },
  { id: "mongodb", label: "MySQL / MongoDB", category: "Databases" },
  { id: "firebase", label: "Firebase", category: "Auth & Cloud" },
];
