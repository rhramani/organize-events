"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  FileText, 
  Download, 
  Search, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Tag, 
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import Link from 'next/link';

export default function ResourcesPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { id: 'all', label: 'All Resources' },
    { id: 'operations', label: 'Gate Operations' },
    { id: 'revenue', label: 'Revenue & Pricing' },
    { id: 'security', label: 'Security & Anti-Fraud' },
    { id: 'exhibitor', label: 'Exhibitor Playbooks' },
  ];

  const articles = [
    {
      id: 1,
      title: "The 2026 High-Volume Gate Operations Playbook",
      category: "operations",
      readTime: "8 min read",
      desc: "Learn how to configure lane turnstiles, offline scanner hardware, and staff shift rotations to maintain under 200ms scan speeds during peak arrivals.",
      downloadable: true,
      tag: "Essential Guide"
    },
    {
      id: 2,
      title: "Eliminating Duplicate Ticket Fraud with Dynamic QR Signatures",
      category: "security",
      readTime: "6 min read",
      desc: "A technical dive into HMAC cryptographic pass sealing, zero-trust token invalidation, and blocking screenshot resale scams.",
      downloadable: true,
      tag: "Security Whitepaper"
    },
    {
      id: 3,
      title: "Multi-Tier Pricing: Maximizing Early-Bird Ticket Revenue",
      category: "revenue",
      readTime: "5 min read",
      desc: "Data-driven pricing models to increase pre-sales by 35% without hurting general admission demand.",
      downloadable: false,
      tag: "Revenue Strategy"
    },
    {
      id: 4,
      title: "Offline-First Entry Verification in Zero-Connectivity Venues",
      category: "security",
      readTime: "7 min read",
      desc: "How Eventora uses local encrypted token cache to validate attendees even when underground arenas lose all Wi-Fi and 5G signals.",
      downloadable: true,
      tag: "Tech Architecture"
    },
    {
      id: 5,
      title: "Exhibitor Lead Retrieval: How to 3x Booth Sponsor Satisfaction",
      category: "exhibitor",
      readTime: "4 min read",
      desc: "Equip trade show booth teams with instant badge scanning, real-time qualification tags, and 1-click CRM exports.",
      downloadable: false,
      tag: "Sponsorship"
    },
    {
      id: 6,
      title: "The Ultimate Pre-Event Gate Day Checklist",
      category: "operations",
      readTime: "3 min read",
      desc: "A printable 20-point checklist for venue managers: device charging, lane barriers, backup staff credentials, and emergency protocol.",
      downloadable: true,
      tag: "Printable Checklist"
    }
  ];

  const filteredArticles = articles.filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <BookOpen className="w-3.5 h-3.5" /> Eventora Resource Hub
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Master Guides, Playbooks & <span className="text-primary">Best Practices</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Everything you need to plan, market, protect, and execute world-class events.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-4 sm:p-5 mb-12 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guides..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-medium focus:outline-none focus:border-primary transition-all text-slate-900"
            />
          </div>
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-20">
          {filteredArticles.map((article) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:shadow-xl hover:border-primary/30 transition-all group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-block px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider rounded-full">
                    {article.tag}
                  </span>
                  <span className="text-slate-400 text-xs font-bold flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {article.readTime}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-black text-slate-900 mb-3 group-hover:text-primary transition-colors">
                  {article.title}
                </h3>
                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed mb-6">
                  {article.desc}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <Link 
                  href="/ticketing-basics" 
                  className="text-primary font-bold text-xs sm:text-sm flex items-center gap-1 group-hover:gap-2 transition-all"
                >
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                {article.downloadable && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-400">
                    <Download className="w-3.5 h-3.5" /> PDF
                  </span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Resource Links Box */}
        <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-14 mb-16 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-2 text-center lg:text-left">
            <span className="text-cyan-400 text-xs font-black uppercase tracking-widest">Deep Dives</span>
            <h3 className="text-2xl sm:text-3xl font-black">Looking for our specialized playbooks?</h3>
            <p className="text-slate-300 text-sm font-medium max-w-xl">
              Check out our complete breakdown of ticketing fundamentals or explore our data-driven marketing insights.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link 
              href="/ticketing-basics" 
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all"
            >
              Ticketing Basics
            </Link>
            <Link 
              href="/marketing-insights" 
              className="bg-white/10 hover:bg-white/20 text-white font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider transition-all border border-white/10"
            >
              Marketing Insights
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
