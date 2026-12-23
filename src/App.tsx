import { useEffect, useRef, useState, type ReactNode } from 'react'
import data from './rules.json'
import { triggerTabOrThemeHaptic } from './utils/haptics';

const paths = {
  shuttle: <><path d="m9 15 6.5-11L21 3l-1 5.5L9 15Z"/><path d="m12 13 6-7M8.5 14.5l3 3-3.3 3.3a2.1 2.1 0 0 1-3-3l3.3-3.3ZM4 12l3-3m-5 7 3-3"/></>,
  serve: <><path d="m10 14 5-8 6-2-2 6-8 5m-1-1 3 3-4 4a2 2 0 0 1-3-3l4-4Zm-7-2 4-4m-3 8 3-3"/></>,
  net: <><path d="M3 20V5m18 15V5M3 7h18v10H3m0-5h18M9 7v10m6-10v10"/></>,
  line: <><rect x="4" y="4" width="16" height="16" rx="1"/><path d="M8 4v16m8-16v16M4 12h16"/></>,
  rally: <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z"/>,
  let: <><circle cx="12" cy="12" r="8.5"/><path d="M10 9v6m4-6v6"/></>,
  score: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M12 5v14M7 10h1v5m8-5h1v5"/></>,
  resolve: <><path d="m12 3 8 3v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-3Z"/><path d="m9 12 2 2 4-4"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/></>,
  book: <><path d="M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon: <path d="M20.7 13.5A8.8 8.8 0 0 1 10.5 3.3 8.8 8.8 0 1 0 20.7 13.5Z"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  down: <path d="m6 9 6 6 6-6"/>,
  back: <path d="m12 6-6 6 6 6m-6-6h14"/>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  download: <path d="M12 3v13m-5-5 5 5 5-5M4 17v4h16v-4"/>,
}
type IconName = keyof typeof paths
function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className}>{paths[name]}</svg>
}

const verdicts = {
  server: { label: 'POINT TO SERVER', color: 'bg-[#9bc9ff] text-[#102844]' },
  receiver: { label: 'POINT TO RECEIVER', color: 'bg-[#ffb579] text-[#3e210c]' },
  fault: { label: 'FAULT — OPPONENT POINT', color: 'bg-[#ff9295] text-[#440e14]' },
  let: { label: 'LET — REPLAY POINT', color: 'bg-[#f8d47a] text-[#3c2c05]' },
  play: { label: 'PLAY ON', color: 'bg-[#a5ecba] text-[#11371f]' },
}
type Rule = { id: number; title: string; scenario: string; verdict: keyof typeof verdicts; reason: string; law: string; tags: string; label?: string; suppliedLaw?: string }
const rules = data as Rule[]
const extra: Rule[] = [
  { id: 17, title: 'Rally shuttle lands on the line', scenario: 'During a rally, the shuttle lands on a line that marks the active court boundary.', verdict: 'play', label: 'IN — RALLY WON', reason: 'The boundary line is in, so the side that hit the shuttle wins the rally if it lands untouched.', law: '1.3, 7.3', tags: '' },
  { id: 18, title: 'Receiver’s return lands out', scenario: 'The receiver’s return lands entirely outside the active court lines.', verdict: 'server', reason: 'A return landing entirely outside the boundary is a fault by the receiver’s side.', law: '7.3, 13.3.1', tags: '' },
  { id: 19, title: 'Which side should serve next?', scenario: 'The previous rally is over and you need to know the correct service side.', verdict: 'play', label: 'EVEN RIGHT · ODD LEFT', reason: 'The serving side uses the right service court at an even score, including zero, and the left at an odd score.', law: '10.1, 11.1', tags: '' },
]
const categories = [
  { title: 'Serve', sub: 'Service height, foot faults & swing', icon: 'serve', ids: [1, 2, 3, 4, 5] },
  { title: 'Net & Crossing', sub: 'Net touches & reaching over', icon: 'net', ids: [7, 8, 9, 13, 1] },
  { title: 'Line / In-Out', sub: 'Boundary lines & landing calls', icon: 'line', ids: [6, 17, 18, 10] },
  { title: 'Rally Contact', sub: 'Double hits, frames & ceilings', icon: 'rally', ids: [11, 12, 10, 8, 9] },
  { title: 'Obstruction / Let', sub: 'Distractions & replaying a point', icon: 'let', ids: [13, 14, 16, 7] },
  { title: 'Score / Court Side', sub: 'Service order & court positions', icon: 'score', ids: [15, 19, 14] },
] satisfies { title: string; sub: string; icon: IconName; ids: number[] }[]
const navigation = [{ title: 'Resolve', icon: 'resolve' }, { title: 'Search', icon: 'search' }, { title: 'Rulebook', icon: 'book' }] as const
type Tab = typeof navigation[number]['title']
const press = 'transition-[background-color,border-color,color,scale,filter] duration-180 ease-court active:scale-[0.96] active:duration-75 motion-reduce:active:scale-100'
const enter = 'motion-safe:animate-court-enter'
const pop = 'motion-safe:animate-court-pop'
const palette = 'transition-colors duration-250 ease-court'
const chevron = 'shrink-0 text-accent transition-transform duration-250 ease-court'
const panel = 'rounded-2xl border border-line bg-surface shadow-court-panel'
const miniButton = `${press} inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 text-sm leading-tight font-semibold hover:border-accent`
const kicker = 'text-sm leading-5 font-bold uppercase tracking-[0.12em] text-accent'
const pageTitle = 'text-balance text-[clamp(1.875rem,5vw,2.875rem)] leading-[1.08] font-extrabold tracking-[-0.04em]'
const itemTitle = 'text-base leading-snug font-bold tracking-[-0.018em] sm:text-[17px]'
const supporting = 'text-sm leading-relaxed text-muted'

