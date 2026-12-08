import type { TextBlock } from "@/lib/branded-document-model";

export function BrandedDocumentBlocks({ blocks }: { blocks: TextBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => (
        <BlockView key={blockKey(block, index)} block={block} />
      ))}
    </>
  );
}

function blockKey(block: TextBlock, index: number) {
  if (block.kind === "kicker" || block.kind === "sheetTitle" || block.kind === "h" || block.kind === "p") {
    return `${block.kind}-${index}-${block.text.slice(0, 24)}`;
  }
  if (block.kind === "project") return `project-${index}-${block.title}`;
  if (block.kind === "ul" || block.kind === "ol") return `${block.kind}-${index}-${block.items[0]?.slice(0, 16) ?? ""}`;
  if (block.kind === "table") return `table-${index}-${block.rows[0]?.[0] ?? ""}`;
  return `cols-${index}-${block.columns[0]?.title ?? ""}`;
}

export function BlockView({ block }: { block: TextBlock }) {
  if (block.kind === "kicker") return <p className="doc-cover-kicker">{block.text}</p>;
  if (block.kind === "sheetTitle") return <h2 className="doc-sheet-title">{block.text}</h2>;
  if (block.kind === "h") {
    return (
      <h2 className={`doc-section-title${block.spaced ? " doc-section-title--spaced" : ""}`}>{block.text}</h2>
    );
  }
  if (block.kind === "p") return <p className="doc-prose">{block.text}</p>;
  if (block.kind === "ul") {
    return (
      <ul className="doc-list doc-list--tight">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    );
  }
  if (block.kind === "ol") {
    return (
      <ol className="doc-ordered">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  if (block.kind === "project") {
    return (
      <article className="doc-project">
        <h3 className="doc-project-title">{block.title}</h3>
        <p className="doc-project-meta">{block.meta}</p>
        {block.sections.map((section) => (
          <div key={section.title} className="doc-project-sec">
            <h4>{section.title}</h4>
            <ul>
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
        <p className="doc-project-tags">{block.tags}</p>
      </article>
    );
  }
  if (block.kind === "table") {
    return (
      <table className="doc-matrix">
        <thead>
          <tr>
            {block.headers.map((header) => (
              <th key={header} scope="col">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row[0]}>
              {row.map((cell, cellIndex) => (
                <td key={`${row[0]}-${cellIndex}`}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  return (
    <div className="doc-two-col">
      {block.columns.map((column) => (
        <section key={column.title} className="doc-card">
          <h3 className="doc-card-title">{column.title}</h3>
          <ul className="doc-list doc-list--tight">
            {column.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}