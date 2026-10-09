import { CAPTURED, TRIP_RUN, DASHBOARD_RUN } from './captured.js'
import { SNIPPETS } from './snippets.js'

const fmt = (n) => n.toLocaleString('en-US')
const T = TRIP_RUN
const find = (kind, tool) => T.events.find((e) => e.kind === kind && e.tool === tool)
const tripStart = T.events.find((e) => e.kind === 'tool_start').t
const forecast = T.events.find((e) => e.kind === 'forecast')
const writing = T.events.find((e) => e.kind === 'writing')
const finished = T.events.find((e) => e.kind === 'finished')
const SEARCHES = [
  ['search_flights', 'Flights'],
  ['search_hotels', 'Hotels'],
  ['search_attractions', 'Attractions'],
  ['search_restaurants', 'Restaurants'],
  ['search_local_transport', 'Transport'],
]
const lastSearchDone = Math.max(...SEARCHES.map(([tool]) => find('tool_done', tool).t))

// ---------------------------------------------------------------- travel planner replay
const tripRun = {
  duration: finished.t,
  lanes: [
    { id: 'weather', label: 'Weather API', segments: [{ start: 0, end: forecast.t, label: 'forecast', kind: 'api' }] },
    ...SEARCHES.map(([tool, label]) => ({
      id: tool,
      label,
      segments: [{ start: tripStart, end: find('tool_done', tool).t, label: 'search', kind: 'search' }],
    })),
    { id: 'review', label: 'Review agent', segments: [{ start: lastSearchDone, end: writing.t, label: 'review', kind: 'llm' }] },
    { id: 'writer', label: 'Writer', segments: [{ start: writing.t, end: finished.t, label: 'LLM writes TripPlan', kind: 'llm' }] },
  ],
  events: [
    { t: 0, kind: 'start', label: 'Trip request', detail: `${T.request.origin} → ${T.request.destination}, ${T.request.days} days, ${T.request.travelers} travelers, ${fmt(T.request.budget)} ${T.request.currency}` },
    { t: forecast.t, kind: 'api', label: `Weather forecast loaded (${forecast.days} days)`, detail: 'A plain API call. No LLM needed for this.' },
    { t: tripStart, kind: 'search', label: '5 searches launched in parallel', detail: 'Flights, hotels, attractions, restaurants and local transport run at the same time.' },
    ...SEARCHES.map(([tool, label]) => ({ t: find('tool_done', tool).t, kind: 'search', label: `${label} results back`, detail: find('tool_done', tool).preview })),
    { t: lastSearchDone, kind: 'llm', label: 'Review agent reads the results', detail: 'It checked for failed searches or foreign-currency prices. It found no gaps, so no extra tool was called.' },
    { t: writing.t, kind: 'llm', label: 'Writer starts', detail: 'One LLM call returns the whole itinerary as validated TripPlan data.' },
    { t: finished.t, kind: 'done', label: `Itinerary ready: ${T.plan.days.length} days`, detail: `Total ${fmt(T.plan.total)} of ${fmt(T.request.budget)} ${T.request.currency}, so no budget revision was needed.` },
  ],
  summary: [
    { label: 'seconds', value: finished.t },
    { label: 'input tokens', value: T.usage.input },
    { label: 'output tokens', value: T.usage.output },
    { label: 'cost vs budget', value: `${Math.round((T.plan.total / T.request.budget) * 100)}%` },
  ],
}

tripRun.events.sort((a, b) => a.t - b.t)

