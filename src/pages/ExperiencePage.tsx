import { useParams, Link } from "react-router-dom"
import { experiences } from "../data/cms"

export function ExperiencePage() {
  const { slug } = useParams<{ slug: string }>()
  const exp = experiences.find((e) => e.slug === slug)

  if (!exp) {
    return (
      <div
        className="page section"
        style={{ paddingTop: 120, paddingBottom: 120, textAlign: "center" }}
      >
        <h1 className="text-h2">Experience not found</h1>
        <Link to="/" style={{ color: "var(--color-text-secondary)", marginTop: 24, display: "inline-block" }}>
          ← Back home
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <div className="section" style={{ padding: "80px 64px 40px" }}>
        {/* Back link */}
        <Link
          to="/"
          className="text-h3"
          style={{ color: "var(--color-text-secondary)", display: "inline-block", marginBottom: 48 }}
        >
          ← Back
        </Link>

        {/* Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(6, 1fr)",
            gap: 15,
            marginBottom: 60,
          }}
        >
          <div style={{ gridColumn: "span 4" }}>
            {exp.logo ? (
              <img
                src={exp.logo}
                alt={exp.company}
                style={{
                  width: 72,
                  height: 72,
                  objectFit: "contain",
                  padding: exp.logoBg ? 8 : 0,
                  borderRadius: 14,
                  background: exp.logoBg ?? "#000",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  display: "block",
                  marginBottom: 28,
                }}
              />
            ) : (
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 14,
                  background: "#000",
                  border: "1px solid rgba(255, 255, 255, 0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontFamily: "var(--font-inter)",
                  fontSize: 32,
                  fontWeight: 600,
                  marginBottom: 28,
                }}
              >
                {exp.company.charAt(0)}
              </div>
            )}
            <p className="text-h3" style={{ color: "var(--color-text-secondary)", marginBottom: 12 }}>
              {exp.period}
            </p>
            <h1 className="text-h1">{exp.role}</h1>
            <p className="text-h3" style={{ marginTop: 12 }}>
              {exp.company}
              <span style={{ color: "var(--color-text-secondary)" }}> · {exp.location}</span>
            </p>
            {exp.website && (
              <a href={exp.website} target="_blank" rel="noreferrer" className="text-h3"
                style={{ color: "var(--color-text-secondary)", display: "inline-block", marginTop: 16 }}>
                {new URL(exp.website).hostname.replace(/^www\./, "")} ↗
              </a>
            )}
          </div>
          <div style={{ gridColumn: "span 2" }}>
            <p className="text-h3" style={{ color: "var(--color-text-secondary)", marginBottom: 8 }}>
              Stack
            </p>
            <p className="text-body">{exp.stack}</p>
          </div>
        </div>

        {/* Case-study rows, same look as project pages */}
        <div className="case">
          <section className="case-row">
            <h2 className="case-label">Overview</h2>
            <div className="case-body text-body"><p>{exp.summary}</p></div>
          </section>
          <section className="case-row">
            <h2 className="case-label">What I worked on</h2>
            <div className="case-body text-body work-list">
              {exp.workstreams.map((w, i) => (
                <article key={i} className="work">
                  <span className="work-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="work-title">{w.title}</h3>
                  <p className="work-sum">{w.summary}</p>
                  <ul>{w.points.map((pt, j) => <li key={j}>{pt}</li>)}</ul>
                </article>
              ))}
            </div>
          </section>
          <section className="case-row">
            <h2 className="case-label">Impact</h2>
            <div className="case-body text-body">
              <ul>{exp.impact.map((t, i) => <li key={i}>{t}</li>)}</ul>
            </div>
          </section>
          <section className="case-row">
            <h2 className="case-label">Stack</h2>
            <div className="case-body">
              <div className="chips">{exp.stack.split(" · ").map((t) => <span key={t} className="chip">{t}</span>)}</div>
            </div>
          </section>
          {(exp.website || exp.related) && (
            <section className="case-row">
              <h2 className="case-label">Links</h2>
              <div className="case-body text-body">
                <p className="case-links">
                  {exp.website && <a href={exp.website} target="_blank" rel="noreferrer">Company website ↗</a>}
                  {exp.related && <Link to={exp.related.href}>{exp.related.label} →</Link>}
                </p>
              </div>
            </section>
          )}
        </div>

        {/* Back to home */}
        <div style={{ padding: "80px 0 60px", borderTop: "1px solid var(--color-line)", marginTop: 40 }}>
          <Link to="/" className="text-h2">
            Back to home →
          </Link>
        </div>
      </div>
    </div>
  )
}
