import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useTransform, animate } from "framer-motion";
import SITE from "./site.json";

const EASE = [0.22, 1, 0.36, 1];

function Reveal({ children, delay = 0, className = "", as = "div" }) {
  const C = motion[as];
  return (
    <C className={className} initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }} viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.8, ease: EASE, delay }}>{children}</C>
  );
}

function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf, lenis;
    import("lenis").then(({ default: Lenis }) => {
      lenis = new Lenis({ lerp: 0.1 });
      const loop = (t) => { lenis.raf(t); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    });
    return () => { cancelAnimationFrame(raf); lenis?.destroy(); };
  }, []);
}

/* ---------- data: every URL in crewbloom.com's page + post sitemaps, opened one by one on 8 Dec 2026 ---------- */
// row = [path, kind, status, title, h1, canonical, hasFaqMarkup]; status 0 fine, 1 shows another article, 2 points to its role page on purpose, 3 two main headings
const PAGES = SITE.pages;
const LOST = SITE.lost; // the 12 posts, as CrewBloom's own WordPress lists them (title, date, word count, section headings)
const N = PAGES.length;
const N_LOST = LOST.length;
const LOST_WORDS = LOST.reduce((s, l) => s + l.words, 0);
const N_TWO_H1 = PAGES.filter((p) => p[2] === 3).length;
const N_FAQ = PAGES.filter((p) => p[6]).length;
const N_BLOG = PAGES.filter((p) => p[1] === "blog").length;
const N_BLOG_FAQ = PAGES.filter((p) => p[1] === "blog" && p[6]).length;
const fmt = (n) => n.toLocaleString("en-US");
const fdate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const REAL_ESTATE_H1 = PAGES.find((p) => p[0] === "/real-estate-staffing-agency/")?.[4] || "";

const STATUS = {
  0: { label: "Opens the right page", dot: "bg-lime/45", ring: "ring-lime" },
  1: { label: "Opens a different article", dot: "bg-bad", ring: "ring-bad" },
  2: { label: "Old role link, points to its new page (on purpose)", dot: "bg-sage/80", ring: "ring-sage" },
  3: { label: "Two main headings", dot: "bg-warn", ring: "ring-warn" },
};
const KINDS = [["page", "Main pages"], ["industry", "Industry pages"], ["role", "Role pages"], ["blog", "Blog posts"]];

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-night/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:px-8">
        <img src="img/logo.png" alt="CrewBloom" className="h-[22px] w-auto md:h-[26px]" />
        <nav className="hidden items-center gap-7 text-[15px] font-medium text-white/75 md:flex">
          <a href="#lost" className="hover:text-white">The 12</a>
          <a href="#scan" className="hover:text-white">Site scan</a>
          <a href="#compare" className="hover:text-white">Before / after</a>
          <a href="#plan" className="hover:text-white">Fix plan</a>
        </nav>
        <a href="#lost" className="rounded-lg border-2 border-lime px-4 py-1.5 text-[14px] font-semibold text-lime transition hover:bg-lime hover:text-night md:px-5 md:py-2">See the 12</a>
      </div>
    </header>
  );
}

function KineticWords({ text, delay = 0, className = "" }) {
  return text.split(" ").map((w, i) => (
    <motion.span key={i} className={"inline-block pr-[0.22em] " + className}
      initial={{ opacity: 0, y: "0.55em", filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.85, ease: EASE, delay: delay + i * 0.06 }}>{w}</motion.span>
  ));
}

const HERO_PICKS = ["create-sales-team-startup", "cost-of-outsourcing-a-sales-team", "is-there-a-difference-between-customer-service-and-customer-success"].map((s) => LOST.find((l) => l.slug === s)).filter(Boolean);

