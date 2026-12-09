import Link from "next/link";
import { ChevronUp, MessageCircle, PawPrint } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Hero from "@/components/home/Hero";
import JourneyTimeline from "@/components/home/JourneyTimeline";
import Reveal from "@/components/motion/Reveal";

const steps = [
  { n: 1, title: "Ask your question", text: "Describe the problem, pick a topic and your pet. Ask every clinic, or one you already trust." },
  { n: 2, title: "Verified vets reply", text: "Only clinics approved by our admin team can comment, so every answer comes from a professional." },
  { n: 3, title: "Follow up or chat", text: "Reply under the answer, mark it helpful, or open a private chat with the clinic." },
];

export default function Home() {
  return (
    <div id="top" className="min-w-0">
      <Navbar />
      <Hero />

      <section id="journey" className="bg-surface px-6 pt-24 pb-30">
        <div className="max-w-6xl mx-auto">
          <Reveal className="flex flex-col items-center text-center gap-3.5 mb-14">
            <h2 className="text-[clamp(30px,3.8vw,46px)] font-extrabold text-primary-dark tracking-tight">Your pet&apos;s journey with us</h2>
            <p className="text-lg leading-relaxed text-muted max-w-[720px]">
              From the first vaccine to gentle senior care, verified clinics are here to answer your questions at every step.
            </p>
          </Reveal>
          <JourneyTimeline />
        </div>
      </section>

      <section id="how" className="bg-blue-light px-6 py-22">
        <div className="max-w-6xl mx-auto flex flex-col gap-10">
          <Reveal className="flex flex-col items-center text-center gap-2.5">
            <h2 className="text-[clamp(28px,3.4vw,40px)] font-extrabold text-primary-dark">How it works</h2>
            <p className="text-lg text-muted">From worry to a vet&apos;s answer in three steps.</p>
          </Reveal>
          <ol className="grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 0.15} className="h-full">
                  <div className="h-full bg-surface rounded-[20px] p-7 flex flex-col gap-3 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgba(0,109,104,0.14)] transition duration-300">
                    <span className="w-10 h-10 rounded-full bg-primary-dark text-white font-bold flex items-center justify-center">{s.n}</span>
                    <span className="text-xl font-bold">{s.title}</span>
                    <span className="text-[15px] leading-relaxed text-muted">{s.text}</span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6 py-22">
        <Reveal className="max-w-6xl mx-auto">
          <div className="relative overflow-hidden bg-primary-dark rounded-[28px] p-10 md:p-14 flex flex-wrap gap-8 items-center justify-between">
            <PawPrint aria-hidden="true" className="absolute -right-6 -top-6 text-primary rotate-[-20deg] animate-float-slow" size={180} />
            <PawPrint aria-hidden="true" className="absolute right-56 -bottom-8 text-primary rotate-12 animate-float" size={90} />
            <div className="relative flex-1 basis-[460px] flex flex-col gap-3">
              <h2 className="text-[clamp(26px,3vw,34px)] font-extrabold text-white">Are you a veterinary clinic?</h2>
              <p className="text-[17px] leading-relaxed text-aqua-light">
                Send a registration request. Once our admin team approves it, add your vets as staff and start answering pet owners.
              </p>
            </div>
            <Link
              href="/clinic-request"
              className="relative inline-flex items-center min-h-12 px-6 rounded-xl bg-surface text-primary-dark font-bold hover:scale-105 active:scale-95 transition-transform"
            >
              Send a registration request
            </Link>
          </div>
        </Reveal>
      </section>

      <Footer />

      <a href="#top" aria-label="Back to top" className="fixed left-5 bottom-5 z-20 w-12 h-12 rounded-full bg-primary-dark flex items-center justify-center shadow-lg hover:-translate-y-1 transition-transform">
        <ChevronUp className="text-white" size={22} />
      </a>
      <Link
        href="/questions/ask"
        className="fixed right-5 bottom-5 z-20 h-13 px-5 rounded-full bg-primary-dark text-white font-bold text-[15px] flex items-center gap-2 shadow-lg hover:scale-105 active:scale-95 transition-transform"
      >
        <span className="relative flex">
          <span className="absolute inline-flex h-full w-full rounded-full bg-secondary opacity-60 animate-ping" />
          <MessageCircle size={20} className="relative" />
        </span>
        Ask a vet
      </Link>
    </div>
  );
}
