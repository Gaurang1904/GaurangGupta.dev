import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { motion } from "framer-motion"
import { scrollToId } from "../components/SmoothScroll"
import { selectedWorks, experiences } from "../data/cms"

const featured = selectedWorks[0] // Dealdesk

// Portrait reacts to being dragged away: calm, shocked halfway to the screen edge, skull at the edge.
const PORTRAITS = ["/profile.webp", "/profile-shocked.webp", "/profile-skull.webp"]


export function HomePage() {
  const { hash } = useLocation()
  const [mood, setMood] = useState(0)

  // Sidebar links like /#projects land here; scroll to the section once rendered.
  useEffect(() => {
    if (hash) scrollToId(hash.slice(1))
  }, [hash])

  return (
    <div className="cv-home">
      <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
        Gaurang Gupta, Software Engineer
      </h1>

      <motion.div
        id="portrait"
        data-layer="profile.webp"
        drag
        dragSnapToOrigin
        whileDrag={{ cursor: "grabbing" }}
        onDrag={(e, { offset }) => {
          // How far toward the screen edge the pointer has travelled: 0 at grab point, 1 at the edge.
          const { clientX: x, clientY: y } = e as PointerEvent
          const fx = offset.x / (offset.x > 0 ? innerWidth - (x - offset.x) : x - offset.x)
          const fy = offset.y / (offset.y > 0 ? innerHeight - (y - offset.y) : y - offset.y)
          const f = Math.max(Math.abs(fx), Math.abs(fy))
          setMood(f > 0.9 ? 2 : f > 0.5 ? 1 : 0)
        }}
        onDragEnd={() => setMood(0)}
        style={{ display: "inline-block", position: "relative", cursor: "grab", marginBottom: 48 }}
      >
        {/* All three stay mounted and crossfade, so swaps never flash or wait on a download. */}
        {PORTRAITS.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={i === 0 ? "Gaurang Gupta" : ""}
            aria-hidden={i > 0 || undefined}
            width={180}
            height={200}
            draggable={false}
            style={{
              display: "block",
              objectFit: "cover",
              ...(i > 0 && { position: "absolute", inset: 0 }),
              opacity: i === 0 || mood === i ? 1 : 0,
              transition: "opacity 300ms ease",
            }}
          />
        ))}
      </motion.div>

      <div id="intro" data-layer="Intro">
        <p data-layer="Hi, I'm Gaurang…" data-depth="1">
          Hi, I'm Gaurang, a software engineer working across AI, data, backend and blockchain, turning business requirements into systems that ship.
        </p>
        <p data-layer="From voice automation…" data-depth="1">
          From voice automation and LLM agents to data analysis, ML models, backend APIs, full-stack web apps
          and smart contracts, I take each one all the way to production.
        </p>
        <p data-layer="Open to remote…" data-depth="1">
          Open to remote roles or relocation. Building something?{" "}
          <a className="cv-link" href="mailto:gauranggupta192004@gmail.com">Let's talk</a>, or{" "}
          <a className="cv-link" href="/cv.pdf" download>grab my CV</a>.
        </p>
      </div>

      {/* One featured project; the rest live in the sidebar's Pages list */}
      <h2 id="projects" className="cv-h" data-layer="Latest project">Latest project</h2>
      <div className="cv-feature" data-layer={featured.title} data-depth="1">
        <Link to={featured.link} className="cv-feature-shot" aria-label={featured.title}>
          <img src={featured.thumbnail} alt="Dealdesk landing page" loading="lazy" />
        </Link>
        <div className="cv-feature-copy">
          <span className="cv-feature-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h5l3-6 3 12 3-6h2" />
            </svg>
          </span>
          <p>
            <strong>Every lead, every deal, one desk.</strong> The sales CRM I built that KGF Developers runs its
            plot sales on, from Facebook lead to the last EMI.
          </p>
          <Link to={featured.link} className="cv-feature-btn">View project <span aria-hidden="true">↗</span></Link>
        </div>
      </div>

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
