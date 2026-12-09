import Link from "next/link";
import { ArrowDown, ArrowRight, Bell, MessageCircle, PawPrint, ShieldCheck, Sparkles, Stethoscope, ThumbsUp } from "lucide-react";

const topics = [
  { label: "Vaccines", value: "VACCINE" },
  { label: "Diseases", value: "DISEASE" },
  { label: "Food", value: "FOOD" },
  { label: "Behaviour", value: "BEHAVIOUR" },
];

const trust = [
  { Icon: ShieldCheck, text: "Only verified clinics answer" },
  { Icon: MessageCircle, text: "Private chat with your vet" },
  { Icon: Bell, text: "Email alert when they reply" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full bg-aqua-light blur-3xl opacity-80" />
        <div className="absolute -bottom-48 -left-40 w-[480px] h-[480px] rounded-full bg-blue-light blur-3xl" />
        <PawPrint className="absolute top-24 left-[8%] text-aqua-light rotate-[-18deg]" size={72} />
        <PawPrint className="absolute bottom-20 left-[42%] text-aqua-light rotate-12" size={48} />
        <PawPrint className="absolute top-10 right-[38%] text-aqua-light rotate-[24deg]" size={36} />
      </div>

      <div className="relative max-w-6xl mx-auto px-6 pt-16 pb-20 lg:pt-20 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-14 items-center">
        <div className="flex flex-col gap-6">
          <span className="self-start inline-flex items-center gap-2 bg-surface border border-border shadow-sm text-primary-dark text-[13px] font-bold px-3.5 py-1.5 rounded-full">
            <Sparkles size={15} className="text-secondary" />
            For pet owners and vet clinics in Sri Lanka
          </span>

          <h1 className="text-[clamp(40px,5.4vw,66px)] leading-[1.04] font-extrabold tracking-tight">
            Expert advice for every stage of your{" "}
            <span className="relative inline-block text-primary">
              pet&apos;s life
              <svg aria-hidden="true" viewBox="0 0 300 20" className="absolute left-0 -bottom-2 w-full h-4" preserveAspectRatio="none">
                <path d="M4 14 C 80 4, 200 4, 296 12" fill="none" stroke="#20AFA7" strokeWidth="6" strokeLinecap="round" />
              </svg>
            </span>
          </h1>

          <p className="text-[19px] leading-relaxed text-[#4A5B6B] max-w-[540px]">
            Ask verified veterinary clinics about vaccines, symptoms, food and behaviour, then follow up in a private chat when you need to.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/questions/ask"
              className="group inline-flex items-center gap-2 min-h-13 px-7 rounded-2xl bg-primary-dark hover:bg-primary text-white font-bold shadow-[0_10px_24px_rgba(0,109,104,0.28)] transition"
            >
              Ask a question
              <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/clinic-request"
              className="inline-flex items-center gap-2 min-h-13 px-7 rounded-2xl bg-surface border-[1.5px] border-primary text-primary-dark hover:bg-aqua-light font-bold transition"
            >
              <Stethoscope size={19} />
              Register your clinic
            </Link>
          </div>

          <ul className="flex flex-col sm:flex-row sm:flex-wrap gap-3 sm:gap-x-6 pt-1">
            {trust.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-2.5 text-[15px] font-semibold text-heading">
                <span className="w-8 h-8 rounded-full bg-aqua-light flex items-center justify-center">
                  <Icon size={17} className="text-primary-dark" />
                </span>
                {text}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-sm font-semibold text-muted mr-1">Popular topics:</span>
            {topics.map((t) => (
              <Link
                key={t.value}
                href={`/questions?category=${t.value}`}
                className="text-sm font-semibold text-primary-dark bg-surface border border-border hover:border-primary hover:bg-aqua-light px-3.5 py-1.5 rounded-full transition"
              >
                {t.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="relative h-[500px] sm:h-[540px] hidden md:block" aria-hidden="true">
          <div
            className="absolute inset-x-6 inset-y-4 bg-primary-dark overflow-hidden"
            style={{ borderRadius: "46% 54% 42% 58% / 52% 44% 56% 48%" }}
          >
            <PawPrint className="absolute -right-10 -bottom-10 text-primary rotate-[-20deg]" size={260} />
            <PawPrint className="absolute left-10 top-8 text-primary rotate-12" size={70} />
          </div>

          <div className="absolute left-0 top-14 w-[330px] bg-surface rounded-2xl p-5 shadow-[0_20px_50px_rgba(20,37,54,0.18)] rotate-[-3deg] flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-full bg-blue-light text-primary-dark text-sm font-bold flex items-center justify-center">IF</span>
                <div>
                  <div className="text-sm font-bold">Ishara</div>
                  <div className="text-xs text-muted">Kandy · just now</div>
                </div>
              </div>
              <span className="bg-aqua-light text-primary-dark text-xs font-bold px-2.5 py-1 rounded-full">Vaccines</span>
            </div>
            <p className="text-[17px] font-bold leading-snug">Which vaccines does my 8-week-old kitten need?</p>
            <div className="flex items-center gap-2 text-xs font-semibold text-muted">
              <PawPrint size={14} /> Luna · Persian cat
            </div>
          </div>

          <div className="absolute right-0 bottom-16 w-[320px] bg-surface rounded-2xl p-5 shadow-[0_20px_50px_rgba(20,37,54,0.18)] rotate-[2deg] flex flex-col gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-aqua-light text-primary-dark text-sm font-bold flex items-center justify-center">AS</span>
              <div className="flex-1">
                <div className="text-sm font-bold flex items-center gap-1.5">
                  Dr. Ayesha Silva <ShieldCheck size={15} className="text-primary" />
                </div>
                <div className="text-xs text-muted">City Vet Kandy</div>
              </div>
            </div>
            <p className="text-[15px] leading-relaxed">
              Kittens need core vaccines at 8, 12 and 16 weeks. Bring her shelter card and we&apos;ll plan the next dose.
            </p>
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
              <ThumbsUp size={14} /> Helpful
            </div>
          </div>

          <div className="absolute right-4 top-6 animate-float bg-surface rounded-full pl-2 pr-4 py-2 shadow-lg flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#DCFCE7] flex items-center justify-center">
              <ShieldCheck size={17} className="text-success" />
            </span>
            <span className="text-sm font-bold">Verified clinic</span>
          </div>

          <div className="absolute left-6 bottom-6 animate-float-slow bg-surface rounded-2xl px-4 py-3 shadow-lg flex items-center gap-3">
            <span className="relative w-9 h-9 rounded-xl bg-primary-dark flex items-center justify-center">
              <Bell size={18} className="text-white" />
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-danger border-2 border-white" />
            </span>
            <div>
              <div className="text-sm font-bold">New answer</div>
              <div className="text-xs text-muted">City Vet Kandy replied</div>
            </div>
          </div>
        </div>
      </div>

      <a href="#journey" className="relative flex flex-col items-center gap-1.5 pb-10 text-[13px] font-bold text-primary">
        Scroll to follow the journey
        <ArrowDown size={22} className="animate-bounce" />
      </a>
    </section>
  );
}
