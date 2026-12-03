"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";

const C = [
  ["POST", "Post the job.", "Pick the trade, headcount, dates and daily rate. Verified workers in your city see it right away."],
  ["BIDS", "Then the bids arrive.", "Compare skills, ratings and rates side by side. No agency in between."],
  ["HIRE", "Hire directly.", "Message, agree on terms and confirm. Your crew is on the project in minutes."],
  ["LOG", "Log every day.", "Weather, work done, delays and safety notes. Monthly and yearly logs build themselves."],
  ["ATTENDANCE", "Attendance keeps itself.", "Check-ins feed attendance by worker, crew and project. Absences show up before they cost you."],
  ["VAULT", "Papers stay found.", "Invoices, challans and certificates sit as PDFs, tagged to the project and material."],
  ["PAY", "Close the month.", "Approve attendance, release pay, rate each other. Done."],
] as const;

const S = 22;
const N = C.length;
const TK = Array.from({ length: 120 }, (_, i) => i * 3);

export default function Chapters() {
  const wrap = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const cur = useRef(0);
  const [a, setA] = useState(0);
  const [g, setG] = useState({ R: 280, x: 220 });

  useEffect(() => {
    const update = () => {
      const mobile = innerWidth < 768;
      const R = mobile
        ? Math.min(innerHeight * 0.26, innerWidth * 0.4)
        : Math.min(innerHeight * 0.44, innerWidth * 0.27);
      const x = mobile ? innerWidth * 0.14 : innerWidth * 0.16;
      setG({ R, x });
    };
    update();
    addEventListener("resize", update);
    return () => removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    if (!wrap.current || !ring.current) return;
    const el = ring.current;
    gsap.set(el, { xPercent: -50, yPercent: -50 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const st = ScrollTrigger.create({
      trigger: wrap.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      invalidateOnRefresh: true,
      onUpdate: (s) => {
        const th = -s.progress * (N - 1) * S;
        gsap.set(el, { rotation: th });
        el.querySelectorAll(".tg").forEach((t, i) => gsap.set(t, { rotation: -(th + i * S) }));
        const k = Math.min(N - 1, Math.max(0, Math.round(s.progress * (N - 1))));
        if (k !== cur.current) {
          cur.current = k;
          setA(k);
        }
      },
    });
    return () => st.kill();
  }, []);

  const selectChapter = (index: number) => {
    cur.current = index;
    setA(index);
    if (ring.current) {
      const th = -index * S;
      gsap.to(ring.current, { rotation: th, duration: 0.4, ease: "power2.out" });
      ring.current.querySelectorAll(".tg").forEach((t, i) => {
        gsap.to(t, { rotation: -(th + i * S), duration: 0.4, ease: "power2.out" });
      });
    }
  };

  const chapter = C[Math.min(N - 1, Math.max(0, a))];

  return (
    <div ref={wrap} className="relative z-10 h-[420vh]">
      <section className="mesh sticky top-0 h-screen w-full overflow-hidden">
        <div
          ref={ring}
          className="pointer-events-auto absolute top-1/2 max-md:top-[30%]"
          style={{ left: g.x, width: g.R * 2, height: g.R * 2 }}
        >
          <svg viewBox="0 0 1000 1000" className="absolute inset-0 h-full w-full" aria-hidden>
            <circle cx="500" cy="500" r="480" fill="none" stroke="#26231f" strokeOpacity=".25" />
            <circle cx="500" cy="500" r="380" fill="none" stroke="#26231f" strokeOpacity=".08" />
            {TK.map((i) => (
              <line
                key={i}
                x1="500"
                y1="20"
                x2="500"
                y2={i % 15 ? 32 : 46}
                stroke="#26231f"
                strokeOpacity=".5"
                transform={`rotate(${i} 500 500)`}
              />
            ))}
          </svg>
          {C.map(([n], i) => (
            <div
              key={n}
              className="absolute left-1/2 top-1/2 h-0 w-0"
              style={{ transform: `rotate(${i * S}deg) translateX(${g.R * 0.96}px)` }}
            >
              <button
                type="button"
                onClick={() => selectChapter(i)}
                aria-label={`Chapter ${i + 1}: ${n}`}
                className={`tg absolute -left-6 -top-4 grid h-8 w-12 place-items-center rounded-lg font-mono text-sm shadow-lg transition-colors ${
                  a === i ? "bg-ink text-amber" : "bg-amber text-ink"
                }`}
              >
                {String(i + 1).padStart(2, "0")}
              </button>
            </div>
          ))}
        </div>

        <div
          className="pointer-events-none absolute top-1/2 z-10 hidden -translate-y-1/2 items-center md:flex"
          style={{ left: g.x + g.R - 32 }}
        >
          <i className="block h-0.5 w-12 bg-[#e08800]" />
          <i className="h-3 w-3 rounded-full border-2 border-ink bg-white" />
        </div>

        <motion.span
          aria-hidden
          animate={{ y: [0, -14, 0], rotate: [0, 6, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="absolute right-[12%] top-[14%] hidden md:block"
        >
          <svg viewBox="0 0 16 16" className="h-8 w-8">
            <path d="M1 1l14 6-6 2-2 6z" fill="#FFAB00" stroke="#26231f" strokeWidth="1.2" />
          </svg>
        </motion.span>

        <div className="chapter-copy-panel absolute right-[6vw] top-1/2 z-20 w-[min(520px,46vw)] -translate-y-1/2 max-md:inset-x-5 max-md:bottom-20 max-md:top-auto max-md:w-auto max-md:translate-y-0">
          <motion.div
            key={chapter[0]}
            initial={{ opacity: 1, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            <p className="flex items-center gap-2 font-mono text-[11px] text-ink">
              <span className="rounded bg-ink px-2 py-1 text-white">
                CHAPTER {String(Math.min(N - 1, Math.max(0, a)) + 1).padStart(2, "0")}
              </span>
              {chapter[0]}
            </p>
            <h2 className="mt-4 text-[clamp(2.2rem,5vw,4.5rem)] font-semibold leading-none text-ink">
              {chapter[1]}
            </h2>
            <p className="mt-4 text-base text-ink/75 md:text-lg">{chapter[2]}</p>
          </motion.div>
        </div>

        <div className="chapter-pagination" role="group" aria-label="Chapters 1 through 7">
          {C.map(([n], i) => (
            <button
              type="button"
              key={n}
              onClick={() => selectChapter(i)}
              className={`chapter-pagination-index cursor-pointer ${
                i < a ? "is-complete" : i === a ? "is-current" : ""
              }`}
            >
              {i + 1}
            </button>
          ))}
          <span className="chapter-pagination-next">UP NEXT → {C[a + 1]?.[0] ?? "LAUNCH"}</span>
        </div>
      </section>
    </div>
  );
}
