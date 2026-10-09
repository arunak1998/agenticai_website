import { Section, Callout } from '../../components/ui.jsx'

export default function GenAI() {
  return (
    <Section
      id="gen" num={1} step="Part 1 · The starting point" title="Generative AI: powerful, but boxed in"
      intro="A large language model (LLM) predicts the next words, over and over, until it has written an answer. That is generation. It is excellent at language, and it stops there."
    >
      <div className="split">
        <div className="panel">
          <h3>What it does well</h3>
          <ul>
            <li>Writes, summarises, translates and explains.</li>
            <li>Drafts code and SQL from a description.</li>
            <li>Follows instructions given in plain language.</li>
          </ul>
        </div>
        <div className="panel warn">
          <h3>Where it is boxed in</h3>
          <ul>
            <li><b>No access:</b> it cannot open your files or databases.</li>
            <li><b>No actions:</b> it cannot search, call an API or run code.</li>
            <li><b>One shot:</b> it answers once and cannot check its own work.</li>
            <li><b>No memory:</b> every call starts from nothing.</li>
          </ul>
        </div>
      </div>
      <Callout kind="note" title="Remember">
        An LLM only produces text. Any “memory” or “action” you see is software around the model sending earlier messages again, or running a function the model asked for. That software is what turns generative AI into an agent.
      </Callout>
    </Section>
  )
}
