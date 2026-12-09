import { Fragment } from 'react'

// "Title|subtitle" -> a box. Arrows run left to right on wide screens and top to bottom on phones.
function Box({ text, tone }) {
  const [title, sub] = text.split('|')
  return (
    <div className={`acd-box ac-tone-${tone}`}>
      <b>{title}</b>
      {sub && <span>{sub}</span>}
    </div>
  )
}

export default function ConceptDiagram({ steps, loop, tone }) {
  return (
    <div className="acd">
      <div className="acd-flow">
        {steps.map((step, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="acd-arrow" aria-hidden="true">→</span>}
            {Array.isArray(step) ? (
              <div className="acd-branch">
                {step.map((s) => <Box key={s} text={s} tone={tone} />)}
              </div>
            ) : (
              <Box text={step} tone={tone} />
            )}
          </Fragment>
        ))}
      </div>
      {loop && <div className="acd-loop"><span aria-hidden="true">↺</span> {loop}</div>}
    </div>
  )
}
