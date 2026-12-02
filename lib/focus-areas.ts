import type { Programme } from "@/lib/schema";

// ─────────────────────────────────────────────────────────────────────────────
// Programme → focus areas.
//
// Each programme carries a hand-written set of focus areas. Picking a programme
// in onboarding surfaces these as chips; the chosen ones then suggest target
// roles (step 2) and skills (step 3), and are saved on the profile as
// `user.focus_areas` so the question generator, skills sweeper, GitHub search
// and contact briefs can all use them.
//
// `skills` must use the exact labels from schema.json so step 3 can match them.
// ─────────────────────────────────────────────────────────────────────────────

export interface FocusArea {
  label: string;
  /** Target roles this area typically leads to */
  roles: string[];
  /** Skills (schema.json labels) worth having for this area */
  skills: string[];
  /** Search-friendly keywords for GitHub / job queries */
  keywords: string[];
}

export const MAX_FOCUS_AREAS = 6;

export const FOCUS_AREAS: Record<Programme, FocusArea[]> = {
  MITB_Analytics: [
    {
      label: "Business intelligence & dashboards",
      roles: ["Business Intelligence Analyst", "Data Analyst"],
      skills: ["SQL", "Power BI", "Tableau", "Excel", "Data Storytelling"],
      keywords: ["business intelligence", "dashboard"],
    },
    {
      label: "Data engineering & pipelines",
      roles: ["Data Engineer", "Analytics Engineer"],
      skills: ["SQL", "Python", "Spark", "dbt", "Cloud (AWS/GCP/Azure)", "Databases"],
      keywords: ["data engineering", "etl pipeline"],
    },
    {
      label: "Customer & marketing analytics",
      roles: ["Marketing Analyst", "Customer Insights Analyst"],
      skills: ["SQL", "Python", "Customer Analytics", "Tableau", "Data Storytelling"],
      keywords: ["customer analytics", "churn"],
    },
    {
      label: "Forecasting & statistical modelling",
      roles: ["Data Scientist", "Quantitative Analyst"],
      skills: ["Python", "R", "Machine Learning", "Scikit-learn", "Pandas"],
      keywords: ["forecasting", "time series"],
    },
    {
      label: "Operations & supply chain analytics",
      roles: ["Operations Analyst", "Supply Chain Analyst"],
      skills: ["Excel", "SQL", "Python", "Operations", "Project Management"],
      keywords: ["operations research", "supply chain"],
    },
    {
      label: "Financial & risk analytics",
      roles: ["Risk Analyst", "Financial Data Analyst"],
      skills: ["SQL", "Python", "Risk Management", "Financial Modelling", "Excel"],
      keywords: ["credit risk", "fraud detection"],
    },
  ],
  MITB_AI: [
    {
      label: "Machine learning engineering",
      roles: ["Machine Learning Engineer", "Data Scientist"],
      skills: ["Python", "Machine Learning", "Scikit-learn", "PyTorch", "MLOps", "Docker"],
      keywords: ["machine learning", "mlops"],
    },
    {
      label: "LLM applications & RAG",
      roles: ["AI Engineer", "LLM Application Developer"],
      skills: ["Python", "LLMs / Prompt Engineering", "RAG", "APIs / REST", "NLP"],
      keywords: ["llm", "rag"],
    },
    {
      label: "NLP & text analytics",
      roles: ["NLP Engineer", "Data Scientist"],
      skills: ["Python", "NLP", "Deep Learning", "PyTorch"],
      keywords: ["nlp", "text classification"],
    },
    {
      label: "Computer vision",
      roles: ["Computer Vision Engineer", "Machine Learning Engineer"],
      skills: ["Python", "Computer Vision", "Deep Learning", "PyTorch", "TensorFlow"],
      keywords: ["computer vision", "object detection"],
    },
    {
      label: "AI in financial services",
      roles: ["AI Solutions Analyst", "Quantitative Developer"],
      skills: ["Python", "Machine Learning", "Risk Management", "SQL"],
      keywords: ["fintech ai", "fraud detection"],
    },
    {
      label: "AI platforms & MLOps",
      roles: ["MLOps Engineer", "AI Platform Engineer"],
      skills: ["MLOps", "Docker", "Cloud (AWS/GCP/Azure)", "Git", "Python"],
      keywords: ["mlops", "model serving"],
    },
  ],
  MBAI: [
    {
      label: "AI product management",
      roles: ["AI Product Manager", "Product Manager"],
      skills: ["LLMs / Prompt Engineering", "Stakeholder Management", "Agile / Scrum", "Data Storytelling", "Strategy & Business Planning"],
      keywords: ["ai product", "product management"],
    },
    {
      label: "LLM applications & agents",
      roles: ["AI Solutions Engineer", "Applied AI Consultant"],
      skills: ["LLMs / Prompt Engineering", "RAG", "Python", "APIs / REST", "React / Next.js"],
      keywords: ["llm agents", "rag"],
    },
    {
      label: "AI strategy & transformation",
      roles: ["AI Strategy Consultant", "Digital Transformation Manager"],
      skills: ["Strategy & Business Planning", "Change Management", "Executive Communication", "Stakeholder Management"],
      keywords: ["ai strategy", "digital transformation"],
    },
    {
      label: "AI governance & responsible AI",
      roles: ["AI Governance Analyst", "Responsible AI Lead"],
      skills: ["Regulatory Compliance", "Risk Management", "Policy Analysis", "Research"],
      keywords: ["ai governance", "responsible ai"],
    },
    {
      label: "Business analytics & decision science",
      roles: ["Business Analyst", "Decision Scientist"],
      skills: ["SQL", "Python", "Machine Learning", "Data Storytelling", "Excel"],
      keywords: ["decision science", "business analytics"],
    },
    {
      label: "AI automation & operations",
      roles: ["Automation Lead", "AI Operations Manager"],
      skills: ["LLMs / Prompt Engineering", "APIs / REST", "Operations", "Project Management"],
      keywords: ["workflow automation", "ai agents"],
    },
  ],
  MSc_Finance: [
    {
      label: "Investment banking & M&A",
      roles: ["Investment Banking Analyst", "M&A Analyst"],
      skills: ["Financial Modelling", "Valuation", "Excel", "Accounting", "Client Facing"],
      keywords: ["financial modelling", "valuation"],
    },
    {
      label: "Asset & wealth management",
      roles: ["Investment Analyst", "Portfolio Analyst"],
      skills: ["Equity Research", "Fixed Income", "Bloomberg Terminal", "Valuation"],
      keywords: ["portfolio management", "asset allocation"],
    },
    {
      label: "Equity research",
      roles: ["Equity Research Analyst"],
      skills: ["Equity Research", "Valuation", "Financial Modelling", "Bloomberg Terminal", "Research"],
      keywords: ["equity research", "stock valuation"],
    },
    {
      label: "Risk management",
      roles: ["Risk Analyst", "Credit Analyst"],
      skills: ["Risk Management", "Derivatives", "Fixed Income", "Excel", "Python"],
      keywords: ["credit risk", "market risk"],
    },
    {
      label: "Corporate finance & treasury",
      roles: ["Corporate Finance Analyst", "Treasury Analyst"],
      skills: ["Financial Modelling", "Accounting", "Excel", "Stakeholder Management"],
      keywords: ["corporate finance", "treasury"],
    },
    {
      label: "Private equity & venture capital",
      roles: ["Private Equity Analyst", "Venture Capital Analyst"],
      skills: ["Valuation", "Financial Modelling", "Research", "Client Facing"],
      keywords: ["private equity", "lbo model"],
    },
  ],
  MSc_Accounting: [
    {
      label: "Audit & assurance",
      roles: ["Audit Associate", "Assurance Associate"],
      skills: ["Audit", "Accounting", "Excel", "Client Facing"],
      keywords: ["audit", "assurance"],
    },
    {
      label: "Financial reporting",
      roles: ["Financial Reporting Analyst", "Accountant"],
      skills: ["Accounting", "Excel", "Regulatory Compliance"],
      keywords: ["financial reporting", "ifrs"],
    },
    {
      label: "Tax advisory",
      roles: ["Tax Associate", "Tax Consultant"],
      skills: ["Accounting", "Regulatory Compliance", "Research", "Client Facing"],
      keywords: ["tax", "transfer pricing"],
    },
    {
      label: "Forensic accounting & compliance",
      roles: ["Forensic Accountant", "Compliance Analyst"],
      skills: ["Audit", "Regulatory Compliance", "Risk Management", "SQL"],
      keywords: ["forensic accounting", "anti money laundering"],
    },
    {
      label: "Management accounting & FP&A",
      roles: ["FP&A Analyst", "Management Accountant"],
      skills: ["Financial Modelling", "Accounting", "Excel", "Power BI"],
      keywords: ["fp&a", "budgeting"],
    },
    {
      label: "Accounting analytics",
      roles: ["Finance Data Analyst", "Audit Data Analyst"],
      skills: ["SQL", "Excel", "Power BI", "VBA", "Audit"],
      keywords: ["audit analytics", "finance automation"],
    },
  ],
  MSc_Marketing: [
    {
      label: "Digital & performance marketing",
      roles: ["Digital Marketing Manager", "Performance Marketing Specialist"],
      skills: ["Digital Marketing", "Customer Analytics", "Excel", "Data Storytelling"],
      keywords: ["digital marketing", "marketing attribution"],
    },
    {
      label: "Brand management",
      roles: ["Brand Manager", "Assistant Brand Manager"],
      skills: ["Brand Strategy", "Market Research", "Stakeholder Management", "Project Management"],
      keywords: ["brand strategy", "brand management"],
    },
    {
      label: "Marketing analytics",
      roles: ["Marketing Analyst", "Growth Analyst"],
      skills: ["Customer Analytics", "SQL", "Tableau", "Excel"],
      keywords: ["marketing analytics", "customer segmentation"],
    },
    {
      label: "Consumer insights & research",
      roles: ["Consumer Insights Manager", "Market Research Analyst"],
      skills: ["Market Research", "Research", "Data Storytelling", "Customer Analytics"],
      keywords: ["consumer insights", "survey analysis"],
    },
    {
      label: "Product marketing",
      roles: ["Product Marketing Manager"],
      skills: ["Brand Strategy", "Market Research", "Executive Communication", "Stakeholder Management"],
      keywords: ["product marketing", "go to market"],
    },
    {
      label: "CRM & customer experience",
      roles: ["CRM Manager", "Customer Experience Manager"],
      skills: ["Customer Analytics", "Digital Marketing", "SQL", "Project Management"],
      keywords: ["crm", "customer lifetime value"],
    },
  ],
  MSc_Management: [
    {
      label: "Strategy consulting",
      roles: ["Management Consultant", "Strategy Analyst"],
      skills: ["Strategy & Business Planning", "Excel", "Executive Communication", "Client Facing", "Research"],
      keywords: ["strategy consulting", "case interview"],
    },
    {
      label: "Operations & process improvement",
      roles: ["Operations Manager", "Business Operations Analyst"],
      skills: ["Operations", "Project Management", "Excel", "Agile / Scrum"],
      keywords: ["operations management", "process improvement"],
    },
    {
      label: "Business development",
      roles: ["Business Development Manager", "Partnerships Manager"],
      skills: ["Client Facing", "Stakeholder Management", "Market Research", "Strategy & Business Planning"],
      keywords: ["business development", "partnerships"],
    },
    {
      label: "Project & programme management",
      roles: ["Project Manager", "Programme Manager"],
      skills: ["Project Management", "Agile / Scrum", "Stakeholder Management", "Team Leadership"],
      keywords: ["project management", "agile"],
    },
    {
      label: "Entrepreneurship & venture building",
      roles: ["Venture Builder", "Founder's Associate"],
      skills: ["Strategy & Business Planning", "Market Research", "Financial Modelling", "Team Leadership"],
      keywords: ["startup", "venture building"],
    },
    {
      label: "Sustainability & ESG",
      roles: ["Sustainability Analyst", "ESG Consultant"],
      skills: ["Research", "Regulatory Compliance", "Policy Analysis", "Data Storytelling"],
      keywords: ["esg", "sustainability reporting"],
    },
  ],
  MSc_Economics: [
    {
      label: "Economic research & policy",
      roles: ["Economist", "Policy Analyst"],
      skills: ["Econometrics", "Policy Analysis", "R", "Research"],
      keywords: ["economic research", "policy analysis"],
    },
    {
      label: "Applied econometrics",
      roles: ["Econometrician", "Quantitative Researcher"],
      skills: ["Econometrics", "R", "Python", "Research"],
      keywords: ["econometrics", "causal inference"],
    },
    {
      label: "Macro & financial markets",
      roles: ["Macro Analyst", "Market Economist"],
      skills: ["Econometrics", "Fixed Income", "Bloomberg Terminal", "Research"],
      keywords: ["macroeconomics", "monetary policy"],
    },
    {
      label: "Economic consulting",
      roles: ["Economic Consultant", "Competition Economist"],
      skills: ["Econometrics", "Excel", "Client Facing", "Executive Communication"],
      keywords: ["economic consulting", "competition economics"],
    },
    {
      label: "Data analysis & forecasting",
      roles: ["Data Analyst", "Forecasting Analyst"],
      skills: ["Python", "R", "SQL", "Econometrics", "Data Storytelling"],
      keywords: ["forecasting", "time series"],
    },
    {
      label: "Development & public sector economics",
      roles: ["Research Analyst", "Public Sector Economist"],
      skills: ["Policy Analysis", "Econometrics", "Research", "Stakeholder Management"],
      keywords: ["development economics", "impact evaluation"],
    },
  ],
  MSc_Computational_Finance: [
    {
      label: "Quantitative research",
      roles: ["Quantitative Researcher", "Quantitative Analyst"],
      skills: ["Python", "C++", "Derivatives", "Machine Learning", "NumPy"],
      keywords: ["quantitative finance", "factor models"],
    },
    {
      label: "Algorithmic trading",
      roles: ["Quantitative Trader", "Algo Trading Developer"],
      skills: ["Python", "C++", "Derivatives", "Pandas"],
      keywords: ["algorithmic trading", "backtesting"],
    },
    {
      label: "Derivatives pricing",
      roles: ["Derivatives Quant", "Structurer"],
      skills: ["Derivatives", "Fixed Income", "Python", "C++"],
      keywords: ["option pricing", "monte carlo"],
    },
    {
      label: "Risk modelling",
      roles: ["Quantitative Risk Analyst", "Model Validation Analyst"],
      skills: ["Risk Management", "Python", "R", "Derivatives"],
      keywords: ["value at risk", "risk models"],
    },
    {
      label: "Portfolio optimisation",
      roles: ["Portfolio Quant", "Investment Strategist"],
      skills: ["Python", "Fixed Income", "Equity Research", "NumPy"],
      keywords: ["portfolio optimization", "asset allocation"],
    },
    {
      label: "Machine learning in finance",
      roles: ["Quantitative Developer", "Financial Data Scientist"],
      skills: ["Machine Learning", "Python", "Pandas", "Scikit-learn"],
      keywords: ["machine learning finance", "alternative data"],
    },
  ],
  LLM: [
    {
      label: "Corporate & commercial law",
      roles: ["Corporate Associate", "In-house Counsel"],
      skills: ["Contract Drafting", "Legal Research", "Client Facing", "Stakeholder Management"],
      keywords: ["corporate law", "contracts"],
    },
    {
      label: "Banking & finance law",
      roles: ["Banking & Finance Associate", "Legal Counsel (Financial Services)"],
      skills: ["Legal Research", "Contract Drafting", "Regulatory Compliance"],
      keywords: ["banking law", "financial regulation"],
    },
    {
      label: "Dispute resolution & arbitration",
      roles: ["Disputes Associate", "Arbitration Associate"],
      skills: ["Legal Research", "Executive Communication", "Research"],
      keywords: ["arbitration", "litigation"],
    },
    {
      label: "Technology, data & AI law",
      roles: ["Technology Counsel", "Data Protection Officer"],
      skills: ["Regulatory Compliance", "Legal Research", "Policy Analysis", "LLMs / Prompt Engineering"],
      keywords: ["data protection", "ai regulation"],
    },
    {
      label: "Regulatory & compliance",
      roles: ["Compliance Counsel", "Regulatory Affairs Manager"],
      skills: ["Regulatory Compliance", "Risk Management", "Legal Research"],
      keywords: ["compliance", "regulatory"],
    },
    {
      label: "Cross-border & international business law",
      roles: ["International Trade Counsel", "Cross-border Transactions Associate"],
      skills: ["Contract Drafting", "Legal Research", "Client Facing"],
      keywords: ["international trade law", "cross border"],
    },
  ],
  MSc_OBHR: [
    {
      label: "Talent acquisition",
      roles: ["Talent Acquisition Partner", "Recruiter"],
      skills: ["Talent Acquisition", "Stakeholder Management", "Client Facing"],
      keywords: ["talent acquisition", "recruiting"],
    },
    {
      label: "People analytics",
      roles: ["People Analytics Analyst", "HR Data Analyst"],
      skills: ["People Analytics", "Excel", "SQL", "Tableau", "Data Storytelling"],
      keywords: ["people analytics", "hr analytics"],
    },
    {
      label: "Learning & development",
      roles: ["Learning & Development Specialist", "Talent Development Manager"],
      skills: ["Organisational Development", "Project Management", "Team Leadership"],
      keywords: ["learning and development", "training"],
    },
    {
      label: "Organisational development & change",
      roles: ["Organisational Development Consultant", "Change Manager"],
      skills: ["Organisational Development", "Change Management", "Stakeholder Management", "Executive Communication"],
      keywords: ["organisational development", "change management"],
    },
    {
      label: "HR business partnering",
      roles: ["HR Business Partner", "HR Generalist"],
      skills: ["Stakeholder Management", "Talent Acquisition", "Change Management", "Regulatory Compliance"],
      keywords: ["hr business partner", "employee relations"],
    },
    {
      label: "Compensation & rewards",
      roles: ["Compensation & Benefits Analyst", "Total Rewards Specialist"],
      skills: ["People Analytics", "Excel", "Regulatory Compliance"],
      keywords: ["compensation", "total rewards"],
    },
  ],
};

