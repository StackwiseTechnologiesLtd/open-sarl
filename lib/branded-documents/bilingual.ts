import type { BrandedPage, TextBlock } from "@/lib/branded-document-model";

const pack = "is-brief is-pack";

const enBlocks: TextBlock[] = [
  { kind: "kicker", text: "OPEN · Capability statement · November / Novembre 2026" },
  { kind: "sheetTitle", text: "Capability statement" },
  {
    kind: "p",
    text: "From infrastructure priorities to financeable, deliverable projects. Preparation → Bankability → Decision → Delivery.",
  },
  { kind: "h", text: "Our positioning" },
  {
    kind: "p",
    text: "OPEN SARL is a DRC-based infrastructure and development advisory platform. We support governments, utilities, development partners, investors and private project sponsors in moving from strategic intent and concept to credible financing and implementation decisions.",
  },
  {
    kind: "p",
    text: "We bring together engineering judgement, local delivery intelligence, investment discipline and institutional coordination.",
  },
  { kind: "h", text: "Who we are", spaced: true },
  {
    kind: "p",
    text: "Led by Eng. Eric Mulimbi, Infrastructure & Development Advisor, OPEN’s advisory offering connects upstream investment strategy with project preparation, bankability and delivery readiness. Project-specific engineering and delivery support can be mobilised through qualified specialists and partners, subject to mandate and applicable professional requirements.",
  },
  { kind: "h", text: "One platform, two complementary client markets", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Public institutions, utilities and development partners",
        items: [
          "Prioritise investment pipelines and translate sector strategies into appraisable projects.",
          "Support feasibility, safeguards, funding appraisal, procurement, PMUs/PIUs and delivery governance.",
          "Prepare concise, evidence-based decision inputs for ministries, committees and DFIs.",
        ],
      },
      {
        title: "Private developers, investors and industry",
        items: [
          "Screen sites, demand, permits, commercial viability, tariffs and revenue assumptions.",
          "Assess offtake, concessions, financing gaps, counterparty exposure and technical risks.",
          "Support owner-side decisions, partner selection, contracting, project controls and O&M readiness.",
        ],
      },
    ],
  },
  { kind: "h", text: "Four results for clients", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Clarity",
        items: ["Comparable options, credible scopes and costs, and explicit decisions."],
      },
      {
        title: "Bankability",
        items: ["Evidence, risk allocation and financing conditions addressed early."],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "Delivery readiness",
        items: ["Realistic sequencing, procurement pathways and assigned roles."],
      },
      {
        title: "Control",
        items: ["Traceable decisions, risk owners, dashboards and escalation thresholds."],
      },
    ],
  },
  { kind: "h", text: "Priority sectors", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Water and sanitation",
        items: ["Urban water supply and service sustainability, utility interfaces, and climate resilience."],
      },
      {
        title: "Energy and power systems",
        items: ["Electricity access, renewable energy and PV–BESS, grid and interconnection, and power markets."],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "Transport and corridors",
        items: ["Strategic connectivity, corridor logistics, complementary investments and industrial interfaces."],
      },
      {
        title: "Urban and territorial infrastructure",
        items: ["Municipal services, resilient urban infrastructure and integrated investment planning."],
      },
    ],
  },
  { kind: "h", text: "Service portfolio", spaced: true },
  {
    kind: "p",
    text: "Integrated advisory services for public and private capital. Modular technical, commercial, institutional and execution-readiness support.",
  },
  {
    kind: "table",
    headers: ["Service line", "Public / development clients", "Private / investment clients"],
    rows: [
      [
        "01 · Pipeline and opportunity screening",
        "Investment pipeline prioritisation, economic rationale, options appraisal, maturity scoring and initial go/no-go decisions.",
        "Market, demand and site screening, commercial options, project staging and opportunity assessment.",
      ],
      [
        "02 · Project preparation and technical assurance",
        "Pre-feasibility scope, independent technical study review, feasibility terms of reference, and project design and delivery assumptions.",
        "Desktop and site review, design and specification assessment, CAPEX/OPEX and scheduling assumptions, and value-engineering options.",
      ],
      [
        "03 · Bankability and investment readiness",
        "Public investment appraisal, financing strategy, institutional risk, environmental and social readiness, and DFI appraisal inputs.",
        "Revenue, tariff and offtake assumptions, PPA and concession interfaces, counterparty risks, sensitivities, due diligence and risk allocation.",
      ],
      [
        "04 · Energy and infrastructure interfaces",
        "Electricity-access preparation, regulatory and utility coordination, and interfaces between public systems and project sponsors.",
        "Solar PV–BESS and power-market screening, grid and interconnection, concessions, permits and industrial offtakers.",
      ],
      [
        "05 · Procurement, costs and delivery",
        "Expression of interest and tender documentation, PMU/PIU systems, procurement roadmaps, contract administration, monitoring and claims interfaces.",
        "Bid/no-bid and joint-venture readiness, employer requirements, EPC/DBO procurement, supplier evaluation, cost evidence and owner-side controls.",
      ],
      [
        "06 · Safeguards, resilience and local interface",
        "Climate, conflict and environmental and social screening, stakeholder engagement, utility performance, institutional coordination, capacity and asset handover.",
        "ESG and O&M readiness, lifecycle costs, supply-chain resilience, DRC regulatory liaison, partnerships and local stakeholder coordination.",
      ],
    ],
  },
  { kind: "h", text: "Representative sector applications", spaced: true },
  {
    kind: "p",
    text: "From screening to implementation. Energy developers: PV–BESS, grid access and offtake. Water utilities and operators: DBO, O&M and service performance. Corridor and industrial logistics: demand and implementation interfaces. Contractors and asset owners: bids, supplier evidence, costing, technical review and contract monitoring.",
  },
  { kind: "h", text: "Engagement and assurance", spaced: true },
  {
    kind: "p",
    text: "Practical engagement packages and a delivery approach. Evidence-based support calibrated to the decision at hand.",
  },
  { kind: "h", text: "Targeted entry points" },
  {
    kind: "ul",
    items: [
      "Public authorities and donors: portfolio triage, project readiness scoring, preparation priorities, feasibility terms of reference and an institutional action plan.",
      "Project sponsors and IPPs: entry and site assessment, regulatory gap note, grid and offtake risk map, and a roadmap to full feasibility.",
      "Investors and DFIs: independent technical screening, red flags, CAPEX/OPEX sensitivities, counterparty and environmental and social gaps, and implementation-readiness gaps.",
      "Engineering and EPC partners: DRC interface, expression-of-interest and bid readiness, consortium and joint-venture coordination, and procurement and implementation-risk mapping.",
    ],
  },
  { kind: "h", text: "Indicative mobilisation and outputs", spaced: true },
  {
    kind: "ul",
    items: [
      "Targeted diagnostic, 2–4 weeks: desktop assessment, targeted interviews and site-screening inputs where feasible. A go/no-go note, an evidence and risk register, unresolved issues and priority actions.",
      "First 30–60 days, mandate-dependent. Public: project maturity scores, priority terms of reference and a coordination roadmap.",
      "Private: a bankability-gap matrix, a regulatory and technical interface plan, and the next-stage scope.",
    ],
  },
  { kind: "h", text: "How we work", spaced: true },
  {
    kind: "p",
    text: "Lean, senior-led teams are assembled to match each assignment. Engagements may combine targeted diagnostics, independent desktop review, institutional and utility liaison, support to PMUs and PIUs, local project controls and selective joint delivery with international engineering or advisory firms. Scope, evidence access, expertise, responsibilities and review arrangements are agreed before mobilisation.",
  },
  { kind: "h", text: "Why OPEN", spaced: true },
  {
    kind: "ul",
    items: [
      "DRC-rooted execution intelligence.",
      "Cross-disciplinary technical and investment logic.",
      "Proportionate delivery and monitoring tools.",
      "A clear separation of verified facts, assumptions, gaps and recommendations.",
      "Attention to integrity and conflicts of interest.",
    ],
  },
  { kind: "h", text: "Professional scope and evidence", spaced: true },
  {
    kind: "p",
    text: "The capabilities described are illustrative services, not a list of completed mandates. Full feasibility, legal opinions, financing commitments, regulated financial advice and engineering sign-off require an appropriate specialist scope and independent validation. No endorsement by any institution is implied.",
  },
  { kind: "h", text: "Contact", spaced: true },
  {
    kind: "p",
    text: "Eng. Eric Mulimbi, Infrastructure & Development Advisor. Email: deancin@gmail.com. Phone: +243 994261675. LinkedIn: www.linkedin.com/in/dean-eric-mulimbi.",
  },
];

