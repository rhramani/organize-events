'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, Filter, ArrowRight, Radio, History, Sparkles, X } from 'lucide-react';
import Link from 'next/link';

const EventsPage = () => {
  const [events, setEvents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'all' | 'upcoming' | 'ongoing' | 'past'>('all');
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalEvents, setTotalEvents] = React.useState(0);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/events?page=${page}&search=${search}&limit=12`);
      if (response.ok) {
        const data = await response.json();
        const eventList = Array.isArray(data.events) ? data.events : (Array.isArray(data) ? data : []);
        setEvents(eventList);
        setTotalPages(data.totalPages || 1);
        setTotalEvents(data.totalCount || eventList.length);
      } else {
        setEvents([]);
      }
    } catch (error) {
      console.warn('Error fetching events');
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchEvents();
  }, [page]);

  // Debounced search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      if (page === 1) fetchEvents();
      else setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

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
    return events.filter(e => {
      // 1. Status Filter
      if (statusFilter !== 'all') {
        const s = getEventStatus(e);
        if (s !== statusFilter) return false;
      }

      return true;
    });
  }, [events, statusFilter]);

  return (
    <div className="min-h-screen pt-28 sm:pt-32 px-4 sm:px-6 pb-16 sm:pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1720px] mx-auto">
        <div className="text-center mb-10 sm:mb-12">
           <h1 className="text-3xl sm:text-5xl font-black mb-3 sm:mb-4 tracking-tight">Explore <span className="text-primary underline decoration-primary/20 underline-offset-8">Events</span></h1>
           <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base font-medium">Discover premium concerts, exclusive workshops, and networking summits happening in your city.</p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white border border-slate-200/90 rounded-2xl sm:rounded-3xl p-4 sm:p-5 mb-8 sm:mb-12 shadow-sm space-y-4">
          
          {/* Row 1: Status Tabs & Search Bar */}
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

            {/* Search Input */}
            <div className="relative w-full lg:w-80">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search by title, venue, city..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200/90 rounded-2xl py-3 pl-11 pr-8 focus:bg-white focus:border-primary/50 text-slate-900 font-bold outline-none transition-all placeholder:text-slate-400 text-xs sm:text-sm"
              />
              {search && (
                <button 
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

          </div>

        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[450px] bg-white border border-black/5 rounded-[2.5rem] animate-pulse" />
            ))
          ) : filteredEvents.length > 0 ? (
            filteredEvents.map((event, i) => {
              const status = getEventStatus(event);
              return (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white border border-slate-200/80 rounded-3xl overflow-hidden group hover:shadow-2xl hover:shadow-primary/10 transition-all duration-500 flex flex-col hover:-translate-y-1.5 shadow-sm"
              >
                <div className="aspect-[16/10] w-full bg-slate-100 relative overflow-hidden">
                  {event.bannerUrl ? (
                    <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent z-10" />
                  
                  {/* Status & Category Badges */}
                  <div className="absolute top-3.5 left-3.5 z-20 flex items-center gap-1.5 flex-wrap">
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
                    <span className="bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1.5 rounded-xl uppercase tracking-wider border border-white/10 shadow-md">
                      {event.category || event.tickets?.[0]?.category || 'General Access'}
                    </span>
                  </div>

                  <div className="absolute top-3.5 right-3.5 z-20">
                    <span className={`backdrop-blur-md text-[11px] font-black px-3 py-1.5 rounded-xl shadow-md border ${
                      event.isFree 
                        ? 'bg-emerald-500/90 text-white border-emerald-400/30' 
                        : 'bg-white/95 text-slate-900 border-white/20'
                    }`}>
                      {event.isFree ? 'FREE' : `₹${event.price || event.tickets?.[0]?.price || 0}`}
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
              </motion.div>
              );
            })
          ) : (
            <div className="col-span-full py-32 text-center bg-white border border-black/5 rounded-[3rem]">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-8 h-8 text-slate-200" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">No matching events</h3>
              <p className="text-slate-500 font-medium max-w-xs mx-auto">Try adjusting your filters or search keywords to find what you're looking for.</p>
              <button onClick={() => setSearch('')} className="mt-8 text-primary font-black uppercase text-xs tracking-widest hover:underline">Clear Search</button>
            </div>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-16 sm:mt-20 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
             <button 
               disabled={page === 1}
               onClick={() => setPage(p => p - 1)}
               className="p-3 sm:p-4 bg-white border border-black/5 rounded-xl sm:rounded-2xl text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:text-primary transition-all shadow-sm cursor-pointer"
             >
               <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 rotate-180" />
             </button>
             
             <div className="flex flex-wrap gap-1.5 sm:gap-2">
               {Array.from({ length: Math.min(totalPages, 10) }).map((_, i) => (
                 <button
                   key={i}
                   onClick={() => setPage(i + 1)}
                   className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl font-black text-xs sm:text-base transition-all border cursor-pointer ${page === i + 1 ? 'bg-primary text-white border-primary shadow-xl shadow-primary/20' : 'bg-white text-slate-600 border-black/5 hover:border-primary/30'}`}
                 >
                   {i + 1}
                 </button>
               ))}
             </div>

             <button 
               disabled={page === totalPages}
               onClick={() => setPage(p => p + 1)}
               className="p-3 sm:p-4 bg-white border border-black/5 rounded-xl sm:rounded-2xl text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:text-primary transition-all shadow-sm cursor-pointer"
             >
               <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