// ── Lookups ───────────────────────────────────────────────────────────────────

export function focusAreasFor(programme: string | undefined): FocusArea[] {
  if (!programme) return [];
  return FOCUS_AREAS[programme as Programme] ?? [];
}

function pickedAreas(programme: string | undefined, picked: readonly string[]): FocusArea[] {
  const set = new Set(picked);
  return focusAreasFor(programme).filter((a) => set.has(a.label));
}

function unique(values: string[]): string[] {
  return [...new Set(values)];
}

/**
 * Roles suggested by the picked focus areas. With nothing picked, falls back to
 * the first role of every area in the programme so step 2 is never empty.
 */
export function suggestedRoles(
  programme: string | undefined,
  picked: readonly string[],
): string[] {
  const areas = pickedAreas(programme, picked);
  if (areas.length > 0) return unique(areas.flatMap((a) => a.roles)).slice(0, 8);
  return unique(focusAreasFor(programme).map((a) => a.roles[0])).slice(0, 8);
}

/** Skills suggested by the picked focus areas (empty when nothing is picked). */
export function suggestedSkills(
  programme: string | undefined,
  picked: readonly string[],
): string[] {
  return unique(pickedAreas(programme, picked).flatMap((a) => a.skills));
}

/** Search keywords for the picked focus areas, most specific first. */
export function focusKeywords(
  programme: string | undefined,
  picked: readonly string[],
): string[] {
  return unique(pickedAreas(programme, picked).flatMap((a) => a.keywords));
}
