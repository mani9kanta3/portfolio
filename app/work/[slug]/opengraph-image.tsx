import { OG_SIZE, ogCard } from "@/lib/og";
import { VISIBLE_PROJECTS, getProject } from "@/lib/projects";

export const alt = "Project case study by Manikanta Pudi";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = getProject(slug);
  if (!p) {
    return ogCard({ kicker: "Case study", title: "Not found", line: "", stats: [] });
  }
  return ogCard({
    kicker: p.kicker,
    title: p.title,
    line: p.summary.split(". ")[0] + ".",
    stats: p.cardMetrics.slice(0, 3).map((m) => ({ value: m.value, label: m.label })),
  });
}

export function generateStaticParams() {
  return VISIBLE_PROJECTS.map((p) => ({ slug: p.slug }));
}
