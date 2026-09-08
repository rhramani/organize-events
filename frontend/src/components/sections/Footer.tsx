"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Mail, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';

const Footer = () => {
  const currentYear = new Date().getFullYear();
  const pathname = usePathname();
  const [newsletterEmail, setNewsletterEmail] = useState('');

  // Hide on dashboard and gate staff scanning portals
  const isPortalRoute = pathname.startsWith('/dashboard') || 
                        pathname.startsWith('/organizer') || 
                        pathname.startsWith('/gate');

  if (isPortalRoute) {
    return null;
  }

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    toast.success('Thank you for subscribing to Eventora updates!');
    setNewsletterEmail('');
  };

  const companyLinks = [
    { label: 'About', href: '/about' },
    { label: 'Resources', href: '/resources' },
    { label: 'Partners', href: '/partners' },
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms & Conditions', href: '/terms' },
  ];

  const organizerLinks = [
    { label: 'Portal Login', href: '/login?role=ORGANIZER' },
    { label: 'Book A Demo', href: '/book-a-demo' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'Event Support', href: '/event-support' },
    { label: 'Ticketing Basics', href: '/ticketing-basics' },
  ];

  return (
    <footer className="bg-slate-900 pt-24 pb-12 overflow-hidden relative">
      {/* Decorative Background Elements matching project theme */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 blur-[140px] rounded-full pointer-events-none" />

      <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 relative z-10">
        
        {/* 4-Column Grid: Brand, Company, Event Organizers, Newsletter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16 mb-20">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link href="/" className="inline-block group">
              <Image
                src="/footerlogo.png"
                alt="Eventora Logo"
                width={300}
                height={215}
                className="h-28 sm:h-32 md:h-36 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              />
            </Link>
            <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
              The high-performance platform for frictionless event registration, encrypted QR passes, and military-grade gate security.
            </p>
          </div>

          {/* Company Column */}
          <div>
            <div className="w-28 sm:w-36 h-1 bg-gradient-to-r from-primary to-[#00c7db] mb-6 rounded-full shadow-sm shadow-[#00c7db]/30" />
            <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-8">
              COMPANY
            </h4>
            <ul className="space-y-4">
              {companyLinks.map((item, i) => (
                <li key={i}>
                  <Link 
                    href={item.href} 
                    className="text-slate-300 hover:text-[#00c7db] text-sm font-bold transition-all flex items-center gap-2 group"
                  >
                    <div className="w-1.5 h-1.5 bg-[#00c7db] rounded-full opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Event Organizers Column */}
          <div>
            <div className="w-28 sm:w-36 h-1 bg-gradient-to-r from-primary to-[#00c7db] mb-6 rounded-full shadow-sm shadow-[#00c7db]/30" />
            <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-8">
              EVENT ORGANIZERS
            </h4>
            <ul className="space-y-4">
              {organizerLinks.map((item, i) => (
                <li key={i}>
                  <Link 
                    href={item.href} 
                    className="text-slate-300 hover:text-[#00c7db] text-sm font-bold transition-all flex items-center gap-2 group"
                  >
                    <div className="w-1.5 h-1.5 bg-[#00c7db] rounded-full opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="space-y-6">
            <div>
              <h4 className="text-white text-xs font-black uppercase tracking-[0.2em] mb-4">
                Newsletter
              </h4>
              <p className="text-slate-300 text-sm font-medium">
                Get exclusive access to pre-sale tickets, feature updates, and event tech summits.
              </p>
            </div>
            
            <form onSubmit={handleSubscribe} className="relative group">
              <input 
                type="email" 
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="abc@gmail.com"
                className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] py-4 pl-6 pr-14 text-base sm:text-sm font-bold text-white outline-none focus:border-[#00c7db]/50 transition-all placeholder:text-slate-400"
              />
              <button 
                type="submit"
                aria-label="Subscribe to newsletter"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg shadow-primary/20 hover:bg-primary-hover active:scale-95 transition-all cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.25em]">
            © {currentYear} EVENTORA SYSTEMS INC. ALL RIGHTS RESERVED.
          </p>
          <div className="flex flex-wrap sm:flex-nowrap gap-4 sm:gap-8 items-center justify-center">
            <Link href="/privacy" className="text-slate-400 hover:text-[#00c7db] text-[10px] font-black uppercase tracking-[0.15em] transition-colors">
              Privacy Policy
            </Link>
            <div className="hidden sm:block w-1 h-1 bg-white/20 rounded-full" />
            <Link href="/terms" className="text-slate-400 hover:text-[#00c7db] text-[10px] font-black uppercase tracking-[0.15em] transition-colors">
              Terms & Conditions
            </Link>
            <div className="hidden sm:block w-1 h-1 bg-white/20 rounded-full" />
            <div className="flex items-center gap-2.5 text-slate-300 text-[10px] font-black uppercase tracking-[0.15em]">
              <Mail className="w-3.5 h-3.5 text-[#00c7db] shrink-0" /> kurminfotech1@gmail.com
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