// ---------------------------------------------------------------- csv chat replay (4 LLM calls, 3 tool calls)
const calls = CAPTURED.callTokens
const chatRun = {
  duration: 11.1,
  lanes: [
    {
      id: 'llm', label: 'LLM',
      segments: [
        { start: 0, end: 2.8, label: 'call 1', kind: 'llm' },
        { start: 2.9, end: 4.7, label: 'call 2', kind: 'llm' },
        { start: 4.8, end: 8.2, label: 'call 3 (writes SQL)', kind: 'llm' },
        { start: 8.3, end: 11.1, label: 'call 4 (answer)', kind: 'llm' },
      ],
    },
    {
      id: 'mcp', label: 'MCP tools',
      segments: [
        { start: 2.8, end: 2.95, label: '', kind: 'api' },
        { start: 4.7, end: 4.85, label: '', kind: 'api' },
        { start: 8.2, end: 8.35, label: '', kind: 'api' },
      ],
    },
  ],
  events: [
    { t: 0, kind: 'start', label: 'Question', detail: 'Which region has the highest total revenue? Also show total revenue per region.' },
    { t: 2.8, kind: 'llm', label: 'Act: get_files_list()', detail: `LLM call 1 (${fmt(calls[0])} input tokens). Result: data/sample_sales.csv` },
    { t: 4.7, kind: 'llm', label: 'Act: get_schema(file_location)', detail: `LLM call 2 (${fmt(calls[1])} input tokens). Result: ${CAPTURED.columns.length} columns, e.g. ${CAPTURED.columns.slice(0, 3).map(([n, t]) => `${n} ${t}`).join(', ')}` },
    { t: 8.2, kind: 'api', label: 'Act: execute_polars_sql(query)', detail: `LLM call 3 (${fmt(calls[2])} input tokens) wrote: ${CAPTURED.sql}` },
    { t: 8.35, kind: 'api', label: 'Observe: rows returned', detail: 'West 43,569 · North 42,753 · South 41,348 · East 35,437' },
    { t: 11.1, kind: 'done', label: 'Final answer', detail: `LLM call 4 (${fmt(calls[3])} input tokens) wrote the summary, insights and table. The West region is highest.` },
  ],
  summary: [
    { label: 'seconds', value: CAPTURED.agentTokens.seconds },
    { label: 'LLM calls', value: 4 },
    { label: 'input tokens', value: CAPTURED.agentTokens.input },
    { label: 'output tokens', value: CAPTURED.agentTokens.output },
  ],
}

// ---------------------------------------------------------------- csv dashboard replay
const D = DASHBOARD_RUN
const planEnd = D.plan.seconds
const sqlEnd = planEnd + D.sql.seconds
const dashEnd = sqlEnd + D.render.seconds
const dashRun = {
  duration: Number(dashEnd.toFixed(1)),
  lanes: [
    { id: 'plan', label: 'Planner LLM', segments: [{ start: 0, end: planEnd, label: `plans ${D.plan.metrics.length} metrics`, kind: 'llm' }] },
    { id: 'sql', label: 'MCP SQL', segments: [{ start: planEnd, end: sqlEnd, label: 'SQL', kind: 'api' }] },
    { id: 'render', label: 'Renderer LLM', segments: [{ start: sqlEnd, end: dashEnd, label: 'writes HTML', kind: 'llm' }] },
  ],
  events: [
    { t: 0, kind: 'start', label: 'Request', detail: D.question },
    { t: planEnd, kind: 'llm', label: `Plan: ${D.plan.metrics.length} metrics, each with its own SQL`, detail: D.plan.metrics.join(' · ') },
    { t: sqlEnd, kind: 'api', label: `SQL: ${D.sql.queries} of ${D.plan.metrics.length} queries ran`, detail: 'One generated query was invalid (nested aggregate). The pipeline skipped that metric and kept going instead of failing.' },
    { t: dashEnd, kind: 'done', label: `HTML dashboard: ${fmt(D.render.chars)} characters`, detail: 'One self-contained page with Tailwind and Chart.js, drawn only from the query results.' },
  ],
  summary: [
    { label: 'seconds', value: Number(dashEnd.toFixed(1)) },
    { label: 'LLM calls', value: 2 },
    { label: 'input tokens', value: D.plan.input + D.render.input },
    { label: 'output tokens', value: D.plan.output + D.render.output },
  ],
}