function CourtGraphic() {
  return <svg aria-hidden="true" className="pointer-events-none absolute -right-18 -bottom-24 h-[335px] w-[520px] opacity-55 sm:-right-10 sm:-bottom-20 sm:opacity-90" viewBox="0 0 520 335" fill="none">
    <defs>
      <pattern id="court-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0v20" stroke="#65d594" strokeOpacity=".13"/></pattern>
      <linearGradient id="court-fade"><stop stopColor="#fff" stopOpacity="0"/><stop offset=".47" stopColor="#fff"/></linearGradient>
      <mask id="court-mask"><rect width="520" height="335" fill="url(#court-fade)"/></mask>
      <linearGradient id="shuttle-body" x1="0" y1="0" x2="120" y2="128" gradientUnits="userSpaceOnUse"><stop stopColor="#e5ffe9"/><stop offset="1" stopColor="#45c476"/></linearGradient>
    </defs>
    <g mask="url(#court-mask)">
      <rect width="520" height="335" fill="url(#court-grid)"/>
      <g transform="translate(64 107) skewX(-30) rotate(-8 180 95)" stroke="#69df98" strokeOpacity=".36" strokeWidth="1.4">
        <path d="M0 0h410v184H0zM0 17h410M0 167h410M32 0v184M378 0v184M145 0v184M265 0v184M0 92h145m120 0h145"/>
        <path d="M205-14v213" strokeDasharray="5 5" strokeOpacity=".7"/>
      </g>
      <path d="M88 219c76-85 166-125 306-117M101 242c100-100 180-121 295-123M58 220c98-102 177-133 274-139" stroke="#89efab" strokeOpacity=".55" strokeDasharray="5 8"/>
    </g>
    <g transform="translate(371 95) rotate(24) scale(.87)" stroke="#b5f8c7" strokeWidth="2" strokeLinejoin="round">
      <path d="M-25 11-56-42q-2-6 5-7l12-1 9 7 13-5 12 5 14-3 10 7 13 2q6 1 4 8L9 16Z" fill="url(#shuttle-body)" fillOpacity=".27"/>
      <path d="m-43-48 27 60m-14-55 21 56m-8-61 17 63m-5-58 9 58m5-61 0 62m10-55-6 50M-48-29l75 10m-67 6 59 11" strokeOpacity=".72"/>
      <path d="m-25 11 34 5-2 11c-2 11-9 16-18 15-11-1-19-9-17-19z" fill="#b9f8ca"/>
      <path d="m-26 18 34 5" stroke="#286345" strokeWidth="3"/>
    </g>
    <path d="M456 64h16m-8-8v16M335 48h10m-5-5v10M466 142h10m-5-5v10" stroke="#7feaa6" strokeOpacity=".8"/>
  </svg>
}

