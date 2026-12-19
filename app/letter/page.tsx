import type { Metadata } from "next";
import PortfolioShell from "@/src/components/PortfolioShell";

export const metadata: Metadata = {
  title: "Letter — Dhanush V.",
  description: "Some stories start with a hello — contact Dhanush V.",
};

export default function LetterPage() {
  return <PortfolioShell initialRoom="contact" />;
}
