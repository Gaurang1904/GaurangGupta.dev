import { Link } from "react-router-dom"
import { motion } from "framer-motion"

interface ProjectCardProps {
  title: string
  tags: string
  link: string
  thumbnail?: string
  index: number
}

export function ProjectCard({ title, tags, link, thumbnail, index }: ProjectCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      style={{ marginBottom: 40 }}
    >
      <Link to={link} className="proj-card">
        {thumbnail && (
          <div className="proj-cover-wrap">
            <img className="proj-cover" src={thumbnail} alt={title} loading="lazy" />
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <h3
            className="text-h2"
            style={{ fontSize: "clamp(22px, 3vw, 36px)" }}
          >
            {title}
          </h3>
          <p className="text-h3" style={{ color: "var(--color-text-secondary)" }}>
            {tags}
          </p>
        </div>
      </Link>
    </motion.div>
  )
}