function Hero() {
  return <section className="relative isolate overflow-hidden rounded-[24px] border border-[#38634a] bg-[radial-gradient(ellipse_at_91%_12%,#245b3b_0%,transparent_58%),linear-gradient(115deg,#101e16_12%,#122b1e_64%,#16442b_100%)] px-5 py-6 text-[#f6fff8] shadow-court-panel sm:px-8 sm:py-8 lg:px-9">
    <CourtGraphic />
    <div className="relative">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#497e5d] bg-[#193d2a] px-3 py-1.5 text-xs leading-4 font-bold tracking-[0.10em] text-[#c7f3d3]"><Icon name="resolve" size={15} /> BWF LAWS OF BADMINTON</div>
      <h1 className="mt-3.5 text-balance text-[clamp(2.6rem,7vw,4.65rem)] leading-[1.02] font-black tracking-[-0.055em]">Make the <span className="text-[#92f5b1]">call.</span></h1>
      <p className="mt-3 max-w-[32ch] text-pretty text-base leading-relaxed font-medium text-[#d9eee0] sm:text-[17px]">Settle the point with a clear ruling, right from the court.</p>
    </div>
  </section>
}

function Steps({ step }: { step: number }) {
  return <ol aria-label="Ruling progress" className="grid grid-cols-3 gap-2 sm:gap-4">
    {['Category', 'Situation', 'Ruling'].map((label, i) => <li key={label} aria-current={step === i ? 'step' : undefined} className={`${palette} flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 border-b-2 pb-2.5 text-sm font-semibold sm:gap-x-2.5 ${step === i ? 'border-accent text-text' : 'border-line text-muted'}`}>
      <span className={`${palette} grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold tabular-nums ${step === i ? 'bg-accent text-onaccent' : i < step ? 'bg-iconbg text-accent' : 'bg-raised text-muted'}`}>{i < step ? <Icon name="check" size={14} className={pop} /> : `0${i + 1}`}</span>{label}
    </li>)}
  </ol>
}

function CardButton({ icon, title, subtitle, onClick, scenario = false, index }: { icon: IconName; title: string; subtitle: string; onClick: () => void; scenario?: boolean; index?: number }) {
  return <button type="button" onClick={onClick} className={`${panel} ${press} group relative flex w-full min-w-0 items-center gap-3 p-3 text-left hover:border-accent hover:bg-raised sm:gap-3.5 sm:p-4 ${scenario ? 'min-h-[82px]' : 'min-h-[86px] min-[360px]:max-[539px]:flex-col min-[360px]:max-[539px]:items-start min-[360px]:max-[539px]:gap-2'}`}>
    <span className="grid size-10 shrink-0 place-items-center rounded-[10px] border border-iconline bg-iconbg font-mono text-sm font-semibold text-accent sm:size-11">{index === undefined ? <Icon name={icon} /> : `0${index + 1}`}</span>
    <span className="min-w-0 flex-1"><span className={`${itemTitle} block`}>{title}</span><span className={`${supporting} mt-0.5 block text-pretty`}>{subtitle}</span></span>
    <Icon name="right" size={17} className={`shrink-0 text-muted transition-[color,translate] duration-180 ease-court group-hover:text-accent motion-safe:group-hover:translate-x-0.5 motion-safe:group-active:translate-x-1 ${scenario ? '' : 'min-[360px]:max-[539px]:absolute min-[360px]:max-[539px]:right-3 min-[360px]:max-[539px]:top-5'}`} />
  </button>
}