const frBlocks: TextBlock[] = [
  { kind: "kicker", text: "OPEN · Note de capacités · November / Novembre 2026" },
  { kind: "sheetTitle", text: "Note de capacités" },
  {
    kind: "p",
    text: "Des priorités d’infrastructures aux projets finançables et réalisables. Préparation → Bancabilité → Décision → Mise en œuvre.",
  },
  { kind: "h", text: "Notre positionnement" },
  {
    kind: "p",
    text: "OPEN SARL est une plateforme congolaise de conseil en infrastructures et développement. Nous accompagnons les administrations, régies, partenaires de développement, investisseurs et promoteurs privés, de l’intention stratégique et du concept jusqu’aux décisions crédibles de financement et de mise en œuvre.",
  },
  {
    kind: "p",
    text: "Notre approche associe jugement d’ingénierie, connaissance des réalités locales, discipline d’investissement et coordination institutionnelle.",
  },
  { kind: "h", text: "Qui nous sommes", spaced: true },
  {
    kind: "p",
    text: "Sous la conduite de l’Ir Eric Mulimbi, conseiller en infrastructures et développement, l’offre de conseil d’OPEN relie stratégie d’investissement, préparation des projets, bancabilité et maturité d’exécution. Un appui complémentaire en ingénierie et réalisation peut être mobilisé auprès d’experts et partenaires qualifiés, selon les mandats et exigences professionnelles applicables.",
  },
  { kind: "h", text: "Une plateforme, deux marchés complémentaires", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Institutions publiques, régies et bailleurs",
        items: [
          "Prioriser les portefeuilles et transformer les stratégies sectorielles en projets évaluables.",
          "Appuyer études, sauvegardes, instruction financière, marchés, UGP et gouvernance d’exécution.",
          "Fournir des éléments de décision documentés aux ministères, comités et institutions de financement du développement.",
        ],
      },
      {
        title: "Promoteurs privés, investisseurs et industrie",
        items: [
          "Examiner sites, demande, permis, viabilité commerciale, tarifs et hypothèses de recettes.",
          "Évaluer contrats d’achat, concessions, lacunes de financement et risques techniques ou de contrepartie.",
          "Appuyer le choix des partenaires, les marchés, le suivi du promoteur et la préparation à l’exploitation.",
        ],
      },
    ],
  },
  { kind: "h", text: "Quatre résultats pour nos clients", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Clarté",
        items: ["Options comparables, périmètres et coûts crédibles, décisions explicites."],
      },
      {
        title: "Bancabilité",
        items: ["Preuves, allocation des risques et conditions de financement anticipées."],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "Préparation à l’exécution",
        items: ["Séquençage réaliste, marchés préparés et responsabilités définies."],
      },
      {
        title: "Maîtrise",
        items: ["Décisions traçables, responsables des risques, tableaux de bord et alertes."],
      },
    ],
  },
  { kind: "h", text: "Secteurs prioritaires", spaced: true },
  {
    kind: "cols",
    columns: [
      {
        title: "Eau et assainissement",
        items: ["Eau urbaine, durabilité du service, interfaces avec les régies et résilience climatique."],
      },
      {
        title: "Énergie et électricité",
        items: ["Accès à l’électricité, renouvelables et solaire PV–BESS, réseaux, raccordement et marchés."],
      },
    ],
  },
  {
    kind: "cols",
    columns: [
      {
        title: "Transports et corridors",
        items: ["Connectivité stratégique, logistique des corridors, investissements complémentaires et industrie."],
      },
      {
        title: "Urbain et territorial",
        items: ["Services municipaux, infrastructures urbaines résilientes et planification intégrée."],
      },
    ],
  },
  { kind: "h", text: "Portefeuille de services", spaced: true },
  {
    kind: "p",
    text: "Une offre intégrée pour les acteurs publics et privés. Un accompagnement technique, commercial, institutionnel et opérationnel modulable.",
  },
  {
    kind: "table",
    headers: ["Domaine", "Institutions publiques / bailleurs", "Clients privés / investisseurs"],
    rows: [
      [
        "01 · Portefeuilles et opportunités",
        "Priorisation des investissements, justification économique, comparaison d’options, notation de maturité et décisions de poursuite.",
        "Études préliminaires de marché, de demande et de sites, options commerciales, phasage et sélection des opportunités.",
      ],
      [
        "02 · Préparation et assurance technique",
        "Cadrage de préfaisabilité, revue indépendante des études, termes de référence de faisabilité, hypothèses de conception et de réalisation.",
        "Revue documentaire ou de site, analyse des plans et spécifications, hypothèses de CAPEX, d’OPEX et de délais, optimisation technique.",
      ],
      [
        "03 · Bancabilité et maturité financière",
        "Évaluation de projets publics, stratégie de financement, risques institutionnels, sauvegardes et éléments pour l’instruction des institutions de financement.",
        "Recettes, tarifs, contrats d’achat, concessions et PPA, risques des acheteurs, sensibilités économiques et diligence.",
      ],
      [
        "04 · Interfaces énergie et infrastructures",
        "Préparation de l’accès à l’électricité, coordination avec les régies et les autorités, interfaces entre le public et le promoteur.",
        "Solaire PV–BESS, marchés électriques, raccordement, concessions, permis et clientèle industrielle.",
      ],
      [
        "05 · Marchés, coûts et exécution",
        "Avis à manifestation d’intérêt et dossiers d’appel d’offres, préparation des marchés, dispositifs d’unité de gestion, feuilles de route, administration des contrats, suivi et interfaces de réclamations.",
        "Décision de soumissionner et groupements, exigences du maître d’ouvrage, marchés EPC et conception-construction-exploitation, fournisseurs, coûts et contrôle des projets.",
      ],
      [
        "06 · Sauvegardes, résilience et interface locale",
        "Risques climatiques, de conflit et environnementaux et sociaux, concertation, performance des régies, coordination institutionnelle, capacités et transfert.",
        "Critères ESG, préparation à l’exploitation et à la maintenance, coûts du cycle de vie, résilience de la chaîne logistique, réglementation de la RDC et partenariats locaux.",
      ],
    ],
  },
  { kind: "h", text: "Applications sectorielles", spaced: true },
  {
    kind: "p",
    text: "De l’analyse préliminaire à la mise en œuvre. Développeurs énergétiques : PV–BESS, raccordement et contrats d’achat. Régies et opérateurs d’eau : conception-construction-exploitation, exploitation-maintenance et performance. Corridors et logistique industrielle : demande et interfaces de mise en œuvre. Entreprises et maîtres d’ouvrage : offres, fournisseurs, estimations, revues techniques et contrats.",
  },
  { kind: "h", text: "Modalités et assurance", spaced: true },
  {
    kind: "p",
    text: "Des offres ciblées et un mode d’intervention pragmatique. Des livrables proportionnés à la décision et aux preuves disponibles.",
  },
  { kind: "h", text: "Points d’entrée" },
  {
    kind: "ul",
    items: [
      "Autorités publiques et bailleurs : revue de portefeuille, notation de maturité, priorités de préparation, termes de référence de faisabilité et plan d’action institutionnel.",
      "Promoteurs et producteurs indépendants : diagnostic de projet ou de site, lacunes réglementaires, risques de raccordement et de vente, feuille de route vers la faisabilité.",
      "Investisseurs et institutions de financement : diligence technique indépendante, points d’alerte, sensibilités CAPEX/OPEX, lacunes environnementales et sociales, contreparties et exécution.",
      "Bureaux d’études et entreprises EPC : interface en RDC, préparation des avis et des offres, coordination des groupements, risques d’exécution, marchés et parties prenantes.",
    ],
  },
  { kind: "h", text: "Mobilisation indicative et livrables", spaced: true },
  {
    kind: "ul",
    items: [
      "Diagnostic ciblé, 2 à 4 semaines : revue documentaire, échanges ciblés et reconnaissance préliminaire des sites si possible. Note de poursuite ou d’arrêt, registre de preuves et de risques, points à confirmer et actions prioritaires.",
      "Premiers 30 à 60 jours, selon le mandat. Public : notation de maturité, termes de référence prioritaires et feuille de route institutionnelle.",
      "Privé : matrice des lacunes de bancabilité, interfaces réglementaires et techniques, et étape suivante.",
    ],
  },
  { kind: "h", text: "Modalités d’intervention", spaced: true },
  {
    kind: "p",
    text: "OPEN mobilise des équipes légères, conduites par des profils seniors, selon la nature du mandat. Les interventions peuvent combiner diagnostics, revues documentaires indépendantes, relations avec les autorités et les régies, appui aux unités de gestion, contrôle de projet et interventions conjointes ciblées avec des cabinets internationaux. Le périmètre, l’accès aux données, les qualifications, les responsabilités et les modalités de revue sont arrêtés avant mobilisation.",
  },
  { kind: "h", text: "Ce qui distingue OPEN", spaced: true },
  {
    kind: "ul",
    items: [
      "Connaissance opérationnelle de la RDC.",
      "Lecture intégrée des dimensions techniques et financières.",
      "Outils proportionnés de pilotage.",
      "Distinction entre faits vérifiés, hypothèses, lacunes et recommandations.",
      "Intégrité et prévention des conflits d’intérêts.",
    ],
  },
  { kind: "h", text: "Périmètre professionnel", spaced: true },
  {
    kind: "p",
    text: "Ces capacités sont proposées à titre indicatif et ne constituent pas une liste de missions réalisées. Les faisabilités complètes, avis juridiques, engagements financiers, conseils financiers réglementés et visas d’ingénierie exigent un périmètre spécialisé et une validation indépendante. Aucun parrainage institutionnel n’est sous-entendu.",
  },
  { kind: "h", text: "Contact", spaced: true },
  {
    kind: "p",
    text: "Ir Eric Mulimbi, conseiller en infrastructures et développement. Courriel : deancin@gmail.com. Tél. : +243 994261675. LinkedIn : www.linkedin.com/in/dean-eric-mulimbi.",
  },
];

export const bilingualPages: BrandedPage[] = [
  { kind: "flow", bodyClassName: pack, blocks: enBlocks },
  { kind: "flow", bodyClassName: pack, blocks: frBlocks },
];