function HeroCard() {
  const [i, setI] = useState(0);
  const [n, setN] = useState(999);
  const [phase, setPhase] = useState(2); // 0 typing, 1 wrong, 2 restored
  const item = HERO_PICKS[i];
  const url = `/blog/${item.slug}/`;
  useEffect(() => {
    if (phase === 0) {
      if (n < url.length) { const t = setTimeout(() => setN(n + 1), 22); return () => clearTimeout(t); }
      const t = setTimeout(() => setPhase(1), 350); return () => clearTimeout(t);
    }
    if (phase === 1) { const t = setTimeout(() => setPhase(2), 2300); return () => clearTimeout(t); }
    const t = setTimeout(() => { setI((i + 1) % HERO_PICKS.length); setN(0); setPhase(0); }, 3600);
    return () => clearTimeout(t);
  }, [n, phase, i]);
  const shown = phase === 0 ? url.slice(0, n) : url;
  return (
    <div className="overflow-hidden rounded-3xl bg-white text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,.6)]">
      <div className="flex items-center gap-2 border-b border-line bg-mist px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-bad/70" /><span className="h-2.5 w-2.5 rounded-full bg-warn/70" /><span className="h-2.5 w-2.5 rounded-full bg-lime" />
        <div className="mono ml-2 min-w-0 flex-1 truncate rounded-md bg-white px-3 py-1.5 text-[11.5px] text-slate md:text-[12.5px]">
          crewbloom.com{shown}{phase === 0 && <span className="caret">|</span>}
        </div>
      </div>
      <div className="relative min-h-[236px] p-5 md:min-h-[250px] md:p-6">
        {phase === 0 && (
          <div className="space-y-3 pt-1" aria-hidden="true">
            <div className="h-6 w-28 rounded-full bg-mist" /><div className="h-5 w-11/12 rounded-md bg-mist" /><div className="h-5 w-3/4 rounded-md bg-mist" /><div className="h-3.5 w-1/2 rounded bg-mist" />
          </div>
        )}
        {phase >= 1 && (
          <motion.div key={i + "-" + phase} initial={{ opacity: 0, y: 8, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.45, ease: EASE }}>
            {phase === 1 ? (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-bad/10 px-2.5 py-1 text-[12px] font-semibold text-bad">✕ Today it opens</span>
                <p className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.02em] md:text-[22px]">{item.shows}</p>
                <p className="mt-3 text-[13.5px] leading-relaxed text-slate">A different post, and its page tells Google the real address is <span className="mono text-[12px]">{item.shows_url}</span></p>
              </>
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lime/20 px-2.5 py-1 text-[12px] font-semibold text-[#5d7a12]">✓ What you wrote for this link</span>
                <p className="mt-3 text-[20px] font-bold leading-snug tracking-[-0.02em] md:text-[22px]">{item.title}</p>
                <p className="mt-3 text-[13.5px] text-slate">{fdate(item.date)} · {fmt(item.words)} words · still in your WordPress</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.h2.slice(0, 3).map((h) => <span key={h} className="max-w-full truncate rounded-full bg-mist px-2.5 py-1 text-[12px] text-ink/75">{h}</span>)}
                </div>
              </>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

function Hero() {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, 60]);
  return (
    <section className="hero-bg relative overflow-hidden text-white">
      <div className="dots-bg absolute inset-0 opacity-60" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-14 md:grid-cols-[1.15fr_1fr] md:gap-14 md:px-8 md:pb-28 md:pt-24">
        <div className="min-w-0">
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }}
            className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-white/5 px-3.5 py-1.5 text-[13px] font-semibold text-lime">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" /> Concept for crewbloom.com/blog
          </motion.p>
          <h1 className="display mt-6 text-[clamp(2.3rem,4.6vw,4.1rem)]">
            <KineticWords text={`${N_LOST} of your posts`} delay={0.1} />
            <br /><KineticWords text="open the wrong one." delay={0.4} className="text-lime" />
          </h1>
          <motion.p initial={{ opacity: 0, y: 14, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 0.8, ease: EASE, delay: 0.75 }}
            className="mt-6 max-w-xl text-[17px] leading-relaxed text-white/75 md:text-[18px]">
            Your sitemap lists {N} pages. I opened every one. {N_LOST} blog links, like “How Much Does It Cost to Outsource a Sales Team?”, show a different post and tell Google to look elsewhere. The real posts are still in your WordPress, {fmt(LOST_WORDS)} words of them. This page finds them and shows how to bring them back.
          </motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1, duration: 0.8 }} className="mt-9 grid max-w-lg grid-cols-3 gap-3">
            {[[N, "pages checked"], [N_LOST, "articles hidden"], [fmt(LOST_WORDS), "words nobody can read"]].map(([n, l]) => (
              <div key={l} className="rounded-2xl border border-white/10 bg-white/[.04] p-3.5 md:p-4">
                <div className="tabnum text-[26px] font-bold tracking-[-0.03em] text-white md:text-[34px]">{n}</div>
                <div className="mt-0.5 text-[12.5px] leading-tight text-white/60 md:text-[13px]">{l}</div>
              </div>
            ))}
          </motion.div>
        </div>
        <motion.div style={{ y }} initial={{ opacity: 0, y: 24, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1, ease: EASE, delay: 0.35 }} className="relative min-w-0">
          <div className="absolute -inset-6 rounded-[40px] bg-lime/10 blur-2xl" />
          <div className="relative"><HeroCard /></div>
          <p className="relative mt-3 text-center text-[12.5px] text-white/50">Real links from your sitemap, what they open today, and the post you wrote for them.</p>
        </motion.div>
      </div>
    </section>
  );
}

