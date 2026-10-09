// The generic agent diagram and the explanations for each step of "Generative AI -> Agent".

export const AGENT_VIEWBOX = '0 0 940 440'

export const AGENT_NODES = [
  { id: 'user', x: 16, y: 185, w: 150, h: 70, title: 'Your goal', sub: ['“Top region?”'], tone: 'pink' },
  { id: 'llm', x: 340, y: 165, w: 170, h: 110, title: 'LLM', sub: ['reasons in text', 'no data access'], tone: 'violet' },
  { id: 'answer', x: 774, y: 185, w: 150, h: 70, title: 'Answer', sub: ['text, or an action'], tone: 'lime' },
  { id: 'tools', x: 340, y: 10, w: 170, h: 80, title: 'Tools', sub: ['search · SQL · APIs', 'via MCP'], tone: 'cyan', show: 1 },
  { id: 'loop', x: 560, y: 40, w: 170, h: 46, title: '↻ Loop', sub: ['until the goal is met'], tone: 'violet', show: 2 },
  { id: 'memory', x: 340, y: 350, w: 170, h: 80, title: 'Memory & state', sub: ['history, notes, context'], tone: 'amber', show: 3 },
  { id: 'guard', x: 575, y: 178, w: 140, h: 84, title: 'Guardrails', sub: ['limits · checks', 'human review'], tone: 'pink', show: 4 },
]

export const AGENT_EDGES = [
  { id: 'e-prompt', from: [166, 220], to: [340, 220], label: 'prompt' },
  { id: 'e-gen', from: [510, 220], to: [774, 220], label: 'generates', hide: 4 },
  { id: 'e-guard-in', from: [510, 220], to: [575, 220], show: 4 },
  { id: 'e-guard-out', from: [715, 220], to: [774, 220], label: 'approved', show: 4 },
  { id: 'e-call', from: [405, 165], to: [405, 90], label: 'call', show: 1 },
  { id: 'e-result', from: [445, 90], to: [445, 165], label: 'result', show: 1 },
  { id: 'e-read', from: [405, 275], to: [405, 350], label: 'read', show: 3 },
  { id: 'e-write', from: [445, 350], to: [445, 275], label: 'write', show: 3 },
  { id: 'e-loop', from: [510, 190], to: [600, 86], bend: -30, label: 'repeat', show: 2 },
]

export const STAGES = [
  {
    title: 'Generative AI',
    badge: 'Stage 0',
    change: 'A language model turns a prompt into text, in one shot.',
    can: 'Write, summarise, translate, explain, draft code.',
    cannot: 'See your files, fetch live data, or do anything outside the chat box. It guesses when it lacks facts.',
    risk: 'Hallucination: a fluent answer that may be wrong.',
  },
  {
    title: '+ Tools',
    badge: 'Stage 1',
    change: 'The model can request a function call (search, SQL, an API). Your code runs it and returns the result.',
    can: 'Use live, private or exact data: query a database, search the web, convert currency.',
    cannot: 'Decide what to do next. It makes one call and answers.',
    risk: 'Wrong or malformed tool arguments. Tool output can be noisy or empty.',
  },
  {
    title: '+ A loop',
    badge: 'Stage 2',
    change: 'After each tool result the model decides again: call another tool, or finish. This is the ReAct loop.',
    can: 'Multi-step work: list files, read the schema, then write the right SQL.',
    cannot: 'Remember across sessions, or know when to stop safely on its own.',
    risk: 'Runaway loops and rising cost: every turn re-sends the whole conversation.',
  },
  {
    title: '+ Memory & state',
    badge: 'Stage 3',
    change: 'The agent carries context between steps: conversation history, discovered facts, retrieved notes.',
    can: 'Stay consistent over a long task and build on earlier results.',
    cannot: 'Guarantee that what it did is allowed or correct.',
    risk: 'Stale or irrelevant context bloats the prompt and the bill.',
  },
  {
    title: '+ Guardrails',
    badge: 'Stage 4',
    change: 'Limits and checks wrap the model: step caps, timeouts, validation of outputs, budget checks, human approval.',
    can: 'Run predictably and fail safely. This is an agent you can put in front of users.',
    cannot: 'Replace good design. Guardrails limit damage; they do not make a bad plan good.',
    risk: 'Over-restricting makes the agent useless. Tune limits with real runs.',
  },
]

