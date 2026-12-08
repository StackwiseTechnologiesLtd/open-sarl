import type { IconName } from "@/components/icon";
import { contactEmail, officeAddress, officeAddressLines } from "@/lib/site";

export { contactEmail } from "@/lib/site";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];

export const offices = [officeAddress] as const;

export function isLocale(value: string): value is Locale {
  return value === "fr" || value === "en";
}

export function getDictionary(locale: Locale) {
  return dictionaries[locale];
}

export function capabilityStatementPath(locale: Locale) {
  return `/${locale}/brochure`;
}

export function localePath(pathname: string, locale: Locale) {
  const hashIndex = pathname.indexOf("#");
  const path = hashIndex === -1 ? pathname : pathname.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : pathname.slice(hashIndex);
  const stripped = path.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";
  const normalized = stripped === "/" ? "" : stripped;
  return `/${locale}${normalized}${hash}`;
}

/** hreflang targets for a page that uses the same path suffix in both locales (hash omitted). */
export function pageAlternates(pathSuffix: string) {
  const suffix = pathSuffix.startsWith("/") ? pathSuffix : pathSuffix ? `/${pathSuffix}` : "";
  return { fr: `/fr${suffix}`, en: `/en${suffix}`, "x-default": `/fr${suffix}` } as const;
}

const polesHashes = ["#poles", "#poles-advisory", "#poles-engineering"] as const;

/** Primary nav target for the homepage hero (URL stays `/${locale}` without a hash). */
export const NAV_HOME_HREF = "#accueil" as const;

/** Nav items in copy use `#section`; resolve to routes where the homepage anchor is not enough. */
export function resolveNavItemHref(locale: Locale, itemHref: string) {
  const home = `/${locale}`;
  if (itemHref === NAV_HOME_HREF) return home;
  if (itemHref === "#portfolio") return `${home}/portfolio`;
  if (itemHref === "#contact") return `${home}/contact`;
  return `${home}${itemHref}`;
}

