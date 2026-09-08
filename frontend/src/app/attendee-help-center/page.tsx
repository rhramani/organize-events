"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  Ticket, 
  Smartphone, 
  RotateCcw, 
  ShieldCheck, 
  ArrowRight, 
  Mail, 
  Sparkles,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import Link from 'next/link';

export default function AttendeeHelpCenterPage() {
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const quickActions = [
    {
      icon: <Ticket className="w-6 h-6 text-primary" />,
      title: "Can't Find Your Pass?",
      desc: "Retrieve your digital QR entry pass instantly using your verified email address or mobile number.",
      link: "/find-my-pass",
      cta: "Find My Pass Now"
    },
    {
      icon: <Smartphone className="w-6 h-6 text-cyan-500" />,
      title: "Apple & Google Wallet",
      desc: "Learn how to save your digital pass for 1-tap lockscreen presentation at venue turnstiles.",
      link: "#wallet",
      cta: "View Instructions"
    },
    {
      icon: <RotateCcw className="w-6 h-6 text-amber-500" />,
      title: "Refunds & Transfers",
      desc: "Policies regarding ticket reassignment to colleagues and organizer refund timelines.",
      link: "/terms",
      cta: "Read Policy"
    },
    {
      icon: <ShieldCheck className="w-6 h-6 text-emerald-500" />,
      title: "Venue Entry Guidelines",
      desc: "Check acceptable photo IDs, bag restrictions, and gate security requirements.",
      link: "#entry-rules",
      cta: "Entry Checklist"
    }
  ];

  const faqs = [
    {
      q: "Can I show a screenshot of my QR code at the gate?",
      a: "No. For security and anti-scalping prevention, Eventora tickets use dynamically validated digital signatures. Screenshots or photocopies will be flagged as invalid at the turnstile. Always open the pass directly on your phone browser or save it to your Apple/Google Wallet."
    },
    {
      q: "What if my phone battery dies before I reach the admission gate?",
      a: "Visit the event's on-site Help Desk / Resolution Booth outside the gates. Present a valid government-issued photo ID (Passport, Driver's License) matching the name on your registration, and staff can look up your registration and print a physical credential."
    },
    {
      q: "How do I update my name or email if I made a typo during registration?",
      a: "Go to the Find My Pass page, look up your ticket using your mobile number, and click 'Request Info Correction'. Or contact the event organizer directly via the email listed on your confirmation receipt."
    },
    {
      q: "Are tickets refundable if I cannot attend the summit?",
      a: "Refund eligibility is determined solely by the event organizer's policy. Most organizers allow transfers up to 48 hours prior to gate opening. Review the event page or your receipt email for specific refund terms."
    },
    {
      q: "Can I leave the venue and re-enter later in the day?",
      a: "Re-entry policies depend on the event organizer. For multi-session summits or music festivals that permit in-and-out privileges, gate staff will scan your pass at the exit lane to mark you as 'Temporarily Out' so you can re-enter later."
    }
  ];

  const filteredFaqs = faqs.filter(f => 
    f.q.toLowerCase().includes(search.toLowerCase()) || 
    f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <HelpCircle className="w-3.5 h-3.5" /> Attendee Support Portal
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Attendee <span className="text-primary">Help Center</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Retrieve misplaced passes, check gate admission guidelines, and get instant answers for your upcoming event.
          </p>

          {/* Search Box */}
          <div className="relative max-w-xl mx-auto mt-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search attendee topics (e.g. screenshot pass, find ticket, refunds)..."
              className="w-full bg-white border border-slate-200/90 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-semibold text-slate-900 shadow-sm focus:outline-none focus:border-primary transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 4 Quick Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {quickActions.map((action, i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs hover:border-primary/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                  {action.icon}
                </div>
                <h3 className="text-base font-black text-slate-900 mb-2">{action.title}</h3>
                <p className="text-slate-600 text-xs font-medium leading-relaxed mb-6">{action.desc}</p>
              </div>

              <Link
                href={action.link}
                className="text-primary font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:gap-2 transition-all mt-auto"
              >
                {action.cta} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>

        {/* FAQs Accordion */}
        <div className="max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-2xl font-black text-slate-900 mb-6 text-center">Frequently Asked Attendee Questions</h2>
          {filteredFaqs.map((faq, i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
              <button
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full p-5 sm:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50 transition-colors"
              >
                <span className="text-sm sm:text-base font-bold text-slate-900">{faq.q}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform ${openFaq === i ? 'rotate-180 text-primary' : ''}`} />
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 sm:px-6 pb-6 text-xs sm:text-sm text-slate-600 font-medium leading-relaxed border-t border-slate-100 pt-3">
                      {faq.a}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Support Banner */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-cyan-400 text-xs font-black uppercase tracking-widest">Still Need Help?</span>
            <h3 className="text-xl sm:text-2xl font-black">Misplaced your registration details?</h3>
            <p className="text-slate-300 text-xs sm:text-sm font-medium">
              Use our real-time ticket finder tool to retrieve passes sent to any registered phone or email.
            </p>
          </div>
          <Link
            href="/find-my-pass"
            className="bg-primary hover:bg-primary-hover text-white font-black px-7 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-primary/20 shrink-0"
          >
            Go To Find My Pass →
          </Link>
        </div>

      </div>
    </div>
  );
}
