import { AIRBUS_GEO_EXPLORE_URL, authorLink, externalLink } from "./links.ts";

/** Inline HTML rendered with set:html. Only fields typed with it may hold markup. */
export type TimelineHtml = string;

export interface TimelineItem {
  year: string;
  title: string;
  subtitle?: string;
  description?: string;
  descriptionHtml?: TimelineHtml;
  body?: TimelineHtml;
  details?: TimelineHtml[];
  detailsClass?: string;
  location?: string;
  link?: string;
}

const NOE_SCHOLAR_URL = "https://scholar.google.com/citations?user=NOvshPMAAAAJ&amp;hl=en";
const NOE_AUTHOR_LINK = authorLink(NOE_SCHOLAR_URL, "Noe Y. Flandre");
const PHILIPPE_SCHOLAR_URL = "https://scholar.google.com/citations?user=7YilOHoAAAAJ&amp;hl=en";
const PHILIPPE_AUTHOR_LINK = authorLink(PHILIPPE_SCHOLAR_URL, "Philippe J. Giabbanelli");
const ALEXANDER_SCHOLAR_URL = "https://scholar.google.com/citations?user=LqrUey4AAAAJ&amp;hl=en";
const ALEXANDER_AUTHOR_LINK = authorLink(ALEXANDER_SCHOLAR_URL, "Alexander Nwala");
const GERARD_SCHOLAR_URL = "https://scholar.google.com/citations?user=RMhmwNQAAAAJ&amp;hl=fr";
const DIEGO_AUTHOR_LINK = authorLink(
  "https://scholar.google.com/citations?user=IUqydU0AAAAJ&amp;hl=en",
  "Diego Marcos"
);
const ROBERTO_AUTHOR_LINK = authorLink(
  "https://scholar.google.com/citations?user=GWACYGoAAAAJ&amp;hl=it",
  "Roberto Interdonato"
);
const ANANTHU_AUTHOR_LINK = authorLink(
  "https://scholar.google.com/citations?user=fQvQIsUAAAAJ",
  "Ananthu Aniraj"
);
const HUGO_AUTHOR_LINK = authorLink(
  "https://www.linkedin.com/in/hugordet/",
  "Hugo Riffaud de Turckheim"
);
const SARA_AUTHOR_LINK = authorLink(
  "https://scholar.google.com/citations?user=Hbr4c10AAAAJ&amp;hl=en",
  "Sara Beery"
);
const SYLVAIN_AUTHOR_LINK = authorLink(
  "https://scholar.google.com/citations?user=lNk1tooAAAAJ",
  "Sylvain Lobry"
);
const HICSS_ACCEPTED = `<strong>${NOE_AUTHOR_LINK}</strong>, ${PHILIPPE_AUTHOR_LINK} · Accepted for HICSS-60. It will be presented during the conference (5–8 January 2027).`;

