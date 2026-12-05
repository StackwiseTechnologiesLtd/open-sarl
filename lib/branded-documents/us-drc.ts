import { brandedContactLine, type BrandedPage } from "@/lib/branded-document-model";

export const usDrcPages: BrandedPage[] = [
  {
    kind: "cover",
    kicker: "OPEN SARL · Optimum Engineering Services",
    title: "US–DRC Strategic Partnership Delivery Support",
    subtitle: "Kinshasa, Democratic Republic of the Congo",
    lead: "Advisory and delivery support, in English and French. Decision-ready outputs, and pathways that can be executed locally.",
  },
  {
    kind: "body",
    blocks: [
      { kind: "h", text: "Executive summary" },
      {
        kind: "p",
        text: "OPEN SARL supports governments, development partners, and private investors to translate the US–DRC Strategic Partnership into implementable, bankable, and compliant projects — particularly across critical minerals, energy, transport corridors, and enabling governance reforms.",
      },
      {
        kind: "p",
        text: "The work sits at the intersection of investment readiness, stakeholder coordination, and delivery. The role is to bridge U.S. standards and requirements with DRC operational realities, so commitments become measurable outcomes.",
      },
      {
        kind: "p",
        text: "Core promise: decision-ready outputs, plus implementation pathways that can be executed locally.",
      },
    ],
  },
  {
    kind: "body",
    blocks: [
      { kind: "h", text: "What we deliver" },
      { kind: "h", text: "A · SAR/QSP eligibility and investment readiness", spaced: true },
      {
        kind: "ul",
        items: [
          "Eligibility screening and compliance checklists: SAR/QSP criteria, ownership and control logic, offtake alignment, corridor feasibility.",
          "Investment-readiness dossiers: risk register, permitting map, governance plan, financing pathway.",
          "Bidder packs and due diligence coordination across technical, institutional, ESG, and stakeholder work.",
        ],
      },
      { kind: "h", text: "B · Corridor and infrastructure integration", spaced: true },
      {
        kind: "ul",
        items: [
          "Mine-to-corridor readiness: capacity, interfaces, costs, bottlenecks, and safety, including Sakania–Lobito and beyond.",
          "Performance and open-access KPIs aligned with corridor competitiveness.",
          "Phased investment plans and coordination across rail interface, industrial nodes, and utilities.",
        ],
      },
    ],
  },
  {
    kind: "body",
    blocks: [
      { kind: "h", text: "C · Governance and reform delivery" },
      {
        kind: "p",
        text: "Implementation, not policy notes left on a shelf.",
      },
      {
        kind: "ul",
        items: [
          "Process mapping and SOPs for the guichet unique, permitting, tax and VAT workflows, and customs interfaces.",
          "Institutional coordination: roles, escalation protocols, and reporting formats.",
          "Performance dashboards and implementation coaching for delivery units.",
        ],
      },
      { kind: "h", text: "D · Responsible sourcing, ASM formalization, and community interface", spaced: true },
      {
        kind: "ul",
        items: [
          "ASM pilot design: site selection, cooperatives and trading centers, traceability pathways.",
          "Stakeholder engagement and grievance mechanisms.",
          "Alternative livelihoods: program structure and monitoring frameworks.",
        ],
      },
    ],
  },
  {
    kind: "body",
    blocks: [
      { kind: "h", text: "How we work" },
      {
        kind: "ol",
        items: [
          "Diagnose (2–10 days): rapid fact base, stakeholder map, constraints, and decision gates.",
          "Structure (2–6 weeks): bankability logic, governance and contracting pathways, eligibility and compliance file.",
          "De-risk (ongoing): coordination rhythm, risk register, escalation protocol, and decision-ready reporting, so the work will actually happen.",
        ],
      },
      {
        kind: "ul",
        items: [
          "Stakeholder coordination in complex settings: ministries, SOEs, provinces, private operators, communities, and partners aligned around one delivery plan.",
          "Decision-ready formats: risk registers, implementation roadmaps, dashboards, investor memos, and donor-style annexes.",
        ],
      },
    ],
  },
  {
    kind: "body",
    blocks: [
      { kind: "h", text: "Typical clients" },
      {
        kind: "ul",
        items: [
          "U.S. and aligned investors and consortiums in mining, beneficiation, logistics, and energy.",
          "DRC public entities and state-owned enterprises.",
          "Development partners, DFIs, MDBs, and technical assistance programs.",
        ],
      },
      { kind: "h", text: "Use cases", spaced: true },
      {
        kind: "ul",
        items: [
          "Prepare a SAR/QSP project file for investor and Joint Steering Committee discussions.",
          "Design a corridor-linked investment plan: rail, industrial node, and utilities.",
          "Implement a guichet unique process and dashboard to reduce cycle time and uncertainty.",
          "Structure an ASM formalization pilot with governance, traceability, and community outcomes that can be checked.",
        ],
      },
      { kind: "h", text: "Engagement models", spaced: true },
      {
        kind: "ul",
        items: [
          "Fixed-scope packages (2–12 weeks) for readiness, structuring, or pilot design.",
          "Retainer support for stakeholder coordination, risk management, and reporting.",
          "Embedded advisory inside delivery units, TA teams, or consortium PMOs.",
        ],
      },
    ],
  },
  {
    kind: "body",
    blocks: [
      {
        kind: "cols",
        columns: [
          {
            title: "Core services",
            items: [
              "SAR/QSP eligibility and investor dossiers",
              "Investment readiness and bankability",
              "Stakeholder mapping and coordination",
              "Corridor readiness and logistics integration",
              "Governance reform implementation",
              "ASM formalization and responsible sourcing",
            ],
          },
          {
            title: "Sectors",
            items: [
              "Critical minerals",
              "Energy",
              "Transport and corridors",
              "Infrastructure integration",
              "Governance delivery",
            ],
          },
        ],
      },
      {
        kind: "cols",
        columns: [
          {
            title: "Operating model",
            items: ["Fixed-scope packages", "Retainers", "Embedded advisory"],
          },
          {
            title: "Languages and base",
            items: ["English", "Français", "Kinshasa, with field deployment"],
          },
        ],
      },
      { kind: "p", text: brandedContactLine("en") },
    ],
  },
];
