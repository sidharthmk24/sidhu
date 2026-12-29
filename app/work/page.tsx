import type { Metadata } from "next";
import portfolio from "@/content/portfolio.json";
import Gallery from "./gallery";
import "./gallery.css";

export const metadata: Metadata = {
  title: `Selected work — ${portfolio.name}`,
  description: `Explore web design, development and motion projects by ${portfolio.name}.`,
};

export default function ProjectIndex() {
  const projects = portfolio.projects.map(({ slug, name, kind, tools, image }) => ({
    slug, name, kind, tools, cover: image,
  }));
  return <Gallery projects={projects} />;
}