function Logos() {
  const row = Array.from({ length: 7 }, (_, i) => `img/logos/c${i + 1}.png`);
  return (
    <section className="bg-teal py-10 md:py-12">
      <Reveal as="p" className="text-center text-[14px] font-semibold text-white/60">The teams on crewbloom.com, the kind of buyer who reads these posts</Reveal>
      <div className="marquee-wrap mt-6 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee flex w-max items-center gap-6 md:gap-10">
          {[...row, ...row, ...row, ...row].map((src, i) => <img key={i} src={src} alt="" loading="lazy" className="h-20 w-20 object-contain opacity-90 md:h-24 md:w-24" />)}
        </div>
      </div>
    </section>
  );
}

function LostCard({ item, on, toggle }) {
  return (
    <div className="flip h-[318px] w-[82vw] max-w-[340px] shrink-0 snap-center md:h-[300px] md:w-auto md:max-w-none">
      <div className={"flip-in relative h-full w-full " + (on ? "on" : "")}>
        <div className="face absolute inset-0 flex flex-col rounded-[22px] border border-line bg-white p-5">
          <p className="mono truncate text-[11.5px] text-slate">/blog/{item.slug}/</p>
          <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-bad/10 px-2.5 py-1 text-[12px] font-semibold text-bad">✕ Opens today</span>
          <p className="mt-2 text-[18px] font-bold leading-snug tracking-[-0.02em] text-ink/80 line-through decoration-bad/50">{item.shows}</p>
          <button onClick={toggle} className="mt-auto w-full rounded-xl bg-night py-3 text-[14.5px] font-semibold text-lime transition hover:-translate-y-0.5">Restore the real post</button>
        </div>
        <div className="face back absolute inset-0 flex flex-col rounded-[22px] bg-teal p-5 text-white">
          <p className="mono truncate text-[11.5px] text-white/50">/blog/{item.slug}/</p>
          <span className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-lime/20 px-2.5 py-1 text-[12px] font-semibold text-lime">✓ The post you wrote</span>
          <p className="mt-2 text-[18px] font-bold leading-snug tracking-[-0.02em]">{item.title}</p>
          <p className="mt-1.5 text-[12.5px] text-white/60">{fdate(item.date)} · {fmt(item.words)} words</p>
          <ul className="mt-3 space-y-1 text-[13px] text-white/75">
            {item.h2.slice(0, 3).map((h) => <li key={h} className="truncate">— {h}</li>)}
          </ul>
          <button onClick={toggle} className="mt-auto text-left text-[13px] font-semibold text-white/60 hover:text-white">↺ Show today's page</button>
        </div>
      </div>
    </div>
  );
}

