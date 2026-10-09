import { useState } from 'react'
import { Section, Demo, Table } from '../../components/ui.jsx'
import { QUIZ, recommend } from '../../data/agent.js'

export default function Choose() {
  const [answers, setAnswers] = useState({})
  const done = answers.tools === false || QUIZ.every((q) => q.id in answers)
  const result = done ? recommend({ known: false, branch: false, costly: false, ...answers }) : null

  return (
    <Section
      id="choose" num={7} step="Part 7 · Judgement" title="Do you need an agent at all?"
      intro="Agents are not always the answer. They are slower and costlier than a prompt or a fixed workflow. Answer four questions to see what fits."
    >
      <Demo title="Prompt, workflow or agent?">
        <div className="quiz">
          {QUIZ.map((q, i) => (
            <div className={`q ${answers.tools === false && i > 0 ? 'skipped' : ''}`} key={q.id}>
              <span>{i + 1}. {q.q}</span>
              <div className="yn">
                <button className={answers[q.id] === true ? 'on' : ''} onClick={() => setAnswers({ ...answers, [q.id]: true })}>Yes</button>
                <button className={answers[q.id] === false ? 'on' : ''} onClick={() => setAnswers({ ...answers, [q.id]: false })}>No</button>
              </div>
            </div>
          ))}
        </div>
        {result ? (
          <div className="verdict" key={result.title}>
            <span className="tag">{result.tag}</span>
            <h3>{result.title}</h3>
            <p>{result.body}</p>
            <button className="btn ghost" onClick={() => setAnswers({})}>Start over</button>
          </div>
        ) : (
          <p className="muted">Answer all four to see the recommendation.</p>
        )}
      </Demo>

      <Table
        head={['', 'Single prompt', 'Workflow', 'Agent']}
        rows={[
          ['Who decides the steps', 'You (one step)', 'Your code (fixed steps)', 'The model, at run time'],
          ['Uses tools', 'No', 'Yes, in a set order', 'Yes, chosen as it goes'],
          ['Cost and speed', 'Lowest', 'Predictable', 'Highest and variable'],
          ['Testing', 'Easy', 'Easy', 'Hardest: paths vary'],
          ['In my projects', '—', 'Dashboard pipeline', 'CSV chat · travel review step'],
        ]}
      />
    </Section>
  )
}
