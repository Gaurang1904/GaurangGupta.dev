import { Link } from "react-router-dom"
import { selectedWorks } from "../data/cms"

/* All projects as large cards, two per row; each opens its own page. */
export function WorksPage() {
  return (
    <div className="cv-works-page">
      <h1 className="cv-works-h" data-layer="Projects">Projects</h1>
      <div className="cv-works">
        {selectedWorks.map((w) => (
          <Link key={w.link} to={w.link} className="cv-work" data-layer={w.title} data-depth="1">
            <div className={w.thumbnail.endsWith(".svg") ? "cv-work-shot is-diagram" : "cv-work-shot"}>
              <img src={w.thumbnail} alt="" loading="lazy" />
            </div>
            <div className="cv-work-meta">
              <span className="cv-work-title">{w.title}</span>
              <span className="cv-work-tags">{w.tags}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