function Counter({ value }) {
  const ref = useRef(null);
  const prev = useRef(0);
  useEffect(() => {
    const c = animate(prev.current, value, { duration: 0.8, ease: EASE, onUpdate: (v) => { if (ref.current) ref.current.textContent = fmt(Math.round(v)); } });
    prev.current = value;
    return () => c.stop();
  }, [value]);
  return <span ref={ref} className="tabnum">0</span>;
}

function Lost() {
  const [on, setOn] = useState(() => new Set());
  const words = LOST.filter((l) => on.has(l.slug)).reduce((s, l) => s + l.words, 0);
  const all = on.size === N_LOST;
  const toggle = (s) => setOn((o) => { const n = new Set(o); n.has(s) ? n.delete(s) : n.add(s); return n; });
  return (
    <section id="lost" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#6f8f1c]">The {N_LOST}</Reveal>
            <Reveal as="h2" delay={0.05} className="h2 mt-3 max-w-3xl text-[clamp(2.1rem,4.6vw,3.6rem)]">Every hidden post, with the one it’s hiding behind</Reveal>
            <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-slate">Each link is in your sitemap. Each opens another post instead. Tap a card to see the article your WordPress still holds for that link: its real title, date and sections.</Reveal>
          </div>
          <Reveal delay={0.12} className="rounded-2xl bg-mist p-4 md:min-w-[260px]">
            <p className="text-[13px] font-semibold text-slate">Words back online</p>
            <p className="mt-1 text-[30px] font-bold tracking-[-0.03em]"><Counter value={words} /> <span className="text-[16px] font-semibold text-slate">/ {fmt(LOST_WORDS)}</span></p>
            <button onClick={() => setOn(all ? new Set() : new Set(LOST.map((l) => l.slug)))} className="mt-3 w-full rounded-xl bg-lime py-2.5 text-[14px] font-semibold text-night transition hover:-translate-y-0.5">{all ? "Show today's pages" : `Restore all ${N_LOST}`}</button>
          </Reveal>
        </div>
        <div className="no-bar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 lg:grid-cols-4">
          {LOST.map((l) => <LostCard key={l.slug} item={l} on={on.has(l.slug)} toggle={() => toggle(l.slug)} />)}
        </div>
        <p className="mt-3 text-[12.5px] text-slate md:hidden">Swipe for all {N_LOST} →</p>
      </div>
    </section>
  );
}

