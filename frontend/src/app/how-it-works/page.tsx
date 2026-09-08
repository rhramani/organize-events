"use client";
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  UserPlus, 
  Search, 
  QrCode, 
  ShieldCheck, 
  ArrowRight,
  Zap,
  BarChart
} from 'lucide-react';

const steps = [
  { 
    title: "Find Your Event", 
    desc: "Browse through hundreds of live events across different categories like music, tech, and workshops.",
    icon: <Search className="w-8 h-8 text-blue-400" />
  },
  { 
    title: "One-Click Register", 
    desc: "Fill in your basic details and verify your mobile number. It takes less than 60 seconds.",
    icon: <UserPlus className="w-8 h-8 text-primary" />
  },
  { 
    title: "Get Your QR Pass", 
    desc: "Receive a high-density, secure digital pass with a unique QR code directly on your dashboard.",
    icon: <QrCode className="w-8 h-8 text-accent" />
  },
  { 
    title: "Easy Gate Entry", 
    desc: "Show your QR pass at the event gate. Staff will scan it for instant validation and entry.",
    icon: <ShieldCheck className="w-8 h-8 text-green-400" />
  }
];

const HowItWorks = () => {
  return (
    <div className="min-h-screen pt-28 sm:pt-32 px-4 sm:px-6 pb-16 sm:pb-20 overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16 sm:mb-24">
           <h1 className="text-3xl sm:text-5xl font-black mb-4 sm:mb-6 tracking-tight">How It <span className="text-primary">Works</span></h1>
           <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base font-medium">The simplest and most secure way to manage event registrations and gate entries.</p>
        </div>

        {/* Steps Flow */}
        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-24 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-primary/20 to-transparent -z-10" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center space-y-4 sm:space-y-6"
              >
                <div className="w-16 h-16 sm:w-20 sm:h-20 bg-slate-900 border border-black/5 rounded-2xl sm:rounded-3xl flex items-center justify-center mx-auto shadow-2xl relative">
                   <div className="absolute -top-2.5 -right-2.5 w-7 h-7 sm:w-8 sm:h-8 bg-primary text-white rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold shadow-lg shadow-primary/20">0{i+1}</div>
                   {step.icon}
                </div>
                <div>
                   <h3 className="text-lg sm:text-xl font-bold mb-2 text-slate-900">{step.title}</h3>
                   <p className="text-slate-500 text-xs sm:text-sm leading-relaxed font-medium">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* For Organizers Section */}
        <div className="mt-24 sm:mt-40 bg-white border border-black/5 rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-12 relative overflow-hidden shadow-sm">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 sm:gap-12 items-center">
             <div className="space-y-6 sm:space-y-8">
               <span className="inline-block bg-primary/10 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">For Organizers</span>
               <h2 className="text-3xl sm:text-4xl font-black text-slate-900">Manage like a <span className="text-primary">Pro</span></h2>
               <div className="space-y-4 sm:space-y-6">
                 <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                     <Zap className="text-amber-500 w-5 h-5" />
                   </div>
                   <p className="text-slate-600 text-xs sm:text-sm font-medium">Real-time attendance tracking with sub-second QR validation.</p>
                 </div>
                 <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                     <BarChart className="text-blue-500 w-5 h-5" />
                   </div>
                   <p className="text-slate-600 text-xs sm:text-sm font-medium">Detailed analytics on ticket sales, revenue, and peak entry hours.</p>
                 </div>
               </div>
               <Link 
                 href="/login?role=ORGANIZER" 
                 className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-2xl font-bold transition-all w-full sm:w-auto shadow-lg shadow-primary/20 text-sm cursor-pointer"
               >
                 Launch Your Event <ArrowRight className="w-5 h-5" />
               </Link>
             </div>
             <div className="bg-slate-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 border border-black/5 shadow-2xl animate-float">
                <div className="space-y-4">
                  <div className="h-4 w-3/4 bg-white/10 rounded-full" />
                  <div className="h-4 w-1/2 bg-white/5 rounded-full" />
                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="h-24 bg-primary/20 border border-primary/30 rounded-2xl p-4 flex flex-col justify-end">
                      <p className="text-[10px] sm:text-xs text-slate-300 uppercase font-bold">Total Scans</p>
                      <p className="text-xl sm:text-2xl font-black text-white">1,240</p>
                    </div>
                    <div className="h-24 bg-accent/20 border border-accent/30 rounded-2xl p-4 flex flex-col justify-end">
                      <p className="text-[10px] sm:text-xs text-slate-300 uppercase font-bold">Capacity</p>
                      <p className="text-xl sm:text-2xl font-black text-white">82%</p>
                    </div>
                  </div>
                </div>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorks;
