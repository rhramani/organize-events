"use client";
import React, { useEffect, useState } from 'react';
import Hero from "@/components/sections/Hero";
import Footer from "@/components/sections/Footer";
import axios from 'axios';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, Play, CheckCircle2, ChevronDown, HelpCircle, Shield, Zap, Globe } from 'lucide-react';

const PARTNERS = [
  { name: 'Microsoft', logo: '/logos/microsoft.svg' },
  { name: 'Google', logo: '/logos/google.svg' },
  { name: 'Amazon', logo: '/logos/amazon.svg' },
  { name: 'Spotify', logo: '/logos/spotify.svg' },
  { name: 'Nvidia', logo: '/logos/nvidia.svg' },
  { name: 'Meta', logo: '/logos/meta.svg' }
];

const FAQS = [
  {
    question: "How do I create an organizer account?",
    answer: "Simply click on the 'Host Your Event' button in the menu or CTA section. Choose 'Organizer' role, provide your business details, and verify your email to get started instantly."
  },
  {
    question: "What ticketing features are supported?",
    answer: "We support free and paid tickets, multiple ticket tiers, custom capacity limits, and automatic QR code generation for every attendee."
  },
  {
    question: "Is the QR scanning system real-time?",
    answer: "Yes, our gate scanner is built with ultra-low latency technology. Every scan is synced instantly across all your entry points, preventing any duplicate entries."
  },
  {
    question: "Can I manage staff for my events?",
    answer: "Absolutely. You can add staff members to specific events and grant them scanning permissions without sharing your administrative credentials."
  }
];

