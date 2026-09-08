"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { 
  Ticket, 
  QrCode, 
  Layers, 
  ShieldCheck, 
  Zap, 
  BarChart3, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Sparkles,
  Smartphone,
  Users
} from 'lucide-react';
import Link from 'next/link';

export default function TicketingBasicsPage() {
  const steps = [
    {
      number: "01",
      title: "Structure Your Ticket Tiers Strategically",
      desc: "Do not sell just one flat admission pass. Create tiered pricing to capture different buyer budgets: Early-Bird (discounted to build early momentum), General Admission (primary volume), and VIP / Backstage (high margin with premium perks like priority gate access)."
    },
    {
      number: "02",
      title: "Deploy Dynamic Cryptographic QR Passes",
      desc: "Static PDF barcodes can be easily screenshotted, duplicated, or forwarded to dozens of people. Eventora generates HMAC-sealed digital passes. Once scanned at the gate turnstile, the token is instantly retired across all scanner devices in real-time."
    },
    {
      number: "03",
      title: "Automate Inventory Caps & Scarcity Timers",
      desc: "Set explicit registration caps (e.g. max 200 Early Bird passes). Once reached, the tier automatically locks and transitions buyers to General Admission without requiring manual midnight adjustments."
    },
    {
      number: "04",
      title: "Equip Gate Staff in Under 60 Seconds",
      desc: "Your gate crew doesn't need expensive proprietary laser guns. They simply open Eventora's web scanner on their smartphone or tablet, authenticate with their staff credentials, and begin scanning with sub-200ms latency."
    },
    {
      number: "05",
      title: "Analyze Real-Time Gate Flow & Hourly Curves",
      desc: "View arrival velocity graphs: which gates experienced bottlenecks, which arrival hour peaked, and exact no-show percentages so you can optimize staffing for subsequent event editions."
    }
  ];

  const comparison = [
    {
      feature: "Screenshot Duplication Protection",
      legacy: "Vulnerable (easily copied & shared)",
      eventora: "100% Protected (Single-use token invalidation)",
    },
    {
      feature: "Gate Scan Latency",
      legacy: "2 - 5 seconds per pass",
      eventora: "< 200 milliseconds (instant green tick)",
    },
    {
      feature: "Offline Functionality",
      legacy: "Fails when cellular or Wi-Fi drops",
      eventora: "Local browser cryptographic verification cache",
    },
    {
      feature: "Platform Service Fees",
      legacy: "Up to 15% - 25% plus ticketing surcharges",
      eventora: "Transparent wallet coins (fractions of a dollar)",
    },
    {
      feature: "Attendee Self-Service Recovery",
      legacy: "Requires waiting in email support queues",
      eventora: "Instant 1-click 'Find My Pass' retrieval",
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <Ticket className="w-3.5 h-3.5" /> Event Host Playbook
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Ticketing Basics: The Complete <span className="text-primary">Organizer Primer</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Master the fundamentals of digital registration, tier pricing strategies, anti-fraud QR engineering, and peak crowd gate entry.
          </p>
        </div>

        {/* 5 Steps Grid */}
        <div className="space-y-6 mb-20">
          {steps.map((step, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 flex flex-col md:flex-row items-start md:items-center gap-6 sm:gap-10 shadow-xs hover:border-primary/30 transition-colors"
            >
              <div className="text-3xl sm:text-5xl font-black text-primary/20 shrink-0 font-mono">
                {step.number}
              </div>
              <div className="space-y-2 flex-1">
                <h3 className="text-lg sm:text-2xl font-black text-slate-900">{step.title}</h3>
                <p className="text-slate-600 text-xs sm:text-base font-medium leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Comparison Table: Legacy vs Eventora */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm mb-20">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Legacy Ticketing vs Modern Eventora Engine
            </h2>
            <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
              Why leading organizers are retiring paper printouts and static barcode PDFs.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-4 px-4 text-xs font-black uppercase tracking-wider text-slate-400">Feature</th>
                  <th className="py-4 px-4 text-xs font-black uppercase tracking-wider text-slate-400">Legacy Barcode Systems</th>
                  <th className="py-4 px-4 text-xs font-black uppercase tracking-wider text-primary">Eventora Dynamic QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs sm:text-sm font-medium">
                {comparison.map((row, i) => (
                  <tr key={i} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 font-bold text-slate-900">{row.feature}</td>
                    <td className="py-4 px-4 text-slate-500 flex items-center gap-2">
                      <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                      <span>{row.legacy}</span>
                    </td>
                    <td className="py-4 px-4 text-slate-900 font-bold">
                      <div className="flex items-center gap-2 text-emerald-700 bg-emerald-500/10 px-3 py-1.5 rounded-xl w-fit">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>{row.eventora}</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* CTA Strip */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-14 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl sm:text-3xl font-black">Ready to apply these principles?</h3>
            <p className="text-slate-300 text-sm font-medium">
              Create your organizer profile and launch your first digital event pass in under 5 minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link 
              href="/login?role=ORGANIZER" 
              className="bg-primary hover:bg-primary-hover text-white font-black px-7 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-primary/25"
            >
              Start As Organizer
            </Link>
            <Link 
              href="/pricing" 
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-7 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all border border-white/10"
            >
              Check Pricing Plans
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
