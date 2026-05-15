"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Building2, Mail, Phone, Lock, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

const OrganizerRegister = () => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    agree: false
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.mobile.trim() || !formData.password) {
      toast.error('Please complete all fields to establish your Organizer profile.');
      return;
    }
    if (!formData.agree) {
      toast.error('Please accept the Organizer Terms of Service & Wallet billing policies.');
      return;
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/organizer/register', {
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password
      });
      setSuccess(true);
      toast.success('Organizer Profile successfully initialized!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Registration failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-20 bg-slate-50 flex items-center justify-center">
      <div className="max-w-md w-full mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-500 hover:text-primary font-bold transition-colors mb-6 group text-sm">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Portal Home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 md:p-10 border border-slate-200/80 shadow-xl relative overflow-hidden"
        >
          {/* Decorative Sparkle Ribbon */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-teal-400 to-emerald-500" />

          {success ? (
            <div className="text-center py-8 space-y-6">
              <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-slate-900">Account Initialized</h3>
                <p className="text-sm text-gray-500 leading-relaxed font-medium">
                  Your enterprise organizer credentials have been issued. Login to access your dynamic ticketing dashboard, manage staff teams, and unlock wallet subscriptions.
                </p>
              </div>

              <div className="pt-4">
                <Link
                  href="/login"
                  className="block w-full bg-primary hover:bg-primary-hover text-white font-bold py-4 rounded-xl text-center shadow-lg shadow-primary/20 transition-all"
                >
                  Proceed to Secure Login
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-8">
                <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold mb-3">
                  <Sparkles className="w-3.5 h-3.5" /> Subscription Base Wallet Flow
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Become an <span className="text-primary">Organizer</span></h2>
                <p className="text-xs text-gray-500 mt-1 font-medium">
                  Set up your business dashboard to issue digital event passes with pay-per-registration wallet capabilities.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Company / Entity Name</label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="e.g. Apex Global Management"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-4 font-bold text-sm outline-none transition-all placeholder:text-slate-400 shadow-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Corporate Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="email"
                      placeholder="events@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-4 font-bold text-sm outline-none transition-all placeholder:text-slate-400 shadow-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Mobile Representative</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-4 font-bold text-sm outline-none transition-all placeholder:text-slate-400 shadow-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block">Security Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3 pl-11 pr-4 font-bold text-sm outline-none transition-all placeholder:text-slate-400 shadow-xs"
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={formData.agree}
                      onChange={(e) => setFormData({ ...formData, agree: e.target.checked })}
                      className="mt-1 rounded text-primary focus:ring-primary w-4 h-4 border-slate-300"
                    />
                    <span className="text-xs text-gray-500 font-medium leading-relaxed">
                      I understand that dynamic event setup & user registration issuance requires active <strong className="text-slate-800">wallet coins</strong>. Coins are recharged securely via integrated gateways.
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Establish Organizer Profile"}
                </button>

                <p className="text-center text-xs text-gray-500 pt-4 border-t border-slate-100 font-medium">
                  Already registered your company?{' '}
                  <Link href="/login" className="text-primary font-bold hover:underline">
                    Access Portal Login
                  </Link>
                </p>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default OrganizerRegister;