export const PARTS = {
  user: { title: 'Goal', body: 'What the user wants, in plain language. An agent is given a goal, not a script.', example: 'Travel planner: a form with destination, dates and budget. CSV analyst: “Which region has the highest revenue?”' },
  llm: { title: 'LLM (the reasoning engine)', body: 'Interprets the goal, decides the next action, and writes the final result. It only produces text and tool-call requests; it never touches your systems directly.', example: 'Both projects use gpt-5-mini through an OpenAI-compatible endpoint, created in a single llm.py file.' },
  tools: { title: 'Tools (how it acts)', body: 'Functions the model may ask for. Your code runs them, so you control exactly what an agent can do. MCP is a standard way to expose tools.', example: 'CSV analyst: get_files_list, get_schema, execute_polars_sql over MCP. Travel planner: five searches and currency conversion.' },
  loop: { title: 'The loop (how it works toward a goal)', body: 'Decide, act, observe, repeat. Each pass the model sees the tool results and chooses the next step or finishes.', example: 'The CSV chat answer took 4 LLM calls: list files, read schema, run SQL, write the answer.' },
  memory: { title: 'Memory & state', body: 'Short-term: the running message list. Long-term: notes or a database. It makes steps build on each other, but it also costs tokens.', example: 'Both agents carry the message history within a run. A pre-model hook adds the file and column names to every LLM call.' },
  guard: { title: 'Guardrails', body: 'Everything that keeps an agent safe, cheap and predictable: caps, timeouts, validation, budget checks, human approval.', example: 'Step limit, 60 s request timeout, budget check with one revision, tool errors treated as errors, localhost-only server.' },
  answer: { title: 'Result', body: 'A final answer or a real-world action. Treat it as a draft until it passes your checks.', example: 'A cited summary and table, a Polars-computed dashboard, or an itinerary rendered from validated data.' },
}

export const COMPARE = {
  question: 'Which region has the highest total revenue? Also show total revenue per region.',
}

export const QUIZ = [
  { id: 'tools', q: 'Does the task need live data or actions outside the model (files, databases, APIs, the web)?' },
  { id: 'known', q: 'Are the steps known in advance and the same every time?' },
  { id: 'branch', q: 'Does the next step depend on what the previous step found?' },
  { id: 'costly', q: 'Would a wrong action be costly or hard to undo (money, deletes, emails)?' },
]

export function recommend(a) {
  if (!a.tools) return { title: 'Just prompt the model', body: 'No outside data or actions are needed. A well-written prompt (maybe with a few examples) is the simplest and cheapest answer.', tag: 'Generative AI' }
  const guard = a.costly ? ' Add human approval for anything irreversible, plus step limits and logging.' : ''
  if (a.known && !a.branch) return { title: 'Build a workflow', body: 'The steps are fixed, so put them in code and use the LLM only for the steps that need language. It is faster, cheaper and easier to test. My dashboard pipeline works this way.' + guard, tag: 'Workflow' }
  return { title: 'Build an agent with tools', body: 'The path depends on what each step finds, so let the model choose the next tool, inside a loop with clear limits. My CSV chat agent and the travel planner’s review step work this way.' + guard, tag: 'Agent' }
}

export const TOKEN_RUNS = [
  { label: 'Model ran every search itself, again and again', tokens: 31496, seconds: 63.5, tone: 'pink', note: 'Before the fix: each repeated tool turn re-sent the growing conversation.' },
  { label: 'Model searched one tool per turn', tokens: 20616, seconds: 55.9, tone: 'amber', note: 'Better, but six sequential LLM calls were still too many.' },
  { label: 'Parallel searches in code, agent only reviews', tokens: 12319, seconds: 32.1, tone: 'cyan', note: 'Final design on the same trip.' },
  { label: 'Same design, run shown in the replay', tokens: 9458, seconds: 30.8, tone: 'lime', note: 'The recorded run on the Projects page.' },
]
