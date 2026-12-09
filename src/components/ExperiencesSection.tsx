import { Link } from "react-router-dom"
import { experiences } from "../data/cms"

export function ExperiencesSection() {
  return (
    <section
      className="section"
      style={{ padding: "64px 64px" }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(6, 1fr)",
          gap: 15,
        }}
      >
        {/* Heading */}
        <div style={{ gridColumn: "span 2" }}>
          <h2 className="text-h2" style={{ userSelect: "none" }}>Experience</h2>
        </div>

        {/* Roles — each clickable through to its detail page */}
        <div
          style={{
            gridColumn: "span 4",
            display: "flex",
            flexDirection: "column",
            gap: 40,
          }}
        >
          {experiences.map((exp) => (
            <Link
              key={exp.slug}
              to={`/experience/${exp.slug}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 24,
                paddingBottom: 20,
                color: "inherit",
                textDecoration: "none",
                transition: "opacity 0.2s ease",
              }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "0.6")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLAnchorElement).style.opacity = "1")}
            >
              {exp.logo ? (
                <img
                  src={exp.logo}
                  alt={exp.company}
                  style={{
                    width: 44,
                    height: 44,
                    objectFit: "contain",
                    padding: exp.logoBg ? 5 : 0,
                    borderRadius: 10,
                    background: exp.logoBg ?? "#000",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    display: "block",
                  }}
                />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: "#000",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontFamily: "var(--font-inter)",
                    fontSize: 20,
                    fontWeight: 600,
                  }}
                >
                  {exp.company.charAt(0)}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span className="text-h3">{exp.role} ↗</span>
                <span className="text-body" style={{ color: "#999999" }}>
                  {exp.company} · {exp.location}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
