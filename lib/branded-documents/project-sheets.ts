import { brandedContactLine, projectBlock, type BrandedPage, type TextBlock } from "@/lib/branded-document-model";

const pack = "is-brief is-pack";

const projectSheetBlocks: TextBlock[] = [
  { kind: "kicker", text: "OPEN SARL · Eric Mulimbi (Dean)" },
  { kind: "sheetTitle", text: "Project sheets — donor / MDB summaries" },
  {
    kind: "p",
    text: "Eight shareable summaries. Client names stay at portfolio level unless a confidential version is cleared. Kinshasa, DRC.",
  },
  projectBlock(
    "1 · USAID — portfolio performance oversight",
    "Apr 2023 – Jul 2025 · DRC, multi-site · Project Management Specialist · WASH / infrastructure",
    [
      {
        title: "Scope",
        items: [
          "Portfolio monitoring and advisory support across implementing partners and construction sites.",
          "Review of designs, workplans, and schedules; QA routines; risk and issue management; performance reporting.",
          "Coordination with counterparts and partners to remove bottlenecks and keep compliance.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Faster decisions through structured monitoring and management-ready reporting.",
          "Corrective action from early risk identification and follow-up to closure.",
          "Implementation discipline through QA/QC checks and partner performance reviews.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Risk-based monitoring, a weekly governance cadence, and digital tracking of progress, quality findings, and actions.",
          "Portfolio dashboards, technical review notes on BoQs, specs, and plans, plus risk registers and corrective-action trackers.",
        ],
      },
    ],
    "Portfolio oversight · governance · QA/QC · risk management · donor reporting",
  ),
  projectBlock(
    "2 · Urban water supply — DRC and Niger",
    "2010–2022 · North and South Kivu, Ituri · Maradi and Zinder · delivery and performance",
    [
      {
        title: "Scope",
        items: [
          "Preparation and delivery of urban water investments and operational performance.",
          "Construction readiness: drawings, specs, BoQs, supervision support, and monitoring routines.",
          "Coordination among utilities, authorities, communities, and implementation partners.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Improved access for more than 200,000 residents, and a reported reduction of about 25% in waterborne disease in the target area.",
          "More predictable delivery through site selection and implementation controls.",
          "Accountability through field verification and partner data, read together.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Multi-criteria site selection, quality and progress routines, and stakeholder meetings with action logs.",
          "Technical master plans for three cities in eastern DRC, construction-readiness packages, and monitoring inputs.",
        ],
      },
    ],
    "Urban water · supervision · service KPIs · stakeholder alignment",
  ),
  projectBlock(
    "3 · World Bank — PSP options assessment",
    "Jan 2020 – Apr 2023 · North Kivu, DRC · Consultant · infrastructure services",
    [
      {
        title: "Scope",
        items: [
          "Evidence to assess private-sector participation options across water, energy, transport, and digital services.",
          "Stakeholder interviews and field data, national and provincial.",
          "Institutional, technical, and financial constraints written as decision inputs.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Clearer service-delivery models and the conditions that make PSP workable.",
          "A roadmap for deeper due diligence and investment readiness.",
          "Institutional constraints and mitigation paths stated plainly.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Key-informant interviews, option screening against governance, performance, and affordability, and decision notes.",
          "PSP options map, stakeholder maps, evidence summaries, and an investment-readiness roadmap.",
        ],
      },
    ],
    "PSP · enabling environment · diagnostics · decision notes",
  ),
  projectBlock(
    "4 · OPEN SARL — bankability and investment readiness",
    "Nov 2025 – present · Kinshasa · Principal / bankability lead · water, sanitation, water resources",
    [
      {
        title: "Scope",
        items: [
          "Turn technical concepts into financeable structures and decision-ready investment cases.",
          "Build and review financial models: CAPEX, OPEX, affordability, cost recovery, scenarios.",
          "Bankability diagnostics, mitigation, and structuring pathways.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Deal readiness through option comparison, risk allocation, and structured engagement.",
          "More realistic delivery assumptions, including downside stress and lifecycle cost.",
          "Alignment on feasible service models in evidence-driven workshops.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Scenario and sensitivity analysis, affordability and cost recovery, and risk allocation suited to PSP, PPP, or performance-based elements.",
          "Bankability notes, financial models, option comparisons, risk registers, and structuring pathways.",
        ],
      },
    ],
    "Bankability · financial modeling · PPP/PSP · investment cases",
  ),
  projectBlock(
    "5 · FSM diagnostics — city-level options",
    "2019–2022 · Bukavu and other urban settings, DRC · Independent consultant",
    [
      {
        title: "Scope",
        items: [
          "FSM constraints across technical, operational, institutional, and financial dimensions.",
          "Stakeholders, roles, and incentives, with priority actions named.",
          "Practical options for decision-making and program design.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Options and a sequence to improve FSM performance and investment readiness.",
          "Governance and coordination gaps that limit service outcomes, stated clearly.",
          "Evidence municipal and program partners can use for the next step.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Field observation, interviews, and existing studies, screened against affordability, O&M realism, and institutional capacity.",
          "Diagnostic note, options analysis, stakeholder map, risk matrix, and a municipal FSM strategic plan.",
        ],
      },
    ],
    "Sanitation · FSM · municipal services · readiness",
  ),
  projectBlock(
    "6 · UNOPS — rehabilitation in post-conflict settings",
    "2007–2009 · Goma and Walikale, DRC · Rehabilitation expert engineer",
    [
      {
        title: "Scope",
        items: [
          "Field coordination and technical oversight for health facilities and basic infrastructure.",
          "Designs, specifications, and works supervision in constrained operating environments.",
          "Coordination with local authorities and civil society so delivery could continue.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "Rehabilitation outputs under security and access constraints, through planning and coordination.",
          "Quality held through supervision arrangements and documentation.",
          "Acceptance supported by clear communication and regular progress reviews.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Supervision plans, work sequencing, quality checks against specifications, and documentation for approvals and payments.",
          "Design and specification packages, progress and supervision reports, and handover inputs.",
        ],
      },
    ],
    "Post-conflict · rehabilitation · supervision · coordination",
  ),
  projectBlock(
    "7 · Utility performance — USAID LIFT / Tetra Tech",
    "2021–2022 · Goma, DRC · Performance manager (consultant)",
    [
      {
        title: "Scope",
        items: [
          "Service-provider performance: costs, KPIs, and operational constraints, to inform investment trade-offs.",
          "Procurement routines and QA/QC controls for works.",
          "Coordination of experts and stakeholder alignment so implementation could continue.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "A stronger evidence base for investment priority and performance actions.",
          "More predictable delivery through QA/QC and milestone tracking.",
          "Clearer accountability through reporting routines.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "KPI analysis, operational constraint mapping, and risk-based follow-up on milestones.",
          "Provider diagnostic inputs, KPI dashboards, procurement and QA/QC notes, and implementation tracking.",
        ],
      },
    ],
    "Utility performance · KPIs · delivery discipline · dashboards",
  ),
  projectBlock(
    "8 · Technical master planning — Mercy Corps",
    "2010–2017 · Eastern DRC · Infrastructure delivery manager · urban water and sanitation",
    [
      {
        title: "Scope",
        items: [
          "Engineering teams developing technical master plans for citywide water and sanitation.",
          "Design and delivery support for autonomous water systems in low-income urban areas.",
          "Construction readiness, supervision support, and donor-compliant reporting.",
        ],
      },
      {
        title: "Value delivered",
        items: [
          "A planning basis that investment programming and staged implementation can use.",
          "Service outcomes from system design matched to operational reality.",
          "Program management through monitoring tools and disciplined reporting.",
        ],
      },
      {
        title: "Approach and deliverables",
        items: [
          "Demand and service-area assessment, design options, cost realism, sequencing, and supervision routines.",
          "Technical master plans, design packages, workplans, monitoring tools, and donor reporting inputs.",
        ],
      },
    ],
    "Master planning · program design · urban services · implementation",
  ),
  { kind: "h", text: "How to read these sheets", spaced: true },
  {
    kind: "ul",
    items: [
      "Each sheet uses donor and MDB language for scope, approach, and value added.",
      "Names of clients stay at portfolio level unless a confidential version has been cleared.",
      "A confidential version can be prepared on request.",
    ],
  },
  { kind: "p", text: brandedContactLine("en") },
];

export const projectSheetPages: BrandedPage[] = [
  { kind: "flow", bodyClassName: pack, blocks: projectSheetBlocks },
];