import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LeadershipItem,
  ResearchItem,
} from "./types";

export const EXPERIENCE: ExperienceItem[] = [
  {
    id: "sjmc-tech-coord",
    role: "Technical Coordinator & Developer",
    organization: "St. John's Medical College",
    location: "Bengaluru",
    period: "July 1, 2024 – Present",
    bullets: [
      "Serves as an internal technology consultant for 6–7 third-party EdTech and health-tech platforms, translating technical evaluations into executive recommendations.",
      "Built GenMCQ AI (genmcqai.netlify.app) so doctors can upload Excel exams for step-by-step difficulty, discrimination, distractor, and reliability analysis.",
      "Wrote SQL queries and extraction pipelines aggregating 12+ metrics across 3 dashboards for 150+ students.",
      "Developed Python and Playwright scripts for Open edX and administrative automation, cutting manual verification by 40% and saving 15+ hours/week.",
      "Automated healthcare workflows including 500+ ABHA uploads and NABL lab report processing, reducing manual processing time by 30%.",
      "Executed Playwright E2E tests and K6 load tests for 150+ concurrent users, resolving two critical bottlenecks before deployment.",
    ],
  },
];

export const RESEARCH: ResearchItem[] = [
  {
    id: "elearning-sjmc",
    title: "E-Learning Readiness and Student Engagement Study",
    role: "Co-Principal Investigator",
    institution: "SJMC",
    period: "Jan 2025 – Present",
    details:
      "Designed a structured data collection and consent workflow for 150+ medical students; performed EDA using Cairn dashboards to surface engagement patterns and at-risk learner cohorts.",
  },
  {
    id: "cbme-rguhs",
    title: "From Reaction to Impact: A Multicentre Mixed-Methods Evaluation of CBME Outcomes in Karnataka",
    role: "Study Coordinator",
    institution: "RGUHS",
    period: "Feb 2025 – Present",
    details:
      "Coordinated longitudinal data collection across 12+ colleges (N = 300) and conducted SPSS analysis using the Kirkpatrick Model with hypothesis testing.",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    id: "msc-christ",
    degree: "Master of Science in Data Analytics",
    institution: "CHRIST (Deemed to be University), Bengaluru",
    period: "Jun 2025 – Present",
  },
  {
    id: "bsc-christ",
    degree: "Bachelor of Science in Computer Science, Mathematics & Electronics",
    institution: "CHRIST (Deemed to be University), Bengaluru",
    period: "Jun 2021 – May 2024",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: "google-ada",
    name: "Google Advanced Data Analytics — Google / Coursera",
    date: "Jun 2025",
  },
  {
    id: "aws-ccp",
    name: "AWS Certified Cloud Practitioner — Amazon Web Services",
    date: "Mar 2025",
  },
];

export const LEADERSHIP: LeadershipItem[] = [
  {
    id: "medex-icmr",
    title: "MEDEX National Competition (ICMR) — Digital Cell Representative",
    organization: "St. John's Medical College, Bengaluru",
    date: "Dec 2025",
    detail: "Represented St. John's IT Department at ICMR's national competition.",
  },
  {
    id: "hidevs-hackathon",
    title: "Christ College AI Agents Hackathon — 6th Place",
    organization: "HiDevs",
    date: "Jun 2026",
    detail: "Placed 6th among competing collegiate AI agent teams.",
  },
  {
    id: "basketball-captain",
    title: "Basketball Team Captain — CHRISPO Championship Win",
    organization: "CHRIST University, Bengaluru",
    date: "2024",
    detail: "Led team practice sessions and match strategy to win the CHRISPO inter-collegiate championship.",
  },
  {
    id: "peer-educator",
    title: "Peer Educator",
    organization: "Centre for Counselling and Health Services",
    date: "Jun 2024 – Mar 2025",
    detail: "Supported student counselling outreach and peer health workshops.",
  },
];
