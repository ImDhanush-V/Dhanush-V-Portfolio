import { CERTIFICATIONS, EDUCATION, EXPERIENCE, RESEARCH } from "@/src/data/experience";
import { PROFILE } from "@/src/data/profile";
import { PROJECTS } from "@/src/data/projects";
import { SERVICES } from "@/src/data/services";
import { TECH_STACK } from "@/src/data/techStack";

/**
 * Part 6 Semantic Screen-Reader & SEO Fallback DOM:
 * Visually hidden inside `#main-content` so search engines & assistive technologies
 * read the real factual copy of every room (Episodes, Profile, Skills, Letter).
 */
export default function SemanticFallbackDOM() {
  return (
    <section id="main-content" className="sr-only" aria-label="Portfolio Accessible Index">
      <h1>
        {PROFILE.name} — {PROFILE.titleTag}
      </h1>
      <p>{PROFILE.summary}</p>
      <p>
        Location: {PROFILE.location}. Degree: {PROFILE.degreeBadge}, {PROFILE.institution}.
      </p>

      <h2>Selected Projects</h2>
      <ul>
        {PROJECTS.map((p) => (
          <li key={p.id}>
            <h3>
              Project {p.num}: {p.title} ({p.year}) — {p.domain}
            </h3>
            <p>{p.shortDescription}</p>
            <p>Problem: {p.problem}</p>
            <p>Solution: {p.solution}</p>
            <p>Technologies: {p.technologies.join(", ")}</p>
          </li>
        ))}
      </ul>

      <h2>Profile (Experience, Education & Research)</h2>
      <ul>
        {EXPERIENCE.map((exp) => (
          <li key={exp.id}>
            <h3>
              {exp.role} at {exp.organization}
            </h3>
            <ul>
              {exp.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </li>
        ))}
        {RESEARCH.map((r) => (
          <li key={r.id}>
            <h3>
              {r.title} — {r.role} ({r.institution}, {r.period})
            </h3>
            <p>{r.details}</p>
          </li>
        ))}
        {EDUCATION.map((ed) => (
          <li key={ed.id}>
            <p>
              {ed.degree} — {ed.institution} ({ed.period})
            </p>
          </li>
        ))}
        {CERTIFICATIONS.map((c) => (
          <li key={c.id}>
            <p>
              {c.name} ({c.date})
            </p>
          </li>
        ))}
      </ul>

      <h2>Skills & Capabilities</h2>
      <ul>
        {SERVICES.map((s) => (
          <li key={s.id}>
            <h3>
              {s.num} {s.title}
            </h3>
            <p>{s.summary}</p>
          </li>
        ))}
      </ul>
      <p>Technical Arsenal: {TECH_STACK.map((t) => t.label).join(", ")}</p>

      <h2>Contact (Letter)</h2>
      <p>Email: {PROFILE.email}</p>
    </section>
  );
}
