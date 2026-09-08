"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  QrCode, 
  Zap, 
  Database, 
  BarChart2, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Download, 
  Briefcase, 
  Share2,
  Calculator
} from 'lucide-react';
import Link from 'next/link';

export default function LeadGenToolsPage() {
  const [visitors, setVisitors] = useState(250);
  const [avgDealSize, setAvgDealSize] = useState(50000);

  // ROI calculations
  const hoursSaved = Math.round((visitors * 4.5) / 60); // 4.5 mins saved per manual card entry
  const estimatedQualifiedLeads = Math.round(visitors * 0.28);
  const estimatedPipeline = Math.round(estimatedQualifiedLeads * avgDealSize * 0.15);

  const features = [
    {
      icon: <Zap className="w-6 h-6 text-cyan-500" />,
      title: "0.2s Instant Badge Capture",
      desc: "No typing business cards or paper forms. Point your phone camera at an attendee badge to capture verified name, corporate email, mobile, and company title instantly."
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />,
      title: "1-Tap Lead Qualification Tags",
      desc: "Tag prospects on the fly: 'Decision Maker', 'Q4 Budget', 'Product Demo Requested'. Add voice or text notes before the attendee walks away."
    },
    {
      icon: <Database className="w-6 h-6 text-primary" />,
      title: "Direct CRM Auto-Sync",
      desc: "Leads automatically upload to HubSpot, Salesforce, or export as CSV in one click so your sales reps can follow up while leads are hot."
    },
    {
      icon: <BarChart2 className="w-6 h-6 text-amber-500" />,
      title: "Booth Traffic Analytics",
      desc: "Track which booth staff captured the most leads, peak hour footfall traffic, and attendee job seniorities in real time."
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <QrCode className="w-3.5 h-3.5" /> Exhibitor Technology Suite
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Turn Event Badge Scans Into <span className="text-primary">Closed Revenue</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Eliminate lost paper business cards. Capture, qualify, and sync trade show leads in sub-second speed with Eventora LeadGen.
          </p>
        </div>

        {/* Features 4-Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:shadow-xl hover:border-primary/30 transition-all"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-black text-slate-900 mb-3">{feat.title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Interactive ROI & Time Saved Calculator */}
        <div className="bg-slate-900 text-white rounded-3xl sm:rounded-[2.5rem] p-8 sm:p-14 mb-20 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            
            {/* Left: Sliders */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-cyan-400 text-xs font-black uppercase tracking-widest">
                <Calculator className="w-4 h-4" /> Live Booth ROI Estimator
              </div>
              <h2 className="text-2xl sm:text-4xl font-black leading-tight">
                Calculate your time saved and pipeline impact
              </h2>
              <p className="text-slate-300 text-xs sm:text-sm font-medium">
                Adjust your anticipated trade show attendance to estimate speed gains and revenue generation.
              </p>

              <div className="space-y-6 pt-2">
                <div>
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-300">Expected Booth Visitors Scanned:</span>
                    <span className="text-cyan-400 font-mono text-base">{visitors} visitors</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="2000"
                    step="25"
                    value={visitors}
                    onChange={(e) => setVisitors(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider mb-2">
                    <span className="text-slate-300">Average Contract / Deal Value:</span>
                    <span className="text-cyan-400 font-mono text-base">₹{avgDealSize.toLocaleString()}</span>
                  </div>
                  <input
                    type="range"
                    min="10000"
                    max="500000"
                    step="10000"
                    value={avgDealSize}
                    onChange={(e) => setAvgDealSize(Number(e.target.value))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Right: Calculated Metrics Display */}
            <div className="lg:col-span-6 bg-white/5 border border-white/10 rounded-3xl p-6 sm:p-10 backdrop-blur-md space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Manual Entry Time Saved</div>
                  <div className="text-3xl font-black text-cyan-400 mt-2 font-mono">{hoursSaved} hours</div>
                  <div className="text-[11px] text-slate-400 mt-1">No lost business cards</div>
                </div>

                <div className="bg-white/5 p-5 rounded-2xl border border-white/10">
                  <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Qualified Prospects</div>
                  <div className="text-3xl font-black text-emerald-400 mt-2 font-mono">~{estimatedQualifiedLeads}</div>
                  <div className="text-[11px] text-slate-400 mt-1">Tagged with buying intent</div>
                </div>
              </div>

              <div className="bg-primary/20 border border-primary/40 p-6 rounded-2xl text-center space-y-1">
                <div className="text-xs font-black uppercase tracking-wider text-cyan-300">Estimated Pipeline Opportunity</div>
                <div className="text-3xl sm:text-4xl font-black text-white font-mono">
                  ₹{estimatedPipeline.toLocaleString()}
                </div>
                <div className="text-[11px] text-slate-300">Based on 15% conversion benchmark of qualified leads</div>
              </div>

              <div className="text-center pt-2">
                <Link
                  href="/exhibitor/login"
                  className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-md shadow-cyan-500/20"
                >
                  Activate Lead Scanner in Portal <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

          </div>
        </div>

        {/* CTA Bar */}
        <div className="bg-white border border-slate-200/80 rounded-3xl p-8 sm:p-14 text-center max-w-3xl mx-auto shadow-xs">
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-3">
            Hosting an expo or trade show?
          </h3>
          <p className="text-slate-600 text-xs sm:text-sm font-medium mb-8 max-w-md mx-auto">
            Provide your exhibitors with the fastest badge lead capture on the market. Boost sponsor renewals by up to 45%.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/book-a-demo"
              className="bg-primary hover:bg-primary-hover text-white px-7 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-primary/25"
            >
              Book Expo Consultation
            </Link>
            <Link
              href="/exhibitor-help-center"
              className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-7 py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider transition-all"
            >
              Read Exhibitor FAQs
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
