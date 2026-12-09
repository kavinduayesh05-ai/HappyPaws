"use client";

import { useEffect, useRef, useState } from "react";
import { Heart, PawPrint, Soup, Stethoscope, Syringe, type LucideIcon } from "lucide-react";

interface Stop {
  badge: string;
  tag: string;
  stage: string;
  title: string;
  body: string;
  question: string;
  answer: string;
  Icon: LucideIcon;
}

const STOPS: Stop[] = [
  { badge: "8 wks", tag: "Vaccines", stage: "8 weeks", title: "First vaccines", body: "Puppies and kittens start their core vaccines. Ask which shots your pet needs, when the next dose is due and what side effects are normal.", question: "Which vaccines does my 8-week-old kitten need?", answer: "Core vaccines at 8, 12 and 16 weeks. Bring her shelter card to plan the next dose.", Icon: Syringe },
  { badge: "4 mo", tag: "Behaviour", stage: "4 months", title: "Training and good habits", body: "Biting, toilet training and settling in at home. Clinics share practical tips so small habits don't become big problems.", question: "How do I stop my puppy from biting during play?", answer: "Swap hands for a chew toy and pause play the moment teeth touch skin.", Icon: PawPrint },
  { badge: "1 yr", tag: "Food", stage: "1 year", title: "The right food", body: "Moving to adult food, portion sizes, safe treats and allergies. Get advice that fits your pet's breed and weight.", question: "When should my dog switch to adult food?", answer: "Most dogs switch around 12 months. Mix it in slowly over 7 days.", Icon: Soup },
  { badge: "Adult", tag: "Diseases", stage: "Adult years", title: "Symptoms and check-ups", body: "Vomiting, skin problems, ticks or limping. Ask the clinics, then open a private chat to share details with a vet you trust.", question: "My dog has been vomiting since yesterday. Should I worry?", answer: "Offer water and a bland diet. If it continues past 24 hours, bring him in.", Icon: Stethoscope },
  { badge: "Senior", tag: "Care", stage: "Senior years", title: "Gentle care for older pets", body: "Joint pain, diet changes and regular check-ups. Keep your older companion comfortable with advice from clinics near you.", question: "Is rice and chicken okay every day for my 11-year-old dog?", answer: "Fine short term, but seniors need a balanced diet. Ask us about senior food.", Icon: Heart },
];

const ROW = 500;
const TOTAL = ROW * STOPS.length;
const PATH = "M500,0 C500,120 620,130 620,250 C620,500 380,500 380,750 C380,1000 620,1000 620,1250 C620,1500 380,1500 380,1750 C380,2000 620,2000 620,2250 C620,2400 500,2420 500,2500";

export default function JourneyTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0.05);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / r.height;
      setProgress(Math.max(0.02, Math.min(1, p)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className="relative md:h-[2500px]">
      <svg className="hidden md:block absolute inset-0 w-full h-full overflow-visible" viewBox={`0 0 1000 ${TOTAL}`} preserveAspectRatio="none" aria-hidden="true">
        <path d={PATH} fill="none" stroke="#D8F2F0" strokeWidth={30} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        <path d={PATH} fill="none" stroke="#20AFA7" strokeWidth={30} strokeLinecap="round" vectorEffect="non-scaling-stroke" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress} />
      </svg>

      {STOPS.map((s, i) => {
        const blobRight = i % 2 === 0;
        const y = ROW / 2 + ROW * i;
        const on = progress >= y / TOTAL - 0.03;
        const { Icon } = s;

        return (
          <div key={s.stage}>
            <div
              className={`hidden md:flex absolute z-10 w-20 h-20 rounded-full flex-col items-center justify-center gap-1.5 shadow-[0_8px_24px_rgba(20,37,54,0.14)] transition-all duration-400 border-4 ${
                on ? "bg-primary-dark text-white border-secondary" : "bg-surface text-primary-dark border-aqua-light"
              }`}
              style={{ left: `${blobRight ? 62 : 38}%`, top: y, transform: `translate(-50%,-50%) scale(${on ? 1 : 0.85})` }}
            >
              <span className="text-[15px] font-extrabold leading-none">{s.badge}</span>
              <span className={`w-1.5 h-1.5 rounded-full ${on ? "bg-aqua-light" : "bg-secondary"}`} />
            </div>

            <div className="md:h-[500px] grid md:grid-cols-2 items-center gap-8 md:gap-12 py-8 md:py-0">
              <div
                className={`flex flex-col gap-3.5 transition-all duration-600 ${blobRight ? "md:order-1 md:pr-10" : "md:order-2 md:pl-30"} ${on ? "opacity-100 translate-y-0" : "opacity-25 translate-y-6"}`}
              >
                <span className="self-start bg-aqua-light text-primary-dark text-[13px] font-bold px-3 py-1 rounded-full">{s.tag}</span>
                <h3 className="text-4xl md:text-[54px] font-extrabold text-primary-dark tracking-tight leading-none">{s.stage}</h3>
                <p className="text-xl font-bold">{s.title}</p>
                <p className="text-base leading-relaxed text-[#4A5B6B] max-w-[460px]">{s.body}</p>
              </div>

              <div className={`flex transition-all duration-600 ${blobRight ? "md:order-2 md:justify-end" : "md:order-1 md:justify-start"} ${on ? "opacity-100 scale-100" : "opacity-30 scale-95"}`}>
                <div
                  className={`w-full max-w-[440px] bg-aqua-light border-[6px] border-white shadow-[0_18px_44px_rgba(0,109,104,0.16)] flex flex-col gap-3.5 py-9 ${blobRight ? "md:pl-[72px] pr-9 pl-9" : "md:pr-[72px] pl-9 pr-9"}`}
                  style={{ borderRadius: i % 2 === 0 ? "58% 42% 55% 45% / 48% 56% 44% 52%" : "44% 56% 46% 54% / 55% 45% 55% 45%" }}
                >
                  <span className="w-[84px] h-[84px] rounded-3xl bg-surface border border-border flex items-center justify-center">
                    <Icon size={44} className="text-primary-dark" strokeWidth={1.8} />
                  </span>
                  <div className="bg-surface rounded-2xl px-4 py-3.5 max-w-[280px] flex flex-col gap-1.5 border border-border">
                    <span className="text-xs font-bold text-muted">An owner asks</span>
                    <span className="text-[15px] font-bold leading-snug">{s.question}</span>
                  </div>
                  <div className="bg-primary-dark text-white rounded-2xl px-4 py-3 max-w-[280px] self-end text-sm leading-normal font-medium">
                    {s.answer}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
