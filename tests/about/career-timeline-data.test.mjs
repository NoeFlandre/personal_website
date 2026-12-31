import assert from "node:assert/strict";
import test from "node:test";

import {
  CAREER_TIMELINE_AWARDS,
  CAREER_TIMELINE_EDUCATION,
  CAREER_TIMELINE_EXPERIENCE,
  CAREER_TIMELINE_HUMANITARIAN_IMPACT,
  CAREER_TIMELINE_PROJECTS,
  CAREER_TIMELINE_PUBLICATIONS,
} from "../../src/features/about/data/careerTimelineData.ts";

const NOE_AUTHOR_LINK =
  '<a href="https://scholar.google.com/citations?user=NOvshPMAAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Noe Y. Flandre</a>';
const PHILIPPE_AUTHOR_LINK =
  '<a href="https://scholar.google.com/citations?user=7YilOHoAAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Philippe J. Giabbanelli</a>';
const ALEXANDER_AUTHOR_LINK =
  '<a href="https://scholar.google.com/citations?user=LqrUey4AAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Alexander Nwala</a>';
const NOE_AUTHOR = `<strong>${NOE_AUTHOR_LINK}</strong>`;
const PAMPA_PUBLICATION = {
  year: "2026",
  title: "PAMPA: Photos And Multilingual Polygon Annotations",
  subtitle: "arXiv preprint",
  descriptionHtml: [
    NOE_AUTHOR,
    '<a href="https://scholar.google.com/citations?user=fQvQIsUAAAAJ" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Ananthu Aniraj</a>',
    '<a href="https://scholar.google.com/citations?user=GWACYGoAAAAJ&amp;hl=it" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Roberto Interdonato</a>',
    '<a href="https://www.linkedin.com/in/hugordet/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Hugo Riffaud de Turckheim</a>',
    '<a href="https://scholar.google.com/citations?user=Hbr4c10AAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Sara Beery</a>',
    '<a href="https://scholar.google.com/citations?user=lNk1tooAAAAJ" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Sylvain Lobry</a>',
    '<a href="https://scholar.google.com/citations?user=IUqydU0AAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Diego Marcos</a>',
  ].join(", "),
  link: "https://arxiv.org/abs/2612.48898",
};

test("career timeline data exports all expected sections", () => {
  assert.ok(CAREER_TIMELINE_EXPERIENCE.length > 0);
  assert.ok(CAREER_TIMELINE_EDUCATION.length > 0);
  assert.ok(CAREER_TIMELINE_PROJECTS.length > 0);
  assert.ok(CAREER_TIMELINE_AWARDS.length > 0);
  assert.ok(CAREER_TIMELINE_HUMANITARIAN_IMPACT.length > 0);
  assert.ok(CAREER_TIMELINE_PUBLICATIONS.length > 0);
});

test("career timeline entries include titles and years", () => {
  const sections = [
    CAREER_TIMELINE_EXPERIENCE,
    CAREER_TIMELINE_EDUCATION,
    CAREER_TIMELINE_PROJECTS,
    CAREER_TIMELINE_AWARDS,
    CAREER_TIMELINE_HUMANITARIAN_IMPACT,
    CAREER_TIMELINE_PUBLICATIONS,
  ];

  for (const section of sections) {
    for (const item of section) {
      assert.equal(typeof item.title, "string");
      assert.notEqual(item.title.length, 0);
      assert.equal(typeof item.year, "string");
      assert.notEqual(item.year.length, 0);
    }
  }
});

test("plain text timeline fields never contain markup", () => {
  const sections = [
    CAREER_TIMELINE_EXPERIENCE,
    CAREER_TIMELINE_EDUCATION,
    CAREER_TIMELINE_PROJECTS,
    CAREER_TIMELINE_AWARDS,
    CAREER_TIMELINE_HUMANITARIAN_IMPACT,
    CAREER_TIMELINE_PUBLICATIONS,
  ];

  for (const section of sections) {
    for (const item of section) {
      for (const text of [item.title, item.subtitle, item.description, item.location]) {
        if (text === undefined) continue;
        assert.doesNotMatch(text, /<[a-zA-Z/]/, `${item.year} ${item.title}`);
      }
    }
  }
});

