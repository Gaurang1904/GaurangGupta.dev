import { useEffect } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { scrollToId } from "../components/SmoothScroll"
import { selectedWorks, experiences } from "../data/cms"

export function HomePage() {
  const { hash } = useLocation()

  // Sidebar links like /#projects land here; scroll to the section once rendered.
  useEffect(() => {
    if (hash) scrollToId(hash.slice(1))
  }, [hash])

  return (
    <div className="cv-home">
      <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Gaurang Gupta, AI Engineer
      </h1>

      <motion.div
        id="portrait"
        data-layer="profile.png"
        drag
        dragSnapToOrigin
        whileDrag={{ cursor: "grabbing" }}
        style={{ display: "inline-block", cursor: "grab", marginBottom: 48 }}
      >
        <img src="/profile.png" alt="Gaurang Gupta" width={180} height={200} draggable={false} style={{ display: "block", objectFit: "cover" }} />
      </motion.div>

      <div id="intro" data-layer="Intro">
        <p data-layer="Hi, I'm Gaurang…" data-depth="1">
          Hi, I'm Gaurang, an AI engineer who turns business requirements into systems that ship.
        </p>
        <p data-layer="I build LLM infrastructure…" data-depth="1">
          I build LLM infrastructure, agentic tooling and RAG systems, from a production multi-tenant CRM to an
          MCP-native gateway that lets AI agents transact across 10+ chains.
        </p>
        <p data-layer="Open to remote…" data-depth="1">
          Open to remote roles or relocation. Building something with LLMs?{" "}
          <a className="cv-link" href="mailto:gauranggupta192004@gmail.com">Let's talk</a>, or{" "}
          <a className="cv-link" href="/cv.pdf" download>grab my CV</a>.
        </p>
      </div>

      <h2 id="projects" className="cv-h" data-layer="Projects">Projects</h2>
      {selectedWorks.map((w) => (
        <Link key={w.link} to={w.link} className="cv-card" data-layer={w.title} data-depth="1">
          <img src={w.thumbnail} alt="" loading="lazy" />
          <div>
            <div className="cv-card-title">{w.title}</div>
            <div className="cv-card-tags">{w.tags}</div>
          </div>
        </Link>
      ))}

      <h2 id="experience" className="cv-h" data-layer="Experience">Experience</h2>
      <ul className="cv-jobs">
        {experiences.map((e) => (
          <li key={e.slug} data-layer={`${e.role}, ${e.company}`} data-depth="1">
            <Link to={`/experience/${e.slug}`}>
              <span>{e.role}, {e.company}</span>
              <span className="cv-period">{e.period}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 id="playground" className="cv-h" data-layer="Playground">Playground</h2>
      <p>
        Smart-contract prototypes, model demos and weekend builds.{" "}
        <Link className="cv-link" to="/Playground">See the playground ↗</Link>
      </p>
    </div>
  )
}
