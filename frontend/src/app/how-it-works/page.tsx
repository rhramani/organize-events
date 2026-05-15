"use client";
import React from 'react';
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
    <div className="min-h-screen pt-32 px-6 pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
           <h1 className="text-5xl font-black mb-6">How It <span className="text-primary">Works</span></h1>
           <p className="text-gray-500 max-w-2xl mx-auto">The simplest and most secure way to manage event registrations and gate entries.</p>
        </div>

        {/* Steps Flow */}
        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden lg:block absolute top-24 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-white/10 to-transparent -z-10" />
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            {steps.map((step, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center space-y-6"
              >
                <div className="w-20 h-20 bg-zinc-900 border border-white/5 rounded-3xl flex items-center justify-center mx-auto shadow-2xl relative">
                   <div className="absolute -top-3 -right-3 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs font-bold shadow-lg shadow-primary/20">0{i+1}</div>
                   {step.icon}
                </div>
                <div>
                   <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                   <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* For Organizers Section */}
        <div className="mt-40 glass-card p-12 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
             <div className="space-y-8">
               <span className="bg-primary/20 text-primary px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest">For Organizers</span>
               <h2 className="text-4xl font-black">Manage like a <span className="text-gradient">Pro</span></h2>
               <div className="space-y-6">
                 <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                     <Zap className="text-yellow-400 w-5 h-5" />
                   </div>
                   <p className="text-gray-400 text-sm">Real-time attendance tracking with sub-second QR validation.</p>
                 </div>
                 <div className="flex gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center flex-shrink-0">
                     <BarChart className="text-blue-400 w-5 h-5" />
                   </div>
                   <p className="text-gray-400 text-sm">Detailed analytics on ticket sales, revenue, and peak entry hours.</p>
                 </div>
               </div>
               <button className="bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-2xl font-bold transition-all flex items-center gap-2">
                 Launch Your Event <ArrowRight className="w-5 h-5" />
               </button>
             </div>
             <div className="bg-black/40 rounded-3xl p-8 border border-white/5 shadow-2xl animate-float">
                <div className="space-y-4">
                  <div className="h-4 w-3/4 bg-white/10 rounded-full" />
                  <div className="h-4 w-1/2 bg-white/5 rounded-full" />
                  <div className="grid grid-cols-2 gap-4 mt-8">
                    <div className="h-24 bg-primary/10 border border-primary/20 rounded-2xl p-4 flex flex-col justify-end">
                      <p className="text-xs text-gray-500 uppercase font-bold">Total Scans</p>
                      <p className="text-2xl font-black">1,240</p>
                    </div>
                    <div className="h-24 bg-accent/10 border border-accent/20 rounded-2xl p-4 flex flex-col justify-end">
                      <p className="text-xs text-gray-500 uppercase font-bold">Capacity</p>
                      <p className="text-2xl font-black">82%</p>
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
