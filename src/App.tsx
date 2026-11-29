import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Heart, Mail, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  ASK,
  CLOSING_LINE,
  LETTER_PARAGRAPHS,
  LETTER_SUBTITLE,
  NAME,
} from "@/content/steps";
import {
  trackAbandoned,
  trackLetterFinished,
  trackOpenedLetter,
  trackPageOpen,
  trackWhatsAppClicked,
  whatsappLink,
} from "@/lib/notify";

type Phase = "ask" | "letter";

function randBetween(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

/** Sets the entrance delay for a `.rise` element. */
function delay(ms: number) {
  return { "--d": `${ms}ms` } as React.CSSProperties;
}

/** Fixed night-sky background: glow, twinkling stars, and slow drifting hearts. */
function Backdrop() {
  const [stars] = useState(() =>
    Array.from({ length: 45 }).map((_, i) => ({
      id: i,
      left: randBetween(0, 100),
      top: randBetween(0, 100),
      size: randBetween(1, 2.6),
      duration: randBetween(2.5, 6),
      delay: randBetween(0, 6),
    })),
  );
  const [hearts] = useState(() =>
    Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: randBetween(0, 100),
      size: randBetween(10, 26),
      duration: randBetween(14, 26),
      delay: randBetween(0, 18),
      drift: randBetween(-40, 40),
      peak: randBetween(0.2, 0.55),
      blur: Math.random() < 0.4 ? 2 : 0,
    })),
  );

  return (
    <div aria-hidden className="night pointer-events-none fixed inset-0 overflow-hidden">
      <div className="aurora aurora-a" />
      <div className="aurora aurora-b" />
      <div className="aurora aurora-c" />

      {stars.map((s) => (
        <span
          key={s.id}
          className="star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}

      {hearts.map((h) => (
        <Heart
          key={h.id}
          className="animate-float-up absolute bottom-0 fill-rose-400 text-rose-400 opacity-0"
          style={
            {
              left: `${h.left}%`,
              width: h.size,
              height: h.size,
              filter: h.blur ? `blur(${h.blur}px)` : undefined,
              animationDuration: `${h.duration}s`,
              animationDelay: `${h.delay}s`,
              "--drift": `${h.drift}px`,
              "--peak": h.peak,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const WHATSAPP_BUTTON =
  "sheen h-14 w-full rounded-full bg-gradient-to-r from-emerald-400 to-green-500 px-9 text-lg font-semibold text-emerald-950 shadow-[0_12px_40px_-8px_rgba(52,211,153,0.75)] transition-transform duration-300 hover:scale-[1.03] hover:from-emerald-300 hover:to-green-400 active:scale-[0.98] sm:w-auto";

function AskScreen({ onOpenLetter }: { onOpenLetter: () => void }) {
  const waLink = whatsappLink();

  return (
    <main className="relative z-10 flex min-h-svh flex-col items-center justify-center px-6 py-14 text-center">
      <div className="rise relative mb-8 grid place-items-center sm:mb-10">
        <span className="heart-ring" />
        <span className="heart-ring heart-ring-2" />
        <Heart
          className="animate-heartbeat size-14 fill-rose-500 text-rose-500 drop-shadow-[0_0_24px_rgba(244,63,94,0.75)] sm:size-16"
          strokeWidth={1.5}
        />
      </div>

      <p
        className="rise font-script mb-6 max-w-2xl text-balance text-3xl leading-snug text-rose-300 drop-shadow-[0_0_18px_rgba(244,63,94,0.55)] sm:mb-8 sm:text-4xl"
        style={delay(100)}
      >
        {ASK.love}
      </p>

      <p
        className="rise flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.22em] text-rose-200/80 sm:text-sm sm:tracking-[0.3em]"
        style={delay(250)}
      >
        <span className="h-px w-5 bg-rose-300/40 sm:w-10" />
        {ASK.intro}
        <span className="h-px w-5 bg-rose-300/40 sm:w-10" />
      </p>

      <h1
        className="rise text-gradient font-display mt-6 max-w-4xl text-balance text-[2.5rem] font-medium italic leading-[1.1] sm:text-6xl lg:text-7xl"
        style={delay(350)}
      >
        {ASK.question}
      </h1>

      <p
        className="rise font-display mt-2 max-w-4xl text-balance text-[2.5rem] font-medium leading-[1.1] text-rose-50 sm:mt-3 sm:text-6xl lg:text-7xl"
        style={delay(650)}
      >
        {ASK.want}
      </p>

      <p
        className="rise mt-7 max-w-md text-balance text-base leading-relaxed text-rose-100/75 sm:mt-8 sm:text-lg"
        style={delay(950)}
      >
        {ASK.line}
      </p>

      {waLink && (
        <div className="rise mt-9 w-full max-w-xs sm:mt-10 sm:w-auto sm:max-w-none" style={delay(1200)}>
          <Button asChild size="lg" className={WHATSAPP_BUTTON}>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackWhatsAppClicked("the first screen")}
            >
              <MessageCircle className="size-6" />
              {ASK.buttonLabel}
            </a>
          </Button>
        </div>
      )}

      <div className="rise mt-5" style={delay(1400)}>
        <button
          type="button"
          onClick={onOpenLetter}
          className="inline-flex items-center gap-2 rounded-full border border-rose-200/25 bg-white/5 px-5 py-2.5 text-sm font-medium text-rose-100/90 backdrop-blur-sm transition-colors hover:border-rose-200/50 hover:bg-white/10"
        >
          <Mail className="size-4" />
          {ASK.letterLink}
        </button>
      </div>
    </main>
  );
}

/** Flattens the letter into one char count so typing speed is a single number. */
function useTypewriter(paragraphs: readonly string[], speedMs: number) {
  const bounds = useMemo(() => {
    const cumulative: number[] = [];
    let total = 0;
    for (const p of paragraphs) {
      total += p.length;
      cumulative.push(total);
    }
    return { cumulative, total };
  }, [paragraphs]);

  const [count, setCount] = useState(0);
  const done = count >= bounds.total;

  useEffect(() => {
    if (done) return;
    // Longer pause when a paragraph just finished, so it breathes like real writing.
    const atBoundary = bounds.cumulative.includes(count) && count > 0;
    const timer = setTimeout(() => setCount((c) => c + 1), atBoundary ? 500 : speedMs);
    return () => clearTimeout(timer);
  }, [count, done, bounds, speedMs]);

  const visible = useMemo(
    () =>
      paragraphs.map((p, i) => {
        const start = i === 0 ? 0 : bounds.cumulative[i - 1];
        return p.slice(0, Math.max(0, Math.min(p.length, count - start)));
      }),
    [count, paragraphs, bounds],
  );

  return { visible, done, skip: () => setCount(bounds.total) };
}

function FinalLetter({ onBack }: { onBack: () => void }) {
  const waLink = whatsappLink();
  const { visible, done, skip } = useTypewriter(LETTER_PARAGRAPHS, 16);
  const bottomRef = useRef<HTMLDivElement>(null);
  const trackedFinish = useRef(false);

  useEffect(() => {
    if (done && !trackedFinish.current) {
      trackedFinish.current = true;
      trackLetterFinished();
    }
  }, [done]);

  // Follow the typing, but only while she's already near the bottom.
  useEffect(() => {
    const nearBottom =
      window.innerHeight + window.scrollY >= document.body.offsetHeight - 160;
    if (nearBottom) bottomRef.current?.scrollIntoView({ block: "end" });
  }, [visible]);

  return (
    <main className="relative z-10 mx-auto min-h-svh w-full max-w-2xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-rose-100/80 transition-colors hover:bg-white/10 hover:text-rose-50"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>

      <article className="paper rise relative mt-9 rounded-[1.75rem] px-6 pb-10 pt-12 sm:px-12 sm:pb-14 sm:pt-16">
        <div className="absolute -top-7 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-br from-rose-500 to-rose-700 shadow-[0_8px_24px_-4px_rgba(190,18,60,0.7)] ring-4 ring-[#fff9f2]">
          <Heart className="size-6 fill-white text-white" strokeWidth={1.5} />
        </div>

        <header className="text-center">
          <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-rose-700/70">
            A letter
          </p>
          <h1 className="font-display mt-3 text-balance text-4xl font-medium italic text-[#4a1226] sm:text-5xl">
            For you, {NAME}
          </h1>
          <p className="mt-3 text-sm text-[#8a5a68] sm:text-base">{LETTER_SUBTITLE}</p>
          <div className="mt-6 flex items-center justify-center gap-3 text-rose-400">
            <span className="h-px w-12 bg-rose-300/70" />
            <Heart className="size-3 fill-current" />
            <span className="h-px w-12 bg-rose-300/70" />
          </div>
        </header>

        <div className="font-display mt-8 space-y-5 text-[1.0625rem] leading-[1.75] text-[#3b1a26] sm:text-xl sm:leading-[1.8]">
          {visible.map((text, i) =>
            text.length === 0 ? null : (
              <p key={LETTER_PARAGRAPHS[i]}>
                {text}
                {!done && text.length < LETTER_PARAGRAPHS[i].length && (
                  <span className="animate-pulse text-rose-500">▍</span>
                )}
              </p>
            ),
          )}

          {done && (
            <p className="rise font-script pt-3 text-right text-2xl leading-snug text-rose-700 sm:text-3xl">
              {CLOSING_LINE}
            </p>
          )}
        </div>

        {!done && (
          <div className="mt-8 text-center">
            <button
              type="button"
              onClick={skip}
              className="rounded-full border border-rose-300/70 px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100"
            >
              Skip to the end
            </button>
          </div>
        )}

        {done && waLink && (
          <div className="rise mt-10 flex flex-col items-center gap-3 border-t border-rose-200/80 pt-8">
            <p className="text-sm text-[#8a5a68]">No pressure, only if you want to</p>
            <div className="w-full max-w-xs sm:w-auto sm:max-w-none">
              <Button asChild size="lg" className={WHATSAPP_BUTTON}>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackWhatsAppClicked("the letter")}
                >
                  <MessageCircle className="size-6" />
                  Say hi on WhatsApp
                </a>
              </Button>
            </div>
          </div>
        )}
      </article>

      <div ref={bottomRef} />
    </main>
  );
}

function App() {
  const [phase, setPhase] = useState<Phase>("ask");
  const trackedOpen = useRef(false);
  const phaseRef = useRef<Phase>("ask");

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    if (trackedOpen.current) return;
    trackedOpen.current = true;
    trackPageOpen();
  }, []);

  useEffect(() => {
    function handleBeforeUnload() {
      trackAbandoned(
        phaseRef.current === "ask" ? "the first screen" : "the letter",
      );
    }

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, []);

  const handleOpenLetter = useCallback(() => {
    trackOpenedLetter();
    setPhase("letter");
    window.scrollTo({ top: 0 });
  }, []);

  const handleBack = useCallback(() => {
    setPhase("ask");
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <div className="relative min-h-svh w-full">
      <Backdrop />
      {phase === "ask" ? (
        <AskScreen onOpenLetter={handleOpenLetter} />
      ) : (
        <FinalLetter onBack={handleBack} />
      )}
    </div>
  );
}

export default App;
