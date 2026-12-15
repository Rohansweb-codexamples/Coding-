import { Route, Routes } from 'react-router-dom'
import ProjectsPage from './pages/ProjectsPage.jsx'
import EditorPage from './pages/EditorPage.jsx'
import ProjectViewPage from './pages/ProjectViewPage.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<ProjectsPage />} />
      <Route path="/projects" element={<ProjectsPage />} />
      <Route path="/project/:id" element={<EditorPage />} />
      <Route path="/view/:id" element={<ProjectViewPage />} />
      <Route
        path="*"
        element={
          <div className="not-found">
            <h1>That page is off stage</h1>
            <a className="btn btn--primary" href="/">
              Back to projects
            </a>
          </div>
        }
      />
    </Routes>
  )
}
