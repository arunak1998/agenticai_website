import { useState } from 'react'
import { Section, Demo, Switch, Callout } from '../../components/ui.jsx'
import { CAPTURED } from '../../data/captured.js'
import { COMPARE } from '../../data/agent.js'

const fmt = (n) => n.toLocaleString('en-US')

function Plain() {
  const p = CAPTURED.plain
  return (
    <div className="compare-body">
      <div className="bubble human">{COMPARE.question}</div>
      <div className="bubble">{p.answer}</div>
      <div className="meta-row">
        <span>⏱ {p.seconds}s</span><span>🔢 {fmt(p.input + p.output)} tokens</span><span className="bad">✗ never saw the file</span>
      </div>
      <Callout kind="warn" title="Why">A plain LLM cannot open sales.csv. It can only describe how you could compute the answer yourself.</Callout>
    </div>
  )
}

function Agent() {
  const t = CAPTURED.agentTokens
  return (
    <div className="compare-body">
      <div className="bubble human">{COMPARE.question}</div>
      <div className="chips">
        <span className="pair">get_files_list()</span>
        <span className="pair">get_schema(…)</span>
        <span className="pair">execute_polars_sql(…)</span>
      </div>
      <div className="bubble answer-md">{CAPTURED.agentAnswer}</div>
      <div className="meta-row">
        <span>⏱ {t.seconds}s</span><span>🔢 {fmt(t.input + t.output)} tokens</span><span className="good">✓ computed from the real file</span>
      </div>
      <Callout kind="note" title="The trade-off">The agent used about {Math.round((t.input + t.output) / (CAPTURED.plain.input + CAPTURED.plain.output))}x the tokens and twice the time, and it gave a correct, verifiable answer. That is the deal: more cost for more capability.</Callout>
    </div>
  )
}

export default function Agentic() {
  const [side, setSide] = useState('left')
  return (
    <Section
      id="agentic" num={2} step="Part 2 · The definition" title="What is Agentic AI?"
      intro="Agentic AI is a system where a language model pursues a goal by choosing and using tools, observing the results, and repeating until the goal is met. Generative AI answers. An agent works."
    >
      <div className="formula">
        <span>Agent</span><i>=</i><span>LLM</span><i>+</i><span>Tools</span><i>+</i><span>Loop</span><i>+</i><span>Memory</span><i>+</i><span>Guardrails</span>
      </div>

      <Demo title="Same question, plain LLM vs agent (recorded)">
        <div className="compare-head">
          <Switch left="Plain LLM" right="Agent with tools" value={side} onChange={setSide} />
          <span className="muted">Real runs on a 120-row sales CSV</span>
        </div>
        {side === 'left' ? <Plain /> : <Agent />}
      </Demo>
    </Section>
  )
}
