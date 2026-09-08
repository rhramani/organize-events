"use client";
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Loader2 } from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';
import PassCard from '@/components/ui/PassCard';

const FindMyPass = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [passes, setPasses] = useState<any[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      return toast.error('Please enter a valid email address');
    }

    setLoading(true);
    setSearched(true);
    try {
      const response = await axios.get(`http://localhost:5000/api/my-registrations/${encodeURIComponent(email.trim())}`);
      setPasses(response.data);
      if (response.data.length === 0) toast.error('No passes found registered under this email');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error locating registration passes');
      setPasses([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 bg-slate-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 sm:mb-16">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 mb-4 sm:mb-6">Find My <span className="text-primary">Pass</span></h1>
          <p className="text-slate-500 font-medium max-w-lg mx-auto text-sm sm:text-base">Enter your registered email address to retrieve your secure digital entry passes.</p>
        </div>

        <div className="max-w-md mx-auto mb-16 sm:mb-20">
          <form onSubmit={handleSearch} className="relative group">
            <div className="relative">
              <Mail className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-slate-400 group-focus-within:text-primary transition-colors" />
              <input 
                type="email"
                placeholder="Enter Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-white border border-black/5 rounded-2xl sm:rounded-[2rem] py-4 sm:py-6 pl-11 sm:pl-16 pr-28 sm:pr-32 focus:border-primary outline-none transition-all text-slate-900 font-bold shadow-xl shadow-black/[0.02] text-base"
              />
              <button 
                disabled={loading}
                className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 bg-primary hover:bg-primary-hover text-white px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl sm:rounded-2xl font-black text-xs sm:text-sm flex items-center gap-1.5 sm:gap-2 transition-all shadow-lg shadow-primary/20 disabled:opacity-50 cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
              </button>
            </div>
          </form>
        </div>

        <AnimatePresence>
          {searched && !loading && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-8"
            >
              {passes.length > 0 ? passes.map((pass, i) => (
                <div key={i} className="space-y-4">
                  <PassCard 
                    data={{
                      userName: pass.userName,
                      eventName: pass.eventName,
                      ticketType: pass.ticketType,
                      registrationId: pass.registrationId,
                      qrCode: pass.qrCode,
                      date: new Date(pass.eventDate).toLocaleDateString(),
                      venue: pass.venue || "Venue TBD",
                      bannerUrl: pass.bannerUrl
                    }}
                  />
                  <button 
                    onClick={() => {
                      const link = document.createElement('a');
                      link.href = pass.qrCode;
                      link.download = `Pass-${pass.registrationId}.png`;
                      link.click();
                    }}
                    className="w-full bg-white border border-black/5 hover:border-primary/20 py-4 rounded-2xl text-slate-900 font-bold transition-all text-sm shadow-sm cursor-pointer"
                  >
                    Download QR Code
                  </button>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center bg-white border border-dashed border-slate-200 rounded-[3rem]">
                   <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No passes found under this email address.</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default FindMyPass;
