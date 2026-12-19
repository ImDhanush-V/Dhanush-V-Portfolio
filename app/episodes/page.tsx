import type { Metadata } from "next";
import PortfolioShell from "@/src/components/PortfolioShell";

export const metadata: Metadata = {
  title: "Projects — Dhanush V.",
  description: "Selected builds and shipped projects across medical EdTech, AI, quant finance, and telemetry.",
};

export default function EpisodesPage() {
  return <PortfolioShell initialRoom="gallery" />;
}
