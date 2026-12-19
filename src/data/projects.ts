import type { ProjectItem } from "./types";

export const PROJECTS: ProjectItem[] = [
  {
    id: "genmcq-ai",
    num: "01",
    year: "2025",
    title: "GenMCQ AI",
    domain: "Healthcare EdTech · St. John's Medical College",
    role: "Lead Full-Stack Developer",
    client: "St. John's Medical College, Bengaluru",
    services: "Psychometric Analytics · Browser Web App",
    shortDescription:
      "Browser-based diagnostic suite for medical faculty to analyse Excel MCQ exams — outputting difficulty index, discrimination, distractor efficiency, and reliability step by step.",
    problem:
      "Medical faculty had to audit MCQ exam validity manually in spreadsheets without transparent step-by-step calculations for difficulty, discrimination, and distractor efficiency.",
    solution:
      "Built a zero-install browser diagnostic application where doctors upload an Excel exam sheet and receive complete psychometric item analysis with every calculation shown step by step.",
    technologies: ["Excel Parsing", "Psychometrics", "Difficulty Index", "Reliability", "Web App"],
    liveDemoUrl: "https://genmcqai.netlify.app/",
    githubUrl: null,
    previewImage: "./images/wallpapers/wp-monorail.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
  {
    id: "chefnet",
    num: "02",
    year: "2025",
    title: "ChefNet",
    domain: "Multimodal AI Platform · Gemini 2.5 Flash",
    role: "Solo AI & Backend Developer",
    client: "Personal Applied AI Product",
    services: "Multimodal Vision · REST API · Firebase",
    shortDescription:
      "Full-stack web application using Google Gemini 2.5 Flash for real-time food image classification, macro-nutritional breakdown, and structured recipe generation on Render.",
    problem:
      "Turning unstructured meal photographs into reliable nutritional breakdowns and actionable recipes requires low-latency multimodal APIs backed by secure session auth.",
    solution:
      "Designed RESTful APIs with Flask and Google Gemini 2.5 Flash for real-time image ingestion and inference, integrated Firebase Authentication, and deployed on Render with environment-based config.",
    technologies: ["Python", "Gemini 2.5 Flash", "Flask", "REST APIs", "Firebase"],
    liveDemoUrl: "https://chefnet.onrender.com",
    githubUrl: null,
    previewImage: "./images/wallpapers/wp-sakura-bridge.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
  {
    id: "sip-wise",
    num: "03",
    year: "2025",
    title: "SIP-Wise",
    domain: "Portfolio Optimization · Quant Simulation",
    role: "Quant & Full-Stack Engineer",
    client: "Personal FinTech Platform",
    services: "FastAPI · React · SciPy · NumPy",
    shortDescription:
      "End-to-end investment planner pairing decoupled FastAPI & React with Markowitz mean-variance optimization and 1,000+ NumPy Monte Carlo return paths.",
    problem:
      "Single-point SIP return projections hide downside risk across Indian mutual fund categories and fail to show true goal-achievement probability.",
    solution:
      "Built a decoupled FastAPI and React platform with SciPy Markowitz optimization from user risk profiles and NumPy Monte Carlo simulation across 1,000+ return paths.",
    technologies: ["FastAPI", "React", "MongoDB", "SciPy", "NumPy"],
    liveDemoUrl: null,
    githubUrl: "https://github.com/ImDhanush-V/SIP-Wise",
    previewImage: "./images/wallpapers/wp-coastal-train.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
  {
    id: "smog-dog",
    num: "04",
    year: "2024",
    title: "SMOG Dog",
    domain: "IoT Air Quality Monitor · Embedded & Telemetry",
    role: "Embedded & Telemetry Developer",
    client: "Environmental IoT Sensor Node",
    services: "Arduino C++ · ThingSpeak · Telemetry",
    shortDescription:
      "Arduino environmental sensor calibrated to 95% accuracy on PM2.5 and CO detection, wired cleanly into ThingSpeak dashboards for live remote telemetry.",
    problem:
      "Micro-environment PM2.5 and CO spikes require calibrated hardware sensing paired with accessible real-time cloud dashboards.",
    solution:
      "Engineered an Arduino and C++ sensor node tuned to 95% PM2.5 and CO detection accuracy and wired telemetry streams into ThingSpeak for live monitoring.",
    technologies: ["Arduino", "C++", "ThingSpeak", "PM2.5 & CO", "Real-Time Telemetry"],
    liveDemoUrl: null,
    githubUrl: "https://github.com/ImDhanush-V/Smog-DOG",
    previewImage: "./images/wallpapers/wp-lightning-ronin.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
  {
    id: "sjmc-edx-automation",
    num: "05",
    year: "2025",
    title: "SJMC Automation",
    domain: "Healthcare & EdTech Pipelines · SQL & Playwright",
    role: "Technical Coordinator & Developer",
    client: "St. John's Medical College",
    services: "SQL Dashboards · Playwright · K6 Load Tests",
    shortDescription:
      "Automated Open edX, 500+ ABHA clinical uploads, and 12+ SQL cohort metrics across 3 executive dashboards — cutting manual verification effort by 40%.",
    problem:
      "Manual exam verification, fragmented platform metrics, and unverified load bottlenecks slowed clinical administration across 150+ concurrent medical learners.",
    solution:
      "Engineered Python + Playwright automation cutting 15+ hrs/week of manual work, SQL extraction pipelines, and K6 stress-test suites before production rollout.",
    technologies: ["Python", "SQL", "Playwright", "K6 Load Test", "Open edX"],
    liveDemoUrl: null,
    githubUrl: null,
    privateNote: "Internal St. John's Medical College institutional work — source code and live portal are private.",
    resumeHighlights: [
      "Consulted as internal technology lead for 6–7 third-party EdTech & health-tech platforms, translating evaluations into executive recommendations.",
      "Built SQL extraction pipelines aggregating 12+ metrics across 3 administrative dashboards covering 150+ medical students.",
      "Developed Python & Playwright scripts for Open edX and administrative verification — cutting manual effort by 40% (15+ hrs/week saved).",
      "Automated 500+ ABHA uploads and NABL lab report processing workflows, reducing manual processing time by 30%.",
      "Executed Playwright E2E and K6 load tests for 150+ concurrent users, resolving 2 critical performance bottlenecks before deployment.",
    ],
    previewImage: "./images/editorial/workspace-code.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
  {
    id: "rguhs-cbme-research",
    num: "06",
    year: "2025",
    title: "CBME Multicentre Study",
    domain: "Biostatistics & Clinical Research · RGUHS (N = 300)",
    role: "Study Coordinator & Data Analyst",
    client: "RGUHS Multicentre Consortium",
    services: "Statistical Hypothesis Testing · SPSS · EDA",
    shortDescription:
      "Longitudinal mixed-methods evaluation across 12+ Karnataka medical colleges (N = 300) modeling Kirkpatrick education impact with SPSS and Cairn EDA.",
    problem:
      "Evaluating Competency-Based Medical Education (CBME) outcomes across 12+ decentralized institutions required strict consent workflows and multi-level variance testing.",
    solution:
      "Coordinated longitudinal data collection across 12+ colleges (N = 300), built structured Cairn EDA dashboards, and ran hypothesis testing across Kirkpatrick outcome tiers.",
    technologies: ["SPSS", "Cairn EDA", "Hypothesis Testing", "Study Operations", "Clinical Data"],
    liveDemoUrl: null,
    githubUrl: null,
    privateNote: "Academic multicentre clinical research study — raw participant datasets remain confidential.",
    resumeHighlights: [
      "Study Title: From Reaction to Impact — A Multicentre Mixed-Methods Evaluation of CBME Outcomes in Karnataka (RGUHS).",
      "Coordinated longitudinal survey & outcome collection across 12+ medical colleges with N = 300 participants.",
      "Conducted statistical modeling and hypothesis testing in SPSS mapped across the Kirkpatrick evaluation tiers.",
      "Paired with SJMC E-Learning Readiness Study (Co-PI, 150+ students) using structured consent workflows and Cairn EDA dashboards.",
    ],
    previewImage: "./images/editorial/process-understand.jpg",
    isConceptPlaceholder: false,
    status: "Live",
  },
];
