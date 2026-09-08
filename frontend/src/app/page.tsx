"use client";
import React, { useEffect, useState, useMemo } from 'react';
import Hero from "@/components/sections/Hero";
import axios from 'axios';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar, 
  MapPin, 
  ArrowRight, 
  Play, 
  CheckCircle2, 
  ChevronDown, 
  HelpCircle, 
  Shield, 
  Zap, 
  Globe,
  Sparkles,
  Radio,
  History,
  Search,
  X,
  Filter
} from 'lucide-react';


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
    features: [
      { title: "Smart Gate Tracking", desc: "Monitor entry flow across multiple entrances in real-time with zero latency." },
      { title: "Secure Passports", desc: "Signed JWT-based QR codes prevent fraud and duplicate entries effortlessly." },
      { title: "Dynamic Branding", desc: "Customizable interfaces that adapt to your event's unique visual identity." }
    ],
    hero: {
      badge: "All-in-One Event Management Platform & Services",
      title: "Simplify Your Event Experience",
      description: "The complete event management infrastructure — providing digital QR ticketing, ultra-fast gate check-in, real-time sales analytics, and seamless attendee registration for organizers and guests worldwide."
    }
  });
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Event Filter States
  const [statusFilter, setStatusFilter] = useState<'upcoming' | 'ongoing' | 'past' | 'all'>('all');
  const [eventSearch, setEventSearch] = useState<string>('');

  // Helper to determine status: upcoming | ongoing | past
  const getEventStatus = (event: any): 'upcoming' | 'ongoing' | 'past' => {
    const now = new Date();
    let start: Date;
    let end: Date;

    if (event.startDate) {
      const startTime = event.startTime || '00:00';
      start = new Date(`${event.startDate}T${startTime}:00`);
      if (isNaN(start.getTime()) && event.dateTime) {
        start = new Date(event.dateTime);
      }
    } else if (event.dateTime) {
      start = new Date(event.dateTime);
    } else {
      start = new Date();
    }

    if (event.startDate && event.endTime) {
      end = new Date(`${event.startDate}T${event.endTime}:00`);
      if (isNaN(end.getTime())) {
        end = new Date(start.getTime() + 5 * 60 * 60 * 1000);
      }
    } else {
      end = new Date(start.getTime() + 5 * 60 * 60 * 1000);
    }

    const todayStr = now.toISOString().slice(0, 10);
    const eventDateStr = event.startDate || (start ? start.toISOString().slice(0, 10) : '');

    if (eventDateStr === todayStr) {
      if (now <= end || now.getTime() < new Date(`${todayStr}T23:59:59`).getTime()) {
        return 'ongoing';
      }
    }

    if (now >= start && now <= end) {
      return 'ongoing';
    }

    if (start > now) {
      return 'upcoming';
    }

    return 'past';
  };

  // Status counts calculation
  const statusCounts = useMemo(() => {
    const counts = { all: events.length, upcoming: 0, ongoing: 0, past: 0 };
    events.forEach(e => {
      const s = getEventStatus(e);
      counts[s] = (counts[s] || 0) + 1;
    });
    return counts;
  }, [events]);

  // Filtered events calculation
  const filteredEvents = useMemo(() => {
    const list = events.filter(e => {
      // 1. Status Filter
      if (statusFilter !== 'all') {
        const s = getEventStatus(e);
        if (s !== statusFilter) return false;
      }

      // 2. Search Filter
      if (eventSearch.trim()) {
        const query = eventSearch.toLowerCase().trim();
        const titleMatch = (e.title || '').toLowerCase().includes(query);
        const venueMatch = (e.venue || e.location || '').toLowerCase().includes(query);
        const cityMatch = (e.city || '').toLowerCase().includes(query);
        if (!titleMatch && !venueMatch && !cityMatch) return false;
      }

      return true;
    });

    // Priority sort: Ongoing (0) -> Upcoming (1) -> Past (2)
    return [...list].sort((a, b) => {
      const order = { ongoing: 0, upcoming: 1, past: 2 };
      const sA = getEventStatus(a);
      const sB = getEventStatus(b);
      if (order[sA] !== order[sB]) {
        return order[sA] - order[sB];
      }
      return new Date(b.dateTime || 0).getTime() - new Date(a.dateTime || 0).getTime();
    });
  }, [events, statusFilter, eventSearch]);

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
        console.warn('API Error: Backend might be offline.');
        setGlobalStats({
          entrancesToday: 0,
          totalEvents: 0,
          totalUsers: 0,
          totalRegistrations: 0,
          sponsors: [],
          features: [
            { title: "Smart Gate Tracking", desc: "Monitor entry flow across multiple entrances in real-time with zero latency." },
            { title: "Secure Passports", desc: "Signed JWT-based QR codes prevent fraud and duplicate entries effortlessly." },
            { title: "Dynamic Branding", desc: "Customizable interfaces that adapt to your event's unique visual identity." }
          ],
          hero: {
            badge: "All-in-One Event Management Platform & Services",
            title: "Simplify Your Event Experience",
            description: "The complete event management infrastructure — providing digital QR ticketing, ultra-fast gate check-in, real-time sales analytics, and seamless attendee registration for organizers and guests worldwide."
          }
        });
        setEvents([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <Hero data={globalStats.hero} />
      

      {/* Featured Events Section with Filters */}
      <section id="events" className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 py-16 sm:py-24 scroll-mt-24">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs font-bold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Event Discovery</span>
            </div>
            <h2 className="text-3xl md:text-5xl font-black text-foreground tracking-tight">
              {statusFilter === 'upcoming' && <>Upcoming <span className="text-primary">Experiences</span></>}
              {statusFilter === 'ongoing' && <>Happening Now <span className="text-emerald-600">(Live Events)</span></>}
              {statusFilter === 'past' && <>Past <span className="text-slate-600">Events Archive</span></>}
              {statusFilter === 'all' && <>All <span className="text-primary">Events & Experiences</span></>}
            </h2>
            <p className="text-foreground/60 font-medium mt-3 max-w-xl text-sm sm:text-base">
              Explore curated summits, live concerts, and exclusive cultural festivals happening in your city.
            </p>
          </div>
          
          <Link 
            href="/events" 
            className="self-start md:self-auto bg-primary/5 border border-primary/15 text-primary hover:bg-primary hover:text-white px-7 py-3.5 rounded-2xl font-black transition-all flex items-center gap-2 group text-xs uppercase tracking-widest shadow-sm"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 mb-10 shadow-xs space-y-4">
          
          {/* Row 1: Primary Timeline Filter Tabs (All / Upcoming / Ongoing / Past) & Search */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            
            {/* Timeline Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 p-1.5 bg-slate-100/90 rounded-2xl">
              {[
                { id: 'all', label: 'All Events', count: statusCounts.all, icon: Sparkles },
                { id: 'ongoing', label: 'Ongoing', count: statusCounts.ongoing, icon: Radio, isLive: true },
                { id: 'upcoming', label: 'Upcoming', count: statusCounts.upcoming, icon: Calendar },
                { id: 'past', label: 'Past', count: statusCounts.past, icon: History },
              ].map((tab) => {
                const isActive = statusFilter === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setStatusFilter(tab.id as any)}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer select-none ${
                      isActive
                        ? 'bg-primary text-white shadow-md shadow-primary/25'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                    }`}
                  >
                    {tab.isLive && (
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className={`relative inline-flex rounded-full h-2 w-2 ${isActive ? 'bg-emerald-300' : 'bg-emerald-500'}`}></span>
                      </span>
                    )}
                    {!tab.isLive && <Icon className="w-3.5 h-3.5 shrink-0" />}
                    <span>{tab.label}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      isActive ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Real-Time Search Bar */}
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                value={eventSearch}
                onChange={(e) => setEventSearch(e.target.value)}
                placeholder="Search by title, venue, city..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-8 py-2.5 text-xs sm:text-sm font-semibold text-foreground placeholder-slate-400 focus:outline-none focus:bg-white focus:border-primary/50 transition-all"
              />
              {eventSearch && (
                <button 
                  onClick={() => setEventSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

          </div>

        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {loading ? (
            <div className="col-span-full py-20 text-center">
              <div className="w-14 h-14 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : filteredEvents.length > 0 ? (
            filteredEvents.slice(0, 3).map((event) => {
              const status = getEventStatus(event);
              return (
                <div key={event._id} className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 flex flex-col hover:-translate-y-1.5 shadow-sm">
                  <div className="aspect-[16/10] w-full bg-slate-100 relative overflow-hidden">
                     <img 
                       src={event.bannerUrl || '/concert.png'} 
                       alt={event.title}
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/20 to-transparent z-10" />
                     
                     {/* Top Floating Status & Category Badges */}
                     <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 flex-wrap">
                       {/* Timeline Status Badge */}
                       {status === 'ongoing' && (
                         <span className="bg-emerald-600/95 backdrop-blur-md text-white text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                           <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                           <span className="w-1.5 h-1.5 rounded-full bg-white" />
                           LIVE NOW
                         </span>
                       )}
                       {status === 'upcoming' && (
                         <span className="bg-primary/95 backdrop-blur-md text-white text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-wider flex items-center gap-1.5 shadow-md">
                           <Calendar className="w-3 h-3 text-cyan-300" />
                           UPCOMING
                         </span>
                       )}
                       {status === 'past' && (
                         <span className="bg-slate-800/95 backdrop-blur-md text-slate-200 text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-wider shadow-md">
                           PAST EVENT
                         </span>
                       )}

                       {/* Category Badge */}
                       <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1.5 rounded-xl uppercase tracking-wider border border-white/10 shadow-md">
                         {event.category || event.ticketsBreakdown?.[0]?.category || event.tickets?.[0]?.category || 'Official Event'}
                       </span>
                     </div>

                     {/* Price Badge */}
                     <div className="absolute top-3.5 right-3.5 z-20">
                       <span className={`backdrop-blur-md text-[11px] font-black px-3 py-1.5 rounded-xl shadow-md border ${
                         event.isFree 
                           ? 'bg-emerald-500/90 text-white border-emerald-400/30' 
                           : 'bg-white/95 text-slate-900 border-white/20'
                       }`}>
                         {event.isFree ? 'FREE' : `₹${event.price || event.ticketsBreakdown?.[0]?.price || event.tickets?.[0]?.price || 0}`}
                       </span>
                     </div>
                  </div>

                  <div className="p-6 sm:p-7 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 title={event.title} className="text-lg sm:text-xl font-black mb-2 text-foreground group-hover:text-primary transition-colors line-clamp-2 tracking-tight leading-snug min-h-[3.25rem]">
                        {event.title}
                      </h3>
                      <p title={event.description} className="text-foreground/60 text-xs sm:text-sm mb-6 line-clamp-2 font-medium leading-relaxed min-h-[2.5rem]">
                        {event.description || "Join us for this scheduled event. Secure your access pass today."}
                      </p>
                    </div>

                    <div className="pt-5 border-t border-slate-100 mt-auto flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <p className="text-foreground font-black text-xs flex items-center gap-2">
                           <Calendar className="w-3.5 h-3.5 text-primary shrink-0" />
                           <span className="truncate">{new Date(event.dateTime).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })}</span>
                        </p>
                        <p className="text-slate-400 font-bold text-[11px] flex items-center gap-2 uppercase tracking-wide">
                           <MapPin className="w-3.5 h-3.5 text-primary shrink-0" />
                           <span title={event.venue || event.location || "Venue TBD"} className="truncate">{event.venue || event.location || "Venue TBD"}</span>
                        </p>
                      </div>

                      {status === 'past' ? (
                        <span className="shrink-0 whitespace-nowrap bg-slate-100 text-slate-400 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border border-slate-200 select-none">
                          Ended
                        </span>
                      ) : (
                        <Link 
                          href={`/events/${event._id}/register`}
                          className={`shrink-0 whitespace-nowrap text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all active:scale-95 cursor-pointer flex items-center gap-1.5 shadow-md ${
                            status === 'ongoing'
                              ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/25 animate-pulse'
                              : 'bg-primary hover:bg-primary-hover shadow-primary/20 hover:shadow-primary/30'
                          }`}
                        >
                          <span>{status === 'ongoing' ? 'Join Live' : 'Get Pass'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full py-16 px-6 text-center bg-white border border-dashed border-slate-200 rounded-[2.5rem] space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto">
                <Filter className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-black text-slate-800">No events found for this filter</h4>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                There are currently no events matching your selected criteria. Try switching tabs or resetting the filters.
              </p>
              <button
                onClick={() => {
                  setStatusFilter('all');
                  setEventSearch('');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold text-xs uppercase tracking-wider shadow-md hover:bg-primary-hover transition-all cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </div>

        {/* View All on Explore Events Page CTA */}
        {filteredEvents.length > 3 && (
          <div className="mt-12 text-center">
            <Link 
              href="/events" 
              className="inline-flex items-center gap-2.5 px-8 py-4 bg-primary text-white hover:bg-primary-hover font-black rounded-2xl shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all text-xs sm:text-sm uppercase tracking-wider group cursor-pointer"
            >
              <span>Explore All {events.length} Events</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform" />
            </Link>
          </div>
        )}
      </section>



      {/* Our Mission Section */}
      <section className="py-20 sm:py-32 bg-white relative overflow-hidden">
        <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-20 items-center">
            <div className="relative">
              <div className="aspect-square bg-slate-100 rounded-3xl sm:rounded-[4rem] overflow-hidden sm:rotate-3 hover:rotate-0 transition-transform duration-700 shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=2069&auto=format&fit=crop" 
                  alt="Our Mission" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -right-2 sm:-bottom-8 sm:-right-8 bg-primary p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[3rem] text-white shadow-2xl sm:-rotate-6">
                <h4 className="text-2xl sm:text-4xl font-black mb-1">{globalStats.totalEvents > 0 ? `${globalStats.totalEvents}+` : '100%'}</h4>
                <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-widest opacity-80">{globalStats.totalEvents > 0 ? 'Live Events' : 'Verified Security'}</p>
              </div>
            </div>
            <div className="space-y-6 sm:space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-full border border-accent/20">
                <Globe className="w-4 h-4" />
                <span className="text-[10px] font-black uppercase tracking-widest">Our Global Mission</span>
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-foreground tracking-tight leading-[1.1]">
                Democratizing <span className="text-primary">Event</span> Infrastructure
              </h2>
              <p className="text-foreground/60 text-base sm:text-lg font-medium leading-relaxed">
                We believe that every event, regardless of size, deserves world-class security and a premium attendee experience. Our mission is to provide organizers with the tools they need to connect people in the real world, safely and seamlessly.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 pt-4">
                <div>
                   <h4 className="text-lg sm:text-xl font-black text-foreground mb-2">Zero Latency</h4>
                   <p className="text-xs text-foreground/60 font-bold leading-relaxed">Real-time sync across thousands of devices simultaneously.</p>
                </div>
                <div>
                   <h4 className="text-lg sm:text-xl font-black text-foreground mb-2">Military Grade</h4>
                   <p className="text-xs text-foreground/60 font-bold leading-relaxed">JWT-signed tickets that are impossible to counterfeit.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Host / Organizer CTA Section */}
      <section className="bg-white py-20 sm:py-32 relative overflow-hidden">
        <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 relative z-10">
          <div className="bg-slate-900 border border-white/10 rounded-3xl sm:rounded-[4rem] p-6 sm:p-12 md:p-20 flex flex-col lg:flex-row items-center gap-10 sm:gap-16 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/10 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
            
            <div className="flex-1 space-y-6 sm:space-y-8 text-center lg:text-left relative z-10">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-accent/15 text-accent rounded-full border border-accent/30">
                <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                <span className="text-[10px] font-black uppercase tracking-widest">Organizer Portal</span>
              </div>
              <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-[1.1]">
                Want to <span className="text-accent">Host</span> Your Own Event?
              </h2>
              <p className="text-slate-200 text-sm sm:text-lg font-medium leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Power your registrations, ticketing, and gate security with Eventora. Create your account today and launch your event in minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 pt-2">
                <Link 
                  href="/login?role=ORGANIZER" 
                  className="w-full sm:w-auto justify-center bg-primary hover:bg-primary-hover text-white px-8 sm:px-10 py-4 sm:py-5 rounded-2xl sm:rounded-[2rem] font-black text-sm transition-all shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-3"
                >
                  Create Organizer Account <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:w-1/3 w-full relative z-10">
               <div className="bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl sm:rounded-[3rem] p-6 sm:p-10 space-y-6 relative group overflow-hidden">
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                     <Play className="w-20 h-20 text-white fill-white" />
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-accent uppercase tracking-widest">Step 01</p>
                     <h4 className="text-lg sm:text-xl font-black text-white">Create Account</h4>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-accent uppercase tracking-widest">Step 02</p>
                     <h4 className="text-lg sm:text-xl font-black text-white">Set Up Event</h4>
                  </div>
                  <div className="space-y-1">
                     <p className="text-[10px] font-black text-accent uppercase tracking-widest">Step 03</p>
                     <h4 className="text-lg sm:text-xl font-black text-white">Go Live & Sell</h4>
                  </div>
                  <div className="pt-4">
                     <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: '100%' }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="h-full bg-accent"
                        />
                     </div>
                  </div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 sm:py-32 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12 sm:mb-20">
          <h2 className="text-3xl sm:text-5xl font-black text-foreground mb-4 sm:mb-6 tracking-tight flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
            <HelpCircle className="w-8 h-8 sm:w-10 sm:h-10 text-primary shrink-0" /> 
            <span>Frequently Asked <span className="text-primary">Questions</span></span>
          </h2>
          <p className="text-foreground/60 text-sm sm:text-lg font-medium">Everything you need to know about the platform.</p>
        </div>

        <div className="space-y-4">
          {FAQS.map((faq, i) => (
            <div key={i} className="bg-white border border-black/5 rounded-2xl sm:rounded-[2rem] overflow-hidden transition-all hover:border-primary/20">
              <button 
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
                className="w-full p-5 sm:p-8 text-left flex items-center justify-between gap-4 group cursor-pointer"
              >
                <span className="text-base sm:text-lg font-black text-foreground group-hover:text-primary transition-colors">{faq.question}</span>
                <ChevronDown className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-300 ${openFaq === i ? 'rotate-180 text-primary' : ''}`} />
              </button>
              <AnimatePresence>
                {openFaq === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="px-5 sm:px-8 pb-6 sm:pb-8 text-foreground/60 text-sm sm:text-base font-medium leading-relaxed">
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
      <section id="solutions" className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 pb-20 sm:pb-32 scroll-mt-24">
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-24">
          <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-foreground mb-4 sm:mb-6 tracking-tight">Designed for <span className="text-primary">Success</span></h2>
          <p className="text-foreground/60 text-sm sm:text-lg font-medium">Whether it's a local meetup or a global summit, Eventora provides the premium infrastructure you need.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 sm:gap-16 items-center">
          <div className="space-y-8 sm:space-y-12">
             {globalStats.features?.map((item: any, i: number) => (
               <div key={i} className="flex gap-4 sm:gap-8 group">
                 <div className="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 bg-primary/5 border border-primary/10 rounded-2xl sm:rounded-[1.5rem] flex items-center justify-center font-black text-primary text-base sm:text-xl transition-all group-hover:bg-primary group-hover:text-white group-hover:rotate-6">0{i+1}</div>
                 <div>
                    <h3 className="text-lg sm:text-2xl font-black mb-2 sm:mb-3 text-foreground">{item.title}</h3>
                    <p className="text-foreground/60 text-xs sm:text-base font-medium leading-relaxed">{item.desc}</p>
                 </div>
               </div>
             ))}
          </div>
          <div className="bg-white border border-black/5 p-6 sm:p-8 md:p-10 rounded-2xl sm:rounded-[3rem] relative shadow-2xl shadow-black/5 flex flex-col justify-between">
             <div>
               <div className="mb-6">
                 <span className="text-[10px] font-black text-primary uppercase tracking-[0.2em] block mb-1">24/7 Support</span>
                 <h3 className="text-2xl sm:text-3xl font-black text-foreground">Get in <span className="text-primary">Touch</span></h3>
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
                       className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
                     />
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     <div>
                       <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Email Address *</label>
                       <input 
                         type="email" 
                         required
                         placeholder="abc@gmail.com" 
                         value={contactForm.email}
                         onChange={e => setContactForm({ ...contactForm, email: e.target.value })}
                         className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
                       />
                     </div>
                     <div>
                       <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-1">Mobile Number</label>
                       <input 
                         type="tel" 
                         placeholder="+1 (555) 000-0000" 
                         value={contactForm.mobile}
                         onChange={e => setContactForm({ ...contactForm, mobile: e.target.value })}
                         className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-xs font-medium focus:outline-none focus:border-primary transition-colors text-foreground"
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
                       className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-base sm:text-xs font-medium focus:outline-none focus:border-primary transition-colors resize-none text-foreground"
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
    </div>
  );
}
