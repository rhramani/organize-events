"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, 
  ArrowRight, 
  Calendar 
} from 'lucide-react';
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
    if (user.role === 'ADMIN') return '/dashboard';
    if (user.role === 'ORGANIZER') return '/organizer/dashboard';
    if (user.role === 'STAFF') return '/gate';
    return '/dashboard';
  };

  const handleScrollToEvents = (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById('events');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.history.pushState(null, '', '#events');
    } else {
      window.location.href = '/#events';
    }
  };

  const rawTitle = (data?.title && data.title.trim()) || "Simplify Your Event Experience";
  const words = rawTitle.split(' ');
  const firstPart = words.length > 2 ? words.slice(0, -2).join(' ') : (words.length > 1 ? words[0] : rawTitle);
  const lastPart = words.length > 2 ? words.slice(-2).join(' ') : (words.length > 1 ? words.slice(1).join(' ') : '');

  return (
    <section className="relative isolate min-h-[660px] lg:min-h-[760px] xl:min-h-[820px] flex items-center pt-28 sm:pt-32 pb-24 sm:pb-32 overflow-hidden w-full bg-slate-950 border-b border-slate-900/40">
      {/* Full Background Live Event Image */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden">
        <img 
          src="/hero-live-event-bg.jpg" 
          alt="Live Tech & Music Arena Event Experience" 
          className="w-full h-full object-cover object-center scale-[1.02]"
        />
        {/* Soft Vignette & Gradient Overlays for rich contrast without any white fog */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/50 to-slate-950/20" />
        <div className="absolute inset-0 bg-slate-950/25" />
        {/* Deep dark bottom edge vignette to keep the arena crowd and stats sharp and clear */}
        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-950/90 to-transparent" />
      </div>

      <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 relative z-10">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Heading, Description, 2 CTA Buttons, Services Chips, Search & Trust Metrics */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 xl:col-span-7 flex flex-col items-start text-left space-y-6 sm:space-y-8"
          >
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-teal-500/20 shadow-lg backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00c7db] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#00c7db]"></span>
              </span>
              <span className="text-xs font-bold tracking-wider text-[#00c7db] uppercase select-none">
                {data?.badge || "All-in-One Event Management Platform & Services"}
              </span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-black text-white tracking-tight leading-[1.08] drop-shadow-sm">
              {firstPart}{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00d2e8] to-[#2dd4bf] block sm:inline">
                {lastPart || "Event Experience"}
              </span>
            </h1>

            {/* Description highlighting what services we provide */}
            <p className="text-base sm:text-lg text-slate-200/90 max-w-2xl font-medium leading-relaxed drop-shadow-sm">
              {data?.description || "The complete event management infrastructure — providing digital QR ticketing, ultra-fast gate check-in, real-time sales analytics, and seamless attendee registration for organizers and guests worldwide."}
            </p>

            {/* 2 CTA Buttons */}
            <div className="flex flex-wrap items-center justify-start gap-4 pt-2 w-full">
              {user ? (
                <>
                  <Link 
                    href={getDashboardLink()} 
                    className="inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-xl font-bold text-base transition-all shadow-xl shadow-primary/40 hover:shadow-primary/60 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer border border-teal-400/20"
                  >
                    <span>Go to Dashboard</span>
                    <LayoutDashboard className="w-5 h-5" />
                  </Link>
                  <Link 
                    href="/#events" 
                    onClick={handleScrollToEvents}
                    className="inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 px-8 py-4 rounded-xl font-bold text-base transition-all shadow-lg hover:border-teal-400/40 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <span>Browse All Events</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </>
              ) : (
                <>
                  <Link 
                    href="/#events" 
                    onClick={handleScrollToEvents}
                    className="inline-flex items-center justify-center gap-2.5 bg-primary hover:bg-primary-hover text-white px-8 py-4 rounded-xl font-bold text-base transition-all shadow-xl shadow-primary/40 hover:shadow-primary/60 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer border border-teal-400/20"
                  >
                    <span>Explore Events</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    href="/login?role=ORGANIZER" 
                    className="inline-flex items-center justify-center gap-2.5 bg-white/10 hover:bg-white/20 text-white backdrop-blur-md border border-white/20 px-8 py-4 rounded-xl font-bold text-base transition-all shadow-lg hover:border-teal-400/40 hover:text-white hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <Calendar className="w-5 h-5 text-[#00c7db]" />
                    <span>Host Your Event</span>
                  </Link>
                </>
              )}
            </div>

          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
