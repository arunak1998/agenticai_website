import { STAGES, conceptsInStage } from '../data/agentConcepts.js'

const pad = (n) => String(n).padStart(2, '0')

function FlowStrip() {
  return (
    <nav className="ac-flow" aria-label="Agent flow">
      {STAGES.map((stage, i) => (
        <span key={stage.id} className="ac-flow-item">
          {i > 0 && <span className="ac-flow-arrow" aria-hidden="true">→</span>}
          <a href={`#stage-${stage.id}`} className={`ac-stage-chip ac-tone-${stage.tone}`}>{stage.name}</a>
        </span>
      ))}
    </nav>
  )
}

function ConceptCard({ concept, tone }) {
  return (
    <a className={`card link ac-card ac-tone-${tone}`} href={`/concepts/${concept.slug}`}>
      <span className="card-num">{pad(concept.number)}</span>
      <b>{concept.name}</b>
      <p>{concept.short}</p>
    </a>
  )
}

export default function ConceptIndexPage() {
  return (
    <>
      <header className="ac-head">
        <div className="kicker">25 concepts · 7 stages</div>
        <h1>25 AI Agent Concepts <span className="grad">Every Engineer Should Know</span></h1>
        <p className="lead">
          From the LLM at the core to caching at the end. Tap any concept for a diagram, minimal Python code, common
          mistakes and an interview question, all built around one travel agent.
        </p>
        <FlowStrip />
      </header>

      {STAGES.map((stage) => (
        <section key={stage.id} id={`stage-${stage.id}`} className="ac-stage">
          <h2 className="ac-stage-title">
            <span className={`ac-stage-chip ac-tone-${stage.tone}`}>{stage.name}</span>
          </h2>
          <div className="ac-grid">
            {conceptsInStage(stage.id).map((c) => <ConceptCard key={c.slug} concept={c} tone={stage.tone} />)}
          </div>
        </section>
      ))}
    </>
  )
}