export const CAREER_TIMELINE_EXPERIENCE: TimelineItem[] = [
  {
    year: "Apr 2026 — Present",
    title: "AI Research Engineer",
    subtitle: "Inria",
    location: "Montpellier, Occitanie, France",
    description:
      "Conducting research on LLM-based geoparsing to link unstructured text to geographic locations and footprints",
    link: "https://geo-reset.sylvainlobry.com/",
    body: `Working on the ${externalLink("https://geo-reset.sylvainlobry.com/", "GEO-ReSeT")} project.`,
    details: [
      `Supervisors: ${DIEGO_AUTHOR_LINK}, ${ROBERTO_AUTHOR_LINK}`,
      "Team: EVERGREEN (Earth obserVation and machine lEarning foR aGRo-Environmental challENges)",
    ],
  },
  {
    year: "Dec 2025 — Apr 2026",
    title: "Independent Researcher",
    location: "India",
    description: "Agentic AI workflows and LLM applications",
    body: `Following graduation, I pursued independent research focusing on agentic AI workflows and the application of LLMs to both agent-based models and conceptual modeling (${externalLink("https://arxiv.org/abs/2606.21565", "example project")}).`,
  },
  {
    year: "Jun 2025 — Nov 2025",
    title: "AI Engineer Intern",
    subtitle: "Airbus Defence and Space",
    location: "Toulouse, France",
    description: "Fine-tuning of Vision-Language Models on Satellite Images",
    link: AIRBUS_GEO_EXPLORE_URL,
    body: `Under the supervision of ${authorLink("https://www.linkedin.com/in/fahdbenatia/", "Fahd Benatia")}, I conducted research on the underlying AI model of ${externalLink(AIRBUS_GEO_EXPLORE_URL, "Airbus Geo Explore")}. I conducted a literature review of state-of-the-art fine-tuning techniques for VLMs in remote sensing, I built a benchmark suite to compare models and training strategies, and implemented end-to-end fine-tuning pipelines on Google Cloud Platform.`,
  },
  {
    year: "Aug 2024",
    title: "Research Intern (LLMs & Simulation)",
    subtitle: "VMASC",
    location: "Suffolk, VA, USA",
    description: "Applied LLMs to simulation and decision-making",
    body: `Advised by ${PHILIPPE_AUTHOR_LINK}, my research focused on making complex Agent-Based Models interpretable for non-technical decision-makers. I built an end-to-end framework that parses NetLogo simulation metrics, and uses GPT-4o and Claude 3.5 Sonnet to analyze data trends, and condenses the text using both extractive and abstractive summarization. The resulting explanations were validated through comprehensive automated scoring and structured human evaluations.`,
  },
  {
    year: "May 2024 — Jul 2024",
    title: "Research Intern (LLMs)",
    subtitle: "Miami University",
    location: "Oxford, OH, USA",
    description: "LLMs for conceptual modeling and multimodal evaluation",
    body: `I studied how LLMs can be integrated with simulation and conceptual modeling. ${authorLink(PHILIPPE_SCHOLAR_URL, "Philippe Giabbanelli")} was my supervisor. My contributions included testing LLMs on multimodal graduate-level exams using both text and slide decks, merging complex causal maps using LLMs, and studying prompt engineering and style transfer to translate agent-based models into empathetic stories.`,
  },
  {
    year: "Jan 2024 — May 2024",
    title: "AI Research Engineer Intern",
    subtitle: "EuroMov",
    location: "Alès, Occitanie, France",
    description: "Generative AI applied to artistic movement analysis",
    body: `Supervised by ${authorLink(GERARD_SCHOLAR_URL, "Gérard Dray")}, I studied the intersection of diffusion models and art by generating digital artwork from human movement data.`,
  },
  {
    year: "Nov 2023 — Dec 2023",
    title: "Data Analyst Intern",
    subtitle: "Centre Hospitalier de Thuir",
    location: "Thuir, Occitanie, France",
    description: "BI dashboards to modernize hospital data reporting",
    body: `I modernized hospital data reporting under the supervision of ${authorLink("https://www.linkedin.com/in/cl%C3%A9ment-naudy-7270b114a/", "Clément Naudy")}, by replacing manual export processes with real-time QlikView dashboards connected to administrative and medical ERPs.`,
  },
  {
    year: "May 2023 — Jun 2023",
    title: "Market Analyst Intern",
    subtitle: "Haï Mask",
    location: "Alès, Occitanie, France",
    description: "Market study for a connected sports mask project",
    body: `Supervised by ${authorLink("https://www.linkedin.com/in/maxime-menardo-ab437a159/", "Maxime Menardo")}, I conducted a 5-week market study for Haï Mask, a connected mask for athletes.`,
  },
];

export const CAREER_TIMELINE_EDUCATION: TimelineItem[] = [
  {
    year: "2022 — 2025",
    title: "IMT Mines Alès",
    subtitle: "MEng (Computer Science / AI)",
    location: "Alès, France",
    detailsClass: "list-disc list-outside ml-4 space-y-1 text-base text-foreground/80",
    details: [
      "AI & Machine Learning",
      "Statistics & Mathematics",
      "Software Engineering & CS",
      "Data & Analytics",
      "Engineering Sciences",
      "Business & Management",
    ],
  },
  {
    year: "Jan 2025 — May 2025",
    title: "IIT Bombay",
    subtitle: "Exchange Semester",
    location: "Mumbai, India",
    details: [
      `Human-Centered AI — Prof. ${authorLink("https://www.linkedin.com/in/arpitagarwal729/", "Arpit Agarwal")}`,
      `Advanced Image processing — Prof. ${authorLink("https://www.cse.iitb.ac.in/~ajitvr/", "Ajit Rajwade")}`,
      `Medical Image processing — Prof. ${authorLink("https://www.cse.iitb.ac.in/~suyash/", "Suyash P. Awate")}`,
    ],
  },
];

export const CAREER_TIMELINE_PROJECTS: TimelineItem[] = [
  {
    year: "Dec 2025",
    title: "NanoCLIP: Lightweight Vision-Language Model",
    description: "Implemented and trained a CLIP architecture from scratch (PyTorch)",
    link: "https://github.com/NoeFlandre/nanoclip",
  },
  {
    year: "Apr 2025",
    title: "DeepSeek Models — Jailbreak Robustness Evaluation",
    description: "Engineered local/API-based jailbreaks, assessment with Claude API.",
    link: "https://github.com/NoeFlandre/JailBreak-DeepSeek",
  },
  {
    year: "Mar 2025",
    title: "GPT-2 Training From Scratch (2xH100, PyTorch DDP)",
    description: "Trained a virgin GPT-2 model on FineWeb-Edu 10B evaluated on HellaSwag.",
    link: "https://github.com/NoeFlandre/GPT2-From-Scratch",
  },
];

