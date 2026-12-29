import portfolio from "@/content/portfolio.json";
import "@/styles/legal-font.css";
import AboutStory from "./about-story";
import "./about.css";

export const metadata = {
  title: `About — ${portfolio.name}`,
  description: `Meet ${portfolio.name}, a creative developer working with web interfaces and motion.`,
};

export default function AboutPage() {
  return <AboutStory name={portfolio.name} email={portfolio.email} />;
}
