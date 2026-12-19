import type { Metadata } from "next";
import PortfolioShell from "@/src/components/PortfolioShell";

export const metadata: Metadata = {
  title: "Skills — Dhanush V.",
  description: "Power levels across Applied AI, Clinical EdTech, Interactive WebGL, and Automation.",
};

export default function SkillsPage() {
  return <PortfolioShell initialRoom="studio" />;
}
