import { brandedContactLine, type BrandedPage, type TextBlock } from "@/lib/branded-document-model";

const enContact = brandedContactLine("en");
const frContact = brandedContactLine("fr");
const pack = "is-brief is-pack";

const enServicesCols: TextBlock[] = [
  { kind: "h", text: "Core advisory services", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "2 · Project preparation",
        items: [
          "Diagnostics and prioritization of investment needs",
          "Pre-feasibility and feasibility coordination and review",
          "Technical options and value-for-money logic",
          "Implementable project roadmaps",
        ],
      },
      {
        title: "4 · Bankability and risk",
        items: [
          "Implementation readiness and governance review",
          "Risk registers, mitigation plans, and escalation triggers",
          "Institutional and operational capacity assessment",
          "Risk allocation and delivery-model choices",
        ],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "3 · Donor-funded structuring",
        items: [
          "Concept notes and briefs in donor formats",
          "Pipelines packaged into financeable tranches",
          "Appraisal, due diligence, and stakeholder coordination",
          "Alignment with EU / IFI procedures and E&S workflows, where they apply",
        ],
      },
      {
        title: "5 · Strategic advisory",
        items: [
          "National and provincial infrastructure planning",
          "Corridor and connectivity strategy",
          "Investment prioritization and program logic",
          "Infrastructure tied to regional economic goals",
        ],
      },
    ],
  },
];

const frServicesCols: TextBlock[] = [
  { kind: "h", text: "Services clés", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "2 · Préparation des projets",
        items: [
          "Diagnostics sectoriels et hiérarchisation des besoins",
          "Appui à la préfaisabilité et à la faisabilité",
          "Options techniques et logique valeur pour argent",
          "Feuilles de route de mise en œuvre",
        ],
      },
      {
        title: "4 · Bancabilité et risques",
        items: [
          "Maturité, readiness et revue de gouvernance",
          "Registres de risques, mitigation et escalade",
          "Capacités institutionnelles et opérationnelles",
          "Allocation des risques et modèles de mise en œuvre",
        ],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "3 · Financement bailleurs",
        items: [
          "Notes conceptuelles et fiches aux formats bailleurs",
          "Pipelines conditionnés en tranches finançables",
          "Appraisal, due diligence et coordination",
          "Procédures UE / IFI et exigences E&S, le cas échéant",
        ],
      },
      {
        title: "5 · Conseil stratégique",
        items: [
          "Planification nationale et provinciale",
          "Corridors, connectivité et logistique",
          "Priorisation et structuration de programmes",
          "Infrastructures et développement régional",
        ],
      },
    ],
  },
];