function Ruling({ rule, onClear, visible = true }: { rule: Rule; onClear?: () => void; visible?: boolean }) {
  const [copy, setCopy] = useState<'idle' | 'done' | 'manual'>('idle')
  const manual = useRef<HTMLTextAreaElement>(null)
  const verdict = verdicts[rule.verdict]
  const label = rule.label ?? verdict.label
  const law = `Law ${rule.law}`
  const text = `${label}\n${rule.title}\n${rule.reason}\nBWF ${law}`
  useEffect(() => { if (visible && copy === 'manual') { manual.current?.focus(); manual.current?.select() } }, [copy, visible])
  useEffect(() => { if (!visible) setCopy('idle') }, [visible])
  async function copyRuling() {
    try {
      await navigator.clipboard.writeText(text)
      setCopy('done')
    } catch {
      setCopy('manual')
    }
  }
  return <article className={`${panel} overflow-hidden`}>
    <div className={`${verdict.color} flex items-center gap-3 px-4 py-4 text-lg leading-tight font-extrabold tracking-[-0.015em] sm:px-6 sm:text-[22px]`}><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-black/[0.08]"><Icon key={String(visible)} name={rule.verdict === 'let' ? 'let' : 'resolve'} className={visible ? pop : undefined} /></span>{label}</div>
    <div className="p-4 sm:p-6">
      <h3 className="text-pretty text-xl leading-snug font-bold tracking-[-0.025em]">{rule.title}</h3>
      <p className="mt-1.5 max-w-[60ch] text-pretty text-base leading-relaxed text-muted">{rule.reason}</p>
      <div className="mt-4 flex flex-wrap items-center gap-2"><span className="rounded-md border border-iconline bg-iconbg px-2.5 py-1 font-mono text-xs font-semibold text-accent">BWF {law}</span></div>
      {rule.suppliedLaw && <p className="mt-2 text-sm text-muted">The supplied list cites Law {rule.suppliedLaw}; the matching service provision is shown above.</p>}
      <div className="mt-5 flex flex-wrap gap-2">
        <button type="button" onClick={copyRuling} className={`${miniButton} ${copy === 'done' ? 'border-accent bg-iconbg text-accent' : ''}`}><Icon key={copy} name={copy === 'done' ? 'check' : 'copy'} size={18} className={copy === 'done' ? pop : undefined} />{copy === 'done' ? 'Copied' : 'Copy Ruling'}</button>
        {onClear && <button type="button" onClick={onClear} className={miniButton}><Icon name="close" size={18} />Clear</button>}
      </div>
      <span className="sr-only" role="status">{copy === 'done' ? 'Ruling copied to clipboard.' : ''}</span>
      {copy === 'manual' && <label className={`${enter} mt-4 block text-sm text-muted`}>Clipboard unavailable. Copy the selected text manually.<textarea ref={manual} readOnly value={text} className="mt-2 block min-h-28 w-full rounded-lg border border-line bg-raised p-3 text-text" /></label>}
    </div>
  </article>
}