export default function Home() {
  const [events, setEvents] = useState<any[]>([]);
  const [globalStats, setGlobalStats] = useState<any>({ 
    entrancesToday: 0,
    sponsors: [],
    features: [],
    hero: { badge: '', title: '', description: '' }
  });
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact Form State
  const [contactForm, setContactForm] = useState({ name: '', email: '', mobile: '', message: '' });
  const [contactStatus, setContactStatus] = useState({ loading: false, success: false, error: '' });

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.name || !contactForm.email || !contactForm.message) {
      setContactStatus({ loading: false, success: false, error: 'Please fill in all required fields.' });
      return;
    }
    setContactStatus({ loading: true, success: false, error: '' });
    try {
      await axios.post('http://localhost:5000/api/contact', contactForm);
      setContactStatus({ loading: false, success: true, error: '' });
      setContactForm({ name: '', email: '', mobile: '', message: '' });
      setTimeout(() => setContactStatus(prev => ({ ...prev, success: false })), 6000);
    } catch (err: any) {
      setContactStatus({ loading: false, success: false, error: err?.response?.data?.message || 'Failed to send message. Backend might be offline.' });
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [eventsRes, statsRes] = await Promise.all([
          axios.get('http://localhost:5000/api/events'),
          axios.get('http://localhost:5000/api/stats/global')
        ]);
        setEvents(eventsRes.data.events || eventsRes.data);
        setGlobalStats(statsRes.data);
      } catch (error) {
        console.warn('API Error: Backend might be offline. Using fallback states.');
        // Fallback for demo
        setGlobalStats({
          entrancesToday: 840,
          sponsors: ['Microsoft', 'Google', 'Amazon', 'Spotify', 'Nvidia', 'Meta'],
          features: [
            { title: "Smart Gate Tracking", desc: "Monitor entry flow across multiple entrances in real-time with zero latency." },
            { title: "Secure Passports", desc: "Signed JWT-based QR codes prevent fraud and duplicate entries effortlessly." },
            { title: "Dynamic Branding", desc: "Customizable interfaces that adapt to your event's unique visual identity." }
          ],
          hero: {
            badge: "Next Generation Event Management",
            title: "Simplify Your Event Experience",
            description: "The all-in-one platform for registration, secure QR ticketing, and real-time gate validation. Built for scale, designed for excellence."
          }
        });

        // Fallback Events
        setEvents([
          {
            _id: 'fallback-1',
            title: 'Global Tech Summit 2024',
            description: 'Join the world\'s leading innovators for a three-day journey into the future of technology, AI, and sustainable energy.',
            dateTime: new Date(Date.now() + 86400000 * 10).toISOString(),
            venue: 'Silicon Valley Convention Center',
            bannerUrl: 'https://images.unsplash.com/photo-1540575861501-7ad0582373f3?q=80&w=2070&auto=format&fit=crop',
            ticketsBreakdown: [{ category: 'Tech Pass', price: 2999 }]
          },
          {
            _id: 'fallback-2',
            title: 'Neon Nights Music Festival',
            description: 'Experience an unforgettable night of electronic music, immersive art installations, and breathtaking laser shows.',
            dateTime: new Date(Date.now() + 86400000 * 15).toISOString(),
            venue: 'Underground Arena, London',
            bannerUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?q=80&w=2070&auto=format&fit=crop',
            ticketsBreakdown: [{ category: 'GA Pass', price: 1499 }]
          },
          {
            _id: 'fallback-3',
            title: 'Modern Art Expo',
            description: 'A curated collection of contemporary masterpieces from rising stars and established legends in the art world.',
            dateTime: new Date(Date.now() + 86400000 * 20).toISOString(),
            venue: 'The Grand Gallery, Paris',
            bannerUrl: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?q=80&w=2070&auto=format&fit=crop',
            ticketsBreakdown: [{ category: 'Entry Pass', price: 499 }]
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Hero data={globalStats.hero} />
      
      {/* Dynamic Trust Marquee */}
      <div className="bg-slate-900 py-10 border-y border-white/5 overflow-hidden">
        <div className="flex whitespace-nowrap gap-20 animate-scroll">
          {[...PARTNERS, ...PARTNERS].map((partner, i) => (
            <div key={i} className="flex items-center gap-4 group cursor-default">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center font-black text-white/40 group-hover:text-primary group-hover:bg-primary/20 transition-all uppercase text-[10px]">EP</div>
              <span className="text-white/20 font-black uppercase tracking-[0.4em] group-hover:text-white/60 transition-colors">{partner.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Events Section */}
      <section id="events" className="max-w-7xl mx-auto px-6 py-32 scroll-mt-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-4">
          <div>
            <h2 className="text-3xl md:text-5xl font-black text-foreground tracking-tight">Upcoming <span className="text-primary">Experiences</span></h2>
            <p className="text-foreground/60 font-medium mt-4 max-w-lg">Discover and join the most anticipated events happening now in your city.</p>
          </div>
          <Link href="/events" className="bg-primary/5 border border-primary/10 text-primary px-8 py-4 rounded-2xl font-black hover:bg-primary hover:text-white transition-all flex items-center gap-2 group text-xs uppercase tracking-widest shadow-xl shadow-primary/5">
            Explore All Events <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {events.length > 0 ? events.slice(0, 3).map((event, index) => (
            <div key={event._id} className="bg-white border border-black/5 rounded-[3rem] overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 flex flex-col hover:-translate-y-2">
              <div className="h-72 bg-slate-100 relative overflow-hidden">
                 <img 
                   src={event.bannerUrl || (index % 3 === 0 ? '/concert.png' : index % 3 === 1 ? '/tech.png' : '/art.png')} 
                   alt={event.title}
                   className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent z-10" />
                 <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2">
                   <span className="bg-primary text-white text-[9px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-lg shadow-primary/20 border border-white/10">
                     {event.ticketsBreakdown?.[0]?.category || event.tickets?.[0]?.category || 'Official Event'}
                   </span>
                   {(event.price || event.ticketsBreakdown?.[0]?.price) && (
                     <span className="bg-white/20 backdrop-blur-md text-white text-[9px] font-black px-2.5 py-1.5 rounded-lg border border-white/10">
                       ₹{event.price || event.ticketsBreakdown?.[0]?.price}
                     </span>
                   )}
                 </div>
              </div>
              <div className="p-10 flex-1 flex flex-col">
                <h3 title={event.title} className="text-2xl font-black mb-3 text-foreground group-hover:text-primary transition-colors line-clamp-1 tracking-tight">{event.title}</h3>
                <p title={event.description} className="text-foreground/60 text-sm mb-10 line-clamp-2 font-medium leading-relaxed">{event.description}</p>
                <div className="flex items-center justify-between mt-auto pt-8 border-t border-slate-50">
                  <div className="space-y-2">
                    <p className="text-foreground font-black text-xs flex items-center gap-2.5">
                       <Calendar className="w-4 h-4 text-primary" />
                       {new Date(event.dateTime).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}
                    </p>
                    <p className="text-slate-400 font-bold text-[10px] flex items-center gap-2.5 uppercase tracking-wider">
                       <MapPin className="w-4 h-4 text-primary" />
                       <span title={event.venue || event.location || "Digital Arena, NYC"} className="line-clamp-1">{event.venue || event.location || "Digital Arena, NYC"}</span>
                    </p>
                  </div>
                  <Link 
                    href={`/events/${event._id}/register`}
                    className="bg-slate-900 hover:bg-primary text-white px-7 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl hover:shadow-primary/30"
                  >
                    Get Pass
                  </Link>
                </div>
              </div>
            </div>
          )) : !loading ? (
            <div className="col-span-full py-20 text-center bg-white border border-dashed border-slate-200 rounded-[3rem]">
               <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No events live right now. Check back soon!</p>
            </div>
          ) : (
            <div className="col-span-full py-20 text-center">
               <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          )}
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-slate-50/50 py-32 border-y border-black/5">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h2 className="text-4xl md:text-6xl font-black text-foreground mb-6 tracking-tight">The <span className="text-primary">Easiest</span> Way to Attend</h2>
            <p className="text-foreground/60 text-lg font-medium">Getting into your favorite event has never been smoother. One-click registration, instant digital passes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            <div className="hidden lg:block absolute top-1/2 left-[20%] right-[20%] h-px bg-dashed border-t-2 border-primary/10 -translate-y-1/2 z-0" />
            
            {[
              { title: "Select Event", desc: "Choose from our curated list of exclusive events and summits.", icon: Globe },
              { title: "Get Digital Pass", desc: "Secure your entry with a single click. Your pass is encrypted for safety.", icon: Shield },
              { title: "Arrive & Scan", desc: "Show your pass at the gate for lightning-fast verification.", icon: Zap }
            ].map((step, i) => (
              <div key={i} className="relative z-10 bg-white p-10 rounded-[3rem] border border-black/5 hover:border-primary/20 transition-all hover:shadow-2xl hover:shadow-primary/5 group text-center">
                <div className="w-20 h-20 bg-primary/5 rounded-[2rem] flex items-center justify-center text-primary mx-auto mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500 group-hover:rotate-6">
                  <step.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black mb-4 text-foreground">{step.title}</h3>
                <p className="text-foreground/60 font-medium leading-relaxed">{step.desc}</p>
                <div className="mt-8 flex items-center justify-center gap-2">
                  {[1, 2, 3].map(dot => (
                    <div key={dot} className={`h-1.5 rounded-full bg-primary/20 ${dot === i + 1 ? 'w-6 bg-primary' : 'w-1.5'}`} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Mission Section */}
      <section className="py-32 bg-white relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="aspect-square bg-slate-100 rounded-[4rem] overflow-hidden rotate-3 hover:rotate-0 transition-transform duration-700 shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop" 
                  alt="Our Mission" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-10 -right-10 bg-primary p-10 rounded-[3rem] text-white shadow-2xl -rotate-6">
                <h4 className="text-4xl font-black mb-1">500+</h4>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Global Partners</p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-full border border-accent/20">
                <Globe className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Our Global Mission</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-foreground tracking-tight leading-[1.1]">
                Democratizing <span className="text-primary">Event</span> Infrastructure
              </h2>
              <p className="text-foreground/60 text-lg font-medium leading-relaxed">
                We believe that every event, regardless of size, deserves world-class security and a premium attendee experience. Our mission is to provide organizers with the tools they need to connect people in the real world, safely and seamlessly.
              </p>
              <div className="grid grid-cols-2 gap-8 pt-4">
                <div>
                   <h4 className="text-xl font-black text-foreground mb-2">Zero Latency</h4>
                   <p className="text-xs text-foreground/60 font-bold leading-relaxed">Real-time sync across thousands of devices simultaneously.</p>
                </div>
                <div>
                   <h4 className="text-xl font-black text-foreground mb-2">Military Grade</h4>
                   <p className="text-xs text-foreground/60 font-bold leading-relaxed">JWT-signed tickets that are impossible to counterfeit.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 bg-slate-900 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-24">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">Trusted by <span className="text-primary">Innovators</span></h2>
            <p className="text-white/40 text-lg font-medium">Don't just take our word for it. Hear from the organizers who use EventPass to power their global summits.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                name: "Sarah Jenkins", 
                role: "Lead Organizer, TechConnect", 
                quote: "The real-time gate scanner is a game changer. We handled 5,000 attendees with zero lines at the entrance. Absolutely flawless.",
                img: "https://i.pravatar.cc/150?u=sarah"
              },
              { 
                name: "Marcus Thorne", 
                role: "Director, Global Beats", 
                quote: "The branding flexibility allowed us to keep our festival's unique aesthetic while using a rock-solid ticketing backend.",
                img: "https://i.pravatar.cc/150?u=marcus"
              },
              { 
                name: "Elena Rodriguez", 
                role: "Founder, ArtPulse NYC", 
                quote: "The dashboard gives us analytics we actually use. We saw our peak entrance times and optimized our staff accordingly.",
                img: "https://i.pravatar.cc/150?u=elena"
              }
            ].map((review, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-10 rounded-[3rem] hover:bg-white/10 transition-all duration-500 group">
                <div className="flex gap-1 mb-8">
                  {[1,2,3,4,5].map(star => <CheckCircle2 key={star} className="w-4 h-4 text-primary fill-primary/20" />)}
                </div>
                <p className="text-white/80 text-lg font-medium leading-relaxed mb-10 italic">"{review.quote}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary/20">
                    <img src={review.img} alt={review.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                  </div>
                  <div>
                    <h4 className="text-white font-black">{review.name}</h4>
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest">{review.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Host / Organizer CTA Section */}
      <section className="bg-white py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="bg-slate-900 border border-white/10 rounded-[4rem] p-12 md:p-20 flex flex-col lg:flex-row items-center gap-16 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
            
            <div className="flex-1 space-y-8 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/20 text-primary rounded-full border border-primary/20">
                <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest">Organizer Portal</span>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Want to <span className="text-primary">Host</span> Your Own Event?
              </h2>
              <p className="text-white/60 text-lg font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Join thousands of organizers who use EventPass to power their registrations, ticketing, and gate security. Create your account today and launch your first event in minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-4">
                <Link 
                  href="/login?role=ORGANIZER" 
                  className="bg-primary hover:bg-primary-hover text-white px-10 py-5 rounded-[2rem] font-black text-sm transition-all shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3"
                >
                  Create Organizer Account <ArrowRight className="w-4 h-4" />
                </Link>
                <div className="flex -space-x-3 items-center">
                   {[1,2,3,4].map(i => (
                     <div key={i} className="w-10 h-10 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="User" className="w-full h-full object-cover grayscale" />
                     </div>
                   ))}
                   <span className="pl-6 text-white/40 text-[10px] font-black uppercase tracking-widest">Trusted by 500+ Hosts</span>
                </div>
              </div>
            </div>
            <div className="lg:w-1/3 w-full relative z-10">
               <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-[3rem] p-10 space-y-6 relative group overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                     <Play className="w-20 h-20 text-white fill-white" />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-primary uppercase tracking-widest">Step 01</p>
                     <h4 className="text-xl font-black text-white">Create Account</h4>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-primary uppercase tracking-widest">Step 02</p>
                     <h4 className="text-xl font-black text-white">Set Up Event</h4>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-primary uppercase tracking-widest">Step 03</p>
                     <h4 className="text-xl font-black text-white">Go Live & Sell</h4>
                  </div>
                  <div className="pt-4">
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: '100%' }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="h-full bg-primary"
                        />
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 max-w-4xl mx-auto px-6">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black text-foreground mb-6 tracking-tight flex items-center justify-center gap-4">
            <HelpCircle className="w-10 h-10 text-primary" /> Frequently Asked <span className="text-primary">Questions</span>
          </h2>
          <p className="text-foreground/60 text-lg font-medium">Everything you need to know about the platform.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white border border-black/5 rounded-[2rem] overflow-hidden transition-all hover:border-primary/20">
              <button 
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full p-8 text-left flex items-center justify-between group cursor-pointer"
              >
                <span className="text-lg font-black text-foreground group-hover:text-primary transition-colors">{faq.question}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform duration-300 ${openFaq === i ? 'rotate-180 text-primary' : ''}`} />
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-8 pb-8 text-foreground/60 font-medium leading-relaxed">
                      {faq.answer}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* Solutions / Why Choose Us */}
      <section id="solutions" className="max-w-7xl mx-auto px-6 pb-32 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-24">
          <h2 className="text-4xl md:text-6xl font-black text-foreground mb-6 tracking-tight">Designed for <span className="text-primary">Success</span></h2>
          <p className="text-foreground/60 text-lg font-medium">Whether it's a local meetup or a global summit, EventPass provides the premium infrastructure you need.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="space-y-12">
             {globalStats.features?.map((item: any, i: number) => (
               <div key={i} className="flex gap-8 group">
                 <div className="flex-shrink-0 w-16 h-16 bg-primary/5 border border-primary/10 rounded-[1.5rem] flex items-center justify-center font-black text-primary text-xl transition-all group-hover:bg-primary group-hover:text-white group-hover:rotate-6">0{i+1}</div>
                 <div>
                    <h3 className="text-2xl font-black mb-3 text-foreground">{item.title}</h3>
                    <p className="text-foreground/60 font-medium leading-relaxed">{item.desc}</p>
                 </div>
               </div>
             ))}
          </div>
          <div className="bg-white border border-black/5 p-8 md:p-10 rounded-[3rem] relative shadow-2xl shadow-black/5 flex flex-col justify-between">
             <div>
               <div className="mb-6">
                 <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] block mb-1">24/7 Support</span>
                 <h3 className="text-3xl font-black text-foreground">Get in <span className="text-primary">Touch</span></h3>
                 <p className="text-xs text-foreground/60 font-medium mt-1">Have questions about hosting your event or platform access? Drop us a note below.</p>
               </div>

               {contactStatus.success ? (
                 <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-6 rounded-2xl text-center my-8">
                   <p className="font-black text-sm">Message Sent Successfully!</p>
                   <p className="text-xs mt-1 font-medium opacity-90">Our support team has received your inquiry and will respond shortly.</p>
                 </div>
               ) : (
                 <form onSubmit={handleContactSubmit} className="space-y-4">
                   <div>
                     <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Your Full Name *</label>
                     <input 
                       type="text" 
                       required
                       placeholder="Jane Doe" 
                       value={contactForm.name}
                       onChange={e => setContactForm({ ...contactForm, name: e.target.value })}
                       className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
                     />
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Email Address *</label>
                       <input 
                         type="email" 
                         required
                         placeholder="jane@company.com" 
                         value={contactForm.email}
                         onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                         className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
                       />
                     </div>
                     <div>
                       <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Mobile Number</label>
                       <input 
                         type="tel" 
                         placeholder="+1 (555) 000-0000" 
                         value={contactForm.mobile}
                         onChange={e => setContactForm({ ...contactForm, mobile: e.target.value })}
                         className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
                       />
                     </div>
                   </div>

                   <div>
                     <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Your Message *</label>
                     <textarea 
                       required
                       rows={3}
                       placeholder="Tell us about your event needs or questions..." 
                       value={contactForm.message}
                       onChange={e => setContactForm({ ...contactForm, message: e.target.value })}
                       className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-medium focus:outline-none focus:border-primary transition-colors resize-none text-foreground"
                     />
                   </div>

                   {contactStatus.error && (
                     <p className="text-red-500 font-bold text-[11px] bg-red-50 p-2 rounded-lg text-center border border-red-100">{contactStatus.error}</p>
                   )}

                   <button 
                     type="submit" 
                     disabled={contactStatus.loading}
                     className="w-full bg-primary hover:bg-primary-hover text-white py-3.5 rounded-xl font-black text-xs transition-all shadow-lg shadow-primary/20 disabled:opacity-50 flex items-center justify-center gap-2 mt-2 cursor-pointer"
                   >
                     {contactStatus.loading ? (
                       <>
                         <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                         Sending Message...
                       </>
                     ) : (
                       "Send Message"
                     )}
                   </button>
                 </form>
               )}
             </div>

             <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-slate-400 text-[10px] font-bold">
               <span>Secured Connection</span>
               <span className="text-primary tracking-widest uppercase font-black">Online Relay</span>
             </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
