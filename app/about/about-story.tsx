"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { paintPortrait } from "./portrait";
import { runCamera } from "./camera";

function LocalTime() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const clock = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit",
    });
    const update = () => setTime(clock.format(new Date()));
    update();
    const timer = window.setInterval(update, 10000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="india-time">India &nbsp; {time} IST</span>;
}

export default function AboutStory({ name, email }: { name: string; email: string }) {
  const story = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = story.current!;
    const controller = new AbortController();
    const photo = root.querySelector<HTMLImageElement>(".portrait img")!;
    const cloud = root.querySelector<HTMLElement>(".portrait-cloud")!;
    const stop = runCamera(root, cloud);
    // Leave the softly masked photo visible if canvas is unavailable.
    const paint = () => paintPortrait(photo, cloud, controller.signal).catch(() => {});
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    paint();
    return () => {
      theme.disconnect();
      controller.abort();
      stop();
    };
  }, []);

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const subject = `Project enquiry from ${fields.get("name")}`;
    const body = `${fields.get("message")}\n\n${fields.get("name")}\n${fields.get("reply")}`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <main ref={story} className="about-story" id="top">
      <header className="app-nav about-nav">
        <a href="/" className="about-brand">{name}</a>
        <nav aria-label="Main">
          <a href="/">Home</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <button type="button" className="theme-toggle" aria-label="Dark mode" suppressHydrationWarning />
        </nav>
      </header>
      <div className="about-opening">
        <div className="opening-stage">
          <h1><span>Creative</span> <span>Developer</span></h1>
          <div className="seated">
            <img src="/about/toon-seated.webp" alt="" width="1254" height="1254" fetchPriority="high" />
          </div>
          <a className="watch" href="#about">Scroll to explore <span aria-hidden="true">↓</span></a>
        </div>
      </div>
      <div className="photo-window" aria-hidden="true">
        <div className="portrait">
          <img src="/about/toon-portrait.webp" alt="" width="1672" height="941" />
          <div className="portrait-cloud" />
        </div>
      </div>
      <section id="about" className="about-copy">
        <div className="introduction">
          <h2>Hi, I’m<br />{name}.</h2>
          <p>I’m a creative developer based in India. I design and build websites, from the first sketch of a layout to the way a photograph moves as you scroll.</p>
        </div>
        <div className="practice">
          <h3>What I do <small>01 — 04</small></h3>
          <dl>
            <div><dt>Design</dt><dd>I map out the reading order, then set the type, spacing and colour around it.</dd></div>
            <div><dt>Development</dt><dd>I build responsive interfaces with React, Next.js and TypeScript.</dd></div>
            <div><dt>Motion</dt><dd>I use scroll, depth and timing to draw attention to the next part of a story.</dd></div>
            <div><dt>Prototyping</dt><dd>I test interactions in the browser to see how they feel with a mouse, a keyboard or a thumb.</dd></div>
          </dl>
        </div>
      </section>
      <section className="about-contact" id="contact" aria-label="Contact">
        <div className="contact-inner">
          <div className="contact-line"><LocalTime /><a href={`mailto:${email}`}>{email}</a></div>
          <div className="eyes" aria-hidden="true"><i /><i /><i /><i /></div>
          <h2>Get in touch</h2>
          <form onSubmit={compose}>
            <input type="text" name="name" autoComplete="name" aria-label="Your name" placeholder="Your name" required />
            <input type="email" name="reply" autoComplete="email" aria-label="Reply to" placeholder="Reply to" required />
            <textarea name="message" aria-label="Message" placeholder="Tell me about your project" required />
            <button type="submit">Open email draft <span aria-hidden="true">↗</span></button>
          </form>
          <footer><a href="/">© {name}</a><a href="#top">Back to top ↑</a></footer>
        </div>
      </section>
    </main>
  );
}