test("the about publications section highlights the editor's pick", () => {
  const empathyPaper = CAREER_TIMELINE_PUBLICATIONS.find((item) =>
    item.title.includes("Promoting empathy in decision-making")
  );

  assert.ok(empathyPaper);
  assert.match(empathyPaper.descriptionHtml ?? "", /Selected as the Editor's Pick/);
});

test("the publications section starts with PAMPA, then the two HICSS-60 papers", () => {
  assert.deepEqual(CAREER_TIMELINE_PUBLICATIONS.slice(0, 3), [
    PAMPA_PUBLICATION,
    {
      year: "2026",
      title:
        "Beyond Runtime Evaluation: Dynamic Benchmark Generation for Design-Time Verification of Agentic AI Workflows",
      subtitle: "Hawaii International Conference on System Sciences",
      descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK} · Accepted for HICSS-60. It will be presented during the conference (5–8 January 2027).`,
    },
    {
      year: "2026",
      title:
        "A Three-Arm Trial to Evaluate the Impact of Training in Prompt Engineering on Learning Outcomes Among Engineering Students",
      subtitle: "Hawaii International Conference on System Sciences",
      descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK} · Accepted for HICSS-60. It will be presented during the conference (5–8 January 2027).`,
    },
  ]);
});

test("all publications use linked full author names", () => {
  const authorLinks = [
    {
      name: "Noe Y. Flandre",
      href: "https://scholar.google.com/citations?user=NOvshPMAAAAJ&amp;hl=en",
    },
    {
      name: "Philippe J. Giabbanelli",
      href: "https://scholar.google.com/citations?user=7YilOHoAAAAJ&amp;hl=en",
    },
  ];

  for (const publication of CAREER_TIMELINE_PUBLICATIONS) {
    const description = publication.descriptionHtml ?? "";

    for (const author of authorLinks) {
      // Philippe is a co-author of every publication except PAMPA.
      if (author.name === "Philippe J. Giabbanelli" && publication.title.startsWith("PAMPA")) {
        assert.ok(!description.includes(author.name));
        continue;
      }
      assert.ok(description.includes(`href="${author.href}"`));
      assert.ok(description.includes(`>${author.name}</a>`));
    }

    assert.doesNotMatch(description, /Flandre N(?:\. Y\.)?/);
    assert.doesNotMatch(description, /Giabbanelli P\. J\./);
  }
});

test("the WSC publication links Alexander Nwala to his Google Scholar profile", () => {
  const publication = CAREER_TIMELINE_PUBLICATIONS.find((item) =>
    item.title.startsWith("Composing Verifiable Conceptual Models")
  );

  assert.ok(publication);
  assert.equal(
    publication.descriptionHtml,
    `${NOE_AUTHOR}, ${ALEXANDER_AUTHOR_LINK}, ${PHILIPPE_AUTHOR_LINK}`
  );
  assert.doesNotMatch(publication.descriptionHtml ?? "", /Nwala A\. C\./);
});

test("all publication dates use year-only values", () => {
  for (const publication of CAREER_TIMELINE_PUBLICATIONS) {
    assert.match(publication.year, /^\d{4}$/);
  }
});