function ReadNext() {
  return (
    <section className="bg-mist py-20 md:py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 md:grid-cols-2 md:px-8">
        <div>
          <Reveal as="h2" className="h2 text-[clamp(2rem,4.2vw,3.2rem)]">Even your own “read next” box sends people the wrong way</Reveal>
          <Reveal as="p" delay={0.08} className="mt-4 text-[15.5px] leading-relaxed text-slate">The sidebar on your sales posts recommends “How Do You Create a Sales Team for a Startup?”. A founder who clicks it gets “The Biggest Outsourcing Mistake You Do Not Want to Make”, the same post three other hidden links also open.</Reveal>
        </div>
        <Reveal delay={0.1} className="rounded-[26px] bg-white p-5 shadow-[0_24px_60px_-30px_rgba(19,19,19,.35)] md:p-7">
          <p className="text-[13px] font-semibold text-slate">On crewbloom.com/blog, related posts</p>
          <div className="mt-4 rounded-2xl border border-line p-4">
            <p className="text-[12px] font-semibold text-[#6f8f1c]">Recommended</p>
            <p className="mt-1 text-[17px] font-bold leading-snug">How Do You Create a Sales Team for a Startup?</p>
          </div>
          <div className="my-3 flex items-center gap-2 pl-4 text-[13px] font-semibold text-bad"><span className="text-[18px]">↓</span> click opens</div>
          <div className="rounded-2xl border border-bad/30 bg-bad/[.04] p-4">
            <p className="text-[17px] font-bold leading-snug">The Biggest Outsourcing Mistake You Do Not Want to Make</p>
            <p className="mono mt-2 text-[11.5px] text-slate">also opened by 3 other links</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function Scan() {
  const [filter, setFilter] = useState("all");
  const [sel, setSel] = useState(() => PAGES.findIndex((p) => p[0] === "/blog/create-sales-team-startup/"));
  const [q, setQ] = useState("");
  const counts = useMemo(() => [0, 1, 2, 3].map((s) => PAGES.filter((p) => p[2] === s).length), []);
  const matches = useMemo(() => {
    const t = q.trim().toLowerCase().replace(/^https?:\/\/(www\.)?crewbloom\.com/, "");
    if (t.length < 3) return [];
    return PAGES.map((p, i) => [p, i]).filter(([p]) => p[0].includes(t) || p[3].toLowerCase().includes(t)).slice(0, 6);
  }, [q]);
  const p = PAGES[sel];
  const chips = [["all", `All ${N}`], ["1", `Wrong article · ${counts[1]}`], ["3", `Two main headings · ${counts[3]}`], ["2", `Old role links · ${counts[2]}`]];
  return (
    <section id="scan" className="scroll-mt-20 bg-night py-20 text-white md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="p" className="text-[13px] font-bold uppercase tracking-[0.12em] text-lime">Site scan</Reveal>
        <Reveal as="h2" delay={0.05} className="h2 mt-3 max-w-3xl text-[clamp(2.1rem,4.6vw,3.6rem)]">All {N} pages, one dot each</Reveal>
        <Reveal as="p" delay={0.1} className="mt-4 max-w-2xl text-[15.5px] leading-relaxed text-white/65">Most of the site is in good shape: {N_FAQ} pages already carry FAQ markup, and the old role links point to their new pages on purpose. Tap any dot to see what that page tells Google.</Reveal>
        <div className="no-bar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
          {chips.map(([k, l]) => (
            <button key={k} onClick={() => setFilter(k)} className={"shrink-0 rounded-full px-4 py-2 text-[13.5px] font-semibold transition " + (filter === k ? "bg-lime text-night" : "bg-white/[.07] text-white/75 hover:bg-white/15")}>{l}</button>
          ))}
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <div className="min-w-0 space-y-6">
            {KINDS.map(([k, label]) => {
              const list = PAGES.map((p, i) => [p, i]).filter(([p]) => p[1] === k);
              return (
                <div key={k}>
                  <p className="text-[13px] font-semibold text-white/55">{label} <span className="text-white/35">· {list.length}</span></p>
                  <div className="mt-2 flex flex-wrap gap-[4px] md:gap-[5px]">
                    {list.map(([p, i]) => {
                      const dim = filter !== "all" && String(p[2]) !== filter;
                      return (
                        <button key={i} onClick={() => setSel(i)} aria-label={p[0]} title={p[0]}
                          className={"h-[9px] w-[9px] rounded-[3px] transition md:h-[12px] md:w-[12px] " + STATUS[p[2]].dot + (dim ? " opacity-15" : "") + (sel === i ? " ring-2 ring-white ring-offset-2 ring-offset-night" : " hover:scale-150")} />
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-[12.5px] text-white/60">
              {[0, 1, 3, 2].map((s) => <span key={s} className="inline-flex items-center gap-2"><span className={"h-2.5 w-2.5 rounded-[3px] " + STATUS[s].dot} />{STATUS[s].label}</span>)}
            </div>
          </div>
          <div className="min-w-0">
            <div className="relative">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Check any crewbloom.com link…" aria-label="Check a crewbloom.com link"
                className="w-full rounded-xl border border-white/15 bg-white/[.06] px-4 py-3 text-[15px] text-white placeholder:text-white/40 outline-none focus:border-lime" />
              {matches.length > 0 && (
                <div className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-xl bg-white text-ink shadow-xl">
                  {matches.map(([m, i]) => (
                    <button key={i} onClick={() => { setSel(i); setQ(""); }} className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-[13px] hover:bg-mist">
                      <span className={"h-2 w-2 shrink-0 rounded-[2px] " + STATUS[m[2]].dot} /><span className="mono truncate">{m[0]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={sel} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}
                className="mt-4 rounded-[22px] bg-white p-5 text-ink md:p-6">
                <span className={"inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[12px] font-semibold " + (p[2] === 1 ? "bg-bad/10 text-bad" : p[2] === 3 ? "bg-warn/15 text-[#9a6200]" : "bg-lime/20 text-[#5d7a12]")}>
                  <span className={"h-2 w-2 rounded-[2px] " + STATUS[p[2]].dot} />{STATUS[p[2]].label}
                </span>
                <p className="mono mt-3 break-all text-[12px] text-slate">crewbloom.com{p[0]}</p>
                <dl className="mt-4 space-y-3 text-[14px]">
                  <div><dt className="text-[12px] font-semibold text-slate">Title Google sees</dt><dd className="mt-0.5 font-semibold">{p[3]}</dd></div>
                  <div><dt className="text-[12px] font-semibold text-slate">Main heading on the page</dt><dd className="mt-0.5">{p[4]}</dd></div>
                  {p[5] && <div><dt className="text-[12px] font-semibold text-slate">Tells Google the real address is</dt><dd className="mono mt-0.5 break-all text-[12.5px]">{p[5]}</dd></div>}
                  <div><dt className="text-[12px] font-semibold text-slate">FAQ markup</dt><dd className="mt-0.5">{p[6] ? "Yes" : "No"}</dd></div>
                </dl>
                {p[2] === 1 && (() => { const l = LOST.find((x) => p[0] === `/blog/${x.slug}/`); return l && (
                  <div className="mt-4 rounded-2xl bg-mist p-4 text-[13.5px]"><span className="font-semibold text-[#5d7a12]">Should open:</span> {l.title} <span className="text-slate">({fdate(l.date)}, {fmt(l.words)} words)</span></div>
                ); })()}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function Small() {
  const items = [
    ["Two main headings on " + N_TWO_H1 + " pages", "Six industry pages tag “Trusted by world’s leading brands” as a main heading, and four comparison pages (vs Robert Half, Thrivas, Wow Remote Teams, Beacon Hill) print their headline twice."],
    ["A doubled headline", `The real estate page reads: “${REAL_ESTATE_H1}”.`],
    ["Answers ready for AI, but not on the blog", `${N_FAQ} pages carry FAQ markup, but only ${N_BLOG_FAQ} of ${N_BLOG} blog posts do. Cost and comparison posts are what people ask ChatGPT about, so the restored 12 are a good place to start.`],
  ];
  return (
    <section className="py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2rem,4.2vw,3.2rem)]">Three smaller things the scan found</Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {items.map(([t, d], i) => (
            <Reveal key={t} delay={0.06 * i} className="rounded-[22px] border border-line p-6">
              <p className="text-[13px] font-bold text-[#6f8f1c]">0{i + 1}</p>
              <h3 className="mt-2 text-[19px] font-bold tracking-[-0.02em]">{t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-slate">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* the restored post, drawn in crewbloom.com's own blog layout at 1440x900, then scaled to fit */
const RESTORED = LOST.find((l) => l.slug === "cost-of-outsourcing-a-sales-team");
function RestoredPost() {
  return (
    <div className="h-[900px] w-[1440px] bg-white text-left">
      <div className="flex h-[95px] items-center justify-between bg-night px-[163px]">
        <img src="img/logo.png" alt="" className="h-[26px] w-auto" />
        <div className="flex items-center gap-[50px] text-[15px] font-medium text-white">
          <span>Remote Roles We Fill</span><span>Industry</span><span>Explore Remote Roles</span>
          <span className="rounded-md border-2 border-lime px-5 py-2.5 font-semibold text-lime">Hire Remote Staff</span>
        </div>
      </div>
      <div className="blog-bg flex h-[630px] items-center gap-[64px] px-[120px]">
        <div className="w-[640px]">
          <h1 className="text-[50px] font-bold leading-[1.12] tracking-[-0.03em] text-lime">{RESTORED.title}</h1>
          <p className="mt-6 text-[18px] leading-relaxed text-white">What outsourcing a sales team really costs, how to tell if the price is right, and how to save on the investment.</p>
          <p className="mt-7 text-[16px] text-white/60">CrewBloom Founders · {new Date(RESTORED.date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
        </div>
        <div className="w-[500px] rounded-[18px] bg-white p-8 shadow-2xl">
          <p className="text-[30px] font-bold tracking-[-0.02em] text-night">Jump to:</p>
          <ol className="mt-5 space-y-3 text-[17px] text-ink">
            {RESTORED.h2.map((h, i) => <li key={h} className="flex gap-3 border-t border-line pt-3"><span className="font-bold text-[#6f8f1c]">{i + 1}</span>{h}</li>)}
          </ol>
        </div>
      </div>
      <div className="px-[130px] pt-[40px] text-[16px] leading-[1.6] text-ink/80">
        <p className="w-[820px]">The same address, now opening the post you wrote for it on {new Date(RESTORED.date + "T00:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}, with a canonical tag that points to itself.</p>
      </div>
    </div>
  );
}

function Scaled({ children }) {
  const ref = useRef(null);
  const [s, setS] = useState(0.5);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setS(e.contentRect.width / 1440));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative w-full overflow-hidden" style={{ aspectRatio: "1440 / 900" }}>
      <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${s})` }}>{children}</div>
    </div>
  );
}

function Compare() {
  const [v, setV] = useState(55);
  return (
    <section id="compare" className="scroll-mt-20 bg-mist py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2.1rem,4.6vw,3.6rem)]">Same link, before and after</Reveal>
        <Reveal as="p" delay={0.08} className="mt-4 text-[15.5px] text-slate">Drag the handle. Both sides are <span className="mono text-[13px]">crewbloom.com/blog/cost-of-outsourcing-a-sales-team/</span>. Left is what it opens today, right is the post you wrote for it.</Reveal>
        <Reveal delay={0.12} className="relative mt-8 overflow-hidden rounded-[22px] border border-line bg-white md:rounded-[28px]">
          <Scaled><RestoredPost /></Scaled>
          <img src="img/before.jpg" alt="The link today, opening a different post" className="absolute inset-0 block h-full w-full select-none object-cover object-top" draggable="false" style={{ clipPath: `inset(0 ${100 - v}% 0 0)` }} />
          <div className="pointer-events-none absolute inset-y-0" style={{ left: `${v}%` }}>
            <div className="absolute inset-y-0 -ml-px w-0.5 bg-white shadow" />
            <div className="absolute top-1/2 -ml-5 -mt-5 grid h-10 w-10 place-items-center rounded-full bg-white text-night shadow-lg">⇆</div>
          </div>
          <span className="absolute left-2 top-2 rounded-full bg-bad px-2 py-0.5 text-[10px] font-bold text-white md:left-3 md:top-auto md:bottom-3 md:px-3 md:py-1 md:text-[12px]">Today: another post</span>
          <span className="absolute right-2 top-2 rounded-full bg-lime px-2 py-0.5 text-[10px] font-bold text-night md:right-3 md:top-auto md:bottom-3 md:px-3 md:py-1 md:text-[12px]">Restored</span>
          <input type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} aria-label="Compare before and after" className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0" />
        </Reveal>
      </div>
    </section>
  );
}

function Plan() {
  const steps = [
    ["Day 1–2", "Bring the 12 back", "Find why these links open another post (a template rule, a cache entry or a redirect), restore each one, and check every link again so all 12 open their own article and point Google to themselves."],
    ["Week 1", "Make it hard to happen again", `A weekly check of all ${N} sitemap links: does each open its own page, with one main heading and the right address for Google? Fix the ${N_TWO_H1} double headings and the doubled real estate headline.`],
    ["Week 2–4", "Turn them into answers AI can quote", "Refresh the 12 with a short answer up top and a FAQ block, starting with cost and “service vs success”, then track which ones ChatGPT and Google’s AI answers start citing."],
  ];
  return (
    <section id="plan" className="scroll-mt-20 py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <Reveal as="h2" className="h2 max-w-3xl text-[clamp(2.1rem,4.6vw,3.6rem)]">What I’d do in my first month</Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map(([w, t, d], i) => (
            <Reveal key={w} delay={0.06 * i} className="rounded-[24px] bg-mist p-7">
              <p className="text-[13px] font-bold text-[#6f8f1c]">{w}</p>
              <h3 className="mt-2 text-[20px] font-bold tracking-[-0.02em]">{t}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-slate">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cta() {
  return (
    <section className="px-5 pb-20 md:px-8">
      <Reveal className="hero-bg relative mx-auto max-w-7xl overflow-hidden rounded-[32px] px-6 py-14 text-center text-white md:py-20">
        <div className="dots-bg absolute inset-0 opacity-60" />
        <img src="img/team.webp" alt="" className="relative mx-auto w-full max-w-[520px] opacity-95" />
        <div className="relative mt-8">
          <h2 className="h2 mx-auto max-w-3xl text-[clamp(2.2rem,5vw,4rem)]">Built by someone who wants to <span className="text-lime">grow this with you.</span></h2>
          <p className="mx-auto mt-4 max-w-xl text-[17px] text-white/75">I’m Dhruv Paleja. I applied for the SEO & AEO Growth Specialist role (remote, India). I’ve done hands-on SEO for 4 years and I build pages like this one myself. I can join immediately.</p>
          <div className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row">
            <a href="mailto:chindhru@gmail.com?subject=CrewBloom%20lost%20articles" className="flex-1 rounded-xl bg-lime py-4 text-[16px] font-semibold text-night transition hover:-translate-y-0.5">Write to Dhruv</a>
            <a href="https://crewbloom.com/blog/create-sales-team-startup/" className="flex-1 rounded-xl border-2 border-white/30 py-4 text-[16px] font-semibold transition hover:border-white">Open a lost link ↗</a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-night text-white/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-[14px] md:flex-row md:items-center md:justify-between md:px-8">
        <img src="img/logo.png" alt="CrewBloom" className="h-6 w-auto self-start" />
        <p>Links, titles, logos and colours from crewbloom.com and its sitemap, scanned {SITE.scanned}.</p>
      </div>
      <p className="border-t border-white/10 py-4 text-center text-[12px]">Unsolicited concept by Dhruv Paleja · not CrewBloom's official site</p>
    </footer>
  );
}

export default function App() {
  useLenis();
  return (
    <>
      <div className="bg-lime py-1.5 text-center text-[12px] font-semibold text-night">Concept by Dhruv Paleja · not CrewBloom's official site</div>
      <Nav />
      <main>
        <Hero />
        <Logos />
        <Lost />
        <ReadNext />
        <Scan />
        <Small />
        <Compare />
        <Plan />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
