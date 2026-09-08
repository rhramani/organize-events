"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, 
  Zap, 
  Users, 
  Award, 
  ArrowRight, 
  Globe2, 
  CheckCircle2, 
  Lock, 
  QrCode, 
  Sparkles,
  HeartHandshake
} from 'lucide-react';
import Link from 'next/link';

export default function AboutPage() {
  const stats = [
    { label: 'Verified Passes Scanned', value: '500,000+' },
    { label: 'Gate Scan Latency', value: '< 200ms' },
    { label: 'Fraud Detection Rate', value: '99.98%' },
    { label: 'Live Organizer Summits', value: '1,200+' },
  ];

  const pillars = [
    {
      icon: <QrCode className="w-8 h-8 text-cyan-400" />,
      title: "Cryptographic Ticket Integrity",
      desc: "Every ticket issued via Eventora is sealed with HMAC-SHA256 digital signatures, rendering screenshots, forwarded QR codes, and duplicate passes completely obsolete at the gate."
    },
    {
      icon: <Zap className="w-8 h-8 text-primary" />,
      title: "Sub-Second Gate Turnstiles",
      desc: "Our edge scanner engine processes and validates entry passes in under 200 milliseconds, eliminating festival entry queues even under peak crowd surges."
    },
    {
      icon: <Lock className="w-8 h-8 text-emerald-400" />,
      title: "Zero-Downtime Offline Redundancy",
      desc: "Gate staff can continue verifying authorized credentials even during severe cellular network blackouts with local encrypted token cache synchronization."
    },
    {
      icon: <HeartHandshake className="w-8 h-8 text-amber-400" />,
      title: "Organizers First Economy",
      desc: "We operate transparent wallet and flat-fee structures so creators and event producers keep their hard-earned revenues without deceptive ticketer kickbacks."
    }
  ];

  const milestones = [
    { year: "2024", title: "Foundation & Prototype", desc: "Designed the first zero-trust offline QR scanner for collegiate symposiums and tech hackathons." },
    { year: "2025", title: "Multi-Gate Sync Engine", desc: "Introduced multi-device WebSocket synchronization powering large-scale music concerts with 15+ concurrent gates." },
    { year: "2026", title: "Global Enterprise Rollout", desc: "Launched full wallet-based organizer subscriptions, automated attendee self-service, and turnkey exhibitor lead retrieval." }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Hero Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <Sparkles className="w-3.5 h-3.5" /> About Eventora Systems
          </div>
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
            Democratizing Real-World <span className="text-primary">Event Infrastructure</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            We build modern operating software that connects people in the physical world safely, beautifully, and without friction.
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-20">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white p-6 sm:p-8 rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm text-center"
            >
              <div className="text-2xl sm:text-4xl font-black text-slate-900 mb-2">{stat.value}</div>
              <div className="text-xs sm:text-sm font-bold text-slate-500 uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Our Story & Mission Section */}
        <div className="bg-slate-900 text-white rounded-3xl sm:rounded-[3rem] p-8 sm:p-14 lg:p-20 mb-20 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="text-xs font-black text-cyan-400 uppercase tracking-[0.2em] block">Our Story</span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight leading-snug">
                Born out of frustration with <span className="text-cyan-300">gate lines and counterfeit passes</span>
              </h2>
              <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed">
                For years, event producers suffered from slow handheld scanners, frozen gate laptops, and predatory ticketing platforms taking up to 30% in hidden fees.
              </p>
              <p className="text-slate-300 text-sm sm:text-base font-medium leading-relaxed">
                Eventora was engineered from scratch as a high-throughput, secure platform. By combining high-speed browser-based gate scanners, instant wallet issuance, and self-service attendee management, we empower every organizer to run events like a global enterprise.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl sm:rounded-3xl p-6 sm:p-10 space-y-6 backdrop-blur-md">
              <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-cyan-400" /> Platform Commitments
              </h3>
              <ul className="space-y-4 text-xs sm:text-sm text-slate-300 font-medium">
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>100% cryptographic ticket verification — no photocopied QR entry fraud.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Transparent pay-per-registration wallet billing for event creators.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>High availability architecture with offline scan backup fallback.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Strict attendee privacy protection: we never sell your attendee data.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Pillars of Engineering */}
        <div className="mb-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
              Engineered For The <span className="text-primary">Real World</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              Event logistics are unpredictable. Our software is built to be invincible when thousands of attendees arrive at once.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {pillars.map((pillar, i) => (
              <div key={i} className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-6">
                  {pillar.icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{pillar.title}</h3>
                <p className="text-slate-600 text-sm font-medium leading-relaxed">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Journey Milestones */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-14 mb-20">
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-8 text-center">Our Journey</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {milestones.map((item, idx) => (
              <div key={idx} className="relative pl-6 border-l-2 border-primary/20 space-y-2">
                <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-primary border-4 border-white shadow-sm" />
                <span className="text-xs font-black text-primary uppercase tracking-widest">{item.year}</span>
                <h4 className="text-lg font-black text-slate-900">{item.title}</h4>
                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-gradient-to-br from-primary/10 via-cyan-500/10 to-transparent border border-primary/20 rounded-3xl p-10 sm:p-16">
          <h2 className="text-2xl sm:text-4xl font-black text-slate-900 mb-4 tracking-tight">
            Ready to power your next summit with Eventora?
          </h2>
          <p className="text-slate-600 text-sm sm:text-base font-medium max-w-xl mx-auto mb-8">
            Join hundreds of organizers who trust our gate infrastructure, dynamic ticketing, and seamless registration.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link 
              href="/login?role=ORGANIZER" 
              className="bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-2xl font-black text-sm transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
            >
              Start Hosting Free <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/book-a-demo" 
              className="bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 px-8 py-4 rounded-2xl font-black text-sm transition-all shadow-sm"
            >
              Book A Demo
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
