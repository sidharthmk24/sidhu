import type { ReactNode } from "react";
import portfolio from "@/content/portfolio.json";
import WorkHeader from "../work-header";

export default function CaseStudyLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <>
      <WorkHeader />
      {children}
      <footer className="work-footer">
        <a href="/">{portfolio.name}</a>
        <a href={`mailto:${portfolio.email}`}>{portfolio.email}</a>
      </footer>
    </>
  );
}
