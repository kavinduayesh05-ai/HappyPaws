"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Heart, PawPrint, Sparkle } from "lucide-react";

const KEY = "hp_splash_seen";
const DURATION = 2800;

const trail = Array.from({ length: 7 }, (_, i) => {
  const t = i / 6;
  const side = i % 2 === 0 ? 1 : -1;
  return {
    x: -360 + t * 250 + side * 16,
    y: 270 - t * 220 + side * 16,
    r: 45 + side * 10,
  };
});

const sparkles = [
  { x: -78, y: -70, s: 18, d: 0.9 },
  { x: 82, y: -58, s: 14, d: 1.05 },
  { x: 92, y: 40, s: 20, d: 1.2 },
  { x: -88, y: 46, s: 12, d: 1.35 },
];

const floaters = [
  { left: "12%", top: "18%", size: 34, delay: 0, rotate: -20 },
  { left: "82%", top: "22%", size: 26, delay: 0.4, rotate: 25 },
  { left: "76%", top: "74%", size: 40, delay: 0.8, rotate: -35 },
  { left: "20%", top: "78%", size: 22, delay: 1.1, rotate: 15 },
];

const word = (text: string, start: number, className: string) =>
  text.split("").map((ch, i) => (
    <motion.span
      key={`${text}-${i}`}
      className={`inline-block ${className}`}
      initial={{ y: 28, opacity: 0, rotate: -8 }}
      animate={{ y: 0, opacity: 1, rotate: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 18, delay: start + i * 0.05 }}
    >
      {ch}
    </motion.span>
  ));

