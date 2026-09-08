"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  QrCode, 
  Users, 
  Download, 
  CheckCircle2, 
  HelpCircle,
  Eye,
  EyeOff,
  Briefcase
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ExhibitorLoginPage() {
  const [email, setEmail] = useState('');
  const [boothCode, setBoothCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [demoMode, setDemoMode] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !boothCode) {
      toast.error('Please enter your exhibitor corporate email and booth pass code.');
      return;
    }
    // Simulate login
    toast.success(`Welcome booth manager! Redirecting to exhibitor lead console...`);
    setDemoMode(true);
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50 flex items-center justify-center">
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Back Link */}
        <div className="mb-6">
          <Link href="/" className="text-xs font-bold text-slate-500 hover:text-primary transition-colors inline-flex items-center gap-1.5">
            ← Return to Eventora Home
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Left: Info Card (5 cols) */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-8 sm:p-10 rounded-3xl sm:rounded-[2.5rem] shadow-xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 rounded-full text-[11px] font-black uppercase tracking-wider">
              <Briefcase className="w-3.5 h-3.5" /> Exhibitor Suite
            </div>
            <h2 className="text-2xl sm:text-3xl font-black leading-tight">
              Trade Show & Sponsor <span className="text-cyan-400">Lead Portal</span>
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm font-medium leading-relaxed">
              Log in to manage booth staff passes, launch real-time visitor badge scanning, and export qualified leads directly to your CRM.
            </p>

            <div className="pt-4 border-t border-white/10 space-y-3 text-xs text-slate-300 font-medium">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Instant 0.2s badge lead capture</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Real-time CSV & HubSpot / Salesforce sync</span>
              </div>
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Booth staff roster & badge allocation</span>
              </div>
            </div>

            <div className="pt-2">
              <Link 
                href="/exhibitor-help-center" 
                className="text-xs text-cyan-400 hover:underline font-bold flex items-center gap-1"
              >
                Need booth login assistance? <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Right: Login Card / Interactive Demo Console (7 cols) */}
          <div className="lg:col-span-7 bg-white border border-slate-200/80 rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-10 shadow-xl shadow-black/5">
            {demoMode ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase tracking-wider">
                      Booth Active
                    </span>
                    <h3 className="text-xl font-black text-slate-900 mt-1">Acme Cloud Technologies</h3>
                    <p className="text-xs text-slate-500">Summit Booth #B-104 • Global AI Expo 2026</p>
                  </div>
                  <button
                    onClick={() => setDemoMode(false)}
                    className="text-xs font-bold text-slate-400 hover:text-slate-600 underline"
                  >
                    Exit Demo
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-center">
                    <div className="text-xl font-black text-primary">142</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Leads Scanned</div>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-center">
                    <div className="text-xl font-black text-emerald-600">38</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Hot Prospects</div>
                  </div>
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 text-center">
                    <div className="text-xl font-black text-cyan-600">4</div>
                    <div className="text-[10px] font-bold text-slate-500 uppercase mt-0.5">Active Staff</div>
                  </div>
                </div>

                {/* Actions */}
                <div className="space-y-3 pt-2">
                  <Link
                    href="/leadgen-tools"
                    className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 text-xs uppercase tracking-wider shadow-md shadow-primary/20"
                  >
                    <QrCode className="w-4 h-4" /> Launch Badge Lead Scanner
                  </Link>

                  <button
                    onClick={() => toast.success("Exporting leads_acme_cloud_2026.csv...")}
                    className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 py-3 rounded-xl font-bold flex items-center justify-center gap-2 text-xs uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-slate-500" /> Export 142 Leads (CSV)
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900">Exhibitor Sign In</h3>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mt-1">
                    Enter the corporate email and booth PIN provided in your exhibitor welcome packet.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Corporate Email *</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="boothlead@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-4 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">Booth PIN / Security Key *</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="e.g. EXH-9021"
                      value={boothCode}
                      onChange={(e) => setBoothCode(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-11 font-semibold text-xs sm:text-sm outline-none transition-all placeholder:text-slate-400"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-4 rounded-xl font-bold bg-primary hover:bg-primary-hover text-white transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer text-xs uppercase tracking-wider"
                >
                  Access Exhibitor Dashboard <ArrowRight className="w-4 h-4" />
                </button>

                <div className="pt-2 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setEmail('booth@techcorp.io');
                      setBoothCode('EXH-2026');
                      setDemoMode(true);
                      toast.success('Loaded interactive exhibitor demo console!');
                    }}
                    className="text-xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    ⚡ Want a test drive? Open Demo Booth Dashboard
                  </button>
                </div>
              </form>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
