"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  TrendingUp, 
  BarChart3, 
  Share2, 
  Zap, 
  Target, 
  Users, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Layers
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function MarketingInsightsPage() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success('Subscribed! You will receive our bi-weekly Event Growth Benchmark reports.');
    setEmail('');
  };

  const benchmarks = [
    { metric: "Early-Bird Conversion Rate", industry: "3.2%", eventora: "8.7%", lift: "+171%" },
    { metric: "Cart Abandonment Drop-off", industry: "68%", eventora: "24%", lift: "-64%" },
    { metric: "Social Referral Ticket Velocity", industry: "4.5%", eventora: "22.8%", lift: "+406%" },
    { metric: "Gate Check-in Throughput", industry: "3-4 / min", eventora: "15-20 / min", lift: "+400%" },
  ];

  const insights = [
    {
      icon: <Clock className="w-6 h-6 text-primary" />,
      tag: "Timing & Launch",
      title: "The Golden Launch Window: Tuesday 10 AM vs Thursday 4 PM",
      desc: "Analysis across 500,000+ registrations shows that business summits convert best on Tuesday mornings, while concerts and cultural festivals peak on Thursday evening paydays."
    },
    {
      icon: <Share2 className="w-6 h-6 text-cyan-500" />,
      tag: "Viral Referral Loops",
      title: "The 'I Got My Pass' Badge: Turning Attendees Into Influencers",
      desc: "Providing registrants with a 1-tap Instagram Story & LinkedIn pass badge immediately upon checkout generated a 22.8% organic uplift in unpaid registrations."
    },
    {
      icon: <Target className="w-6 h-6 text-emerald-500" />,
      tag: "Scarcity Psychology",
      title: "Why Visible Tier Counters Outperform Countdown Clocks by 3x",
      desc: "Showing 'Only 14 Passes Left at ₹1,499' creates credible scarcity that triggers immediate decision-making, compared to generic artificial countdown timers."
    },
    {
      icon: <Zap className="w-6 h-6 text-amber-500" />,
      tag: "Retention",
      title: "Automated WhatsApp Pass Delivery Boosts Attendance by 18%",
      desc: "Attendees who receive an instant WhatsApp QR ping 2 hours prior to gate opening show an 18% higher show-up rate and spend 4x less time at admission gates."
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <TrendingUp className="w-3.5 h-3.5" /> Data & Growth Intelligence
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Event Marketing Insights & <span className="text-primary">Conversion Benchmarks</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Proprietary research, real-world growth playbooks, and ticket pricing psychology from over 1,200 live events.
          </p>
        </div>

        {/* Benchmarks Table / Grid */}
        <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-10 mb-20 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
            <div>
              <span className="text-xs font-black text-cyan-400 uppercase tracking-widest">Industry Benchmark Study</span>
              <h3 className="text-xl sm:text-2xl font-black mt-1">Legacy Ticketing Platforms vs Eventora Infrastructure</h3>
            </div>
            <span className="text-xs text-slate-400 font-semibold">Based on 2025-2026 platform metrics</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {benchmarks.map((b, i) => (
              <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <div className="text-xs text-slate-400 font-bold mb-3">{b.metric}</div>
                <div className="flex items-baseline justify-between mb-2">
                  <span className="text-2xl sm:text-3xl font-black text-white">{b.eventora}</span>
                  <span className="text-xs font-black text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-md">{b.lift}</span>
                </div>
                <div className="text-xs text-slate-400 font-medium">
                  Industry Avg: <span className="line-through text-slate-500">{b.industry}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Insights 4-grid */}
        <div className="mb-20">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight mb-3">
              Actionable Growth Playbooks
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              Tested strategies to fill seats, accelerate early momentum, and protect event revenue.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
            {insights.map((item, idx) => (
              <div key={idx} className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:shadow-xl hover:border-primary/30 transition-all">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-100">
                      {item.icon}
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full">
                      {item.tag}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed mb-6">{item.desc}</p>
                </div>

                <Link
                  href="/ticketing-basics"
                  className="text-primary font-bold text-xs uppercase tracking-wider inline-flex items-center gap-1.5 hover:gap-2 transition-all mt-auto"
                >
                  Explore Implementation <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Subscription Card */}
        <div className="bg-gradient-to-br from-primary/10 via-cyan-500/10 to-transparent border border-primary/20 rounded-3xl p-8 sm:p-14 text-center max-w-3xl mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">Subscribe to Eventora Insights</h3>
          <p className="text-slate-600 text-xs sm:text-sm font-medium mb-6 max-w-md mx-auto">
            Get our latest ticket pricing experiments, gate operational teardowns, and marketing benchmarks delivered twice a month.
          </p>

          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="abc@gmail.com"
              className="flex-1 bg-white border border-slate-200 rounded-xl px-4 py-3 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-primary shadow-xs"
            />
            <button
              type="submit"
              className="bg-primary hover:bg-primary-hover text-white font-black px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shadow-primary/25 cursor-pointer"
            >
              Get Reports
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