export default function SplashScreen() {
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);

  const finish = useCallback(() => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}
    setShow(false);
  }, []);

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem(KEY) === "1";
    } catch {}
    if (seen) {
      setShow(false);
      return;
    }
    const t = setTimeout(finish, reduce ? 900 : DURATION);
    const onKey = () => finish();
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
    };
  }, [finish, reduce]);

  useEffect(() => {
    document.body.style.overflow = show ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [show]);

  return (
    <>
      <AnimatePresence>
        {show && (
          <motion.div
            id="hp-splash"
            suppressHydrationWarning
            onClick={finish}
            role="presentation"
            className="fixed inset-0 z-[200] overflow-hidden bg-gradient-to-br from-[#006D68] via-[#005A56] to-[#00403D] text-white cursor-pointer select-none"
            exit={reduce
              ? { opacity: 0, transition: { duration: 0.3 } }
              : { y: "-100%", borderBottomLeftRadius: "50% 12%", borderBottomRightRadius: "50% 12%", transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } }}
          >
            <div className="absolute inset-0 opacity-[0.12] bg-[radial-gradient(#ffffff_1.2px,transparent_1.2px)] [background-size:22px_22px]" />
            <motion.div
              className="absolute -top-32 -left-32 w-[28rem] h-[28rem] rounded-full bg-[#20AFA7] blur-3xl"
              initial={{ opacity: 0.15, scale: 0.9 }}
              animate={{ opacity: [0.15, 0.3, 0.15], scale: [0.9, 1.05, 0.9] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.div
              className="absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-[#D8F2F0] blur-3xl"
              initial={{ opacity: 0.08 }}
              animate={{ opacity: [0.08, 0.18, 0.08] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            />

            {!reduce && floaters.map((f, i) => (
              <motion.span
                key={i}
                className="absolute text-white/10"
                style={{ left: f.left, top: f.top }}
                initial={{ opacity: 0, y: 10, rotate: f.rotate }}
                animate={{ opacity: 1, y: [0, -12, 0], rotate: f.rotate }}
                transition={{ opacity: { delay: f.delay, duration: 0.6 }, y: { delay: f.delay, duration: 3, repeat: Infinity, ease: "easeInOut" } }}
              >
                <PawPrint size={f.size} />
              </motion.span>
            ))}

            {!reduce && trail.map((p, i) => (
              <motion.span
                key={i}
                className="absolute text-[#D8F2F0]"
                style={{ left: "50%", top: "50%", x: p.x, y: p.y, rotate: p.r }}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0.9, 0.9, 0], scale: [0.4, 1.1, 1, 0.9] }}
                transition={{ duration: 1.5, times: [0, 0.15, 0.6, 1], delay: 0.1 + i * 0.13 }}
              >
                <PawPrint size={26} />
              </motion.span>
            ))}

            <div className="relative h-full flex flex-col items-center justify-center gap-7 px-6">
              <div className="relative">
                {!reduce && sparkles.map((s, i) => (
                  <motion.span
                    key={i}
                    className="absolute left-1/2 top-1/2 text-[#D8F2F0]"
                    style={{ x: s.x, y: s.y }}
                    initial={{ scale: 0, opacity: 0, rotate: 0 }}
                    animate={{ scale: [0, 1.2, 0.8, 1.1, 0], opacity: [0, 1, 1, 1, 0], rotate: 90 }}
                    transition={{ duration: 1.4, delay: s.d, ease: "easeOut" }}
                  >
                    <Sparkle size={s.s} fill="currentColor" />
                  </motion.span>
                ))}

                {!reduce && (
                  <motion.span
                    className="absolute left-1/2 -top-2 text-[#FF8FA3]"
                    initial={{ opacity: 0, y: 0, x: "-50%", scale: 0.4 }}
                    animate={{ opacity: [0, 1, 1, 0], y: [0, -22, -44, -64], scale: [0.4, 1.1, 1, 0.9] }}
                    transition={{ duration: 1.4, delay: 1.25, ease: "easeOut" }}
                  >
                    <Heart size={22} fill="currentColor" />
                  </motion.span>
                )}

                <motion.div
                  initial={reduce ? { opacity: 0 } : { scale: 0, rotate: -25 }}
                  animate={reduce ? { opacity: 1 } : { scale: 1, rotate: [-25, 8, -4, 0] }}
                  transition={reduce ? { duration: 0.3 } : { type: "spring", stiffness: 260, damping: 14, delay: 0.75 }}
                  className="w-28 h-28 rounded-[2rem] bg-white shadow-[0_25px_60px_rgba(0,0,0,0.3)] flex items-center justify-center"
                >
                  <motion.span
                    className="text-[#006D68]"
                    animate={reduce ? undefined : { rotate: [0, -12, 12, -6, 0], scale: [1, 1.08, 1] }}
                    transition={{ duration: 0.7, delay: 1.35, ease: "easeInOut" }}
                  >
                    <PawPrint size={58} strokeWidth={2.2} />
                  </motion.span>
                </motion.div>
              </div>

              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight" aria-label="Happy Paws">
                  {word("Happy", reduce ? 0 : 1.05, "text-white")}
                  <span className="inline-block w-3 sm:w-4" />
                  {word("Paws", reduce ? 0 : 1.35, "text-[#7FE0D8]")}
                </h1>
                <motion.p
                  className="text-white/70 text-base sm:text-lg"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: reduce ? 0.1 : 1.75, duration: 0.5 }}
                >
                  Caring answers for every pet in Sri Lanka
                </motion.p>
              </div>

              <motion.div
                className="w-52 flex flex-col items-center gap-3"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: reduce ? 0 : 0.5 }}
              >
                <div className="relative w-full h-1.5 rounded-full bg-white/15">
                  <motion.div
                    className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#20AFA7] to-[#7FE0D8]"
                    initial={{ width: "0%" }}
                    animate={{ width: "100%" }}
                    transition={{ duration: reduce ? 0.8 : 2.1, delay: reduce ? 0 : 0.5, ease: [0.4, 0, 0.2, 1] }}
                  >
                    {!reduce && (
                      <motion.span
                        className="absolute -right-2.5 -top-5 text-[#D8F2F0]"
                        animate={{ y: [0, -5, 0], rotate: [10, -10, 10] }}
                        transition={{ duration: 0.4, repeat: Infinity, ease: "easeInOut" }}
                      >
                        <PawPrint size={16} fill="currentColor" />
                      </motion.span>
                    )}
                  </motion.div>
                </div>
                <span className="text-xs text-white/40">Tap anywhere to skip</span>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(sessionStorage.getItem("${KEY}")==="1"){var s=document.getElementById("hp-splash");if(s)s.style.display="none";}}catch(e){}`,
        }}
      />
    </>
  );
}
