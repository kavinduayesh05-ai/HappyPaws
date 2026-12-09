import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import Logo from "./Logo";

const col = "flex flex-col gap-3 text-[15px]";
const head = "text-[13px] font-extrabold tracking-[0.08em] text-secondary pb-2.5 border-b border-[#24403F]";
const link = "text-[#C9D6DE] hover:text-white";

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#0F2A2C] text-[#C9D6DE] px-6 pt-16 pb-7">
      <div className="max-w-6xl mx-auto flex flex-col gap-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-4">
            <Logo light />
            <p className="text-[15px] leading-relaxed">Trusted advice from verified veterinary clinics across Sri Lanka.</p>
          </div>
          <div className={col}>
            <span className={head}>QUICK LINKS</span>
            <Link className={link} href="/">› Home</Link>
            <Link className={link} href="/questions">› Browse questions</Link>
            <Link className={link} href="/register">› Create an account</Link>
          </div>
          <div className={col}>
            <span className={head}>FOR CLINICS</span>
            <Link className={link} href="/clinic-request">› Register your clinic</Link>
            <Link className={link} href="/login">› Clinic login</Link>
          </div>
          <div className={col}>
            <span className={head}>CONTACT US</span>
            <span className="flex gap-2.5 items-start"><MapPin size={18} className="text-secondary shrink-0" />Colombo, Sri Lanka</span>
            <span className="flex gap-2.5 items-center"><Mail size={18} className="text-secondary shrink-0" />support@happypaws.lk</span>
          </div>
        </div>
        <div className="border-t border-[#24403F] pt-5 flex flex-wrap justify-between gap-3 text-[13px]">
          <span>© {new Date().getFullYear()} Happy Paws · SE204.3 coursework project</span>
          <span className="flex gap-5">
            <Link className={link} href="/privacy">Privacy policy</Link>
            <Link className={link} href="/terms">Terms of use</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