test("career timeline preserves the published content contract", () => {
  const expected = {
    experience: [
      {
        year: "Apr 2026 — Present",
        title: "AI Research Engineer",
        subtitle: "Inria",
        location: "Montpellier, Occitanie, France",
        description:
          "Conducting research on LLM-based geoparsing to link unstructured text to geographic locations and footprints",
        link: "https://geo-reset.sylvainlobry.com/",
        body: 'Working on the <a href="https://geo-reset.sylvainlobry.com/" target="_blank" rel="noopener noreferrer">GEO-ReSeT</a> project.',
        details: [
          'Supervisors: <a href="https://scholar.google.com/citations?user=IUqydU0AAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Diego Marcos</a>, <a href="https://scholar.google.com/citations?user=GWACYGoAAAAJ&amp;hl=it" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Roberto Interdonato</a>',
          "Team: EVERGREEN (Earth obserVation and machine lEarning foR aGRo-Environmental challENges)",
        ],
      },
      {
        year: "Dec 2025 — Apr 2026",
        title: "Independent Researcher",
        location: "India",
        description: "Agentic AI workflows and LLM applications",
        body: 'Following graduation, I pursued independent research focusing on agentic AI workflows and the application of LLMs to both agent-based models and conceptual modeling (<a href="https://arxiv.org/abs/2606.21565" target="_blank" rel="noopener noreferrer">example project</a>).',
      },
      {
        year: "Jun 2025 — Nov 2025",
        title: "AI Engineer Intern",
        subtitle: "Airbus Defence and Space",
        location: "Toulouse, France",
        description: "Fine-tuning of Vision-Language Models on Satellite Images",
        link: "https://space-solutions.airbus.com/resources/news/various/airbus-geo-explore-early-testing-programme/",
        body: 'Under the supervision of <a href="https://www.linkedin.com/in/fahdbenatia/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Fahd Benatia</a>, I conducted research on the underlying AI model of <a href="https://space-solutions.airbus.com/resources/news/various/airbus-geo-explore-early-testing-programme/" target="_blank" rel="noopener noreferrer">Airbus Geo Explore</a>. I conducted a literature review of state-of-the-art fine-tuning techniques for VLMs in remote sensing, I built a benchmark suite to compare models and training strategies, and implemented end-to-end fine-tuning pipelines on Google Cloud Platform.',
      },
      {
        year: "Aug 2024",
        title: "Research Intern (LLMs & Simulation)",
        subtitle: "VMASC",
        location: "Suffolk, VA, USA",
        description: "Applied LLMs to simulation and decision-making",
        body: 'Advised by <a href="https://scholar.google.com/citations?user=7YilOHoAAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Philippe J. Giabbanelli</a>, my research focused on making complex Agent-Based Models interpretable for non-technical decision-makers. I built an end-to-end framework that parses NetLogo simulation metrics, and uses GPT-4o and Claude 3.5 Sonnet to analyze data trends, and condenses the text using both extractive and abstractive summarization. The resulting explanations were validated through comprehensive automated scoring and structured human evaluations.',
      },
      {
        year: "May 2024 — Jul 2024",
        title: "Research Intern (LLMs)",
        subtitle: "Miami University",
        location: "Oxford, OH, USA",
        description: "LLMs for conceptual modeling and multimodal evaluation",
        body: 'I studied how LLMs can be integrated with simulation and conceptual modeling. <a href="https://scholar.google.com/citations?user=7YilOHoAAAAJ&amp;hl=en" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Philippe Giabbanelli</a> was my supervisor. My contributions included testing LLMs on multimodal graduate-level exams using both text and slide decks, merging complex causal maps using LLMs, and studying prompt engineering and style transfer to translate agent-based models into empathetic stories.',
      },
      {
        year: "Jan 2024 — May 2024",
        title: "AI Research Engineer Intern",
        subtitle: "EuroMov",
        location: "Alès, Occitanie, France",
        description: "Generative AI applied to artistic movement analysis",
        body: 'Supervised by <a href="https://scholar.google.com/citations?user=RMhmwNQAAAAJ&amp;hl=fr" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Gérard Dray</a>, I studied the intersection of diffusion models and art by generating digital artwork from human movement data.',
      },
      {
        year: "Nov 2023 — Dec 2023",
        title: "Data Analyst Intern",
        subtitle: "Centre Hospitalier de Thuir",
        location: "Thuir, Occitanie, France",
        description: "BI dashboards to modernize hospital data reporting",
        body: 'I modernized hospital data reporting under the supervision of <a href="https://www.linkedin.com/in/cl%C3%A9ment-naudy-7270b114a/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Clément Naudy</a>, by replacing manual export processes with real-time QlikView dashboards connected to administrative and medical ERPs.',
      },
      {
        year: "May 2023 — Jun 2023",
        title: "Market Analyst Intern",
        subtitle: "Haï Mask",
        location: "Alès, Occitanie, France",
        description: "Market study for a connected sports mask project",
        body: 'Supervised by <a href="https://www.linkedin.com/in/maxime-menardo-ab437a159/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Maxime Menardo</a>, I conducted a 5-week market study for Haï Mask, a connected mask for athletes.',
      },
    ],
    education: [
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
          'Human-Centered AI — Prof. <a href="https://www.linkedin.com/in/arpitagarwal729/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Arpit Agarwal</a>',
          'Advanced Image processing — Prof. <a href="https://www.cse.iitb.ac.in/~ajitvr/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Ajit Rajwade</a>',
          'Medical Image processing — Prof. <a href="https://www.cse.iitb.ac.in/~suyash/" target="_blank" rel="noopener noreferrer" class="underline decoration-accent/30 underline-offset-4 hover:text-accent">Suyash P. Awate</a>',
        ],
      },
    ],
    projects: [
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
    ],
    awards: [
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
    ],
    humanitarian: [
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
    ],
    publications: [
      PAMPA_PUBLICATION,
      {
        year: "2026",
        title:
          "Beyond Runtime Evaluation: Dynamic Benchmark Generation for Design-Time Verification of Agentic AI Workflows",
        subtitle: "Hawaii International Conference on System Sciences",
        descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK} · Accepted for HICSS-60. It will be presented during the conference (5–8 January 2027).`,
      },
      {
        year: "2026",
        title:
          "A Three-Arm Trial to Evaluate the Impact of Training in Prompt Engineering on Learning Outcomes Among Engineering Students",
        subtitle: "Hawaii International Conference on System Sciences",
        descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK} · Accepted for HICSS-60. It will be presented during the conference (5–8 January 2027).`,
      },
      {
        year: "2026",
        title:
          "Composing Verifiable Conceptual Models via Building Blocks: Towards Design-Time Verification of Agentic AI Workflows",
        subtitle: "WSC 2026",
        descriptionHtml: `${NOE_AUTHOR}, ${ALEXANDER_AUTHOR_LINK}, ${PHILIPPE_AUTHOR_LINK}`,
        link: "https://arxiv.org/abs/2606.21565",
      },
      {
        year: "2026",
        title:
          "Distilling the Complexity of Agent-Based Simulations Into Textual Explanations via Large Language Models",
        subtitle: "Big Data and Cognitive Computing",
        descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK}`,
        link: "https://doi.org/10.3390/bdcc10040121",
      },
      {
        year: "2025",
        title:
          "Promoting empathy in decision-making by turning agent-based models into stories using large-language models",
        subtitle: "Journal of Simulation",
        descriptionHtml: `Daumas C., ${PHILIPPE_AUTHOR_LINK}, ${NOE_AUTHOR} · Selected as the Editor's Pick`,
        link: "https://www.researchgate.net/publication/395240074_Promoting_empathy_in_decision-making_by_turning_agent-based_models_into_stories_using_large-language_models",
      },
      {
        year: "2024",
        title:
          "Can large language models learn conceptual modeling by looking at slide decks and pass graduate examinations? an empirical study",
        subtitle: "ER 2024 (EmpER'24)",
        descriptionHtml: `${NOE_AUTHOR}, ${PHILIPPE_AUTHOR_LINK}`,
        link: "https://link.springer.com/chapter/10.1007/978-3-031-75599-6_15",
      },
    ],
  };
  assert.deepEqual(
    {
      experience: CAREER_TIMELINE_EXPERIENCE,
      education: CAREER_TIMELINE_EDUCATION,
      projects: CAREER_TIMELINE_PROJECTS,
      awards: CAREER_TIMELINE_AWARDS,
      humanitarian: CAREER_TIMELINE_HUMANITARIAN_IMPACT,
      publications: CAREER_TIMELINE_PUBLICATIONS,
    },
    expected
  );
});
