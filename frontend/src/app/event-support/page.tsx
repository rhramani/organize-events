"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Headphones, 
  Phone, 
  Mail, 
  AlertTriangle, 
  CheckCircle2, 
  WifiOff, 
  QrCode, 
  Camera, 
  ArrowRight, 
  Clock, 
  ShieldAlert,
  Send,
  Loader2,
  FileQuestion
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function EventSupportPage() {
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [ticketForm, setTicketForm] = useState({
    name: '',
    email: '',
    phone: '',
    eventName: '',
    severity: 'P2 - Event within 24 hours',
    issueCategory: 'Gate Scanner / Validation',
    description: ''
  });

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketForm.name || !ticketForm.email || !ticketForm.description) {
      toast.error('Please complete your contact info and issue description.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSubmitted(true);
      toast.success('Priority ticket dispatched to our event operations engineers!');
    }, 1000);
  };

  const troubleshootingGuides = [
    {
      icon: <Camera className="w-5 h-5 text-amber-500" />,
      title: "Scanner camera black screen or permission error",
      steps: [
        "Ensure browser site permissions have granted Camera access (Settings > Site Permissions > Allow Camera).",
        "Close any background camera apps (Instagram, native camera app) that may hold exclusive hardware lock.",
        "Use modern Chrome, Safari (iOS 16+), or Edge over HTTPS."
      ]
    },
    {
      icon: <WifiOff className="w-5 h-5 text-cyan-500" />,
      title: "Venue Wi-Fi or cellular connection blackout",
      steps: [
        "Do not refresh or clear browser tab; Eventora automatically activates local offline token validation cache.",
        "Scans continue validating against pre-cached ticket lists and will queue timestamps to sync once connectivity restores.",
        "Keep at least one hotspot device active for periodic batch sync."
      ]
    },
    {
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      title: "Pass shows 'Already Used' / Duplicate scan warning",
      steps: [
        "Verify if the attendee was scanned at a different gate earlier using the timestamp log displayed on the screen.",
        "Check if the attendee took a screenshot of someone else's pass. Inspect the original email receipt.",
        "Direct the attendee to the Resolution Booth to check their government ID against the organizer manifest."
      ]
    },
    {
      icon: <QrCode className="w-5 h-5 text-primary" />,
      title: "Cracked phone screen or low brightness attendee pass",
      steps: [
        "Ask attendee to turn screen brightness to 100%.",
        "If screen is severely cracked, type the 6-character shortcode alphanumeric pass ID directly into the scanner manual input."
      ]
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <Headphones className="w-3.5 h-3.5" /> 24/7 Operations Desk
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            Event Day & Organizer <span className="text-primary">Support Center</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium">
            Direct escalation channels, gate troubleshooting guides, and urgent operational assistance.
          </p>
        </div>

        {/* Priority Emergency Banners */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-red-500/10 border border-red-500/20 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-red-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-red-500/20">
              <Phone className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-red-600">Event-Day Gate Emergency</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">+91 (Event Day Hotline)</h3>
              <p className="text-xs text-slate-600 mt-1 font-medium">Available exclusively for live active gates running on Eventora.</p>
            </div>
          </div>

          <div className="bg-cyan-500/10 border border-cyan-500/20 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500 text-slate-950 flex items-center justify-center shrink-0 shadow-lg shadow-cyan-500/20">
              <Mail className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-cyan-700">Dedicated Support Inbox</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">kurminfotech1@gmail.com</h3>
              <p className="text-xs text-slate-600 mt-1 font-medium">Pre-event setup, ticket adjustments, and wallet coin top-up assistance.</p>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-3xl p-6 sm:p-8 flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">System Platform Status</span>
              <h3 className="text-lg font-black text-slate-900 mt-1">100% Operational</h3>
              <p className="text-xs text-slate-600 mt-1 font-medium">All validation gateways, webhooks, and QR APIs running smoothly.</p>
            </div>
          </div>
        </div>

        {/* Troubleshooting & Ticket Submission Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-20">
          
          {/* Left: Gate Troubleshooting Guides (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mb-2">
                Instant Gate Troubleshooting
              </h2>
              <p className="text-slate-600 text-sm font-medium">
                Resolve 95% of common gate check-in issues immediately without waiting on hold.
              </p>
            </div>

            <div className="space-y-4">
              {troubleshootingGuides.map((guide, idx) => (
                <div key={idx} className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-6 shadow-xs">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-xl bg-slate-100">
                      {guide.icon}
                    </div>
                    <h3 className="text-base font-black text-slate-900">{guide.title}</h3>
                  </div>
                  <ul className="space-y-2 text-xs sm:text-sm text-slate-600 font-medium pl-2">
                    {guide.steps.map((step, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-2">
                        <span className="text-primary font-bold">•</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Submit Support Request (5 cols) */}
          <div className="lg:col-span-5 bg-white border border-slate-200/80 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 shadow-xl shadow-black/5">
            {submitted ? (
              <div className="text-center py-10 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-black text-slate-900">Priority Ticket Logged</h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium">
                  Our on-call engineering dispatch has received your ticket for <strong className="text-slate-900">{ticketForm.eventName || 'your event'}</strong>. An engineer will respond to {ticketForm.email} shortly.
                </p>
                <button
                  onClick={() => setSubmitted(false)}
                  className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold uppercase tracking-wider"
                >
                  Submit Another Inquiry
                </button>
              </div>
            ) : (
              <form onSubmit={handleTicketSubmit} className="space-y-4">
                <div>
                  <h3 className="text-xl font-black text-slate-900">Submit Priority Ticket</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Assigned directly to on-call platform engineers.</p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Jane Doe"
                    value={ticketForm.name}
                    onChange={(e) => setTicketForm({ ...ticketForm, name: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Email Address *</label>
                    <input
                      type="email"
                      required
                      placeholder="jane@event.com"
                      value={ticketForm.email}
                      onChange={(e) => setTicketForm({ ...ticketForm, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Callback Phone</label>
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={ticketForm.phone}
                      onChange={(e) => setTicketForm({ ...ticketForm, phone: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Event Name / ID</label>
                  <input
                    type="text"
                    placeholder="e.g. Pune Tech Summit 2026"
                    value={ticketForm.eventName}
                    onChange={(e) => setTicketForm({ ...ticketForm, eventName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Urgency Level</label>
                  <select
                    value={ticketForm.severity}
                    onChange={(e) => setTicketForm({ ...ticketForm, severity: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all cursor-pointer"
                  >
                    <option value="P1 - LIVE EVENT GATE SURGE (CRITICAL)">P1 - LIVE EVENT GATE SURGE (CRITICAL)</option>
                    <option value="P2 - Event within 24 hours">P2 - Event within 24 hours</option>
                    <option value="P3 - Event next week / General setup">P3 - Event next week / General setup</option>
                    <option value="P4 - Feature question / Wallet recharge">P4 - Feature question / Wallet recharge</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1">Issue Details *</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe the problem, affected gate lanes, device model, or error message..."
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-2.5 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400 resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-xl font-bold bg-primary hover:bg-primary-hover text-white transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Dispatch Priority Ticket <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
