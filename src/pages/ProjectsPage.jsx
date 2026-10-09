import ProjectView from '../sections/projects/ProjectView.jsx'
import { PROJECTS } from '../data/projects.js'

export default function ProjectsPage({ project, onProject }) {
  return (
    <>
      <div className="project-switch" role="tablist" aria-label="Project">
        {Object.values(PROJECTS).map((p) => (
          <button key={p.id} role="tab" aria-selected={project === p.id} className={project === p.id ? 'active' : ''} onClick={() => onProject(p.id)}>
            <span className="ps-kind">{p.kind}</span>
            <b>{p.name}</b>
            <span className="ps-tag">{p.tagline}</span>
          </button>
        ))}
      </div>
      <ProjectView key={project} project={PROJECTS[project]} />
    </>
  )
}
