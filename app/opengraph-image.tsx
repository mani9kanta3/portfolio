import { OG_SIZE, ogCard } from "@/lib/og";

export const alt = "Manikanta Pudi, AI and full stack engineer. The demo is the easy part.";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({
    kicker: "AI & Full Stack Engineer",
    title: "The demo is the easy part.",
    line: "Manikanta Pudi. I build AI and full stack systems, then measure them honestly.",
    stats: [
      { value: "0/40", label: "Unsafe queries" },
      { value: "0.92", label: "Threshold accuracy" },
      { value: "118", label: "Tests, SQL agent" },
    ],
  });
}
