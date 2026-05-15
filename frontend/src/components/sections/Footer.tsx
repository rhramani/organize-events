"use client";
import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { X, Instagram, Linkedin, Github, Mail, MapPin, Phone, ArrowRight } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-900 pt-24 pb-12 overflow-hidden relative">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
          {/* Brand Column */}
          <div className="space-y-8">
            <Link href="/" className="inline-block group">
              <h2 className="text-3xl font-black text-white tracking-tighter">
                Event<span className="text-primary group-hover:text-primary-hover transition-colors">Pass</span>
              </h2>
            </Link>
            <p className="text-white/40 text-sm font-medium leading-relaxed">
              The next generation event infrastructure. We empower organizers to create, manage, and scale their events with military-grade security and a premium user experience.
            </p>
            <div className="flex gap-4">
              {[X, Instagram, Linkedin, Github].map((Icon, i) => (
                <Link key={i} href="#" className="w-10 h-10 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-white/60 hover:text-primary hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Icon className="w-4 h-4" />
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-8">Platform</h4>
            <ul className="space-y-4">
              {['Explore Events', 'Hosting Portal', 'Gate Security', 'API Documentation'].map((item, i) => (
                <li key={i}>
                  <Link href="#" className="text-white/40 hover:text-primary text-sm font-bold transition-all flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-8">Resources</h4>
            <ul className="space-y-4">
              {['Help Center', 'Safety & Trust', 'Privacy Policy', 'Terms of Service'].map((item, i) => (
                <li key={i}>
                  <Link href="#" className="text-white/40 hover:text-primary text-sm font-bold transition-all flex items-center gap-2 group">
                    <div className="w-1.5 h-1.5 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="space-y-8">
            <div>
              <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-4">Newsletter</h4>
              <p className="text-white/40 text-sm font-medium">Get exclusive access to pre-sale tickets and upcoming summits.</p>
            </div>
            <div className="relative group">
              <input 
                type="email" 
                placeholder="email@example.com"
                className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] py-4 pl-6 pr-14 text-sm font-bold text-white outline-none focus:border-primary/40 transition-all placeholder:text-white/20"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 hover:bg-primary-hover active:scale-95 transition-all">
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8">
          <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.3em]">
            © {currentYear} EVENTPASS SYSTEMS INC. ALL RIGHTS RESERVED.
          </p>
          <div className="flex gap-8 items-center">
            <div className="flex items-center gap-3 text-white/20 text-[10px] font-black uppercase tracking-[0.2em]">
              <MapPin className="w-3.5 h-3.5 text-primary" /> Global HQ, Bengaluru
            </div>
            <div className="w-1 h-1 bg-white/10 rounded-full" />
            <div className="flex items-center gap-3 text-white/20 text-[10px] font-black uppercase tracking-[0.2em]">
              <Mail className="w-3.5 h-3.5 text-primary" /> support@eventpass.com
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
