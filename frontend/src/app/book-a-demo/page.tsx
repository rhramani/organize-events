"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  Clock, 
  Users, 
  Building, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  Zap, 
  ShieldCheck, 
  Headphones,
  Video,
  Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookADemoPage() {
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    company: '',
    eventType: 'Conference / Summit',
    attendeeScale: '1,000 - 5,000',
    preferredDate: '2026-09-15',
    preferredTime: '11:00 AM EST',
    needs: ['Gate Speed / Scanners', 'Anti-Scalping Dynamic QR']
  });

  const availableTimes = [
    '10:00 AM EST',
    '11:00 AM EST',
    '01:30 PM EST',
    '03:00 PM EST',
    '04:30 PM EST'
  ];

  const handleCheckbox = (item: string) => {
    if (form.needs.includes(item)) {
      setForm({ ...form, needs: form.needs.filter(n => n !== item) });
    } else {
      setForm({ ...form, needs: [...form.needs, item] });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.company) {
      toast.error('Please fill in your name, work email, and company.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setBooked(true);
      toast.success('Demo session reserved! Calendar invite dispatched.');
    }, 1200);
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1320px] mx-auto px-6 sm:px-10 lg:px-14">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-6">
            <Video className="w-3.5 h-3.5" /> 1-on-1 Product Walkthrough
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-4">
            See Eventora in Action on <span className="text-primary">Your Venue Scale</span>
          </h1>
          <p className="text-slate-600 text-base sm:text-lg font-medium leading-relaxed">
            Discover how our sub-second gate validation, wallet-based ticketing, and attendee self-service operate in real-time.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          
          {/* Left Column: What you'll learn & social proof (5 cols) */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-slate-900 text-white p-8 sm:p-10 rounded-3xl sm:rounded-[2.5rem] shadow-xl space-y-6">
              <span className="text-xs font-black text-cyan-400 uppercase tracking-widest block">30-Minute Live Demo Agenda</span>
              <h3 className="text-xl sm:text-2xl font-black leading-snug">
                Tailored for event directors, security chiefs, and operations teams.
              </h3>

              <div className="space-y-4 pt-2">
                {[
                  { title: "Live Gate Simulation", desc: "Watch 100+ passes scanned per minute with zero false positives or delays." },
                  { title: "Wallet & Coin Economics", desc: "Learn how pay-per-registration wallets save 60% compared to legacy ticketing." },
                  { title: "Offline Blackout Test", desc: "See our local browser cache validate entry when cellular data drops completely." },
                  { title: "Attendee Pass Retrieval", desc: "Experience 1-click self-service ticket recovery to minimize support queue emails." }
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-white uppercase tracking-wide">{item.title}</h5>
                      <p className="text-xs text-slate-400 font-medium mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200/80 p-6 sm:p-8 rounded-3xl space-y-4">
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">Trusted by Event Producers</h4>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-xl font-black text-primary">0.2s</div>
                  <div className="text-[11px] font-bold text-slate-500 mt-1">Scan Latency</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="text-xl font-black text-emerald-600">99.99%</div>
                  <div className="text-[11px] font-bold text-slate-500 mt-1">Uptime SLA</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Booking Form (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 shadow-xl shadow-black/5">
            {booked ? (
              <div className="text-center py-12 space-y-6">
                <div className="w-20 h-20 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <div className="space-y-2">
                  <span className="px-3 py-1 bg-emerald-100 text-emerald-800 text-xs font-black rounded-full uppercase tracking-wider">
                    Demo Confirmed
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900">You're Scheduled!</h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto font-medium leading-relaxed">
                    We sent a Google Meet calendar invitation to <strong className="text-slate-900">{form.email}</strong> for {form.preferredDate} at {form.preferredTime}.
                  </p>
                </div>

                <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200/80 max-w-md mx-auto text-left space-y-2 text-xs text-slate-700">
                  <div><span className="font-bold text-slate-900">Session Host:</span> Senior Solutions Engineer</div>
                  <div><span className="font-bold text-slate-900">Event Scope:</span> {form.eventType} ({form.attendeeScale} attendees)</div>
                  <div><span className="font-bold text-slate-900">Key Focus:</span> {form.needs.join(', ')}</div>
                </div>

                <button
                  onClick={() => setBooked(false)}
                  className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                >
                  Book Another Time
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">Reserve Your Demo</h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">Pick a date and tell us what you'd like to see.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Full Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Jane Doe"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Work Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="jane@organization.com"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Company / Entity Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Apex Summits Inc."
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Expected Attendee Scale</label>
                    <select
                      value={form.attendeeScale}
                      onChange={(e) => setForm({ ...form, attendeeScale: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all cursor-pointer"
                    >
                      <option value="Under 500">Under 500</option>
                      <option value="500 - 1,000">500 - 1,000</option>
                      <option value="1,000 - 5,000">1,000 - 5,000</option>
                      <option value="5,000 - 20,000">5,000 - 20,000</option>
                      <option value="20,000+ (Festival / Stadium)">20,000+ (Festival / Stadium)</option>
                    </select>
                  </div>
                </div>

                {/* Date & Time Selection */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Preferred Date</label>
                    <input
                      type="date"
                      value={form.preferredDate}
                      onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Preferred Time Slot</label>
                    <select
                      value={form.preferredTime}
                      onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl px-4 py-3 font-semibold text-xs sm:text-sm outline-none transition-all cursor-pointer"
                    >
                      {availableTimes.map((t, i) => (
                        <option key={i} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Feature Wishlist Checkboxes */}
                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-2">What features are top priority for your events?</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {[
                      'Gate Speed / Scanners',
                      'Anti-Scalping Dynamic QR',
                      'Offline Entry Redundancy',
                      'Custom Pass Branding',
                      'Organizer Wallet Flow',
                      'Exhibitor Lead Retrieval'
                    ].map((feat, i) => (
                      <label key={i} className="flex items-center gap-2.5 p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/70 cursor-pointer text-xs font-semibold text-slate-700 transition-colors">
                        <input
                          type="checkbox"
                          checked={form.needs.includes(feat)}
                          onChange={() => handleCheckbox(feat)}
                          className="rounded text-primary focus:ring-primary w-4 h-4 border-slate-300"
                        />
                        <span>{feat}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 rounded-xl font-bold bg-primary hover:bg-primary-hover text-white transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer text-sm"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Confirm Walkthrough Reservation <ArrowRight className="w-4 h-4" /></>}
                </button>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
