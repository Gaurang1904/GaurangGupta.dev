import { Routes, Route } from "react-router-dom"
import { useTheme } from "./components/ThemeToggle"
import { useSmoothScroll, ScrollToTop } from "./components/SmoothScroll"
import { AuraWidget } from "./components/AuraWidget"
import { CanvasShell } from "./components/CanvasShell"
import { HomePage } from "./pages/HomePage"
import { WorksPage } from "./pages/WorksPage"
import { ProjectPage } from "./pages/ProjectPage"
import { ExperiencePage } from "./pages/ExperiencePage"
import { PlaygroundPage } from "./pages/PlaygroundPage"
import { NotFoundPage } from "./pages/NotFoundPage"

export default function App() {
  const { theme, toggle } = useTheme()
  useSmoothScroll()

  return (
    <>
    <AuraWidget />
    <CanvasShell theme={theme} onToggle={toggle}>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<WorksPage />} />
        <Route path="/experience/:slug" element={<ExperiencePage />} />
        <Route path="/:slug" element={<ProjectPage />} />
        <Route path="/Playground" element={<PlaygroundPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </CanvasShell>
    </>
  )
}
