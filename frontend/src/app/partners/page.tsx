"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Handshake, 
  Building2, 
  Cpu, 
  Share2, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  DollarSign, 
  Award,
  Send,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function PartnersPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    contactName: '',
    email: '',
    category: 'Venue / Stadium',
    website: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName || !form.contactName || !form.email) {
      toast.error('Please complete all required fields.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success('Partner application submitted! Our alliances team will connect with you within 24 hours.');
      setForm({
        companyName: '',
        contactName: '',
        email: '',
        category: 'Venue / Stadium',
        website: '',
        message: ''
      });
    }, 1000);
  };

  const categories = [
    {
      icon: <Building2 className="w-8 h-8 text-cyan-500" />,
      title: "Venues & Arenas",
      desc: "Connect your physical turnstiles, optical gates, and high-density venue Wi-Fi directly to Eventora's sub-second entry engine."
    },
    {
      icon: <Cpu className="w-8 h-8 text-primary" />,
      title: "Hardware & Scanning Tech",
      desc: "Certified integrations with Zebra, Honeywell, Sunmi, and thermal wristband printers for rugged festival duty."
    },
    {
      icon: <Share2 className="w-8 h-8 text-emerald-500" />,
      title: "Marketing & Ticketing Agencies",
      desc: "Earn competitive recurring commissions by deploying Eventora infrastructure for your corporate and festival clients."
    },
    {
      icon: <Award className="w-8 h-8 text-amber-500" />,
      title: "Sponsors & Exhibitors",
      desc: "Unlock standardized attendee lead capture badges, branded lounges, and instant visitor analytics."
    }
  ];

  const benefits = [
    "Lucrative revenue share on all ticket volume processed",
    "Priority API access with dedicated sandbox webhooks",
    "Co-branded marketing campaigns and event case studies",
    "Direct client lead referrals from our enterprise organizer pool",
    "24/7 dedicated alliance manager & VIP phone dispatch support"
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <Handshake className="w-3.5 h-3.5" /> Eventora Partner Ecosystem
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
            Build, Integrate & Grow With The <span className="text-primary">Next-Gen Event OS</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Collaborate with Eventora to deliver unmatched entry security, seamless payments, and turnkey logistics to organizers worldwide.
          </p>
        </div>

        {/* Partner Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-20">
          {categories.map((cat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 flex flex-col justify-between hover:shadow-xl hover:border-primary/30 transition-all"
            >
              <div>
                <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center mb-6">
                  {cat.icon}
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-3">{cat.title}</h3>
                <p className="text-slate-600 text-xs sm:text-sm font-medium leading-relaxed">{cat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Ecosystem Benefits & Form Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
          
          {/* Left: Program Perks (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <span className="text-xs font-black text-primary uppercase tracking-[0.2em] block mb-2">Why Partner With Us</span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight leading-tight">
                Designed for high-impact <span className="text-primary">growth & reliability</span>
              </h2>
            </div>

            <p className="text-slate-600 text-sm sm:text-base font-medium leading-relaxed">
              We align our economic incentives with our partners. As an Eventora partner, you unlock direct integration tools, co-selling opportunities, and developer-first APIs.
            </p>

            <div className="space-y-4">
              {benefits.map((b, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center shrink-0 mt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  </div>
                  <span className="text-xs sm:text-sm text-slate-700 font-semibold">{b}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl space-y-3">
              <div className="text-cyan-400 font-black text-xs uppercase tracking-widest">Enterprise Support</div>
              <h4 className="text-lg font-bold">Have an urgent RFP or venue tender?</h4>
              <p className="text-slate-300 text-xs font-medium">
                Our solutions engineering team can participate directly in venue hardware and turnstile evaluations.
              </p>
            </div>
          </div>

          {/* Right: Partner Application Form (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 shadow-xl shadow-black/5">
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-slate-900">Become an Official Partner</h3>
              <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                Tell us about your organization and how we can collaborate.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Company / Entity Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Arena Group"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Contact Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Work Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="jane@company.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Partner Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all cursor-pointer"
                  >
                    <option value="Venue / Stadium">Venue / Stadium</option>
                    <option value="Hardware / Scanner OEM">Hardware / Scanner OEM</option>
                    <option value="Event Production Agency">Event Production Agency</option>
                    <option value="Ticketing Reseller">Ticketing Reseller</option>
                    <option value="Sponsorship & Exhibitor">Sponsorship & Exhibitor</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Website / Portfolio URL</label>
                <input
                  type="url"
                  placeholder="https://company.com"
                  value={form.website}
                  onChange={(e) => setForm({ ...form, website: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">How would you like to collaborate?</label>
                <textarea
                  rows={4}
                  placeholder="Briefly describe your existing client base, hardware requirements, or integration vision..."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl font-bold bg-primary hover:bg-primary-hover text-white transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Submit Partner Application <ArrowRight className="w-4 h-4" /></>}
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
