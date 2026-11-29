/**
 * Profile data shared by the home page, the command palette and the terminal,
 * so the three can never disagree about a date or a skill.
 */
import type { Source } from "./projects";

export const CONTACT = {
  name: "Manikanta Pudi",
  email: "pudimanikanta3@gmail.com",
  phone: "+91 99595 40601",
  phoneHref: "tel:+919959540601",
  city: "Hyderabad, Telangana",
  github: "https://github.com/Mani9kanta3",
  linkedin: "https://www.linkedin.com/in/manikanta3/",
  site: "https://manikanta.tech",
};

export const RESUMES = [
  { key: "ai", label: "AI / ML Engineer", href: "/resume/ManikantaPudi_AI_ML_Engineer_Resume.pdf" },
  { key: "software", label: "Software Engineer", href: "/resume/ManikantaPudi_Software_Engineer_Resume.pdf" },
] as const;

export type HeadlineStat = {
  value: string;
  suffix?: string;
  label: string;
  accent?: boolean;
  source: Source;
};

export const HEADLINE_STATS: HeadlineStat[] = [
  {
    value: "0",
    suffix: "/40",
    label: "Unsafe queries executed",
    accent: true,
    source: {
      label: "SQL Analyst Agent, 40-question evaluation",
      href: "https://github.com/mani9kanta3/sql-agent#evaluation-results",
      note: "Enforced by a SELECT-only credential and a parser, not by the prompt.",
    },
  },
  {
    value: "0.92",
    label: "Threshold accuracy, up from 0.83",
    source: {
      label: "Scholarship Assistant eval runs 1 and 3, 26 Aug 2026",
      href: "https://scholarship-api-ffzu.onrender.com/api/eval/latest",
      note: "Naive retrieval 0.833, filter-first hybrid 0.917, on 12 threshold questions.",
    },
  },
  {
    value: "0.97",
    suffix: "+",
    label: "R², suitability model",
    source: {
      label: "EcoPackAI, Infosys Springboard internship",
      href: "https://github.com/mani9kanta3/EcoPackAI-AI-Powered-Sustainable-Packaging-Recommendation-System",
    },
  },
  {
    value: "6.7M",
    suffix: "+",
    label: "Records analysed",
    source: {
      label: "Techmatrics Solution internship",
      note: "Company data, so this one is not publicly verifiable.",
    },
  },
];

export const EXPERIENCE = [
  {
    dates: "Dec 2025 — Feb 2026",
    location: "Remote, India",
    role: "Data Science Intern",
    company: "Infosys Springboard",
    tools: ["Python", "scikit-learn", "XGBoost", "Flask", "PostgreSQL", "Render"],
    bullets: [
      "Built an AI packaging recommendation engine across 25 materials and 13 categories, returning ranked suitability, cost and CO₂ predictions in real time.",
      "Trained Random Forest and XGBoost on 2,275 samples with 15 engineered features, reaching 0.97+ R² suitability and 0.98+ R² CO₂ estimation.",
      "Served the models through a Flask REST API with joblib model loading, deployed on Render with managed PostgreSQL.",
    ],
  },
  {
    dates: "Jan 2025 — Jun 2025",
    location: "Hyderabad, India",
    role: "Data Analyst Intern",
    company: "Techmatrics Solution",
    tools: ["Python", "Pandas", "SQL", "PostgreSQL", "Tableau"],
    bullets: [
      "Analysed 6.7M+ retail transactions and showed that 20% discounting cut net revenue despite higher volume, and delivered that as a pricing recommendation.",
      "Wrote multi-table JOINs, CTEs and window functions against PostgreSQL, cutting query time and removing manual prep from recurring reports.",
      "Built Tableau dashboards on revenue by category, customer segment and region, plus reusable Python cleaning and validation functions.",
    ],
  },
];

export const STACK: { group: string; items: string[] }[] = [
  { group: "Languages & core", items: ["Python", "SQL", "JavaScript", "Data Structures & Algorithms", "OOP", "REST API design", "System design basics", "Statistics & probability"] },
  { group: "AI & LLM", items: ["LangChain", "LangGraph", "MCP", "Google Gemini", "Groq", "ChromaDB", "Langfuse", "RAGAS", "Hybrid retrieval", "Cross-encoder reranking", "Retrieval evaluation"] },
  { group: "ML & data", items: ["PyTorch", "scikit-learn", "XGBoost", "Pandas", "NumPy", "Feature engineering", "Tableau"] },
  { group: "Backend", items: ["Django", "Django REST Framework", "FastAPI", "Flask", "JWT auth", "Pydantic", "Uvicorn", "Middleware & rate limiting", "Transactions & row locking", "Pytest"] },
  { group: "Front end", items: ["HTML5", "CSS3", "React", "Vite", "Next.js", "TypeScript", "Tailwind CSS", "Bootstrap", "Responsive layouts", "Streamlit"] },
  { group: "Databases", items: ["PostgreSQL", "MySQL", "SQLAlchemy ORM", "Schema design", "Query optimisation", "ChromaDB"] },
  { group: "DevOps & cloud", items: ["Docker", "Docker Compose", "Git", "GitHub Actions", "CI/CD", "Google Cloud Run", "Render", "Vercel", "Linux"] },
];

export const CREDENTIALS = [
  {
    title: "Full Stack Python Development",
    detail: "Codegnan, certification in progress",
    date: "Since Jun 2026",
  },
  {
    title: "Off-Road Terrain Identification using YOLOv8",
    detail: "Journal of Electrical Systems, publication",
    date: "Dec 2023",
  },
  {
    title: "NextLeap Data Analyst Fellowship",
    detail: "Top Fellow recognition",
    date: "Jul 2025",
  },
  {
    title: "SQL (Intermediate)",
    detail: "HackerRank certification",
    date: "Mar 2025",
  },
];

export const ABOUT = {
  heading: "I care about the number after the demo.",
  paragraphs: [
    "A system that answers well in a notebook and drifts in production is not finished. So I build the evaluation before the feature: 40 hand-written questions for the scholarship assistant, scored against a naive baseline, and a grader for the SQL agent that compares result sets rather than query text, so a different but correct query still counts as correct.",
    "Six months of paid analyst work taught me the other half: the model is only as useful as the question it answers. Before that, a YOLOv8 terrain-identification paper and a traffic-sign detector at 92% accuracy. Now: Hyderabad, and open to AI and full stack engineering roles.",
  ],
};
