import type { Metadata } from "next";
import PortfolioShell from "@/src/components/PortfolioShell";

export const metadata: Metadata = {
  title: "Profile — Dhanush V.",
  description: "Character sheet, origin story, interactive Hideout desk, power stats, and hobbies.",
};

export default function ProfilePage() {
  return <PortfolioShell initialRoom="about" />;
}