export const CAREER_TIMELINE_AWARDS: TimelineItem[] = [
  {
    year: "March 2024",
    title: "Ariane Group Hackathon (Third Prize)",
    location: "Palaiseau, France",
    details: [
      "Optimized Ariane 6 boosters delivery planning (CO2 emissions, time, and cost)",
      "Developed a web app with Streamlit and Flask",
      "Managed booster logistics data with MongoDB",
    ],
  },
  {
    year: "October 2023",
    title: "Altemed Hackathon (First Prize)",
    location: "Montpellier, France",
    link: "https://www.linkedin.com/feed/update/urn:li:ugcPost:7119954103476072448/",
    details: [
      "Developed a real-time supervision dashboard and map",
      "Used Power BI to visualize data for predictive maintenance of housing equipment",
    ],
  },
  {
    year: "February 2023",
    title: "Best Speaker - French Debating Association",
    location: "Paris, France",
    link: "https://www.linkedin.com/posts/no%C3%A9flandre_such-an-amazing-evening-it-was-yesterday-activity-7030221869802770432-b3Af?utm_source=share&utm_medium=member_desktop&rcm=ACoAAD2wbbAB_3d2pVuDRoklgIPJBlWHL849Vdg",
    details: ["Best Speaker Award: English debate between IMT Mines Alès and IESEG"],
  },
];

export const CAREER_TIMELINE_HUMANITARIAN_IMPACT: TimelineItem[] = [
  {
    year: "2022 — 2023",
    title: "Classroom Construction Project Management",
    subtitle: "Tsiky Zanaka",
    location: "Omuangete (near Opuwo), Namibia",
    description: "Helped organizing and building a 11,500 euros project",
    details: [
      "Helped throughout the year in collecting funds for the project",
      "Contributed to a six-week on-site mission (June 30 to August 9, 2023) with student volunteers",
    ],
    link: "https://tsikyzanaka.org/2025/02/09/projet-2023/",
  },
];

export const CAREER_TIMELINE_PUBLICATIONS: TimelineItem[] = [
  {
    year: "2026",
    title: "PAMPA: Photos And Multilingual Polygon Annotations",
    subtitle: "arXiv preprint",
    descriptionHtml: `<strong>${NOE_AUTHOR_LINK}</strong>, ${ANANTHU_AUTHOR_LINK}, ${ROBERTO_AUTHOR_LINK}, ${HUGO_AUTHOR_LINK}, ${SARA_AUTHOR_LINK}, ${SYLVAIN_AUTHOR_LINK}, ${DIEGO_AUTHOR_LINK}`,
    link: "https://arxiv.org/abs/2612.48898",
  },
  {
    year: "2026",
    title:
      "Beyond Runtime Evaluation: Dynamic Benchmark Generation for Design-Time Verification of Agentic AI Workflows",
    subtitle: "Hawaii International Conference on System Sciences",
    descriptionHtml: HICSS_ACCEPTED,
  },
  {
    year: "2026",
    title:
      "A Three-Arm Trial to Evaluate the Impact of Training in Prompt Engineering on Learning Outcomes Among Engineering Students",
    subtitle: "Hawaii International Conference on System Sciences",
    descriptionHtml: HICSS_ACCEPTED,
  },
  {
    year: "2026",
    title:
      "Composing Verifiable Conceptual Models via Building Blocks: Towards Design-Time Verification of Agentic AI Workflows",
    subtitle: "WSC 2026",
    descriptionHtml: `<strong>${NOE_AUTHOR_LINK}</strong>, ${ALEXANDER_AUTHOR_LINK}, ${PHILIPPE_AUTHOR_LINK}`,
    link: "https://arxiv.org/abs/2606.21565",
  },
  {
    year: "2026",
    title:
      "Distilling the Complexity of Agent-Based Simulations Into Textual Explanations via Large Language Models",
    subtitle: "Big Data and Cognitive Computing",
    descriptionHtml: `<strong>${NOE_AUTHOR_LINK}</strong>, ${PHILIPPE_AUTHOR_LINK}`,
    link: "https://doi.org/10.3390/bdcc10040121",
  },
  {
    year: "2025",
    title:
      "Promoting empathy in decision-making by turning agent-based models into stories using large-language models",
    subtitle: "Journal of Simulation",
    descriptionHtml: `Daumas C., ${PHILIPPE_AUTHOR_LINK}, <strong>${NOE_AUTHOR_LINK}</strong> · Selected as the Editor's Pick`,
    link: "https://www.researchgate.net/publication/395240074_Promoting_empathy_in_decision-making_by_turning_agent-based_models_into_stories_using_large-language_models",
  },
  {
    year: "2024",
    title:
      "Can large language models learn conceptual modeling by looking at slide decks and pass graduate examinations? an empirical study",
    subtitle: "ER 2024 (EmpER'24)",
    descriptionHtml: `<strong>${NOE_AUTHOR_LINK}</strong>, ${PHILIPPE_AUTHOR_LINK}`,
    link: "https://link.springer.com/chapter/10.1007/978-3-031-75599-6_15",
  },
];