// ---------------------------------------------------------------- the two projects
export const PROJECTS = {
  travel: {
    id: 'travel',
    name: 'AI Travel Planner',
    short: 'Travel planner',
    repo: 'https://github.com/arunak1998/Ai_Agents',
    kind: 'Research agent + structured writer',
    tagline: 'Researches live flights, hotels, places and weather, then writes a day-by-day itinerary that fits your budget.',
    stats: [
      { value: `${T.usage.seconds}s`, label: 'recorded plan time' },
      { value: fmt(T.usage.input + T.usage.output), label: 'tokens for that trip' },
      { value: '5', label: 'parallel searches' },
      { value: '33', label: 'automated tests' },
    ],
    stack: ['Python', 'LangChain', 'OpenAI-compatible LLM', 'Pydantic', 'Streamlit', 'DuckDuckGo', 'Open-Meteo'],
    agentMap: [
      ['Perceive', 'Reads the trip form, the live forecast and the web search results.'],
      ['Plan', 'Research in parallel, review for gaps, write, check the budget.'],
      ['Act', 'Calls search and currency tools, then writes the itinerary as structured data.'],
      ['Observe', 'The review agent reads tool output; the budget check reads the total cost.'],
      ['Guard', 'Step cap, 60 s timeouts, one budget revision, search-backend fallback.'],
    ],
    viewBox: '0 0 1000 400',
    nodes: [
      { id: 'form', x: 10, y: 160, w: 130, h: 80, title: 'Trip form', sub: ['Streamlit'], tone: 'pink' },
      { id: 'weather', x: 190, y: 20, w: 170, h: 70, title: 'Weather', sub: ['Open-Meteo, no key'], tone: 'cyan' },
      { id: 'search', x: 190, y: 160, w: 170, h: 80, title: '5 searches', sub: ['in parallel', 'DuckDuckGo'], tone: 'cyan' },
      { id: 'review', x: 420, y: 160, w: 170, h: 80, title: 'Review agent', sub: ['LangChain · fills gaps'], tone: 'violet' },
      { id: 'tools', x: 420, y: 300, w: 170, h: 70, title: 'Tools', sub: ['search · currency'], tone: 'cyan' },
      { id: 'writer', x: 650, y: 160, w: 150, h: 80, title: 'Writer', sub: ['structured output'], tone: 'violet' },
      { id: 'check', x: 650, y: 300, w: 150, h: 70, title: 'Budget check', sub: ['revise once'], tone: 'amber' },
      { id: 'ui', x: 860, y: 160, w: 130, h: 80, title: 'Streamlit UI', sub: ['live progress'], tone: 'lime' },
    ],
    edges: [
      { id: 'a', from: [140, 185], to: [190, 65], bend: 14 },
      { id: 'b', from: [140, 200], to: [190, 200] },
      { id: 'c', from: [360, 200], to: [420, 200] },
      { id: 'd', from: [480, 240], to: [480, 300], label: 'gaps' },
      { id: 'e', from: [530, 300], to: [530, 240] },
      { id: 'f', from: [590, 200], to: [650, 200], label: 'notes' },
      { id: 'g', from: [360, 60], to: [650, 170], bend: -28, label: 'forecast' },
      { id: 'h', from: [700, 240], to: [700, 300], label: 'over?' },
      { id: 'i', from: [750, 300], to: [750, 240], label: 'cheaper' },
      { id: 'j', from: [800, 200], to: [860, 200] },
    ],
    details: {
      form: ['Trip form', 'Origin, destination, dates, travelers, budget, style and interests. A typed form means no vague prompts and fewer failure modes.'],
      weather: ['Weather', 'A plain HTTP call to Open-Meteo for the trip dates (16-day window). It needs no key and no LLM, so it costs zero tokens.'],
      search: ['5 parallel searches', 'Flights, hotels, attractions, restaurants and transport run at once in a thread pool. The first design let the LLM issue them one by one, which cost up to 4x the tokens.'],
      review: ['Review agent', 'A LangChain agent that reads the search results and calls a tool only to fill a gap: a failed search, or a price in the wrong currency. Usually it adds nothing and finishes in about 2 seconds.'],
      tools: ['Tools', 'Six LangChain tools: five web searches and a live currency converter. Each is a thin wrapper over a service function, so they are easy to test.'],
      writer: ['Writer', 'One LLM call that returns a TripPlan Pydantic object: days, activities, meals, budget lines and notes. The total cost is computed in code.'],
      check: ['Budget check', 'If the computed total is above the budget, the writer is asked once to redo the plan with cheaper choices. The plan never silently exceeds the budget.'],
      ui: ['Streamlit UI', 'Planner events stream to the page, so you watch each step. Results render as day cards, a budget chart, a weather table and a Markdown download, with token usage on a Run details tab.'],
    },
    replays: [
      ['trip', 'Plan a trip (recorded)', tripRun, 'Recorded from the project: Chennai to London, 5 days, 2 travelers. The bars show the five searches running at the same time.'],
    ],
    decisions: [
      { title: 'Fixed parallel searches, agent reviews', body: 'The first version let the model choose every search. It sometimes called them one per turn and re-sent a growing prompt each time: one run used 31,496 tokens and 63 s. Now code runs the five core searches in parallel and the agent only decides what is missing.' },
      { title: 'The model returns data, not prose', body: 'TripPlan is a Pydantic model. The same object renders as day cards, a chart and Markdown. The total cost is computed from the budget lines in code, never taken from the model.' },
      { title: 'A budget guard with one revision', body: 'In a live test a tight budget produced a plan 18,600 over. Now an over-budget plan triggers one rewrite with cheaper choices, and the UI shows a “Revising” step.' },
      { title: 'One key, free data sources', body: 'Search (DuckDuckGo), weather (Open-Meteo) and exchange rates need no key, so the only secret is the LLM key. Less setup, fewer ways to break.' },
      { title: 'Search with backend fallback', body: 'Individual search backends fail on different queries. Trying bing, yahoo, yandex, then auto turned 3 empty searches out of 5 into 5 of 5 in testing.' },
    ],
    code: SNIPPETS.travel,
    run: [
      { title: 'Clone & install', text: 'git clone the repo, create a virtual environment and run pip install -e .' },
      { title: 'Add one key', text: 'Copy .env.example to .env and set LLM_API_KEY. The base URL is optional.' },
      { title: 'Run', text: 'streamlit run src/travel_planner/ui/app.py and open localhost:8501.' },
    ],
    commands: 'git clone https://github.com/arunak1998/Ai_Agents.git\ncd Ai_Agents\npython -m venv .venv && source .venv/bin/activate\npip install -e .\ncp .env.example .env     # set LLM_API_KEY\nstreamlit run src/travel_planner/ui/app.py',
    tree: `src/travel_planner/
├── planner.py     # forecast → research → write → revise, as events
├── tools.py       # LangChain tools: searches + currency
├── models.py      # TripRequest, TripPlan, PlanResult
├── prompts.py     # research + writer prompts
├── llm.py         # the one place the LLM is created
├── services/      # search, weather, currency, budget
└── ui/            # Streamlit app, tabs, progress messages
tests/             # 33 tests, no network or key needed`,
    lessons: [
      'Do not let the LLM orchestrate what plain code can: it is cheaper, faster and repeatable.',
      'Cap every loop and degrade gracefully: hitting the step cap now plans from what was found, instead of crashing.',
      'Measure tokens from day one. A design change cut tokens by 3x on the same trip.',
      'Gateways stall sometimes. A request timeout turns a hang into a retry.',
    ],
  },

  csv: {
    id: 'csv',
    name: 'MCP CSV Intelligence',
    short: 'CSV analyst',
    repo: 'https://github.com/arunak1998/mcp-csv-intelligence',
    kind: 'Tool-using agent over an MCP server',
    tagline: 'Chat with a CSV in plain English, or turn it into an HTML dashboard. The agents reach the data only through MCP tools.',
    stats: [
      { value: '11s', label: 'recorded chat answer' },
      { value: fmt(CAPTURED.agentTokens.input + CAPTURED.agentTokens.output), label: 'tokens for that answer' },
      { value: '3', label: 'MCP tools' },
      { value: '41', label: 'automated tests' },
    ],
    stack: ['Python', 'MCP (FastMCP)', 'Polars SQL', 'LangChain + LangGraph', 'OpenAI-compatible LLM', 'Streamlit'],
    agentMap: [
      ['Perceive', 'Finds the file and its schema through MCP tools; the column names are added to every LLM call.'],
      ['Plan', 'A ReAct loop decides the next tool: list files, read the schema, then query.'],
      ['Act', 'Writes one Polars SQL query and runs it with execute_polars_sql.'],
      ['Observe', 'Reads the returned rows, or the error text, and decides what to do.'],
      ['Guard', 'Step cap, SQL errors are not data, a failing metric is skipped, the server listens on localhost only.'],
    ],
    viewBox: '0 0 1000 400',
    nodes: [
      { id: 'ui', x: 10, y: 160, w: 140, h: 80, title: 'Streamlit UI', sub: ['upload · chat · dashboard'], tone: 'lime' },
      { id: 'llm', x: 430, y: 20, w: 160, h: 70, title: 'LLM', sub: ['gpt-5-mini'], tone: 'violet' },
      { id: 'chat', x: 200, y: 60, w: 170, h: 80, title: 'Chat agent', sub: ['ReAct loop'], tone: 'violet' },
      { id: 'dash', x: 200, y: 260, w: 170, h: 80, title: 'Dashboard', sub: ['plan → SQL → render'], tone: 'pink' },
      { id: 'client', x: 430, y: 160, w: 160, h: 80, title: 'MCP client', sub: ['streamable HTTP'], tone: 'cyan' },
      { id: 'server', x: 640, y: 160, w: 150, h: 80, title: 'MCP server', sub: ['FastMCP · 3 tools'], tone: 'cyan' },
      { id: 'data', x: 840, y: 160, w: 140, h: 80, title: 'CSV', sub: ['Polars SQL'], tone: 'amber' },
    ],
    edges: [
      { id: 'a', from: [150, 185], to: [200, 110] },
      { id: 'b', from: [150, 215], to: [200, 290] },
      { id: 'c', from: [370, 100], to: [430, 185], label: 'tools' },
      { id: 'd', from: [370, 300], to: [430, 215] },
      { id: 'e', from: [370, 80], to: [430, 62], label: 'decide' },
      { id: 'f', from: [590, 200], to: [640, 200], label: 'tools/call' },
      { id: 'g', from: [790, 200], to: [840, 200], label: 'SQL' },
    ],
    details: {
      ui: ['Streamlit UI', 'Upload a CSV, ask questions in the Chat tab, or describe a dashboard. A sidebar check shows whether the MCP server is running.'],
      chat: ['Chat agent', 'A LangGraph ReAct agent. It does not get the data pasted in; it discovers the file, reads the schema, writes one Polars SQL query and explains the result. A pre-model hook adds the file and columns to every call.'],
      dash: ['Dashboard pipeline', 'A fixed three-step pipeline: the LLM plans metrics with SQL, MCP runs each query, the LLM renders HTML. The steps never change, so it is a workflow, not an agent. A failing metric is skipped.'],
      llm: ['LLM', 'Created in one file (llm.py) for an OpenAI-compatible endpoint. Swapping the provider is a one-file change.'],
      client: ['MCP client', 'Opens a streamable-HTTP session, runs the handshake and loads the server’s tools as LangChain tools. The same code works against a local or a remote server.'],
      server: ['MCP server', 'A FastMCP server exposing get_files_list, get_schema and execute_polars_sql. It listens on 127.0.0.1 by default, because its tools can read any path they are given.'],
      data: ['CSV + Polars', 'Polars runs the SQL on the file. The agents never read the CSV directly; everything goes through the tools.'],
    },
    replays: [
      ['chat', 'Chat answer (recorded)', chatRun, 'A real ReAct run: four LLM calls and three tool calls. Tool calls took under 0.1 s, so nearly all the time is the LLM thinking.'],
      ['dash', 'Dashboard (recorded)', dashRun, 'A real pipeline run. Planning and rendering are the two slow LLM steps; the SQL itself takes under half a second.'],
    ],
    decisions: [
      { title: 'Data access only through MCP', body: 'The agents never open the CSV. They call tools exposed by an MCP server, so you can secure, swap or move the server without touching the agents.' },
      { title: 'A ReAct agent for chat, a pipeline for dashboards', body: 'Chat needs the model to choose its next step. A dashboard always follows plan, query, render, so a fixed pipeline is faster, cheaper and easier to test than an agent loop.' },
      { title: 'Tool errors are text, so treat them as errors', body: 'Found by running against the real server: a bad SQL query comes back as ordinary text, not an exception. A parsing guard rejects non-row results, and the pipeline skips that metric instead of drawing garbage.' },
      { title: 'Minimal reasoning effort', body: 'Setting the model’s reasoning effort to minimal cut dashboard time from 69 s to 29 s and chat from 16 s to 9 s in measurements, with the same correct answers.' },
      { title: 'Safe by default', body: 'The MCP server binds to 127.0.0.1, secrets live in a git-ignored .env, and the SQL tool is documented as unauthenticated and not for public exposure.' },
    ],
    code: SNIPPETS.csv,
    run: [
      { title: 'Clone & install', text: 'git clone the repo, create a virtual environment and run pip install -e .' },
      { title: 'Add one key', text: 'Copy .env.example to .env and set LLM_API_KEY. The base URL is optional.' },
      { title: 'Start the server, then the UI', text: 'Run csv-mcp-server in one terminal and streamlit run in another.' },
    ],
    commands: 'git clone https://github.com/arunak1998/mcp-csv-intelligence.git\ncd mcp-csv-intelligence\npython -m venv .venv && source .venv/bin/activate\npip install -e .\ncp .env.example .env     # set LLM_API_KEY\n\ncsv-mcp-server                                   # terminal 1\nstreamlit run src/csv_intelligence/ui/app.py     # terminal 2',
    tree: `src/csv_intelligence/
├── server/        # FastMCP server: 3 tools + SQL function list
├── agents/
│   ├── csv_agent.py        # ReAct chat agent
│   ├── dashboard_agent.py  # plan → query → render pipeline
│   ├── connection.py       # MCP client session
│   ├── parsing.py          # tool/LLM output helpers
│   └── llm.py              # the one place the LLM is created
└── ui/            # Streamlit app, uploads, server health check
tests/             # 41 tests, no network or key needed`,
    lessons: [
      'Test against the real server, not only fakes: two bugs (text-block results and errors-as-text) only showed up live.',
      'Choose the simplest shape that works: a pipeline for a fixed flow, an agent only when the path varies.',
      'Make failure visible: a skipped metric is logged and the rest of the dashboard still renders.',
      'Keep the model behind one file, so providers and gateways are a config change.',
    ],
  },
}
