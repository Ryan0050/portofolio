import { motion } from 'motion/react'
import { useState } from 'react'
import { projects, publications, skills, type SkillGroup } from '../data/profile'
import { openProject } from '../lib/actions'
import { scrollToId } from '../lib/scroll'
import { Section, SectionTitle } from './ui'

// Every active fill meets WCAG AA contrast (>= 4.5:1) against white text.
const GROUP_COLOR: Record<SkillGroup, { fill: string; dot: string }> = {
  Languages: { fill: 'bg-cobalt text-white', dot: 'bg-cobalt' },
  Frameworks: { fill: 'bg-lagoon text-white', dot: 'bg-lagoon' },
  Data: { fill: 'bg-coral text-white', dot: 'bg-coral' },
  'AI and ML': { fill: 'bg-text text-void', dot: 'bg-brass' },
}

type Use = { kind: 'project'; slug: string; name: string; detail: string } | { kind: 'paper'; name: string; detail: string }

/** Where a tool shows up, read from each project's and paper's stack. */
function usesOf(tool: string): Use[] {
  return [
    ...projects
      .filter((p) => p.stack.includes(tool))
      .map((p): Use => ({ kind: 'project', slug: p.slug, name: p.name, detail: p.category })),
    ...publications.filter((p) => p.stack.includes(tool)).map((p): Use => ({ kind: 'paper', name: p.short, detail: p.venue })),
  ]
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

function usedIn(uses: Use[]) {
  const nProjects = uses.filter((u) => u.kind === 'project').length
  const nPapers = uses.length - nProjects
  if (!uses.length) return 'Not in the projects on this page yet.'
  return `Used in ${[nProjects && plural(nProjects, 'project'), nPapers && plural(nPapers, 'paper')].filter(Boolean).join(' and ')}.`
}

const GROUP_OF = new Map(skills.flatMap((g) => g.items.map((item) => [item, g.group] as const)))

export function Toolbox() {
  const [active, setActive] = useState('TypeScript')
  const uses = usesOf(active)
  const group = GROUP_OF.get(active) ?? 'Languages'

  return (
    <Section id="toolbox">
      <SectionTitle id="toolbox" title="Toolbox" intro="The languages, frameworks and tools I work with." />

      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-9 lg:col-span-7">
          {skills.map(({ group: name, items }, groupIndex) => (
            <motion.div
              key={name}
              role="group"
              aria-labelledby={`tools-${name}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -10% 0px' }}
              transition={{ delay: groupIndex * 0.07, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            >
              <p id={`tools-${name}`} className="flex items-center gap-2 font-mono text-sm font-medium text-muted">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${GROUP_COLOR[name].dot}`} />
                {name}
              </p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {items.map((tool) => {
                  const count = usesOf(tool).length
                  const on = tool === active
                  return (
                    <li key={tool}>
                      <motion.button
                        type="button"
                        aria-pressed={on}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.96 }}
                        onMouseEnter={() => setActive(tool)}
                        onFocus={() => setActive(tool)}
                        onClick={() => setActive(tool)}
                        className={`flex min-h-10 cursor-pointer items-start gap-1.5 rounded-full border px-4 py-2 text-[0.9375rem] font-semibold transition-colors duration-200 ${
                          on
                            ? `${GROUP_COLOR[name].fill} border-transparent shadow-[0_8px_20px_-6px_rgb(29_92_229/0.35)]`
                            : count
                              ? 'border-line bg-surface/80 text-text backdrop-blur-sm hover:border-cobalt hover:text-cobalt'
                              : 'border-line bg-surface/50 text-muted backdrop-blur-sm hover:border-faint hover:text-text'
                        }`}
                      >
                        {tool}
                        {count > 0 && (
                          <>
                            <span
                              aria-hidden="true"
                              className={`font-mono text-[0.6875rem] leading-none ${on ? 'opacity-80' : 'text-faint'}`}
                            >
                              {count}
                            </span>
                            <span className="sr-only">, used {count} times on this page</span>
                          </>
                        )}
                      </motion.button>
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="lg:col-span-5">
          <div className="sea-glass rounded-[1.75rem] p-6 sm:p-8">
            <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28 }}>
              <p className="flex items-center gap-2 font-mono text-sm font-medium text-muted">
                <span aria-hidden="true" className={`size-2.5 rounded-full ${GROUP_COLOR[group].dot}`} />
                {group}
              </p>
              <p className="mt-3 text-[clamp(2.25rem,4.5vw,3.5rem)] leading-none font-extrabold tracking-[-0.035em] text-text">
                {active}
              </p>
              <p className="mt-3 text-muted">{usedIn(uses)}</p>

              {uses.length > 0 && (
                <ul className="mt-6 border-t border-line">
                  {uses.map((use) => (
                    <li key={use.name} className="border-b border-line">
                      <button
                        type="button"
                        onClick={() => (use.kind === 'project' ? openProject(use.slug) : scrollToId('publications'))}
                        className="group flex min-h-11 w-full cursor-pointer items-baseline justify-between gap-4 py-3.5 text-left"
                      >
                        <span className="font-semibold text-text transition-transform duration-300 group-hover:translate-x-1 group-hover:text-cobalt">
                          {use.name}
                        </span>
                        <span className="shrink-0 text-sm text-muted group-hover:text-cobalt">
                          {use.kind === 'paper' ? `Paper, ${use.detail}` : use.detail}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </Section>
  )
}