export const bilingualPages: BrandedPage[] = [
  {
    kind: "body",
    bodyClassName: pack,
    blocks: [
      { kind: "kicker", text: "OPEN SARL · Government / donor format · EN" },
      { kind: "sheetTitle", text: "Infrastructure advisory capability statement" },
      {
        kind: "p",
        text: "National ministries, provincial governments, agencies, PIUs, utilities, and corridor authorities. Supporting national and provincial governments to prepare, structure, and deliver strategic infrastructure programs — from concept to bankable, implementable investments.",
      },
      { kind: "h", text: "1 · Firm overview" },
      {
        kind: "ul",
        items: [
          "Infrastructure advisory branch of OPEN SARL, based in Kinshasa, DRC.",
          "Supports ministries, provincial authorities, and implementing agencies to structure high-impact infrastructure programs.",
          "Bridges local institutional realities with the standards development partners and financiers expect.",
          "Decision-ready outputs: clear options, credible costs, implementable delivery plans, and risk-managed structures.",
        ],
      },
      { kind: "h", text: "Value for government partners", spaced: true },
      {
        kind: "ul",
        items: [
          "Local delivery realism with international standards (EU, World Bank, AfDB, KfW, AFD, USAID).",
          "Materials a minister, a governor, or a steering committee can decide from.",
          "Independent advisory posture, centred on public value, governance, and results.",
        ],
      },
      ...enServicesCols,
    ],
  },
  {
    kind: "body",
    bodyClassName: pack,
    blocks: [
      { kind: "h", text: "6 · Collaboration model" },
      {
        kind: "ul",
        items: [
          "Short advisory missions: diagnostic, prioritization, briefing to decision-makers.",
          "Project preparation: concept to feasibility, study coordination, packaging.",
          "Embedded advisory inside PIUs or ministerial project teams.",
          "Joint delivery with international firms and specialists when the mandate needs it.",
        ],
      },
      { kind: "h", text: "7 · Typical outputs", spaced: true },
      {
        kind: "ul",
        items: [
          "Investment pipeline and prioritization notes, national or provincial.",
          "Decision briefs for a minister, governor, or steering committee: options, costs, risks, recommendation.",
          "Terms of reference for feasibility, E&S studies, design, and supervision.",
          "Readiness assessments, risk registers, and escalation protocols.",
          "Donor-facing concept notes and appraisal support.",
        ],
      },
      { kind: "h", text: "8 · Operating principles", spaced: true },
      {
        kind: "ul",
        items: [
          "Technical rigor and professional integrity.",
          "Context-aware, pragmatic problem solving.",
          "Clear governance and accountability for delivery.",
          "Structured communication and a predictable reporting cadence.",
          "Actionable outputs, not theoretical reports.",
        ],
      },
      {
        kind: "cols",
        columns: [
          {
            title: "Stakeholder ecosystem",
            items: [
              "National ministries and provincial governments",
              "Utilities, agencies, PIUs, and corridor authorities",
              "Development finance institutions and bilateral donors",
              "International engineering and advisory firms",
            ],
          },
          {
            title: "Primary sectors",
            items: [
              "Transport and logistics corridors",
              "Energy and power systems",
              "Water and sanitation",
              "Urban and regional infrastructure",
            ],
          },
        ],
      },
      { kind: "p", text: `Optimum Engineering Services — OPEN SARL. ${enContact}` },
    ],
  },
  {
    kind: "body",
    bodyClassName: pack,
    blocks: [
      { kind: "kicker", text: "OPEN SARL · Format gouvernement / bailleurs · FR" },
      { kind: "sheetTitle", text: "Note de capacités — conseil en infrastructures" },
      {
        kind: "p",
        text: "Ministères, exécutifs provinciaux, agences, UGP, régies et autorités de corridors. Accompagner les autorités nationales et provinciales dans la préparation, la structuration et la mise en œuvre de programmes d’infrastructures stratégiques — du concept à des investissements bancables et exécutables.",
      },
      { kind: "h", text: "1 · Présentation" },
      {
        kind: "ul",
        items: [
          "Branche conseil en infrastructures d’OPEN SARL, basée à Kinshasa (RDC).",
          "Appui aux ministères, autorités provinciales et agences d’exécution pour structurer des programmes à fort impact.",
          "Articulation entre les réalités institutionnelles locales et les standards attendus par les bailleurs et les financiers.",
          "Livrables prêts pour décision : options claires, estimations crédibles, plans de mise en œuvre réalistes, gestion des risques.",
        ],
      },
      { kind: "h", text: "Valeur pour les partenaires publics", spaced: true },
      {
        kind: "ul",
        items: [
          "Réalisme d’exécution local, combiné aux standards internationaux (UE, Banque mondiale, BAD, KfW, AFD, USAID).",
          "Livrables prêts pour un ministre, un gouverneur ou un comité de pilotage.",
          "Posture d’appui indépendant, centrée sur la valeur publique, la gouvernance et les résultats.",
        ],
      },
      ...frServicesCols,
    ],
  },
  {
    kind: "body",
    bodyClassName: pack,
    blocks: [
      { kind: "h", text: "6 · Modèle d’intervention" },
      {
        kind: "ul",
        items: [
          "Missions courtes : diagnostic, priorisation, briefing aux décideurs.",
          "Préparation : du concept à la faisabilité, coordination des études, structuration.",
          "Appui intégré au sein des UGP ou des équipes ministérielles.",
          "Mise en œuvre conjointe avec des bureaux internationaux lorsque le mandat l’exige.",
        ],
      },
      { kind: "h", text: "7 · Livrables typiques", spaced: true },
      {
        kind: "ul",
        items: [
          "Pipelines d’investissement et notes de priorisation, national ou provincial.",
          "Notes de décision : options, coûts, risques, recommandation.",
          "Termes de référence pour la faisabilité, les études E&S, la conception et la supervision.",
          "Évaluations de maturité, registres de risques et protocoles d’escalade.",
          "Notes conceptuelles et dossiers d’évaluation pour les bailleurs.",
        ],
      },
      { kind: "h", text: "8 · Principes opérationnels", spaced: true },
      {
        kind: "ul",
        items: [
          "Rigueur technique et intégrité professionnelle.",
          "Solutions pragmatiques, adaptées au contexte.",
          "Gouvernance claire et redevabilité pour la mise en œuvre.",
          "Communication structurée et cadence de reporting prévisible.",
          "Résultats opérationnels, plutôt que rapports théoriques.",
        ],
      },
      {
        kind: "cols",
        columns: [
          {
            title: "Parties prenantes",
            items: [
              "Ministères nationaux et autorités provinciales",
              "Régies, agences, UGP et autorités de corridors",
              "Institutions financières de développement et bailleurs",
              "Bureaux d’ingénierie et de conseil internationaux",
            ],
          },
          {
            title: "Secteurs",
            items: [
              "Corridors transport et logistique",
              "Énergie",
              "Eau et assainissement",
              "Infrastructures urbaines et territoriales",
            ],
          },
        ],
      },
      { kind: "p", text: `Optimum Engineering Services — OPEN SARL. ${frContact}` },
    ],
  },
];