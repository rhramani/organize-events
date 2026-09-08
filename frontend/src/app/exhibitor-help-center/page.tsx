"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  HelpCircle, 
  Search, 
  ChevronDown, 
  Briefcase, 
  QrCode, 
  Download, 
  Wifi, 
  Users, 
  ArrowRight, 
  Headphones,
  Mail,
  ExternalLink
} from 'lucide-react';
import Link from 'next/link';

export default function ExhibitorHelpCenterPage() {
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const guides = [
    {
      icon: <Users className="w-6 h-6 text-cyan-500" />,
      title: "Booth Staff Badging",
      desc: "How to allocate, invite, and reassign exhibitor credentials to your booth staff before the expo."
    },
    {
      icon: <QrCode className="w-6 h-6 text-primary" />,
      title: "Mobile Lead Scanner Setup",
      desc: "Turn any iOS or Android device into a high-speed badge scanner with sub-second attendee card capture."
    },
    {
      icon: <Download className="w-6 h-6 text-emerald-500" />,
      title: "CRM & CSV Lead Export",
      desc: "Download full attendee contact records, qualification tags, and notes directly into Excel or HubSpot."
    },
    {
      icon: <Wifi className="w-6 h-6 text-amber-500" />,
      title: "Venue Wi-Fi & Power Logistics",
      desc: "Specs for offline badge scanning during trade show cellular network congestion and booth power drops."
    }
  ];

  const faqs = [
    {
      q: "How do I activate the Lead Capture Scanner on my smartphone?",
      a: "Log into the Exhibitor Portal using your booth credentials. Under 'Staff Devices', tap 'Launch Scanner' or scan the pairing QR code from any smartphone. The scanner runs directly in your browser without requiring hefty app store downloads."
    },
    {
      q: "Can multiple booth staff members scan attendees simultaneously?",
      a: "Yes! Every exhibitor package includes multi-seat scanner licenses. All booth representatives can scan concurrently, and all leads aggregate in real-time under your unified exhibitor master dashboard."
    },
    {
      q: "What attendee details are captured during a badge scan?",
      a: "Depending on event privacy rules and ticket tier, you instantly receive: Full Name, Company, Job Title, Verified Email, Contact Phone, and any custom survey answers configured by the summit organizer."
    },
    {
      q: "Does the scanner work if the trade show hall loses Wi-Fi?",
      a: "Yes. Eventora's badge scanner features an encrypted local SQLite/IndexedDB cache. Leads are securely recorded with local timestamps and will automatically upload once a data connection is re-established."
    },
    {
      q: "How do I add custom qualification tags (e.g. 'Hot Prospect', 'Q4 Budget')?",
      a: "Immediately after scanning an attendee's badge, a 1-second qualification sheet appears. Tap your preset tags or add quick audio/text notes before moving to the next visitor."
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
            <Briefcase className="w-3.5 h-3.5" /> Exhibitor & Sponsor Knowledge Base
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Exhibitor <span className="text-primary">Help Center</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Everything your booth team needs for flawless badge lead retrieval, staff setup, and summit operations.
          </p>

          {/* Search Box */}
          <div className="relative max-w-xl mx-auto mt-8">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exhibitor questions (e.g. offline scanning, CRM export)..."
              className="w-full bg-white border border-slate-200/90 rounded-2xl pl-12 pr-4 py-3.5 text-sm font-semibold text-slate-900 shadow-sm focus:outline-none focus:border-primary transition-all placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 4 Feature Guide Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {guides.map((g, i) => (
            <div key={i} className="bg-white border border-slate-200/80 rounded-3xl p-6 shadow-xs hover:border-primary/30 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-4">
                  {g.icon}
                </div>
                <h3 className="text-base font-black text-slate-900 mb-2">{g.title}</h3>
                <p className="text-slate-600 text-xs font-medium leading-relaxed">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* FAQs Accordion */}
        <div className="max-w-3xl mx-auto mb-20 space-y-4">
          <h2 className="text-2xl font-black text-slate-900 mb-6 text-center">Frequently Asked Exhibitor Questions</h2>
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

      </div>
    </div>
  );
}
