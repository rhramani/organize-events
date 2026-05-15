"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Zap, BarChart3, LayoutDashboard } from 'lucide-react';
import Link from 'next/link';
import { secureGetItem } from '@/utils/secureStorage';

const Hero = ({ data }: { data?: any }) => {
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const storedUser = secureGetItem('user');
    if (storedUser) setUser(storedUser);
  }, []);

  const getDashboardLink = () => {
    if (!user) return '/login';
    if (user.role === 'SUPER_ADMIN') return '/dashboard';
    if (user.role === 'ORGANIZER') return '/organizer/dashboard';
    if (user.role === 'STAFF') return '/gate';
    return '/dashboard';
  };

  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background Image Pattern */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none -z-10">
        <img src="/hero-pattern.png" className="w-full h-full object-cover" alt="" />
      </div>
      
      {/* Background Orbs */}
      <div className="absolute top-0 -left-20 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 -right-20 w-[500px] h-[500px] bg-accent/5 rounded-full blur-[120px] -z-10" />

      <div className="max-w-7xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black tracking-[0.2em] text-primary uppercase bg-primary/5 rounded-full border border-primary/10 select-none">
            {data?.badge || "Next Generation Event Management"}
          </span>
          <h1 className="text-5xl md:text-8xl font-black mb-8 leading-[1.1] tracking-tight text-foreground">
            {data?.title?.split(' ').slice(0, -2).join(' ')} <br />
            <span className="text-primary">{data?.title?.split(' ').slice(-2).join(' ')}</span>
          </h1>
          <p className="text-lg md:text-xl text-foreground/60 max-w-2xl mx-auto mb-10 leading-relaxed font-medium">
            {data?.description || "The all-in-one platform for registration, secure QR ticketing, and real-time gate validation."}
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-20">
            {user ? (
              <div className="flex flex-wrap justify-center gap-4">
                <Link 
                  href={getDashboardLink()} 
                  className="bg-primary hover:bg-primary-hover text-white px-10 py-5 rounded-xl font-black flex items-center gap-2 transition-all transform hover:scale-105 shadow-xl shadow-primary/20"
                >
                  Go to Dashboard <LayoutDashboard className="w-5 h-5" />
                </Link>
                <Link 
                  href="#events" 
                  className="bg-white hover:bg-slate-50 text-foreground px-10 py-5 rounded-xl font-black transition-all border border-black/10 shadow-sm flex items-center gap-2"
                >
                  Browse Events
                </Link>
              </div>
            ) : (
              <div className="flex flex-wrap justify-center gap-4">
                <Link 
                  href="/login" 
                  className="bg-primary hover:bg-primary-hover text-white px-10 py-5 rounded-xl font-black flex items-center gap-2 transition-all transform hover:scale-105 shadow-xl shadow-primary/20"
                >
                  Get Started <ArrowRight className="w-5 h-5" />
                </Link>
                <Link 
                  href="#solutions" 
                  className="bg-white hover:bg-slate-50 text-foreground px-10 py-5 rounded-xl font-black transition-all border border-black/10 shadow-sm flex items-center gap-2"
                >
                  Learn More
                </Link>
              </div>
            )}
          </div>
          
          {!user && (
            <p className="text-xs text-foreground/40 font-bold uppercase tracking-[0.2em] mb-20">
              Are you an organizer? <Link href="/login?role=ORGANIZER" className="text-primary hover:underline transition-all">Launch your event here &rarr;</Link>
            </p>
          )}
        </motion.div>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
          {[
            { icon: <ShieldCheck className="w-6 h-6 text-primary" />, title: "Secure Ticketing", desc: "Signed JWT-based QR codes prevent fraud and duplicate entries." },
            { icon: <Zap className="w-6 h-6 text-primary" />, title: "Instant Validation", desc: "Fast-scanning gate system with sub-second response times." },
            { icon: <BarChart3 className="w-6 h-6 text-primary" />, title: "Live Analytics", desc: "Real-time attendee tracking and hourly traffic visualization." }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="bg-white border border-black/[0.03] p-10 text-left hover:border-primary/30 transition-all cursor-default rounded-[2.5rem] shadow-sm hover:shadow-xl hover:shadow-primary/5 group"
            >
              <div className="bg-primary/5 w-14 h-14 rounded-2xl flex items-center justify-center mb-8 border border-primary/10 group-hover:scale-110 transition-transform">
                {feature.icon}
              </div>
              <h3 className="text-xl font-black mb-4 text-foreground">{feature.title}</h3>
              <p className="text-foreground/50 text-sm leading-relaxed font-medium">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;
