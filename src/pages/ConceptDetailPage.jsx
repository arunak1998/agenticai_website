import { CodeBlock } from '../components/ui.jsx'
import ConceptDiagram from '../components/ConceptDiagram.jsx'
import { CONCEPTS, RUNNING_EXAMPLE, stageOf } from '../data/agentConcepts.js'

const pad = (n) => String(n).padStart(2, '0')

function Pager({ number }) {
  const prev = CONCEPTS[number - 2]
  const next = CONCEPTS[number]
  return (
    <nav className="ac-pager" aria-label="More concepts">
      {prev ? (
        <a className="ac-pager-link" href={`/concepts/${prev.slug}`}>
          <span>← Previous</span><b>{pad(prev.number)} {prev.name}</b>
        </a>
      ) : <span />}
      {next ? (
        <a className="ac-pager-link next" href={`/concepts/${next.slug}`}>
          <span>Next →</span><b>{pad(next.number)} {next.name}</b>
        </a>
      ) : <span />}
    </nav>
  )
}

export default function ConceptDetailPage({ concept }) {
  const stage = stageOf(concept.stage)
  return (
    <article className="ac-detail">
      <a className="ac-back" href="/concepts">← All 25 concepts</a>

      <header className="ac-title">
        <span className="ac-num">{pad(concept.number)}</span>
        <div>
          <a className={`ac-stage-chip ac-tone-${stage.tone}`} href={`/concepts#stage-${stage.id}`}>{stage.name}</a>
          <h1>{concept.name}</h1>
        </div>
      </header>

      <p className="ac-def"><b>{concept.definition}</b></p>

      {concept.link && (
        <a className="btn big ac-deep" href={concept.link.href} target="_blank" rel="noreferrer">{concept.link.label} ↗</a>
      )}

      <section className="ac-block">
        <h2>Where it fits in an agent</h2>
        <div className="bubble human">{RUNNING_EXAMPLE}</div>
        <p>{concept.fits}</p>
      </section>

      <section className="ac-block">
        <h2>Diagram</h2>
        <ConceptDiagram steps={concept.diagram.steps} loop={concept.diagram.loop} tone={stage.tone} />
      </section>

      <section className="ac-block">
        <h2>Minimal Python</h2>
        <CodeBlock code={concept.code} title={`${concept.slug}.py`} />
      </section>

      <section className="ac-block">
        <h2>Common mistakes</h2>
        <ul className="lessons">
          {concept.mistakes.map((m) => <li key={m}>{m}</li>)}
        </ul>
      </section>

      <details className="ac-qa">
        <summary><span className="kicker">Interview question</span>{concept.interview.q}</summary>
        <p>{concept.interview.a}</p>
      </details>

      <Pager number={concept.number} />
      <a className="ac-back bottom" href="/concepts">← Back to all concepts</a>
    </article>
  )
}
