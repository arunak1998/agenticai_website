# Agentic AI, explained and built

An interactive website about **Agentic AI**: what it is, how a generative model becomes an agent, and two real agent
projects with replays of real runs. It follows the format of the
[NLP to Generative AI](https://nlpandgenerativeai.vercel.app/) guide (same design language and stack).

The site has four sections, switched with the toggle at the top (state is kept in the URL, so links can be shared):

| Page | URL | What's on it |
|---|---|---|
| **01 Agentic AI explained** | `/` | Generative AI vs agent (recorded side-by-side), an interactive diagram that grows from LLM to agent in five stages, a clickable agent anatomy, a step-through ReAct loop, an MCP session walkthrough, an "agent or not?" quiz, and cost and guardrails |
| **03 Concepts** | `/concepts` | 25 AI agent concepts in 7 stages (Core → Retrieval → Orchestration → State → Evals → Safety → Cost). Each one has its own page at `/concepts/<slug>` (e.g. `/concepts/rag`) with a definition, where it fits in a travel-agent example, a diagram, minimal Python, common mistakes and an interview question |
| **04 Security** | `/security` | AI Production Security Checklist: starts from the $1 Chevy Tahoe chatbot story, then five layers (Guardrails, Human-in-the-loop, Tracing, Logging, Caching), each with what it is, why it matters, a tickable checklist, a common mistake and tools. Ticks are saved in localStorage when the browser allows it; a sticky ship-ready score and a copy-as-text button |
| **02 My projects** | `/?view=projects` | **MCP CSV Intelligence** and **AI Travel Planner**: architecture explorer, replay of real runs on a timeline, design decisions, run steps, lessons, GitHub links |

Direct links: `/?view=projects&project=csv` and `/?view=projects&project=travel`.

## Projects shown

- [mcp-csv-intelligence](https://github.com/arunak1998/mcp-csv-intelligence): chat with a CSV or generate a dashboard through an MCP server.
- [Ai_Agents](https://github.com/arunak1998/Ai_Agents): AI travel planner with live research and a structured itinerary.

## Where the data comes from

Nothing in the demos is invented:

- `src/data/captured.js` holds timings, token counts, SQL and answers **recorded from real runs** of both projects.
- The "why sequential tool calls cost more" slider is a labelled **simple model**, not a measurement.
- The MCP messages are the real shape of a session with the CSV server (abridged).

## Tech

React 19 + Vite, with no runtime dependencies beyond React. The page is pre-rendered at build time and hydrated on the
client, so crawlers can read it.

- Hand-built SVG flow diagrams with animated packets (`FlowDiagram.jsx`) and progressive reveal.
- A replay engine with swim lanes, scrubbing and speed control (`RunReplay.jsx`, `useClock`).
- URL-synced state (`useQueryParam`), View Transitions for page switching, IntersectionObserver for the chapter rail.
- A tiny syntax highlighter (no library), accessible tabs and switches, keyboard-operable diagrams.
- Responsive layout with a mobile chapter menu, and `prefers-reduced-motion` support.

## Adding or editing a concept

All 25 concepts live in one file, `src/data/agentConcepts.js`. Both `/concepts` and every `/concepts/<slug>` page are
rendered from it, and the build writes one pre-rendered HTML file per concept (`dist/concepts/<slug>.html`) with its own
`<title>` and description for link previews. `vercel.json` turns on `cleanUrls`, so the file is served at
`/concepts/<slug>` and works when opened directly or refreshed.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

## Build and deploy (Vercel)

```bash
npm run build      # client build + server build + pre-render into dist/
npm run preview
```

On Vercel: **Add New Project**, import this repository. The framework is detected as Vite; the build command is
`npm run build` and the output directory is `dist`.

## Structure

```
src/
├── App.jsx                  # top bar, page toggle, rail nav, hero
├── routes.js                # path -> page, the list of pre-rendered paths, per-page title and description
├── pages/                   # ConceptsPage, ProjectsPage, ConceptIndexPage, ConceptDetailPage
├── sections/concepts/       # the eight explainer sections, each with a live demo
├── sections/projects/       # ProjectView: overview, architecture, replay, decisions, run
├── components/              # FlowDiagram, RunReplay, ui primitives, highlighter
├── data/                    # agent stages, projects, captured runs, agentConcepts.js (25 concepts), security.js (checklist)
├── hooks.js                 # useQueryParam, useActiveSection, useClock, useInView, ...
└── styles.css
```
