import type { Metadata } from "next";
import { notFound } from "next/navigation";
import portfolio from "@/content/portfolio.json";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return portfolio.projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = portfolio.projects.find((item) => item.slug === slug);
  if (!project) return {};
  return { title: `${project.name} — ${portfolio.name}`, description: project.summary };
}

export default async function CaseStudy({ params }: Props) {
  const { slug } = await params;
  const project = portfolio.projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <main className="work-page">
      <header className="work-heading">
        <a href="/work">All projects</a>
        <h1>{project.name}</h1>
        <p>{project.kind}</p>
      </header>
      <article className="work-case">
        <figure><img src={project.image} alt={project.alt} width={722} height={360} /></figure>
        <div className="work-story">
          <section><h2>The brief</h2><p>{project.summary}</p></section>
          <section><h2>The approach</h2><p>{project.approach}</p></section>
          <section><h2>Project focus</h2><p>{project.focus}</p></section>
          <section><h2>Tools</h2><p>{project.tools}</p></section>
        </div>
      </article>
    </main>
  );
}