function Reveal({ id, open, children }: { id: string; open: boolean; children: ReactNode }) {
  return <div id={id} inert={!open} aria-hidden={!open} className={`grid transition-[grid-template-rows,opacity] duration-280 ease-court ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
    <div className="min-h-0 overflow-hidden">{children}</div>
  </div>
}

const chips = ['Net', '1.15m', 'Double hit', 'Ceiling', 'Let', 'Foot fault', 'Wrong side', 'Frame']
const normalize = (text: string) => text.toLowerCase().replace(/(\d)\s+m\b/g, '$1m').replace(/[’']/g, '').trim()
function SearchView({ query, setQuery, open, setOpen }: { query: string; setQuery: (value: string) => void; open: number | null; setOpen: (value: number | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const resultButtons = useRef<Record<number, HTMLButtonElement | null>>({})
  const key = normalize(query)
  const results = rules.filter(rule => {
    const content = normalize([rule.title, rule.scenario, rule.reason, rule.tags, rule.law, rule.suppliedLaw, rule.label ?? verdicts[rule.verdict].label].filter(Boolean).join(' '))
    return key.split(/\s+/).every(word => content.includes(word))
  })
  function update(value: string) { setQuery(value); setOpen(null) }
  return <>
    <div className={`${enter} ${palette} sticky top-0 z-10 bg-canvas pb-4 pt-1`}>
      <p className={kicker}>Instant lookup</p>
      <h1 className={`${pageTitle} mt-1.5`}>Search the rules</h1>
      <div className={`${panel} ${palette} mt-4 flex min-h-14 items-center gap-3 px-4 focus-within:border-accent`}>
        <Icon name="search" className="shrink-0 text-accent" />
        <input ref={input} aria-label="Search BWF rules" value={query} onChange={event => update(event.target.value)} placeholder="Try net, 1.15m, or double hit" className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-text placeholder:text-muted" />
        {query && <button type="button" aria-label="Clear search" onClick={() => { update(''); input.current?.focus() }} className={`${press} grid size-11 shrink-0 place-items-center rounded-lg text-muted hover:bg-raised`}><Icon name="close" size={18} className={pop} /></button>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" aria-label="Popular searches">
        {chips.map(chip => <button key={chip} type="button" aria-pressed={key === normalize(chip)} onClick={() => update(key === normalize(chip) ? '' : chip)} className={`${press} min-h-11 rounded-full border px-3.5 text-sm font-semibold ${key === normalize(chip) ? 'border-accent bg-accent text-onaccent' : 'border-line bg-surface text-muted hover:border-accent'}`}>{chip}</button>)}
      </div>
    </div>
    <p className="mb-2.5 flex items-center gap-3 text-sm leading-6 font-semibold text-muted" role="status"><span key={key} className={`${enter} inline-block tabular-nums`}>{results.length} {results.length === 1 ? 'ruling' : 'rulings'}</span><span aria-hidden="true" className="h-px flex-1 bg-line" /></p>
    {results.length === 0 && <p className={`${enter} ${panel} p-5 text-muted`}>No matching rulings. Try a shorter search like “net” or “frame”.</p>}
    <div className="grid gap-2.5">
      {results.map(rule => <section key={rule.id} className={`${enter} ${panel} ${palette}`}>
        <h2><button type="button" ref={node => { resultButtons.current[rule.id] = node }} aria-expanded={open === rule.id} aria-controls={`result-${rule.id}`} onClick={() => setOpen(open === rule.id ? null : rule.id)} className={`${press} flex min-h-14 w-full items-center justify-between gap-3 rounded-2xl p-4 text-left hover:bg-raised`}><span className={itemTitle}>{rule.title}</span><Icon name="down" size={18} className={`${chevron} ${open === rule.id ? 'rotate-180' : ''}`} /></button></h2>
        <Reveal id={`result-${rule.id}`} open={open === rule.id}><div className="px-3 pb-3"><Ruling rule={rule} visible={open === rule.id} onClear={() => { setOpen(null); resultButtons.current[rule.id]?.focus() }} /></div></Reveal>
      </section>)}
    </div>
  </>
}

function CourtDiagram({ doubles }: { doubles: boolean }) {
  return <svg viewBox="0 0 170 104" role="img" aria-label={doubles ? 'Doubles service court shaded short and wide' : 'Singles service court shaded long and narrow'} className="mt-2 w-full max-w-50 rounded-md bg-[#153e2a]">
    <path d={doubles ? 'M104 9h43v43h-43z' : 'M104 16h56v36h-56z'} fill="#83efa8" fillOpacity=".78" />
    <g stroke="#d9f3e1" strokeWidth="1.15" fill="none"><path d="M10 9h150v86H10zM10 16h150M10 88h150M23 9v86M147 9v86M66 9v86M104 9v86M10 52h56m38 0h56" /><path d="M85 5v94" strokeDasharray="4 3" /></g>
  </svg>
}
const references: { title: string; subtitle: string; icon: IconName; content: ReactNode }[] = [
  { title: 'Singles vs Doubles Service Boundaries', subtitle: 'Long & narrow vs short & wide', icon: 'line', content: <><div className="grid grid-cols-2 gap-3"><div><strong>Singles</strong><CourtDiagram doubles={false} /><p className="mt-2">Inner sideline and full back boundary.</p></div><div><strong>Doubles</strong><CourtDiagram doubles /><p className="mt-2">Outer sideline and inner long service line.</p></div></div><p className="mt-3">Both use the same short service line. A line is in if it bounds the correct box.</p></> },
  { title: 'Service Height', subtitle: 'Fixed BWF height vs the club waist rule', icon: 'serve', content: <><p><strong>BWF · Law 9.1.6:</strong> The whole shuttle must be below 1.15 m from the court surface at contact.</p><p className="mt-3"><strong>Club alternative:</strong> If agreed before play, the below-waist rule uses the lowest rib as the reference point; it is not the fixed-height BWF rule.</p></> },
  { title: 'Wrong Service Court', subtitle: 'Score stands. Fix positions after the rally.', icon: 'score', content: <p><strong>BWF · Law 12.2:</strong> Finish the rally before correcting who serves, who receives, or which side they use. The existing score stands; don’t replay the rally.</p> },
]
function Rulebook({ canDownload, offlineReady }: { canDownload: boolean; offlineReady: boolean }) {
  const [expanded, setExpanded] = useState<number[]>([])
  return <>
    <p className={kicker}>Quick reference</p>
    <h1 className={`${pageTitle} mt-1.5`}>Rulebook</h1>
    <p className="mt-2 text-base leading-relaxed text-muted">Check court boundaries, service height, and who serves from where.</p>
    <div className="mt-5 grid gap-3">
      {references.map((item, index) => <section key={item.title} className={`${panel} ${palette}`}>
        <h2><button type="button" aria-expanded={expanded.includes(index)} aria-controls={`reference-${index}`} onClick={() => setExpanded(current => current.includes(index) ? current.filter(id => id !== index) : [...current, index])} className={`${press} flex min-h-16 w-full items-center gap-3 rounded-2xl p-3 text-left hover:bg-raised sm:p-4`}>
          <span className="grid size-11 shrink-0 place-items-center rounded-[10px] border border-iconline bg-iconbg text-accent"><Icon name={item.icon} /></span>
          <span className="min-w-0 flex-1"><span className={`${itemTitle} block`}>{item.title}</span><span className={`${supporting} mt-0.5 block`}>{item.subtitle}</span></span>
          <Icon name="down" size={18} className={`${chevron} ${expanded.includes(index) ? 'rotate-180' : ''}`} />
        </button></h2>
        <Reveal id={`reference-${index}`} open={expanded.includes(index)}><div className="border-t border-line p-4 text-base leading-relaxed text-muted sm:p-5 [&_strong]:text-text">{item.content}</div></Reveal>
      </section>)}
    </div>
    <section className={`${panel} mt-5 p-4 sm:p-5`}>
      <h2 className={itemTitle}>Take CourtCall offline</h2>
      <p className={`${supporting} mt-1 max-w-prose`}>{canDownload ? (offlineReady ? 'CourtCall is saved in this browser. Save a standalone copy if you’d like to take it with you.' : 'Save a standalone copy and open it in your browser without a connection.') : 'Every ruling is built into the app. No account or connection needed.'}</p>
      {canDownload && <a className={`${miniButton} mt-3`} href="./courtcall-offline.html" download="CourtCall.html"><Icon name="download" size={18} />Download offline file</a>}
    </section>
  </>
}

const isHostedBuild = import.meta.env.PROD && location.protocol !== 'file:' && !document.documentElement.hasAttribute('data-standalone')
export default function App() {
  const [light, setLight] = useState(() => { try { return localStorage.getItem('courtcall-theme') === 'light' } catch { return false } })
  const [tab, setTab] = useState<Tab>('Resolve')
  const [category, setCategory] = useState<number | null>(null)
  const [ruling, setRuling] = useState<Rule | null>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<number | null>(null)
  const [offlineReady, setOfflineReady] = useState(false)
  const main = useRef<HTMLElement>(null)
  const stage = useRef<HTMLHeadingElement>(null)
  const focusNext = useRef(false)
  const group = category === null ? null : categories[category]
  const step = ruling ? 2 : group ? 1 : 0
  const tabIndex = navigation.findIndex(item => item.title === tab)
  useEffect(() => {
    if (!isHostedBuild || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('./courtcall-sw.js').then(() => navigator.serviceWorker.ready).then(() => setOfflineReady(true)).catch(() => {})
  }, [])
  useEffect(() => {
    if (!focusNext.current) return
    focusNext.current = false
    if (tab === 'Resolve') stage.current?.focus({ preventScroll: true })
    else main.current?.focus({ preventScroll: true })
  }, [tab, step, category])
  function move(action: () => void) { focusNext.current = true; action(); window.scrollTo(0, 0) }
  function reset() { move(() => { setRuling(null); setCategory(null) }) }
  function toggleTheme() {
    try { localStorage.setItem('courtcall-theme', light ? 'dark' : 'light') } catch { /* theme still works in memory */ }
    setLight(!light)
  }

  return <div data-theme={light ? 'light' : 'dark'} className={`${palette} min-h-dvh bg-canvas text-text`}>
    <header className={`${palette} border-b border-line bg-header`}>
      <div className="mx-auto flex min-h-[72px] max-w-[1056px] items-center justify-between gap-2 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-accent text-onaccent sm:size-11"><Icon name="shuttle" size={25} /></span>
          <p className="text-[22px] leading-6 font-extrabold tracking-[-0.045em] sm:text-[25px]">Court<span className="text-accent">Call</span></p>
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="flex h-8 items-center gap-1.5 rounded-full border border-iconline bg-iconbg px-2.5 text-xs font-bold tracking-[0.10em] text-accent"><span aria-hidden="true" className="size-[7px] rounded-full bg-accent" /> OFFLINE</span>
          <button type="button" aria-label={light ? 'Switch to dark mode' : 'Switch to light mode'} onClick={toggleTheme} className={`${panel} ${press} grid size-11 place-items-center text-muted hover:border-accent hover:text-accent`}><Icon key={light ? 'moon' : 'sun'} name={light ? 'moon' : 'sun'} size={19} className={pop} /></button>
        </div>
      </div>
    </header>
    <main tabIndex={-1} ref={main} className="mx-auto max-w-[1056px] px-4 pt-5 pb-[calc(100px+env(safe-area-inset-bottom))] outline-none sm:px-6 sm:pt-7">
      {tab === 'Resolve' && <div className={enter}>
        {step === 0 && <div className={enter}><Hero /></div>}
        <section className={step === 0 ? 'mt-5 sm:mt-6' : 'mt-1'}>
          <Steps step={step} />
          <div key={step} className={`${enter} mt-4 sm:mt-5`}>
            {step === 1 && <button type="button" onClick={reset} className={`${press} mb-1 inline-flex min-h-11 items-center gap-2 rounded-md pr-3 text-sm font-bold text-accent`}><Icon name="back" size={18} />All categories</button>}
            <p className={kicker}>Step {step + 1} of 3</p>
            <h2 tabIndex={-1} ref={stage} className={`${pageTitle} mt-1.5 outline-none`}>{ruling ? 'The ruling' : group ? group.title : 'When did the dispute happen?'}</h2>
            <p className="mt-2 max-w-prose text-pretty text-base leading-relaxed text-muted">{ruling ? ruling.scenario : group ? 'Choose the situation that matches what happened.' : 'Choose the category that best matches the play.'}</p>
          </div>
          {ruling ? <div key="verdict" className={`${enter} mt-4 max-w-2xl`}>
            <Ruling key={ruling.id} rule={ruling} onClear={() => move(() => setRuling(null))} />
            <button type="button" onClick={reset} className={`${press} mt-4 inline-flex min-h-12 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-extrabold text-onaccent hover:brightness-105`}><Icon name="back" size={18} />Back to Start</button>
          </div> : group ? <div key="situations" className={`${enter} mt-4 grid gap-2.5 sm:grid-cols-2`}>
            {group.ids.map((id, index) => {
              const rule = [...rules, ...extra].find(item => item.id === id)!
              return <CardButton key={id} index={index} icon={group.icon} title={rule.title} subtitle={rule.scenario} scenario onClick={() => move(() => setRuling(rule))} />
            })}
          </div> : <>
            <div className={`${enter} mt-4 grid gap-2.5 min-[360px]:grid-cols-2 sm:gap-3 lg:grid-cols-3`}>
              {categories.map((item, index) => <CardButton key={item.title} {...item} subtitle={item.sub} onClick={() => move(() => setCategory(index))} />)}
            </div>
            <p className={`${supporting} mt-4 flex items-start gap-2`}><Icon name="info" size={17} className="mt-0.5 shrink-0 text-accent" /><span>Rulings follow BWF laws. Check for local club rules before play.</span></p>
          </>}
        </section>
      </div>}
      {tab === 'Search' && <SearchView query={query} setQuery={setQuery} open={open} setOpen={setOpen} />}
      {tab === 'Rulebook' && <div className={enter}><Rulebook canDownload={isHostedBuild} offlineReady={offlineReady} /></div>}
    </main>
    <footer className={`${palette} fixed inset-x-0 bottom-0 z-20 border-t border-line bg-header pb-[env(safe-area-inset-bottom)]`}>
      <nav aria-label="Main navigation" className="relative mx-auto grid max-w-[540px] grid-cols-3 gap-[var(--nav-gap)] px-4 py-2 [--nav-gap:8px] sm:[--nav-gap:12px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-4 inset-y-2 grid grid-cols-3 gap-[var(--nav-gap)]">
          <span style={{ translate: `calc(${tabIndex * 100}% + ${tabIndex} * var(--nav-gap)) 0` }} className="rounded-[10px] border border-iconline bg-iconbg transition-[translate,background-color,border-color] duration-320 ease-court" />
        </div>
        {navigation.map(item => <button key={item.title} type="button" aria-current={tab === item.title ? 'page' : undefined} onClick={() => { if (tab !== item.title) move(() => setTab(item.title)) }} className={`${press} relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-[10px] text-sm font-bold ${tab === item.title ? 'text-accent' : 'text-muted hover:text-accent'}`}><Icon key={`${item.title}-${tab === item.title}`} name={item.icon} size={20} className={tab === item.title ? pop : undefined} />{item.title}</button>)}
      </nav>
    </footer>
  </div>
}
