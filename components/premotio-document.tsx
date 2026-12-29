import { readFile } from "node:fs/promises";
import { join } from "node:path";
import documents from "@/content/documents.json";

const { pages } = documents;

type DocumentKey = keyof typeof pages;

type Attributes = Record<string, string | undefined>;

function serializeRuntimeModule({ attrs, content }: { attrs: Attributes; content: string }) {
  if (attrs.src) {
    const source = attrs.src.replaceAll('"', "&quot;");
    return `<script type="module" src="${source}" crossorigin></script>`;
  }
  return `<script type="module">${content}</script>`;
}

export async function PremotioDocument({ name }: { name: DocumentKey }) {
  const page = pages[name];
  const parts = await Promise.all(page.fragments.map((file) =>
    readFile(join(process.cwd(), "content", "pages", name, file), "utf8"),
  ));
  const modules = page.scripts.filter(({ attrs }) => attrs.type === "module");
  const structuredData = page.scripts.filter(({ attrs }) => attrs.type === "application/ld+json");
  // The captured motion renderer owns this markup. React owns the wrapper and the route.
  const markup = parts.join("") + modules.map(serializeRuntimeModule).join("");

  return (
    <>
      <title>{page.title}</title>
      {(page.meta as Attributes[]).map((attributes, index) => (
        <meta
          key={index}
          name={attributes.name}
          property={attributes.property}
          content={attributes.content}
        />
      ))}
      {(page.links as Attributes[]).map((attributes, index) => (
        <link
          key={index}
          rel={attributes.rel}
          href={attributes.href}
          as={attributes.as}
          type={attributes.type}
          sizes={attributes.sizes}
          crossOrigin={attributes.crossorigin === "" ? "anonymous" : undefined}
        />
      ))}
      {structuredData.map(({ content }, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: content }} />
      ))}
      <div className="contents" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: markup }} />
    </>
  );
}
