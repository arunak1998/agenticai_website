import { CONCEPTS, conceptBySlug } from './data/agentConcepts.js'

/**
 * Maps a URL path to a page.
 * '/'                   -> the original site (its two views are still chosen with ?view=)
 * '/concepts'           -> the 25 concepts index
 * '/concepts/<slug>'    -> one concept
 * '/security'           -> the AI production security checklist
 */
export function matchRoute(path) {
  const clean = path.replace(/\/+$/, '') || '/'
  if (clean === '/' || clean === '/index.html') return { kind: 'main' }
  if (clean === '/concepts') return { kind: 'concepts' }
  if (clean === '/security') return { kind: 'security' }
  const slug = clean.match(/^\/concepts\/([^/]+)$/)?.[1]
  const concept = slug && conceptBySlug(slug)
  return concept ? { kind: 'concept', concept } : { kind: 'notfound' }
}

/** Every path that is pre-rendered to its own HTML file at build time. */
export const PAGE_PATHS = ['/', '/concepts', ...CONCEPTS.map((c) => `/concepts/${c.slug}`), '/security']

const INDEX_TITLE = '25 AI Agent Concepts Every Engineer Should Know'

/** Title and description for link previews. null keeps the defaults in index.html. */
export function pageMeta(path) {
  const route = matchRoute(path)
  if (route.kind === 'concepts') {
    return {
      title: INDEX_TITLE,
      description: 'LLM, RAG, tool calling, the agent loop, memory, evals, guardrails and more: 25 AI agent concepts in 7 stages, each with a diagram, minimal Python code, common mistakes and an interview question.',
    }
  }
  if (route.kind === 'security') {
    return {
      title: 'AI Production Security Checklist: check these before your AI goes live',
      description: 'Guardrails, human-in-the-loop, tracing, logging and caching: a practical checklist to tick before shipping an LLM app, starting from the $1 Chevy Tahoe chatbot story.',
    }
  }
  if (route.kind === 'concept') {
    const { number, name, short, definition } = route.concept
    return { title: `${number}. ${name}: ${short} | 25 AI Agent Concepts`, description: definition }
  }
  if (route.kind === 'notfound') return { title: `Page not found | ${INDEX_TITLE}`, description: 'This page does not exist.' }
  return null
}
