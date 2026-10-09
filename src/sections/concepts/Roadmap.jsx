import { Section } from '../../components/ui.jsx'

const PATH = [
  ['gen', 'Generative AI', 'What a language model can and cannot do alone.'],
  ['agentic', 'What is Agentic AI', 'Same question, two answers: plain LLM vs agent.'],
  ['ladder', 'The conversion', 'Add tools, a loop, memory and guardrails, one step at a time.'],
  ['anatomy', 'Anatomy', 'Click each part of an agent and see where it lives in real code.'],
  ['loop', 'The agent loop', 'Step through a real run: decide, act, observe.'],
  ['mcp', 'Tools & MCP', 'How an agent talks to tools, message by message.'],
  ['choose', 'Agent or not?', 'A short quiz: prompt, workflow or agent.'],
  ['cost', 'Cost & guardrails', 'Why tokens explode in loops, and how to stop it.'],
]

export default function Roadmap() {
  return (
    <Section
      id="roadmap" num={0} step="Start here" title="The path from a chatbot to an agent"
      intro="Generative AI writes. Agentic AI also does: it uses tools, checks the results and keeps going until the goal is met. This guide shows that conversion step by step. Every demo uses data recorded from two real agents I built."
    >
      <div className="cards">
        {PATH.map(([id, title, text], i) => (
          <a className="card link" href={`#${id}`} key={id}>
            <span className="card-num">{String(i + 1).padStart(2, '0')}</span>
            <b>{title}</b>
            <p>{text}</p>
          </a>
        ))}
      </div>
    </Section>
  )
}
