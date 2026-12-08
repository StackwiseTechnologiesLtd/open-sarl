import Link from "next/link";
import { BrandedFlowPaginator } from "@/components/branded-flow-paginator";
import { DocumentA4Viewport } from "@/components/document-a4-viewport";
import { adminBrandingPath } from "@/lib/admin-routes";
import { bilingualPages } from "@/lib/branded-documents/bilingual";
import { documentSharePath } from "@/lib/documents";
import type { Dictionary, Locale } from "@/lib/i18n";
import { mailHref } from "@/lib/i18n";

function BrochureToolbarLinks({
  locale,
  dict,
  embedded = false,
  publicView = false,
}: {
  locale: Locale;
  dict: Dictionary;
  embedded?: boolean;
  publicView?: boolean;
}) {
  const b = dict.brochure;
  const v = dict.documentViewer;
  const home = `/${locale}`;
  const branding = adminBrandingPath(locale);

  if (publicView) {
    return (
      <div className="brochure-toolbar flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        <nav className="flex flex-wrap gap-x-4 gap-y-2">
          <Link href={home}>{b.back}</Link>
          <Link href={documentSharePath(locale, "capability-us-drc-en")}>{b.viewOfficialEn}</Link>
          <Link href={documentSharePath(locale, "capability-bilingual")}>{b.viewOfficialBilingual}</Link>
          <a href={mailHref(locale, "partner")}>{dict.cta.partner}</a>
        </nav>
      </div>
    );
  }

  const links = embedded ? (
    <>
      <a href={documentSharePath(locale, "capability-us-drc-en")}>{b.viewOfficialEn}</a>
      <a href={documentSharePath(locale, "capability-bilingual")}>{b.viewOfficialBilingual}</a>
      <a href={`${branding}#documents-templates`}>{b.templatesLink}</a>
      <a href={home}>{b.back}</a>
    </>
  ) : (
    <>
      <Link href={documentSharePath(locale, "capability-us-drc-en")}>{b.viewOfficialEn}</Link>
      <Link href={documentSharePath(locale, "capability-bilingual")}>{b.viewOfficialBilingual}</Link>
      <Link href={`${branding}#documents`}>{v.allDocuments}</Link>
      <Link href={`${branding}#documents-templates`}>{b.templatesLink}</Link>
      <Link href={home}>{b.back}</Link>
    </>
  );

  return (
    <div className="doc-a4-toolbar-meta">
      <p className="doc-a4-toolbar-note hidden sm:block">{b.officialNote}</p>
      <details className="doc-a4-toolbar-more sm:hidden">
        <summary className="text-sm font-semibold text-primary">{b.toolbarMore}</summary>
        <p className="mt-2 text-sm text-on-surface-variant">{b.officialNote}</p>
        <nav className="doc-a4-toolbar-links" aria-label={b.toolbarMore}>
          {links}
        </nav>
      </details>
      <nav className="doc-a4-toolbar-links hidden sm:flex" aria-label={b.toolbarMore}>
        {links}
      </nav>
    </div>
  );
}

export function CapabilityBrochure({
  locale,
  dict,
  embedded = false,
  publicView = false,
}: {
  locale: Locale;
  dict: Dictionary;
  embedded?: boolean;
  publicView?: boolean;
}) {
  const b = dict.brochure;
  const v = dict.documentViewer;
  const downloadName = "OPEN_Capability_Statement_EN-FR_Nov2026.pdf";

  return (
    <DocumentA4Viewport
      title={b.coverTitle}
      downloadLabel={v.downloadWebPdf}
      downloadFileName={downloadName}
      printLabel={b.print}
      pageCountHint={`November / Novembre 2026 · ${v.a4PagesHint}`}
      toolbarExtra={<BrochureToolbarLinks locale={locale} dict={dict} embedded={embedded} publicView={publicView} />}
    >
      {bilingualPages.map((page, index) =>
        page.kind === "flow" ? (
          <BrandedFlowPaginator
            key={`capability-${index}`}
            sectionKey={`capability-brochure-${index}`}
            blocks={page.blocks}
            bodyClassName={page.bodyClassName ?? "is-brief is-pack"}
          />
        ) : null,
      )}
    </DocumentA4Viewport>
  );
}