export function isNavActive(itemHref: string, hash: string, pathname: string) {
  if (itemHref === NAV_HOME_HREF) {
    if (!/^\/(fr|en)$/.test(pathname)) return false;
    return !hash || hash === NAV_HOME_HREF;
  }

  if (itemHref === "#portfolio") {
    if (/^\/(fr|en)\/portfolio\/?$/.test(pathname)) return true;
  }

  const anchor = itemHref.includes("#") ? itemHref.slice(itemHref.indexOf("#")) : itemHref;
  if (anchor === "#poles") {
    if (/^\/(fr|en)\/poles\//.test(pathname)) return true;
    if (!/^\/(fr|en)$/.test(pathname)) return false;
    if (!hash) return false;
    return polesHashes.includes(hash as (typeof polesHashes)[number]);
  }
  if (!/^\/(fr|en)$/.test(pathname)) return false;
  if (!hash) return false;
  return itemHref === hash || itemHref.endsWith(hash);
}

export function isPolesNavHash(hash: string) {
  return polesHashes.includes(hash as (typeof polesHashes)[number]);
}

type MailKind =
  | "project"
  | "publicProgram"
  | "privateInvestment"
  | "partner"
  | "newsletter"
  | "recruitment";

const subjects: Record<Locale, Record<MailKind, string>> = {
  fr: {
    project: "Discuter d'un projet",
    publicProgram: "Programme d'infrastructures publiques",
    privateInvestment: "Investissement privé en infrastructures",
    partner: "Devenir partenaire d'OPEN",
    newsletter: "Inscription newsletter",
    recruitment: "Recrutement",
  },
  en: {
    project: "Discuss a project",
    publicProgram: "Discuss a Public Infrastructure Programme",
    privateInvestment: "Assess a Private Infrastructure Investment",
    partner: "Partner with OPEN",
    newsletter: "Newsletter",
    recruitment: "Careers",
  },
};

export function mailSubject(locale: Locale, kind: MailKind) {
  return subjects[locale][kind];
}

export function mailHref(locale: Locale, kind: MailKind, body?: string) {
  const subject = encodeURIComponent(subjects[locale][kind]);
  const encodedBody = body ? `&body=${encodeURIComponent(body)}` : "";
  return `mailto:${contactEmail}?subject=${subject}${encodedBody}`;
}

const dictionaries = {
  fr: {
    meta: {
      title: "OPEN | Conseil et ingénierie d'infrastructures",
      description:
        "OPEN SARL, Kinshasa : conseil et ingénierie pour secteurs public et privé, préparation à la bancabilité et supervision en RDC et Afrique centrale.",
      og: {
        imageAlt: "OPEN SARL — conseil et ingénierie d'infrastructures, Kinshasa",
        eyebrow: "OPEN SARL",
        headline: "Conseil et ingénierie d'infrastructures",
        subline:
          "Kinshasa · RDC et Afrique centrale · secteurs public et privé, de la préparation à la supervision",
      },
    },
    ui: {
      brandName: "OPEN",
      skip: "Aller au contenu",
      menuOpen: "Ouvrir le menu",
      menuClose: "Fermer le menu",
      contact: "Contact",
      languageLabel: "Langue",
      carouselPrev: "Pôle précédent",
      carouselNext: "Pôle suivant",
      carouselLabel: "Offres OPEN",
    },
    adminAuth: {
      metaTitle: "Charte et documents",
      title: "Connexion équipe",
      lead:
        "Saisissez votre adresse professionnelle. Nous vous envoyons un code à usage unique pour ouvrir la charte, les modèles et le composeur.",
      emailLabel: "Adresse e-mail",
      emailHint: "Seules les adresses autorisées par OPEN peuvent recevoir un code.",
      sendCode: "Recevoir le code",
      sendingCode: "Envoi…",
      codeSentTo: "Code envoyé à {email}.",
      changeEmail: "Utiliser une autre adresse",
      invalidEmail: "Adresse non reconnue. Vérifiez le format, puis réessayez.",
      requestFailed: "Impossible d'envoyer le code pour le moment. Réessayez dans un instant.",
      codeLabel: "Code à six chiffres",
      codeHint: "Le code expire au bout de dix minutes.",
      submit: "Valider le code",
      submitting: "Validation…",
      invalidCode: "Code refusé ou expiré. Demandez-en un nouveau si besoin.",
      notConfigured: "La connexion par e-mail n'est pas activée sur cet environnement.",
      backHome: "Retour au site OPEN",
      signOut: "Se déconnecter",
    },
    nav: [
      { href: NAV_HOME_HREF, label: "Accueil" },
      { href: "#missions", label: "Missions" },
      { href: "#poles", label: "Pôles" },
      { href: "#expertise", label: "Expertises" },
      { href: "#secteurs", label: "Secteurs" },
      { href: "#portfolio", label: "Références & analyses" },
    ],
    polesMenu: {
      ariaLabel: "Pôles OPEN : Infrastructure Advisory et Engineering & Delivery",
      kicker: "Deux métiers complémentaires au sein d'une même société",
      overviewHref: "#poles",
      overviewLabel: "Vue d'ensemble des pôles",
      practices: [
        {
          id: "advisory",
          href: "/poles/advisory",
          kicker: "Pôle 1",
          title: "OPEN Infrastructure Advisory",
          summary:
            "Préparation de projets, stratégie, diagnostic, bancabilité, structuration, AMO, assistance aux gouvernements et bailleurs, appui aux UGP/PIU, gestion des risques et pilotage de programmes.",
          highlights: "Préparation • Bancabilité • Stratégie • Appui institutionnel",
        },
        {
          id: "engineering",
          href: "/poles/engineering",
          kicker: "Pôle 2",
          title: "OPEN Engineering & Delivery",
          summary:
            "Études, ingénierie, conception et supervision au service du maître d'ouvrage — pas d'entrepreneur général ni de construction en propre.",
          highlights: "Ingénierie • Conception • Supervision • Appui à la mise en œuvre",
        },
      ],
    },
    polesSection: {
      title: "Nos pôles",
      intro:
        "Deux métiers internes d'une même société : préparation et bancabilité d'un côté, ingénierie et supervision de l'autre — complémentaires, sans rôle d'entrepreneur général EPC.",
      disclaimer:
        "Les prestations sont calibrées mandat par mandat selon les capacités, agréments et exigences d'indépendance applicables. Il ne s'agit pas de deux entités juridiques séparées.",
      scopeNoteAria: "Périmètre des deux pôles au sein d'OPEN SARL",
      practices: [
        {
          id: "advisory",
          icon: "account_balance" as IconName,
          kicker: "Infrastructure Advisory",
          title: "OPEN Infrastructure Advisory",
          summary:
            "Préparation de projets, stratégie, diagnostic, bancabilité, structuration, AMO, assistance aux gouvernements et bailleurs, appui aux UGP/PIU, gestion des risques et pilotage de programmes.",
          highlights: "Préparation • Bancabilité • Stratégie • Appui institutionnel",
        },
        {
          id: "engineering",
          icon: "construction" as IconName,
          kicker: "Engineering & Delivery",
          title: "OPEN Engineering & Delivery",
          summary:
            "Études, ingénierie, conception, supervision et administration contractuelle au bénéfice du maître d'ouvrage. Pas d'entrepreneur général ni de travaux en propre.",
          highlights: "Ingénierie • Conception • Supervision • Appui à la mise en œuvre",
        },
      ],
      exploreLabel: "Explorer ce pôle",
      valueChain: {
        title: "De la décision à l'exécution",
        intro:
          "Les deux pôles couvrent la chaîne de valeur des projets publics et privés : préparation finançable d'un côté, ingénierie et supervision de l'autre.",
        advisoryTag: "Pôle 1 · Advisory",
        engineeringTag: "Pôle 2 · Delivery",
        steps: [
          {
            id: "prioritisation",
            pole: "advisory" as const,
            label: "Priorisation & stratégie",
            description: "Pipelines, choix d'investissement et notes de décision.",
          },
          {
            id: "preparation",
            pole: "advisory" as const,
            label: "Préparation & bancabilité",
            description: "Faisabilité, structuration bailleurs et gestion des risques.",
          },
          {
            id: "engineering",
            pole: "engineering" as const,
            label: "Ingénierie & conception",
            description: "Études, conception et cahiers des charges exécutables.",
          },
          {
            id: "delivery",
            pole: "engineering" as const,
            label: "Supervision & mise en œuvre",
            description: "Contrôle d'exécution, reporting et appui au maître d'ouvrage.",
          },
        ],
      },
    },
    polePages: {
      shared: {
        capabilitiesTitle: "Champs d'intervention",
        projectsTitle: "Références professionnelles",
        projectsIntro:
          "Mandats validés pour publication : secteur, localisation, client, rôle d'OPEN, livrables et résultats. D'autres fiches seront ajoutées progressivement.",
        projectsEmpty:
          "Les références détaillées sont en cours de validation. Consultez les analyses et perspectives LinkedIn ci-dessous en attendant.",
        projectsEmptyPortfolioLink: "Voir les analyses",
        projectRole: "Rôle d'OPEN",
        projectSector: "Secteur",
        projectLocation: "Localisation",
        projectClient: "Client / contrepartie",
        statusRepresentative: "Typologie de mandat",
        backToPoles: "Tous les pôles",
        otherPole: "Voir l'autre pôle",
        contactCta: "Discuter d'un mandat",
        viewProject: "Voir le projet",
        viewOnLinkedIn: "Voir sur LinkedIn",
        backToPole: "Retour au pôle",
        moreProjects: "Autres projets",
        contextTitle: "Contexte du mandat",
        deliverablesTitle: "Livrables clés",
        challengeTitle: "Enjeu",
        approachTitle: "Approche OPEN",
        scopeTitle: "Périmètre d'intervention",
        outcomesTitle: "Résultats et effets recherchés",
        projectSnapshotTitle: "Informations clés du mandat",
        mandateType: "Type de mandat",
        mandateScopeNote:
          "Périmètre défini par mandat : capacités disponibles, qualifications applicables et indépendance requise. OPEN n'est pas un entrepreneur général (EPC).",
      },
      advisory: {
        metaTitle: "Infrastructure Advisory",
        metaDescription:
          "Préparation, bancabilité, stratégie et appui institutionnel : OPEN Infrastructure Advisory en RDC et Afrique centrale.",
        kicker: "Pôle 1",
        title: "OPEN Infrastructure Advisory",
        lead: "Préparer, structurer et piloter des programmes d'infrastructure pour des décisions finançables et exécutables.",
        body: "De la priorisation à la structuration financière, OPEN accompagne ministères, UGP/PIU, investisseurs et maîtres d'ouvrage privés avec des livrables orientés décision, dans le respect des règles d'indépendance du mandat.",
        capabilities: [
          "Préparation et faisabilité de projets",
          "Bancabilité, financement et allocation des risques",
          "Pipelines, priorisation et notes de décision",
          "Appui institutionnel, gouvernance et passation",
          "Programmes financés par bailleurs multilatéraux, bilatéraux et financeurs privés",
        ],
        projects: [],
      },
      engineering: {
        metaTitle: "Engineering & Delivery",
        metaDescription:
          "Ingénierie, conception, supervision et appui à l'exécution : OPEN Engineering & Delivery en RDC et Afrique centrale.",
        kicker: "Pôle 2",
        title: "OPEN Engineering & Delivery",
        lead: "Relier la préparation des projets aux réalités techniques : études, ingénierie, supervision et appui à la mise en œuvre.",
        body: "OPEN intervient en ingénierie, supervision et appui au maître d'ouvrage — jamais en tant qu'entrepreneur général. Les missions respectent les agréments applicables ; des partenaires d'exécution qualifiés sont mobilisés lorsque le mandat l'exige.",
        capabilities: [
          "Études techniques et ingénierie de conception",
          "Ingénierie de maître d'ouvrage et contrôle de conception",
          "Supervision de travaux et contrôle qualité côté maître d'ouvrage",
          "Administration contractuelle et reporting d'exécution",
          "Livrables de supervision et tableaux de bord pour le maître d'ouvrage",
        ],
        projects: [],
      },
    },
    projectDetails: {},
    portfolio: {
      title: "Portfolio",
      intro:
        "Références professionnelles et analyses sectorielles : deux volets distincts pour la crédibilité du mandat et le dialogue public.",
      viewAllCta: "Ouvrir le portfolio",
      pageTitle: "Portfolio",
      metaTitle: "Références & analyses | OPEN",
      metaDescription:
        "Références professionnelles OPEN SARL et analyses sur les infrastructures en RDC : mandats, perspectives LinkedIn et fiches projet.",
      pageIntro:
        "Références sélectionnées (mandats) et analyses & perspectives (publications LinkedIn). Les fiches projet seront enrichies après validation client.",
      experiencesTitle: "Références sélectionnées",
      experiencesIntro:
        "Projets et mandats où OPEN a un rôle vérifiable : projet, secteur, localisation, client, expertise, rôle, livrables et résultats.",
      experiencesEmpty:
        "Aucune fiche publiée pour l'instant. L'architecture est prête : les références validées s'ajouteront ici sans refonte du site.",
      insightsTitle: "Analyses et perspectives",
      insightsIntro:
        "Articles LinkedIn et notes de terrain sur la préparation, le financement et l'exécution. Ce ne sont pas des projets livrés par OPEN.",
      viewInsightCta: "Lire l'analyse",
      viewExperienceCta: "Voir la référence",
      viewOnLinkedIn: "Voir sur LinkedIn",
      backToPortfolio: "Retour aux références & analyses",
      moreInsights: "Autres analyses",
      insightKicker: "Analyse & perspective",
      referenceKicker: "Référence professionnelle",
      referenceSnapshotTitle: "Fiche référence",
      publicationTitle: "Publication",
      categories: [
        "Water & Urban Infrastructure",
        "Energy & Power Systems",
        "Strategic Corridors & Transport",
        "Donor-funded Infrastructure Programmes",
        "Project Preparation & Institutional Support",
      ],
      note: "Les analyses renvoient vers LinkedIn lorsque la source est publique. Les références détaillées suivront le modèle Projet · Localisation · Client · Expertise · Rôle.",
      mpamotProject: "Projet",
      mpamotLocation: "Localisation",
      mpamotClient: "Client",
      mpamotExpertise: "Domaine d'expertise",
      mpamotRole: "Rôle d'OPEN",
    },
    hero: {
      imageAlt: "Programmes d'infrastructures stratégiques en RDC",
      centerCta: "Voir les pôles",
      platform:
        "Priorités d'infrastructure, dossiers finançables, exécution suivie : une même équipe pour les trois.",
      scope:
        "Secteur public, bailleurs et investisseurs privés : préparation, ingénierie et supervision en RDC et Afrique centrale.",
      clients: [
        "Ministères & agences",
        "Investisseurs",
        "Bailleurs & IFI",
        "Promoteurs privés",
        "Développeurs de projets",
      ],
      departments: [
        {
          dept: "Infrastructure Advisory",
          watermark: "ADVISORY",
          title: "Infrastructure Advisory",
          subtitle: "Préparation & bancabilité",
          text: "Diagnostics, pipelines, structuration bailleurs et appui institutionnel, du concept au dossier finançable.",
          quote: "",
          cta: "Explorer le pôle Advisory",
          ctaHref: "/poles/advisory",
        },
        {
          dept: "Engineering & Delivery",
          watermark: "DELIVERY",
          title: "Engineering & Delivery",
          subtitle: "Ingénierie & exécution",
          text: "Études, conception, supervision et appui au maître d'ouvrage. OPEN n'est pas une entreprise de construction générale.",
          quote: "",
          cta: "Explorer le pôle Delivery",
          ctaHref: "/poles/engineering",
        },
      ],
    },
    markets: {
      title: "Public et privé",
      intro:
        "Deux marchés, une même exigence de bancabilité et d'exécution : OPEN intervient auprès des autorités, des bailleurs et des investisseurs privés.",
      needsLabel: "Besoins couverts",
      public: {
        title: "Secteur public & partenaires de développement",
        audience:
          "Gouvernements, administrations, agences publiques, régies, bailleurs et institutions de financement du développement.",
        cta: "Discuter d'un programme public",
        needs: [
          "Stratégie, priorisation et préparation de programmes",
          "Bancabilité, structuration bailleurs et gestion de portefeuille",
          "Assistance institutionnelle, UGP/PIU et gouvernance",
          "Ingénierie, supervision et reporting au maître d'ouvrage",
        ],
      },
      private: {
        title: "Secteur privé & investisseurs",
        audience:
          "Investisseurs, développeurs de projets, entreprises, industriels, promoteurs privés et propriétaires d'actifs.",
        cta: "Évaluer un investissement privé",
        needs: [
          "Préparation des investissements et revue de viabilité commerciale et technique",
          "PPA, concessions et structuration contractuelle",
          "Analyses CAPEX/OPEX et scénarios de risque",
          "Assistance au maître d'ouvrage, ingénierie, préparation des marchés et suivi d'exécution",
        ],
      },
    },
    financiers: {
      title: "Financeurs et parties prenantes",
      intro:
        "OPEN prépare et structure des dossiers pour une diversité de financeurs publics et privés, en dehors de toute liste fermée d'institutions.",
      disclaimer:
        "Ces catégories décrivent des profils de financeurs et d'investisseurs. Elles n'impliquent ni partenariat ni relation contractuelle avec une institution nommée, sauf mention explicite dans un mandat publié.",
      categories: [
        {
          title: "Institutions multilatérales & bailleurs",
          text: "Préparation et alignement pour programmes financés par des institutions de développement et des banques multilatérales.",
        },
        {
          title: "Agences bilatérales de coopération",
          text: "Structuration de projets en phase avec les procédures et exigences des coopérations techniques bilatérales.",
        },
        {
          title: "Banques commerciales & institutionnelles",
          text: "Analyses de bancabilité, garanties, covenants et documentation pour financements bancaires.",
        },
        {
          title: "Fonds d'investissement",
          text: "Revue de viabilité, structuration de risques et préparation des actifs pour des véhicules d'investissement.",
        },
        {
          title: "Assureurs & garanties",
          text: "Montages avec couverture de risques politiques, construction et dette lorsque requis par le modèle financier.",
        },
        {
          title: "Acteurs émergents & partenaires privés",
          text: "PPP, concessions et co-financements avec investisseurs stratégiques et nouvelles sources de capitaux en Afrique.",
        },
      ],
    },
    method: {
      title: "Expertise",
      intro:
        "Quatre domaines pour structurer des programmes publics et des investissements privés, avec les exigences de financement et d'exécution qui s'appliquent.",
      items: [
        {
          icon: "construction" as IconName,
          title: "Préparation des projets",
          text: "Diagnostics sectoriels, faisabilité, analyse d'options techniques et feuilles de route de mise en œuvre réalistes.",
        },
        {
          icon: "account_balance" as IconName,
          title: "Structuration pour financement bailleurs",
          text: "Notes conceptuelles, pipelines, tranches finançables et alignement sur les exigences des financeurs concernés.",
        },
        {
          icon: "rule" as IconName,
          title: "Bancabilité et gestion des risques",
          text: "Évaluation de maturité, registres de risques, analyse des capacités institutionnelles et choix de modèles de mise en œuvre.",
        },
        {
          icon: "visibility" as IconName,
          title: "Conseil stratégique",
          text: "Planification nationale et provinciale, stratégies corridors et connectivité, priorisation des investissements.",
        },
      ],
    },
    positioning: {
      title: "Présentation",
      text: "OPEN SARL, Kinshasa : conseil et ingénierie d'infrastructures via deux pôles complémentaires au sein d'une même société. Nous ne sommes pas un entrepreneur général EPC.",
      standards: [
        "Appui aux ministères, autorités, investisseurs privés et agences d'exécution.",
        "Production de livrables prêts pour décision : options, coûts, plans et risques.",
        "Réalisme d'exécution local et alignement sur les standards des financeurs concernés.",
        "Périmètre de mission défini par mandat : conseil, ingénierie et supervision au service du maître d'ouvrage.",
      ],
      imageAlt: "Planification et structuration de programmes d'infrastructure",
    },
    compare: {
      title: "Principes de travail et valeur pour nos clients",
      standardTitle: "Principes opérationnels",
      openTitle: "Valeur pour les clients OPEN SARL",
      openBadge: "OPEN SARL",
      standardItems: [
        {
          title: "Rigueur technique et intégrité professionnelle",
          text: "Des analyses fondées sur des standards reconnus et une posture indépendante.",
        },
        {
          title: "Solutions pragmatiques adaptées au contexte",
          text: "Des recommandations tenant compte des contraintes institutionnelles et opérationnelles locales.",
        },
        {
          title: "Résultats opérationnels, pas de rapports théoriques",
          text: "Priorité aux livrables actionnables, à la gouvernance claire et à un reporting prévisible.",
        },
      ],
      openItems: [
        {
          title: "Standards reconnus",
          text: "Réalisme d'exécution local, combiné aux exigences des financeurs multilatéraux, bilatéraux, bancaires et privés concernés.",
        },
        {
          title: "Livrables prêts pour décision",
          text: "Matériaux structurés pour Ministre, Gouverneur et Comités de pilotage.",
        },
        {
          title: "Appui indépendant",
          text: "Conseil et ingénierie au service du maître d'ouvrage — pas de construction en propre ni de risque d'entrepreneur général.",
        },
      ],
    },
    livrables: {
      title: "Livrables typiques",
      intro:
        "Des livrables concrets pour les décideurs publics comme pour investisseurs et maîtres d'ouvrage privés — diagnostic, études, dossiers finançables et suivi d'exécution.",
      visualNote:
        "Visuels indicatifs pour l'instant : photographies, cartes et extraits de mission remplaceront ces illustrations après validation.",
      catalog: "Télécharger la note de capacités",
      items: [
        {
          title: "Diagnostics et notes go/no-go",
          text: "Diagnostic rapide, screening de maturité et notes go/no-go pour comités de pilotage, investisseurs et autorités contractantes.",
        },
        {
          title: "Notes de décision",
          text: "Briefings pour Ministre, Gouverneur ou comité de pilotage : options, coûts, risques et recommandations.",
        },
        {
          title: "Études et revues techniques",
          text: "Faisabilité, études E&S, revues de conception et audits indépendants pour programmes publics et projets privés.",
        },
        {
          title: "Risques et analyses de coûts",
          text: "Registres de risques, analyses CAPEX/OPEX et scénarios pour sécuriser investissement et financement.",
        },
        {
          title: "Dossiers de consultation",
          text: "Termes de référence, dossiers bailleurs ou investisseurs, structuration PPA/concessions et feuilles de route de consultation.",
        },
        {
          title: "Supervision et tableaux de bord",
          text: "Plans de supervision, rapports de chantier, contrôle des livrables entreprise et tableaux de bord pour le maître d'ouvrage.",
        },
      ],
    },
    missions: {
      title: "Missions",
      intro:
        "Quatre modalités d'intervention : du diagnostic rapide à la co-delivery avec des partenaires techniques internationaux.",
      steps: [
        {
          range: "01",
          title: "Missions courtes",
          text: "Diagnostic, priorisation et briefing aux décideurs.",
          border: "tertiary" as const,
        },
        {
          range: "02",
          title: "Préparation de projets",
          text: "Du concept à la faisabilité : coordination des études et structuration.",
          border: "primary" as const,
        },
        {
          range: "03",
          title: "Appui intégré",
          text: "Rôles d'appui au sein des UGP/PIU ou équipes ministérielles.",
          border: "variant" as const,
        },
        {
          range: "04",
          title: "Mise en œuvre conjointe",
          text: "Collaboration avec bureaux internationaux et experts multidisciplinaires selon les besoins du mandat.",
          border: "tertiary" as const,
        },
      ],
    },
    sectors: {
      title: "Secteurs clés",
      items: [
        {
          id: "transport",
          title: "Transport & logistique",
          text: "Corridors transport et logistique.",
          gradient: "from-primary",
          titleClass: "font-headline-xl text-headline-xl",
          padding: "p-8",
          layout: "sm:col-span-2 sm:row-span-2 lg:col-span-2 lg:row-span-2",
        },
        {
          id: "energy",
          title: "Énergie",
          text: "Systèmes énergétiques et réseaux de production et de distribution.",
          gradient: "from-tertiary",
          titleClass: "font-headline-lg text-headline-lg",
          padding: "p-6",
          layout: "sm:col-span-2 lg:col-span-2",
        },
        {
          id: "water",
          title: "Eau & assainissement",
          text: "Infrastructures hydrauliques et services essentiels.",
          gradient: "from-secondary",
          titleClass: "font-headline-md text-headline-md",
          padding: "p-4",
          layout: "",
        },
        {
          id: "urban",
          title: "Infrastructures urbaines",
          text: "Infrastructures urbaines et territoriales.",
          gradient: "from-primary-container",
          titleClass: "font-headline-md text-headline-md",
          padding: "p-4",
          layout: "",
        },
      ],
    },
    modes: {
      title: "Modèle d'intervention",
      intro:
        "Comment OPEN travaille avec les autorités publiques et leurs partenaires techniques.",
      items: [
        {
          title: "Missions courtes",
          text: "Diagnostic, priorisation et briefing aux décideurs.",
          featured: false,
        },
        {
          title: "Préparation de projets",
          text: "Du concept à la faisabilité : coordination des études et structuration.",
          featured: false,
        },
        {
          title: "Appui intégré",
          text: "Rôles d'appui au sein des UGP/PIU ou équipes ministérielles.",
          featured: false,
        },
        {
          title: "Mise en œuvre conjointe",
          text: "Collaboration avec bureaux internationaux et experts multidisciplinaires selon les besoins.",
          featured: false,
        },
      ],
    },
    cta: {
      title: "Modalités de collaboration",
      text:
        "Autorités publiques, bailleurs, investisseurs et partenaires techniques : indiquez votre profil et le programme ou l'actif à préparer.",
      publicProgram: "Discuter d'un programme d'infrastructures publiques",
      privateInvestment: "Évaluer un investissement privé en infrastructures",
      partner: "Devenir partenaire d'OPEN",
      capabilityStatement: "Télécharger la note de capacités",
      generalContact: "Contact général",
    },
    footer: {
      about:
        "OPEN SARL, Kinshasa : conseil et ingénierie pour le secteur public, les bailleurs et les investisseurs privés en RDC et Afrique centrale.",
      companyLinks: [
        { href: NAV_HOME_HREF, label: "Accueil" },
        { href: "#marches", label: "Public & privé" },
        { href: "/about", label: "À propos" },
        { href: "/contact", label: "Contact" },
        { href: "#missions", label: "Missions" },
        { href: "#poles", label: "Pôles" },
        { href: "#expertise", label: "Expertises" },
        { href: "#portfolio", label: "Références & analyses" },
      ],
      sectors: "Secteurs",
      company: "Entreprise",
      contact: "Contact",
      rights: "Tous droits réservés.",
      legal: "Mentions légales",
      privacy: "Confidentialité",
      recruitment: "Recrutement",
      newsletter: "S'abonner à la newsletter",
      newsletterError: "Indiquez une adresse e-mail valide.",
      linkedin: "LinkedIn",
      mandateDisclaimer:
        "OPEN intervient dans le cadre de ses agréments et rôles déclarés ; les travaux soumis à qualification spécifique peuvent mobiliser des partenaires certifiés lorsque requis.",
    },
    brochure: {
      metaTitle: "Note de capacités",
      metaDescription:
        "Note de capacités OPEN SARL : conseil en infrastructures pour autorités publiques et bailleurs, basée à Kinshasa (RDC).",
      kicker: "OPEN SARL",
      title: "Note de capacités : Conseil en infrastructures",
      coverTitle: "Note de capacités",
      coverSubtitle: "Infrastructure Advisory & Engineering : RDC & Afrique centrale",
      lead: "Accompagner les autorités nationales et provinciales dans la préparation, la structuration et la mise en œuvre de programmes d'infrastructures stratégiques.",
      downloadOfficial: "Télécharger le PDF officiel (EN–US/RDC)",
      downloadBilingual: "PDF bilingue EN–FR",
      viewOfficialEn: "Note US / RDC (EN) · papeterie OPEN",
      viewOfficialBilingual: "Note bilingue EN / FR · papeterie OPEN",
      officialNote:
        "Les notes officielles s’ouvrent sur la papeterie OPEN. La lecture et le PDF téléchargé portent le même en-tête, le filigrane et le pied de page.",
      print: "Imprimer / PDF (version web)",
      templatesLink: "Modèles documentaires",
      toolbarMore: "Autres options et liens",
      back: "Retour à l'accueil",
    },
    legal: {
      metaTitle: "Mentions légales",
      title: "Mentions légales",
      intro:
        "Ce site présente OPEN SARL : branche conseil en infrastructures basée à Kinshasa (RDC), au service des autorités publiques et de leurs partenaires bailleurs.",
      editor: "Éditeur",
      publisher: "Directeur de la publication",
      publisherBody: "La direction d'OPEN SARL.",
      disclaimer:
        "Les informations décrivent l'offre. Elles ne constituent pas une offre contractuelle. Les références chiffrées, lorsqu'elles sont indiquées, décrivent un mandat précis et non une performance générale de la société.",
      back: "Retour à l'accueil",
    },
    privacy: {
      metaTitle: "Confidentialité",
      title: "Confidentialité",
      intro:
        "OPEN SARL ne dépose pas de traceur publicitaire sur ce site. La navigation ne crée pas de compte.",
      contactTitle: "Prise de contact",
      contactBody:
        "Les boutons de contact, de partenariat, de recrutement et de newsletter ouvrent votre messagerie. Le message part seulement si vous l'envoyez. OPEN SARL utilise alors l'adresse pour répondre, le temps du suivi de l'échange.",
      rightsTitle: "Vos demandes",
      rightsLead:
        "Pour accéder aux informations liées à un échange, les rectifier ou demander leur suppression, écrivez à",
      back: "Retour à l'accueil",
    },
    aboutPage: {
      metaTitle: "À propos",
      metaDescription:
        "OPEN SARL à Kinshasa : conseil et ingénierie d'infrastructures pour autorités publiques et investisseurs privés en RDC et Afrique centrale.",
      title: "OPEN SARL",
      intro:
        "OPEN SARL est une société de conseil et d'ingénierie basée à Kinshasa. Nous aidons autorités publiques, investisseurs privés et leurs partenaires à préparer, structurer et piloter des programmes d'infrastructures en RDC et en Afrique centrale.",
      roleTitle: "Ce que nous faisons",
      roleBody:
        "Deux pôles complémentaires au sein d'une même société — pas deux entités juridiques distinctes : conseil amont (préparation, faisabilité, structuration, appui institutionnel) et ingénierie de delivery (études, supervision, coordination). OPEN n'est pas un entrepreneur général EPC.",
      officeTitle: "Siège",
      officeBody: officeAddress,
      webLabel: "Site",
      contactCta: "Prendre contact",
      back: "Retour à l'accueil",
    },
    contactPage: {
      metaTitle: "Contact",
      metaDescription:
        "Contactez OPEN SARL à Kinshasa : programmes publics, investissements privés, partenariats et recrutement en RDC et Afrique centrale.",
      title: "Contact",
      intro:
        "Décrivez votre mandat, programme ou investissement. Nous revenons vers vous par e-mail pour préciser le périmètre et les prochaines étapes.",
      officeTitle: "Siège",
      directTitle: "E-mail direct",
      directHint: "Vous pouvez aussi écrire directement à",
      inquiryLabel: "Objet de la demande",
      nameLabel: "Nom et prénom",
      organizationLabel: "Organisation (facultatif)",
      emailLabel: "E-mail",
      phoneLabel: "Téléphone (facultatif)",
      messageLabel: "Message",
      messagePlaceholder:
        "Précisez le contexte, l'échéance, la localisation et le type d'appui attendu (conseil, ingénierie, supervision, etc.).",
      submit: "Envoyer le message",
      sending: "Envoi en cours…",
      successTitle: "Message envoyé",
      successBody: "Merci — nous avons bien reçu votre demande et reviendrons vers vous par e-mail.",
      errorValidation: "Vérifiez les champs en surbrillance.",
      errorGeneric: "Envoi impossible pour le moment. Réessayez ou utilisez le lien e-mail ci-dessous.",
      errorUnavailable: "Le formulaire en ligne n'est pas disponible ici : utilisez le bouton e-mail pour ouvrir votre messagerie.",
      privacyNote: "En envoyant ce formulaire, vous acceptez que OPEN traite ces informations pour répondre à votre demande (voir",
      privacyLink: "confidentialité",
      honeypotLabel: "Ne pas remplir",
      back: "Retour à l'accueil",
      inquiryOptions: {
        publicProgram: "Programme d'infrastructures publiques",
        privateInvestment: "Investissement privé en infrastructures",
        partner: "Partenariat avec OPEN",
        project: "Autre demande / mandat",
        recruitment: "Recrutement",
      },
    },
    notFound: {
      title: "Page introuvable",
      text: "Cette adresse ne correspond à aucune page du site OPEN.",
      back: "Retour à l'accueil",
    },
    documentsHub: {
      metaTitle: "Documents OPEN",
      metaDescription: "Notes de capacités et modèles : visualisation A4 et téléchargement.",
      title: "Documents",
      intro:
        "Les notes reçues d’OPEN sont reprises sur la papeterie officielle : aperçu A4, lien de lecture pour vos partenaires, PDF avec le même en-tête et pied de page.",
      brandLink: "Charte graphique : couverture, enveloppe, lettre, facture et cartes",
      viewInBrowser: "Ouvrir · PDF",
      webBadge: "Web · A4",
      webBrochureTitle: "Note de capacités (version web)",
      webBrochureDesc: "Pages letterhead OPEN : export PDF depuis le navigateur.",
      templateBadge: "Modèles",
      templatesSectionTitle: "Modèles documentaires",
      templatesSectionIntro:
        "En-tête, proposition et rapport sur une seule page A4 : textes de communication complets, export PDF.",
      templateTitle: "Modèles documentaires OPEN",
      templateDesc: "Voir la liste des trois gabarits OPEN.",
      backToList: "Retour à la liste des documents",
      titles: {
        capabilityUsDrcEn: "Capability Statement : US / RDC (EN)",
        capabilityBilingual: "Note de capacités EN / FR · novembre 2026",
        projectSheetsDonor: "Fiches projets : bailleurs (EN)",
      },
    },
    documentViewer: {
      downloadPdf: "Télécharger le PDF",
      downloadWebPdf: "Télécharger en PDF",
      openNewTab: "Ouvrir dans un nouvel onglet",
      readShare: "Lien de lecture",
      copyShare: "Copier le lien",
      shareCopied: "Lien copié",
      shareHint:
        "Ce lien ouvre le document sur la papeterie OPEN. Le PDF téléchargé reprend le même en-tête, le filigrane et le pied de page.",
      pdfHint: "Aperçu du fichier officiel. Utilisez « Télécharger » pour enregistrer une copie.",
      a4PagesHint: "Format A4 · faites défiler les pages",
      a4TwoPagesHint: "2 pages A4",
      allDocuments: "Tous les documents",
    },
    documentComposer: {
      kicker: "Rédaction",
      title: "Composer un document OPEN",
      lead: "Choisissez un gabarit, remplissez les champs, vérifiez l’aperçu avec en-tête, pied de page et filigrane, puis imprimez ou enregistrez le PDF.",
      backToDocuments: "Retour aux documents",
      formTitle: "Contenu",
      formAria: "Formulaire du document",
      previewTitle: "Aperçu",
      previewAria: "Aperçu du document",
      previewHint: "A4 · papeterie OPEN",
      templateLabel: "Modèle",
      templateTypes: {
        "official-letter": "Lettre officielle",
        invoice: "Facture",
        receipt: "Reçu",
        "invoice-receipt": "Facture + reçu",
        letterhead: "En-tête courrier",
        proposal: "Proposition",
        report: "Rapport",
      },
      includeCover: "Ajouter une page de couverture avant le document",
      coverPageTitle: "Page de couverture",
      coverKicker: "Bandeau de couverture",
      coverTitle: "Titre de couverture",
      pageCountHint: "{count} pages A4 · faites défiler",
      extraPagesTitle: "Pages supplémentaires",
      extraPagesHint: "Texte libre sur papier à en-tête (suite du dossier).",
      extraPageLabel: "Page",
      addExtraPage: "Ajouter une page",
      invoiceReceiptHint: "Le reçu reprend le numéro de facture et le total des lignes.",
      coverSubtitle: "Sous-titre",
      coverLead: "Accroche",
      date: "Date",
      recipientName: "Destinataire",
      recipientOrg: "Organisation",
      recipientAddress: "Adresse",
      recipientBlock: "Destinataire (une ligne par rang)",
      subject: "Objet / période",
      salutation: "Formule d’appel",
      body1: "Corps (§1)",
      body2: "Corps (§2)",
      signature: "Formule de politesse / signature",
      note: "Note de bas de page",
      lineItems: "Lignes de facture",
      addLine: "Ajouter une ligne",
      removeLine: "Retirer",
      place: "Lieu et date (reçu)",
      signOff: "Formule de signature",
      sectionTitle: "Titre de section",
      sectionBody: "Texte de section",
      bullets: "Puces (une par ligne)",
      longFormHint: "Les champs ci-dessous alimentent directement l’aperçu page par page.",
      openComposer: "Composer un document",
    },
    documentTemplatesHub: {
      metaTitle: "Modèles documentaires",
      metaDescription:
        "En-tête, proposition et rapport OPEN : gabarits A4 complets pour la communication institutionnelle, export PDF.",
      title: "Modèles documentaires",
      intro:
        "En-tête, proposition et rapport sur une vue A4. Remplacez les textes d’exemple avant envoi.",
      templateBadge: "Modèle · A4",
      allTemplates: "Tous les modèles",
      allTemplatesCombined: "Voir les trois modèles",
      combinedViewerTitle: "Modèles documentaires OPEN",
      combinedIntro:
        "En-tête (bandeau institutionnel + variante épurée filigrane), proposition et rapport : textes prêts à personnaliser.",
      pageCountHint: "{count} pages A4 · faites défiler",
      backToDocuments: "Retour aux documents",
    },
    documentTemplates: {
      print: "Imprimer",
      backToBrochure: "Retour à la note de capacités",
      coverHint: "Page de garde",
      bodyHint: "Contenu du document : remplacer ce texte.",
      sampleDate: "28 août 2024",
      toLabel: "À.",
      toName: "M. / Mme [Nom du destinataire]",
      toCompany: "Ministère / agence / bailleur",
      toAddress: `Adresse postale\n${officeAddress}`,
      classicVariant: {
        coverKicker: "Variante épurée · comparaison",
        coverTitle: "En-tête minimal",
        coverSubtitle: "Filigrane · pied de page contact",
        coverLead:
          "Mise en page sobre : logo en tête, marque en filigrane à droite, coordonnées en bas de page : sans bandeau géométrique.",
        footerAddressLines: [...officeAddressLines],
      },
      kinds: {
        letterhead: {
          title: "En-tête",
          desc: "Courriers officiels : variante institutionnelle (bandeau) et variante épurée (filigrane).",
          viewerTitle: "Modèle en-tête OPEN",
          intro: "Gabarit en-tête pour courriers et notes.",
          coverTitle: "En-tête OPEN",
          coverSubtitle: "Infrastructure Advisory & Engineering",
          coverLead:
            "Correspondance institutionnelle : charte OPEN SARL pour courriers, notes de service et transmissions aux partenaires.",
          subjectLabel: "Objet : [Préciser l’objet du courrier]",
          salutation: "Monsieur / Madame,",
          bodyParagraph1:
            "Nous avons l’honneur de vous adresser la présente note dans le cadre de [programme / dossier / mission]. OPEN SARL intervient en appui aux autorités publiques, aux unités de gestion de projet et aux partenaires au développement pour la préparation, l’ingénierie et le pilotage de programmes d’infrastructure en RDC et en Afrique centrale.",
          bodyParagraph2:
            "Veuillez trouver ci-joint [document / rapport / liste des pièces]. Nous restons à votre disposition pour tout complément d’information ou échange technique. Dans l’attente de votre retour, nous vous prions d’agréer, Monsieur / Madame, l’expression de nos salutations distinguées.",
          closing: "",
          signatureBlock: "Pour OPEN SARL\n[Nom et fonction]\nKinshasa",
        },
        proposal: {
          title: "Proposition",
          desc: "Offre de services : contexte, périmètre, livrables et conditions.",
          viewerTitle: "Modèle proposition OPEN",
          intro: "Gabarit proposition commerciale.",
          coverTitle: "Proposition de services",
          coverSubtitle: "Infrastructure Advisory & Engineering",
          coverLead:
            "Offre d’accompagnement technique pour la préparation, la structuration et la mise en œuvre d’un programme d’infrastructure.",
          toName: "Point focal / décideur",
          toCompany: "Institution cliente ou partenaire",
          subjectLabel: "Objet : Proposition d’accompagnement pour [intitulé du programme]",
          sectionObjectiveIntro:
            "OPEN SARL propose un appui intégré combinant conseil en amont (préparation, faisabilité, structuration) et ingénierie de delivery, aligné sur les standards des bailleurs et les procédures nationales.",
          sectionObjectiveTitle: "Contexte et objectifs",
          sectionObjective:
            "Le programme vise à [objectif principal]. OPEN mobilisera une équipe pluridisciplinaire pour sécuriser les phases amont, renforcer la capacité institutionnelle du maître d’ouvrage et produire des livrables exploitables pour le financement et la mise en œuvre.",
          sectionScopeTitle: "Périmètre proposé",
          sectionScopeBody: "La mission s’articule autour des volets suivants (durée et calendrier à valider avec le client) :",
          sectionScopeBullets: [
            "Diagnostic et cadrage : revue documentaire, ateliers avec les parties prenantes, feuille de route.",
            "Préparation / faisabilité : notes de concept, estimations, analyse des risques et plan de mitigation.",
            "Appui UGP / maître d’ouvrage : procédures, reporting, coordination des études et des consultations.",
            "Supervision technique et contrôle qualité sur les phases études et travaux, selon le périmètre retenu.",
          ],
          sectionDeliverablesTitle: "Livrables",
          sectionDeliverablesBody: "Les livrables seront remis en versions provisoires et finales, avec restitution aux instances de gouvernance du programme :",
          sectionDeliverablesBullets: [
            "Note de cadrage et plan de travail validé.",
            "Rapports d’étape et de fin de mission (FR / EN selon besoin).",
            "Dossiers techniques, matrices de risques et calendrier de mise en œuvre.",
            "Supports de restitution (présentation et synthèse exécutive).",
          ],
          sectionTermsTitle: "Modalités",
          sectionTermsBody:
            "Durée indicative : [X] mois. Équipe : directeur de mission, experts sectoriels, ingénieurs et appui administratif OPEN Kinshasa. Honoraires, déplacements et taxes : selon devis détaillé annexé. Validité de l’offre : 60 jours à compter de la date du présent document.",
        },
        report: {
          title: "Rapport",
          desc: "Compte rendu de mission : synthèse, constats, recommandations.",
          viewerTitle: "Modèle rapport OPEN",
          intro: "Gabarit rapport de mission ou note de synthèse.",
          coverTitle: "Rapport de mission",
          coverSubtitle: "Note de synthèse",
          coverLead:
            "Compte rendu d’activités et recommandations pour [programme / contrat / période de reporting].",
          reportPeriod: "Période couverte : [mois année – mois année]",
          reportIntro:
            "Le présent rapport consolide les activités réalisées par OPEN SARL sur la période indiquée, les principaux résultats obtenus et les suites recommandées pour le comité de pilotage et les partenaires techniques et financiers.",
          sectionSummaryTitle: "Synthèse exécutive",
          sectionSummaryBody:
            "Sur la période, l’équipe OPEN a [résumé en 3–4 phrases : jalons atteints, livrables remis, niveau d’avancement par rapport au plan de travail]. Les risques majeurs identifiés restent [synthèse]. Le programme demeure aligné sur les objectifs convenus avec le maître d’ouvrage.",
          sectionFindingsTitle: "Constats principaux",
          sectionFindingsBody: "Les éléments suivants ressortent de l’exécution et des revues menées avec les parties prenantes :",
          sectionFindingsBullets: [
            "Avancement technique : [état des études / travaux / validations].",
            "Gouvernance et reporting : [fréquence des instances, qualité des données].",
            "Capacité institutionnelle : [points forts et écarts UGP / MOA].",
            "Risques et mitigation : [top 3 risques et mesures en cours].",
          ],
          sectionNextTitle: "Prochaines étapes",
          sectionNextBody: "OPEN recommande de prioriser les actions ci-dessous pour la période à venir :",
          sectionNextBullets: [
            "Valider [livrable / décision] en comité de pilotage avant [date].",
            "Finaliser [étude / dossier de financement / appel d’offres].",
            "Renforcer [formation / procédure / ressource] identifiée en revue de mi-parcours.",
            "Planifier la mission de supervision / la revue indépendante du [trimestre].",
          ],
        },
      },
    },
  },
  en: {
    meta: {
      title: "OPEN | Infrastructure advisory & engineering",
      description:
        "OPEN SARL, Kinshasa: advisory and engineering for public and private sectors, bankability preparation, and supervision in the DRC and Central Africa.",
      og: {
        imageAlt: "OPEN SARL — infrastructure advisory and engineering, Kinshasa",
        eyebrow: "OPEN SARL",
        headline: "Infrastructure advisory & engineering",
        subline: "Kinshasa · DRC & Central Africa · public and private sectors, from preparation to supervision",
      },
    },
    ui: {
      brandName: "OPEN",
      skip: "Skip to content",
      menuOpen: "Open menu",
      menuClose: "Close menu",
      contact: "Contact",
      languageLabel: "Language",
      carouselPrev: "Previous practice",
      carouselNext: "Next practice",
      carouselLabel: "OPEN practices",
    },
    adminAuth: {
      metaTitle: "Brand guide and documents",
      title: "Team sign-in",
      lead:
        "Enter your work email. We send a one-time code to open the brand guide, templates, and composer.",
      emailLabel: "Email address",
      emailHint: "Only OPEN-approved addresses can receive a code.",
      sendCode: "Send code",
      sendingCode: "Sending…",
      codeSentTo: "Code sent to {email}.",
      changeEmail: "Use a different address",
      invalidEmail: "Address not recognized. Check the format and try again.",
      requestFailed: "We could not send a code right now. Try again in a moment.",
      codeLabel: "Six-digit code",
      codeHint: "The code expires after ten minutes.",
      submit: "Submit code",
      submitting: "Checking…",
      invalidCode: "Code rejected or expired. Request a new one if needed.",
      notConfigured: "Email sign-in is not enabled on this environment.",
      backHome: "Back to OPEN site",
      signOut: "Sign out",
    },
    nav: [
      { href: NAV_HOME_HREF, label: "Home" },
      { href: "#missions", label: "Missions" },
      { href: "#poles", label: "Practices" },
      { href: "#expertise", label: "Expertise" },
      { href: "#secteurs", label: "Sectors" },
      { href: "#portfolio", label: "Portfolio" },
    ],
    polesMenu: {
      ariaLabel: "OPEN practices : Infrastructure Advisory and Engineering & Delivery",
      kicker: "Two complementary practices within one firm",
      overviewHref: "#poles",
      overviewLabel: "Overview of our practices",
      practices: [
        {
          id: "advisory",
          href: "/poles/advisory",
          kicker: "Practice 1",
          title: "OPEN Infrastructure Advisory",
          summary:
            "Project preparation, strategy, diagnostics, bankability, structuring, owner's advisory, support to governments and donors, PIU/UGP support, risk management, and programme management.",
          highlights: "Preparation • Bankability • Strategy • Institutional support",
        },
        {
          id: "engineering",
          href: "/poles/engineering",
          kicker: "Practice 2",
          title: "OPEN Engineering & Delivery",
          summary:
            "Technical studies, design, and owner-side supervision — not a general contractor and not construction in our own name.",
          highlights: "Engineering • Design • Supervision • Implementation support",
        },
      ],
    },
    polesSection: {
      title: "Our practices",
      intro:
        "Two complementary practices within one firm : preparation and bankability on one side, engineering and supervision on the other — without an EPC or general-contractor role.",
      disclaimer:
        "Scope is defined mandate by mandate according to available capabilities, qualifications, and independence requirements. These are not separate legal entities.",
      scopeNoteAria: "Scope of OPEN SARL's two practices",
      practices: [
        {
          id: "advisory",
          icon: "account_balance" as IconName,
          kicker: "Infrastructure Advisory",
          title: "OPEN Infrastructure Advisory",
          summary:
            "Project preparation, strategy, diagnostics, bankability, structuring, owner's advisory, support to governments and donors, PIU/UGP support, risk management, and programme management.",
          highlights: "Preparation • Bankability • Strategy • Institutional support",
        },
        {
          id: "engineering",
          icon: "construction" as IconName,
          kicker: "Engineering & Delivery",
          title: "OPEN Engineering & Delivery",
          summary:
            "Studies, engineering, design, supervision, and contract administration for the project owner. Not a general contractor and not works in our own name.",
          highlights: "Engineering • Design • Supervision • Implementation support",
        },
      ],
      exploreLabel: "Explore this practice",
      valueChain: {
        title: "From decision to delivery",
        intro:
          "Both practices span public and private project lifecycles : bankable preparation on one side, engineering and supervision on the other.",
        advisoryTag: "Practice 1 · Advisory",
        engineeringTag: "Practice 2 · Delivery",
        steps: [
          {
            id: "prioritisation",
            pole: "advisory" as const,
            label: "Prioritisation & strategy",
            description: "Pipelines, investment choices, and decision briefs.",
          },
          {
            id: "preparation",
            pole: "advisory" as const,
            label: "Preparation & bankability",
            description: "Feasibility, donor structuring, and risk allocation.",
          },
          {
            id: "engineering",
            pole: "engineering" as const,
            label: "Engineering & design",
            description: "Studies, design, and executable tender packages.",
          },
          {
            id: "delivery",
            pole: "engineering" as const,
            label: "Supervision & delivery",
            description: "Construction oversight, reporting, and owner support.",
          },
        ],
      },
    },
    polePages: {
      shared: {
        capabilitiesTitle: "Scope of services",
        projectsTitle: "Selected experience",
        projectsIntro:
          "Mandates approved for publication: sector, location, client, OPEN role, deliverables, and results. More case sheets will follow.",
        projectsEmpty:
          "Detailed references are being validated. Read our LinkedIn insights and sector perspectives in the meantime.",
        projectsEmptyPortfolioLink: "View insights",
        projectRole: "OPEN role",
        projectSector: "Sector",
        projectLocation: "Location",
        projectClient: "Client / counterpart",
        statusRepresentative: "Representative mandate",
        backToPoles: "All practices",
        otherPole: "View the other practice",
        contactCta: "Discuss a mandate",
        viewProject: "View project",
        viewOnLinkedIn: "View on LinkedIn",
        backToPole: "Back to practice",
        moreProjects: "More projects",
        contextTitle: "Mandate context",
        deliverablesTitle: "Key deliverables",
        challengeTitle: "Challenge",
        approachTitle: "OPEN approach",
        scopeTitle: "Scope of work",
        outcomesTitle: "Results and intended effects",
        projectSnapshotTitle: "Key mandate information",
        mandateType: "Mandate type",
        mandateScopeNote:
          "Scope is set per mandate : available capabilities, applicable qualifications, and required independence. OPEN is not a general contractor (EPC).",
      },
      advisory: {
        metaTitle: "Infrastructure Advisory",
        metaDescription:
          "Project preparation, bankability, strategy, and institutional support : OPEN Infrastructure Advisory in the DRC and Central Africa.",
        kicker: "Practice 1",
        title: "OPEN Infrastructure Advisory",
        lead: "Prepare, structure, and steer infrastructure programmes toward bankable, implementable decisions.",
        body: "From prioritisation to finance-ready packaging, OPEN supports ministries, PIUs, private investors, and owners with decision-oriented deliverables, respecting each mandate's independence rules.",
        capabilities: [
          "Project preparation and feasibility",
          "Bankability, finance, and risk allocation",
          "Pipelines, prioritisation, and decision briefs",
          "Institutional support, governance, and procurement readiness",
          "Multilateral, bilateral, and private-financier programmes",
        ],
        projects: [],
      },
      engineering: {
        metaTitle: "Engineering & Delivery",
        metaDescription:
          "Engineering, design, supervision, and implementation support : OPEN Engineering & Delivery in the DRC and Central Africa.",
        kicker: "Practice 2",
        title: "OPEN Engineering & Delivery",
        lead: "Connect project preparation to technical reality : studies, engineering, supervision, and delivery support.",
        body: "OPEN delivers engineering, supervision, and owner support — never as a general contractor. Missions follow applicable licences; qualified execution partners are mobilised when the mandate requires.",
        capabilities: [
          "Technical studies and design engineering",
          "Owner's engineering and design control",
          "Works supervision and owner-side quality control",
          "Contract administration and execution reporting",
          "Supervision deliverables and owner dashboards",
        ],
        projects: [],
      },
    },
    projectDetails: {},
    portfolio: {
      title: "Portfolio",
      intro:
        "Selected professional experience and sector insights: two distinct tracks for mandate credibility and public dialogue.",
      viewAllCta: "Open portfolio",
      pageTitle: "Portfolio",
      metaTitle: "Experience & insights | OPEN",
      metaDescription:
        "OPEN SARL professional references and infrastructure insights for the DRC: mandates, LinkedIn perspectives, and project sheets.",
      pageIntro:
        "Selected experience (mandates) and insights & perspectives (LinkedIn). Project sheets will be enriched after client validation.",
      experiencesTitle: "Selected experience",
      experiencesIntro:
        "Projects and mandates with a verifiable OPEN role: project, sector, location, client, expertise, role, deliverables, and results.",
      experiencesEmpty:
        "No published case sheet yet. The structure is ready; validated references will be added here without refactoring the site.",
      insightsTitle: "Insights & perspectives",
      insightsIntro:
        "LinkedIn articles and field notes on preparation, finance, and delivery. These are not delivered OPEN projects.",
      viewInsightCta: "Read insight",
      viewExperienceCta: "View reference",
      viewOnLinkedIn: "View on LinkedIn",
      backToPortfolio: "Back to portfolio",
      moreInsights: "More insights",
      insightKicker: "Insight & perspective",
      referenceKicker: "Professional reference",
      referenceSnapshotTitle: "Reference sheet",
      publicationTitle: "Publication",
      categories: [
        "Water & Urban Infrastructure",
        "Energy & Power Systems",
        "Strategic Corridors & Transport",
        "Donor-funded Infrastructure Programmes",
        "Project Preparation & Institutional Support",
      ],
      note: "Insights link to LinkedIn when the source is public. Detailed references follow Project · Location · Client · Expertise · Role.",
      mpamotProject: "Project",
      mpamotLocation: "Location",
      mpamotClient: "Client",
      mpamotExpertise: "Expertise",
      mpamotRole: "OPEN role",
    },
    hero: {
      imageAlt: "Strategic infrastructure programs in the DRC",
      centerCta: "View our practices",
      platform:
        "Infrastructure priorities, financeable dossiers, tracked delivery: one team for all three.",
      scope:
        "Public authorities, development partners, and private investors : preparation, engineering, and supervision in the DRC and Central Africa.",
      clients: [
        "Ministries & agencies",
        "Investors",
        "DFIs & donors",
        "Private developers",
        "Project sponsors",
      ],
      departments: [
        {
          dept: "Infrastructure Advisory",
          watermark: "ADVISORY",
          title: "Infrastructure Advisory",
          subtitle: "Preparation & bankability",
          text: "Diagnostics, pipelines, donor structuring, and institutional support, from concept to financeable packages.",
          quote: "",
          cta: "Explore Advisory",
          ctaHref: "/poles/advisory",
        },
        {
          dept: "Engineering & Delivery",
          watermark: "DELIVERY",
          title: "Engineering & Delivery",
          subtitle: "Engineering & execution",
          text: "Studies, design, supervision, and owner support. OPEN is not a general contractor.",
          quote: "",
          cta: "Explore Delivery",
          ctaHref: "/poles/engineering",
        },
      ],
    },
    markets: {
      title: "Public and private",
      intro:
        "Two markets, one standard for bankability and delivery : OPEN works with authorities, financiers, and private investors.",
      needsLabel: "Typical needs",
      public: {
        title: "Public sector & development partners",
        audience:
          "Governments, public administrations and agencies, utilities, development finance institutions, and multilateral partners.",
        cta: "Discuss a public programme",
        needs: [
          "Strategy, prioritisation, and programme preparation",
          "Bankability, donor structuring, and portfolio management",
          "Institutional support, PIUs, and governance",
          "Engineering, supervision, and owner reporting",
        ],
      },
      private: {
        title: "Private sector & investors",
        audience:
          "Investors, project developers, corporates, industrials, private sponsors, and asset owners.",
        cta: "Assess a private investment",
        needs: [
          "Investment preparation and commercial & technical viability reviews",
          "PPAs, concessions, and contractual structuring",
          "CAPEX/OPEX analysis and risk scenarios",
          "Owner assistance, engineering, market preparation, and execution monitoring",
        ],
      },
    },
    financiers: {
      title: "Financiers and stakeholders",
      intro:
        "OPEN prepares and structures dossiers for a range of public and private financiers, not a closed list of institutions.",
      disclaimer:
        "These categories describe types of financiers and investors. They do not imply partnership or a contractual relationship with any named institution unless explicitly stated in a published mandate.",
      categories: [
        {
          title: "Multilateral institutions & development finance",
          text: "Preparation and alignment for programmes funded by development institutions and multilateral banks.",
        },
        {
          title: "Bilateral cooperation agencies",
          text: "Project structuring aligned with bilateral technical cooperation procedures and requirements.",
        },
        {
          title: "Commercial & institutional banks",
          text: "Bankability analysis, covenants, guarantees, and documentation for bank financing.",
        },
        {
          title: "Investment funds",
          text: "Viability review, risk structuring, and asset preparation for investment vehicles.",
        },
        {
          title: "Insurers & guarantee providers",
          text: "Structures with political, construction, and credit risk cover when the financial model requires it.",
        },
        {
          title: "Emerging players & private partners",
          text: "PPPs, concessions, and co-financing with strategic investors and new capital sources in Africa.",
        },
      ],
    },
    method: {
      title: "Expertise",
      intro:
        "Four areas to structure public programmes and private investments against finance and delivery requirements.",
      items: [
        {
          icon: "construction" as IconName,
          title: "Infrastructure project preparation",
          text: "Sector diagnostics, feasibility coordination, technical options analysis, and implementable project roadmaps.",
        },
        {
          icon: "account_balance" as IconName,
          title: "Donor-funded project structuring",
          text: "Concept notes, pipelines, financeable tranches, and alignment with the relevant financiers' requirements.",
        },
        {
          icon: "rule" as IconName,
          title: "Bankability and risk assessment",
          text: "Readiness and governance review, risk registers, capacity assessment, and delivery model choices.",
        },
        {
          icon: "visibility" as IconName,
          title: "Strategic infrastructure advisory",
          text: "National and provincial planning, corridor and connectivity strategy, and investment prioritization.",
        },
      ],
    },
    positioning: {
      title: "Firm overview",
      text: "OPEN SARL, Kinshasa : infrastructure advisory and engineering through two complementary practices within one firm. We are not an EPC general contractor.",
      standards: [
        "Support to ministries, authorities, private investors, and implementing agencies.",
        "Decision-ready outputs : options, costs, delivery plans, and risk-managed structures.",
        "Local delivery realism aligned with applicable financier standards.",
        "Mandate-scoped services : advisory, engineering, and supervision in support of the project owner.",
      ],
      imageAlt: "Planning and structuring infrastructure programs",
    },
    compare: {
      title: "How we work and value for our clients",
      standardTitle: "Operating principles",
      openTitle: "Value for OPEN SARL clients",
      openBadge: "OPEN SARL",
      standardItems: [
        {
          title: "Technical rigor and professional integrity",
          text: "Analysis grounded in recognized standards and an independent posture.",
        },
        {
          title: "Context-aware, pragmatic problem solving",
          text: "Recommendations that reflect local institutional and operational constraints.",
        },
        {
          title: "Actionable outputs, not theoretical reports",
          text: "Priority on deliverables, clear governance, and predictable reporting cadence.",
        },
      ],
      openItems: [
        {
          title: "Recognised standards",
          text: "Local delivery realism combined with requirements from multilateral, bilateral, banking, and private financiers as applicable.",
        },
        {
          title: "Decision-ready materials",
          text: "Structured briefs for Ministers, Governors, and Steering Committees.",
        },
        {
          title: "Independent advisory",
          text: "Advisory and engineering in support of the owner — not construction in our own name and not a general-contractor role.",
        },
      ],
    },
    livrables: {
      title: "Typical outputs delivered",
      intro:
        "Concrete deliverables for public decision-makers and private investors alike — from diagnostics and studies to finance-ready dossiers and execution tracking.",
      visualNote:
        "Placeholder visuals for now : mission photos, maps, and technical excerpts will replace these images once cleared for publication.",
      catalog: "Download our capability statement",
      items: [
        {
          title: "Diagnostics and go/no-go notes",
          text: "Rapid diagnostics, readiness screening, and go/no-go memoranda for steering committees, investors, and contracting authorities.",
        },
        {
          title: "Decision briefs",
          text: "Briefings for Ministers, Governors, or steering committees : options, costs, risks, and recommendations.",
        },
        {
          title: "Studies and technical reviews",
          text: "Feasibility, E&S studies, design reviews, and independent audits for public programmes and private projects.",
        },
        {
          title: "Risk registers and cost analysis",
          text: "Risk registers, CAPEX/OPEX analysis, and scenarios to secure investment and financing decisions.",
        },
        {
          title: "Consultation dossiers",
          text: "Terms of reference, financier or investor packs, PPA/concession structuring, and consultation roadmaps.",
        },
        {
          title: "Supervision plans and dashboards",
          text: "Supervision plans, site reporting, contractor deliverable reviews, and owner dashboards.",
        },
      ],
    },
    missions: {
      title: "Missions",
      intro:
        "Four ways we work with clients : from rapid diagnostics to joint delivery with international technical partners.",
      steps: [
        {
          range: "01",
          title: "Short advisory missions",
          text: "Diagnostic, prioritization, and briefing to decision-makers.",
          border: "tertiary" as const,
        },
        {
          range: "02",
          title: "Project preparation support",
          text: "Concept-to-feasibility, coordination of studies, and packaging.",
          border: "primary" as const,
        },
        {
          range: "03",
          title: "Embedded advisory roles",
          text: "Support inside PIUs or ministerial project teams.",
          border: "variant" as const,
        },
        {
          range: "04",
          title: "Joint delivery",
          text: "Collaboration with international firms and multidisciplinary specialists as the mandate requires.",
          border: "tertiary" as const,
        },
      ],
    },
    sectors: {
      title: "Core sectors",
      items: [
        {
          id: "transport",
          title: "Transport & logistics",
          text: "Transport and logistics corridors.",
          gradient: "from-primary",
          titleClass: "font-headline-xl text-headline-xl",
          padding: "p-8",
          layout: "sm:col-span-2 sm:row-span-2 lg:col-span-2 lg:row-span-2",
        },
        {
          id: "energy",
          title: "Energy",
          text: "Energy and power systems.",
          gradient: "from-tertiary",
          titleClass: "font-headline-lg text-headline-lg",
          padding: "p-6",
          layout: "sm:col-span-2 lg:col-span-2",
        },
        {
          id: "water",
          title: "Water & sanitation",
          text: "Water and sanitation infrastructure.",
          gradient: "from-secondary",
          titleClass: "font-headline-md text-headline-md",
          padding: "p-4",
          layout: "",
        },
        {
          id: "urban",
          title: "Urban infrastructure",
          text: "Urban and regional infrastructure.",
          gradient: "from-primary-container",
          titleClass: "font-headline-md text-headline-md",
          padding: "p-4",
          layout: "",
        },
      ],
    },
    modes: {
      title: "Collaboration model",
      intro:
        "How OPEN works with public authorities and their technical partners.",
      items: [
        {
          title: "Short advisory missions",
          text: "Diagnostic, prioritization, and briefing to decision-makers.",
          featured: false,
        },
        {
          title: "Project preparation support",
          text: "Concept-to-feasibility, coordination of studies, and packaging.",
          featured: false,
        },
        {
          title: "Embedded advisory roles",
          text: "Support inside PIUs or ministerial project teams.",
          featured: false,
        },
        {
          title: "Joint delivery",
          text: "Collaboration with international firms and multidisciplinary experts as required.",
          featured: false,
        },
      ],
    },
    cta: {
      title: "How to work with OPEN",
      text:
        "Public authorities, financiers, investors, and technical partners: tell us your profile and the programme or asset you need to prepare.",
      publicProgram: "Discuss a Public Infrastructure Programme",
      privateInvestment: "Assess a Private Infrastructure Investment",
      partner: "Partner with OPEN",
      capabilityStatement: "Download Our Capability Statement",
      generalContact: "General contact",
    },
    footer: {
      about:
        "OPEN SARL, Kinshasa: advisory and engineering for public authorities, development partners, and private investors in the DRC and Central Africa.",
      companyLinks: [
        { href: NAV_HOME_HREF, label: "Home" },
        { href: "#marches", label: "Public & private" },
        { href: "/about", label: "About" },
        { href: "/contact", label: "Contact" },
        { href: "#missions", label: "Missions" },
        { href: "#poles", label: "Practices" },
        { href: "#expertise", label: "Expertise" },
        { href: "#portfolio", label: "Portfolio" },
      ],
      sectors: "Sectors",
      company: "Company",
      contact: "Contact",
      rights: "All rights reserved.",
      legal: "Legal notice",
      privacy: "Privacy",
      recruitment: "Careers",
      newsletter: "Subscribe to the newsletter",
      newsletterError: "Enter a valid email address.",
      linkedin: "LinkedIn",
      mandateDisclaimer:
        "OPEN works within its declared licences and roles; scopes requiring specific qualifications may involve certified partners when required.",
    },
    brochure: {
      metaTitle: "Capability statement",
      metaDescription:
        "OPEN SARL infrastructure advisory capability statement for government and donor partners, based in Kinshasa, DRC.",
      kicker: "OPEN SARL",
      title: "Infrastructure advisory capability statement",
      coverTitle: "Capability Statement",
      coverSubtitle: "US–DRC & Central Africa : Infrastructure Advisory & Engineering",
      lead: "Supporting national and provincial governments to prepare, structure, and deliver strategic infrastructure programs.",
      downloadOfficial: "Download official PDF (US–DRC EN)",
      downloadBilingual: "Bilingual PDF (EN–FR)",
      viewOfficialEn: "US / DRC note (EN) · OPEN stationery",
      viewOfficialBilingual: "Bilingual note EN / FR · OPEN stationery",
      officialNote:
        "The official notes open on OPEN stationery. Reading and the downloaded PDF use the same header, watermark, and footer.",
      print: "Print / save web version",
      templatesLink: "Document templates",
      toolbarMore: "More options and links",
      back: "Back to home",
    },
    legal: {
      metaTitle: "Legal notice",
      title: "Legal notice",
      intro:
        "This site presents OPEN SARL : an infrastructure advisory branch based in Kinshasa, DRC, serving public authorities and their development partners.",
      editor: "Publisher",
      publisher: "Publication director",
      publisherBody: "The management of OPEN SARL.",
      disclaimer:
        "The information describes the offer. It is not a contractual offer. Figures, where shown, describe a specific mandate rather than a firm-wide performance claim.",
      back: "Back to home",
    },
    privacy: {
      metaTitle: "Privacy",
      title: "Privacy",
      intro:
        "OPEN SARL does not place advertising trackers on this site. Browsing does not create an account.",
      contactTitle: "Getting in touch",
      contactBody:
        "Contact, partnership, careers and newsletter actions open your own email app. A message is sent only if you send it. OPEN SARL then uses the address to reply, for as long as the exchange needs follow-up.",
      rightsTitle: "Your requests",
      rightsLead:
        "To access, correct or delete information linked to an exchange, write to",
      back: "Back to home",
    },
    aboutPage: {
      metaTitle: "About",
      metaDescription:
        "OPEN SARL in Kinshasa: infrastructure advisory and engineering for public authorities and private investors in the DRC and Central Africa.",
      title: "OPEN SARL",
      intro:
        "OPEN SARL is an advisory and engineering firm based in Kinshasa. We help public authorities, private investors, and their partners prepare, structure, and steer strategic infrastructure programmes in the DRC and Central Africa.",
      roleTitle: "What we do",
      roleBody:
        "Two complementary practices within one firm — not separate legal entities : upstream advisory (preparation, feasibility, structuring, institutional support) and delivery engineering (studies, supervision, coordination). OPEN is not an EPC general contractor.",
      officeTitle: "Office",
      officeBody: officeAddress,
      webLabel: "Website",
      contactCta: "Get in touch",
      back: "Back to home",
    },
    contactPage: {
      metaTitle: "Contact",
      metaDescription:
        "Contact OPEN SARL in Kinshasa : public programmes, private investment, partnerships, and careers in the DRC and Central Africa.",
      title: "Contact",
      intro:
        "Tell us about your mandate, programme, or investment. We reply by email to clarify scope and next steps.",
      officeTitle: "Office",
      directTitle: "Direct email",
      directHint: "You can also write directly to",
      inquiryLabel: "Reason for contact",
      nameLabel: "Full name",
      organizationLabel: "Organisation (optional)",
      emailLabel: "Email",
      phoneLabel: "Phone (optional)",
      messageLabel: "Message",
      messagePlaceholder:
        "Share context, timing, location, and the type of support you need (advisory, engineering, supervision, etc.).",
      submit: "Send message",
      sending: "Sending…",
      successTitle: "Message sent",
      successBody: "Thank you — we received your request and will reply by email.",
      errorValidation: "Please check the highlighted fields.",
      errorGeneric: "We could not send your message right now. Try again or use the email link below.",
      errorUnavailable:
        "Online delivery is not available in this environment : use the email button to open your mail app.",
      privacyNote: "By sending this form, you agree that OPEN may process this information to respond (see",
      privacyLink: "privacy",
      honeypotLabel: "Leave blank",
      back: "Back to home",
      inquiryOptions: {
        publicProgram: "Public infrastructure programme",
        privateInvestment: "Private infrastructure investment",
        partner: "Partner with OPEN",
        project: "Other enquiry / mandate",
        recruitment: "Careers",
      },
    },
    notFound: {
      title: "Page not found",
      text: "This address does not match a page on the OPEN site.",
      back: "Back to home",
    },
    documentsHub: {
      metaTitle: "OPEN documents",
      metaDescription: "Capability statements and templates : A4 preview and download.",
      title: "Documents",
      intro:
        "Notes supplied by OPEN are laid out on official stationery: A4 preview, a reading link for partners, and a PDF with the same header and footer.",
      brandLink: "Brand guidelines : cover, envelope, letter, invoice and cards",
      viewInBrowser: "Open · PDF",
      webBadge: "Web · A4",
      webBrochureTitle: "Capability statement (web version)",
      webBrochureDesc: "OPEN letterhead pages : export PDF from the browser.",
      templateBadge: "Templates",
      templatesSectionTitle: "Document templates",
      templatesSectionIntro:
        "Letterhead, proposal, and report on one A4 page : full communication copy and PDF export.",
      templateTitle: "OPEN document templates",
      templateDesc: "Browse the three OPEN layout templates.",
      backToList: "Back to document list",
      titles: {
        capabilityUsDrcEn: "Capability Statement : US / DRC (EN)",
        capabilityBilingual: "Capability statement EN / FR · November 2026",
        projectSheetsDonor: "Project sheets : donors (EN)",
      },
    },
    documentViewer: {
      downloadPdf: "Download PDF",
      downloadWebPdf: "Download as PDF",
      openNewTab: "Open in new tab",
      readShare: "Reading link",
      copyShare: "Copy link",
      shareCopied: "Link copied",
      shareHint:
        "This link opens the document on OPEN stationery. The downloaded PDF uses the same header, watermark, and footer.",
      pdfHint: "Official file preview. Use Download to save a copy.",
      a4PagesHint: "A4 format · scroll through pages",
      a4TwoPagesHint: "2 A4 pages",
      allDocuments: "All documents",
    },
    documentComposer: {
      kicker: "Authoring",
      title: "Compose an OPEN document",
      lead: "Pick a template, fill in the fields, check the preview with header, footer band, and watermark, then print or save the PDF.",
      backToDocuments: "Back to documents",
      formTitle: "Content",
      formAria: "Document form",
      previewTitle: "Preview",
      previewAria: "Document preview",
      previewHint: "A4 · OPEN stationery",
      templateLabel: "Template",
      templateTypes: {
        "official-letter": "Official letter",
        invoice: "Invoice",
        receipt: "Receipt",
        "invoice-receipt": "Invoice + receipt",
        letterhead: "Letterhead",
        proposal: "Proposal",
        report: "Report",
      },
      includeCover: "Add a cover page before the document",
      coverPageTitle: "Cover page",
      coverKicker: "Cover kicker",
      coverTitle: "Cover title",
      pageCountHint: "{count} A4 pages · scroll through",
      extraPagesTitle: "Extra pages",
      extraPagesHint: "Free text on letterhead paper (continuation sheets).",
      extraPageLabel: "Page",
      addExtraPage: "Add a page",
      invoiceReceiptHint: "The receipt uses the invoice number and line total.",
      coverSubtitle: "Subtitle",
      coverLead: "Lead paragraph",
      date: "Date",
      recipientName: "Recipient",
      recipientOrg: "Organisation",
      recipientAddress: "Address",
      recipientBlock: "Recipient (one line per row)",
      subject: "Subject / period",
      salutation: "Salutation",
      body1: "Body (§1)",
      body2: "Body (§2)",
      signature: "Closing / signature",
      note: "Footnote",
      lineItems: "Invoice lines",
      addLine: "Add line",
      removeLine: "Remove",
      place: "Place and date (receipt)",
      signOff: "Sign-off line",
      sectionTitle: "Section title",
      sectionBody: "Section text",
      bullets: "Bullets (one per line)",
      longFormHint: "The fields below feed the page preview directly.",
      openComposer: "Compose a document",
    },
    documentTemplatesHub: {
      metaTitle: "Document templates",
      metaDescription:
        "OPEN letterhead, proposal, and report : full A4 templates for institutional communications and PDF export.",
      title: "Document templates",
      intro:
        "Letterhead, proposal, and report in one A4 scroll. Replace the sample copy before you send.",
      templateBadge: "Template · A4",
      allTemplates: "All templates",
      allTemplatesCombined: "View all three templates",
      combinedViewerTitle: "OPEN document templates",
      combinedIntro:
        "Letterhead (institutional banner + minimal watermark variant), proposal, and report : ready-to-edit copy.",
      pageCountHint: "{count} A4 pages · scroll through",
      backToDocuments: "Back to documents",
    },
    documentTemplates: {
      print: "Print",
      backToBrochure: "Back to capability statement",
      coverHint: "Cover page",
      bodyHint: "Document body : replace this placeholder text.",
      sampleDate: "August 28, 2024",
      toLabel: "TO.",
      toName: "Mr / Ms [Recipient name]",
      toCompany: "Ministry / agency / development partner",
      toAddress: `Postal address\n${officeAddress}`,
      classicVariant: {
        coverKicker: "Minimal variant · comparison",
        coverTitle: "Minimal letterhead",
        coverSubtitle: "Watermark · contact footer",
        coverLead:
          "Quiet layout: header logo, right-side watermark mark, contact lines at the foot : no geometric banner.",
        footerAddressLines: [...officeAddressLines],
      },
      kinds: {
        letterhead: {
          title: "Letterhead",
          desc: "Official letters : institutional (banner) and minimal (watermark) variants.",
          viewerTitle: "OPEN letterhead template",
          intro: "Letterhead layout for correspondence.",
          coverTitle: "OPEN letterhead",
          coverSubtitle: "Infrastructure Advisory & Engineering",
          coverLead:
            "Institutional correspondence : OPEN SARL branding for letters, service notes, and partner communications.",
          subjectLabel: "Re: [Subject of the letter]",
          salutation: "Dear Sir or Madam,",
          bodyParagraph1:
            "We are pleased to share this note in connection with [programme / file / assignment]. OPEN SARL supports public authorities, project implementation units, and development partners with preparation, engineering, and programme management for infrastructure across the DRC and Central Africa.",
          bodyParagraph2:
            "Please find attached [document / report / annex list]. We remain available for any technical clarification. Yours faithfully,",
          closing: "",
          signatureBlock: "For OPEN SARL\n[Name and title]\nKinshasa",
        },
        proposal: {
          title: "Proposal",
          desc: "Service offer : context, scope, deliverables, and terms.",
          viewerTitle: "OPEN proposal template",
          intro: "Commercial proposal layout.",
          coverTitle: "Proposal of services",
          coverSubtitle: "Infrastructure Advisory & Engineering",
          coverLead:
            "Technical assistance offer for preparation, structuring, and delivery of an infrastructure programme.",
          toName: "Focal point / decision-maker",
          toCompany: "Client institution or partner",
          subjectLabel: "Re: Proposal for technical assistance for [programme title]",
          sectionObjectiveIntro:
            "OPEN SARL proposes integrated support combining upstream advisory (preparation, feasibility, structuring) and delivery engineering, aligned with donor standards and national procedures.",
          sectionObjectiveTitle: "Context and objectives",
          sectionObjective:
            "The programme aims to [primary objective]. OPEN will field a multidisciplinary team to secure upstream phases, strengthen the client’s institutional capacity, and produce bankable outputs for financing and implementation.",
          sectionScopeTitle: "Proposed scope",
          sectionScopeBody: "The assignment is structured around the following workstreams (duration and schedule to be agreed with the client):",
          sectionScopeBullets: [
            "Diagnostic and framing: document review, stakeholder workshops, roadmap.",
            "Preparation / feasibility: concept notes, cost estimates, risk analysis and mitigation plan.",
            "PIU / client support: procedures, reporting, coordination of studies and consultations.",
            "Technical supervision and quality control on design and works phases, as agreed.",
          ],
          sectionDeliverablesTitle: "Deliverables",
          sectionDeliverablesBody: "Deliverables will be issued in draft and final versions, with presentations to the programme governance bodies:",
          sectionDeliverablesBullets: [
            "Framing note and validated work plan.",
            "Progress and final mission reports (FR / EN as required).",
            "Technical files, risk matrices, and implementation schedule.",
            "Briefing pack (slides and executive summary).",
          ],
          sectionTermsTitle: "Terms",
          sectionTermsBody:
            "Indicative duration: [X] months. Team: mission director, sector experts, engineers, and OPEN Kinshasa administrative support. Fees, travel, and taxes: per detailed quote attached. Offer validity: 60 days from the date of this document.",
        },
        report: {
          title: "Report",
          desc: "Mission report : summary, findings, and recommendations.",
          viewerTitle: "OPEN report template",
          intro: "Mission report or briefing note layout.",
          coverTitle: "Mission report",
          coverSubtitle: "Briefing note",
          coverLead: "Activity report and recommendations for [programme / contract / reporting period].",
          reportPeriod: "Reporting period: [Month Year – Month Year]",
          reportIntro:
            "This report consolidates OPEN SARL’s activities over the period indicated, key results achieved, and recommended follow-up for the steering committee and technical and financial partners.",
          sectionSummaryTitle: "Executive summary",
          sectionSummaryBody:
            "During the period, the OPEN team [3–4 sentence summary: milestones, deliverables submitted, progress vs. work plan]. Major risks remain [summary]. The programme stays aligned with objectives agreed with the client.",
          sectionFindingsTitle: "Key findings",
          sectionFindingsBody: "The following points emerge from delivery and reviews with stakeholders:",
          sectionFindingsBullets: [
            "Technical progress: [status of studies / works / approvals].",
            "Governance and reporting: [meeting cadence, data quality].",
            "Institutional capacity: [PIU / client strengths and gaps].",
            "Risks and mitigation: [top 3 risks and ongoing measures].",
          ],
          sectionNextTitle: "Next steps",
          sectionNextBody: "OPEN recommends prioritising the actions below for the coming period:",
          sectionNextBullets: [
            "Validate [deliverable / decision] in steering committee by [date].",
            "Finalise [study / financing package / tender documents].",
            "Strengthen [training / procedure / resource] flagged at mid-term review.",
            "Schedule supervision mission / independent review for [quarter].",
          ],
        },
      },
    },
  },
} as const;

export type Dictionary = (typeof dictionaries)[Locale];
