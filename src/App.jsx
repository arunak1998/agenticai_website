import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { CONCEPT_NAV, PROJECT_NAV, REPOS } from './nav.js'
import { useActiveSection, useQueryParam } from './hooks.js'
import ConceptsPage from './pages/ConceptsPage.jsx'
import ProjectsPage from './pages/ProjectsPage.jsx'

const VIEWS = ['concepts', 'projects']
const CONCEPT_IDS = CONCEPT_NAV.map(([id]) => id)
const PROJECT_SECTION_IDS = PROJECT_NAV.map(([id]) => id)
const PROJECT_IDS = ['travel', 'csv']

const HERO = {
  concepts: {
    badge: '✦ From Generative AI to agents that act',
    title: <>From chatbots to <span className="grad">agents that act</span></>,
    sub: 'Generative AI writes. Agentic AI uses tools, checks the results and keeps going until the goal is met. See exactly how one becomes the other, with interactive diagrams and data from real runs.',
    cta: [['#ladder', 'See the conversion →'], ['?view=projects', 'See the two projects']],
    stats: [['5', 'stages'], ['7', 'live demos'], ['2', 'real projects']],
  },
  projects: {
    badge: '✦ Two agents I built, tested and shipped',
    title: <>Two real <span className="grad">agent projects</span></>,
    sub: 'An MCP-powered CSV analyst and an AI travel planner. Replay recorded runs, explore the architecture, learn the design decisions and run them yourself.',
    cta: [['#p-replay', 'Watch a real run →'], ['#p-overview', 'Jump to the project']],
    stats: [['74', 'tests'], ['3', 'recorded runs'], ['1', 'API key needed']],
  },
}

function ViewToggle({ view, onChange }) {
  return (
    <div className="view-toggle" role="tablist" aria-label="Page">
      <button role="tab" aria-selected={view === 'concepts'} className={view === 'concepts' ? 'on' : ''} onClick={() => onChange('concepts')}>
        <span>01</span> Agentic AI explained
      </button>
      <button role="tab" aria-selected={view === 'projects'} className={view === 'projects' ? 'on' : ''} onClick={() => onChange('projects')}>
        <span>02</span> My projects
      </button>
      <i className={`view-thumb ${view}`} aria-hidden="true" />
    </div>
  )
}

export default function App() {
  const [view, setViewParam] = useQueryParam('view', 'concepts', VIEWS)
  const [project, setProject] = useQueryParam('project', 'travel', PROJECT_IDS)
  const [open, setOpen] = useState(false)

  const nav = view === 'concepts' ? CONCEPT_NAV : PROJECT_NAV
  const ids = view === 'concepts' ? CONCEPT_IDS : PROJECT_SECTION_IDS
  const active = useActiveSection(ids, `${view}-${project}`)
  const index = Math.max(ids.indexOf(active), 0)
  const pct = Math.round(((index + 1) / nav.length) * 100)
  const hero = HERO[view]

  const setView = (next) => {
    const apply = () => {
      setViewParam(next)
      window.scrollTo({ top: 0 })
    }
    // Cross-fade between pages where the browser supports View Transitions.
    if (document.startViewTransition) document.startViewTransition(() => flushSync(apply))
    else apply()
  }

  useEffect(() => {
    const onLink = (e) => {
      const a = e.target.closest?.('a[href^="?view="]')
      if (!a) return
      e.preventDefault()
      setView(new URLSearchParams(a.getAttribute('href')).get('view'))
    }
    document.addEventListener('click', onLink)
    return () => document.removeEventListener('click', onLink)
  })

  return (
    <>
      <div className="progress" style={{ transform: `scaleX(${pct / 100})` }} />

      <div className="topbar">
        <a className="brand" href="?view=concepts"><b>✦</b> Agentic AI</a>
        <ViewToggle view={view} onChange={setView} />
        <a className="gh" href="https://github.com/arunak1998" target="_blank" rel="noreferrer">GitHub ↗</a>
      </div>

      <nav className="rail" aria-label="Chapters">
        <div className="rail-head"><span className="rail-head-label">Chapter</span><b>✦</b><span className="rail-head-pct">{pct}%</span></div>
        {nav.map(([id, label], i) => (
          <a key={id} href={`#${id}`} className={`rail-node ${i < index ? 'done' : ''} ${i === index ? 'active' : ''}`}>
            <span className="rail-label">{label}</span>
            <span className="rail-num">{i < index ? '✓' : String(i).padStart(2, '0')}</span>
          </a>
        ))}
      </nav>

      <div className="chip-nav">
        {open && (
          <div className="chip-sheet">
            {nav.map(([id, label], i) => (
              <a key={id} href={`#${id}`} className={`chip-row ${i === index ? 'active' : ''}`} onClick={() => setOpen(false)}>
                <span className="chip-row-num">{String(i).padStart(2, '0')}</span>{label}
              </a>
            ))}
          </div>
        )}
        <button className="chip-pill" onClick={() => setOpen(!open)}>
          <span className="chip-label">{nav[index][1]}</span>
          <span className="chip-pct">{pct}%</span>
          <span className="chip-caret">{open ? '▾' : '▴'}</span>
        </button>
      </div>

      <header className="hero" id="top" key={`hero-${view}`}>
        <div className="aurora" aria-hidden="true"><span className="orb o1" /><span className="orb o2" /><span className="orb o3" /></div>
        <div className="hero-grid-bg" aria-hidden="true" />
        <div className="hero-main">
          <div className="badge">{hero.badge}</div>
          <h1>{hero.title}</h1>
          <p className="hero-sub">{hero.sub}</p>
          <div className="hero-cta">
            <a className="btn big" href={hero.cta[0][0]}>{hero.cta[0][1]}</a>
            <a className="btn ghost big" href={hero.cta[1][0]}>{hero.cta[1][1]}</a>
          </div>
          <div className="hero-stats">
            {hero.stats.map(([value, label]) => <div key={label}><b>{value}</b><span>{label}</span></div>)}
          </div>
          {view === 'projects' && (
            <div className="repo-links">
              <a href={REPOS.csv} target="_blank" rel="noreferrer">⌥ mcp-csv-intelligence ↗</a>
              <a href={REPOS.travel} target="_blank" rel="noreferrer">⌥ Ai_Agents (travel planner) ↗</a>
            </div>
          )}
        </div>
      </header>

      <main key={`main-${view}`}>
        {view === 'concepts' ? <ConceptsPage /> : <ProjectsPage project={project} onProject={setProject} />}
      </main>

      <footer>
        <p>Built by <span className="grad author">Arunkumar Ravichandran</span></p>
        <p className="muted">From generative AI to agents that act</p>
      </footer>
    </>
  )
}
