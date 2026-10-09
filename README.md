# Agentic AI, explained and built

An interactive website about **Agentic AI**: what it is, how a generative model becomes an agent, and two real agent
projects with replays of real runs. It follows the format of the
[NLP to Generative AI](https://nlpandgenerativeai.vercel.app/) guide (same design language and stack).

The site has two pages, switched with the toggle at the top (state is kept in the URL, so links can be shared):

| Page | URL | What's on it |
|---|---|---|
| **01 Agentic AI explained** | `/` | Generative AI vs agent (recorded side-by-side), an interactive diagram that grows from LLM to agent in five stages, a clickable agent anatomy, a step-through ReAct loop, an MCP session walkthrough, an "agent or not?" quiz, and cost and guardrails |
| **02 My projects** | `/?view=projects` | **MCP CSV Intelligence** and **AI Travel Planner**: architecture explorer, replay of real runs on a timeline, design decisions, real code, run steps, lessons, GitHub links |

Direct links: `/?view=projects&project=csv` and `/?view=projects&project=travel`.

## Projects shown

- [mcp-csv-intelligence](https://github.com/arunak1998/mcp-csv-intelligence): chat with a CSV or generate a dashboard through an MCP server.
- [Ai_Agents](https://github.com/arunak1998/Ai_Agents): AI travel planner with live research and a structured itinerary.

## Where the data comes from

Nothing in the demos is invented:

- `src/data/captured.js` holds timings, token counts, SQL and answers **recorded from real runs** of both projects.
- `src/data/snippets.js` holds code **extracted from the repositories**, not retyped.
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
├── pages/                   # ConceptsPage, ProjectsPage
├── sections/concepts/       # the eight explainer sections, each with a live demo
├── sections/projects/       # ProjectView: overview, architecture, replay, decisions, code, run
├── components/              # FlowDiagram, RunReplay, ui primitives, highlighter
├── data/                    # agent stages, project definitions, captured real runs, code snippets
├── hooks.js                 # useQueryParam, useActiveSection, useClock, useInView, ...
└── styles.css
```
