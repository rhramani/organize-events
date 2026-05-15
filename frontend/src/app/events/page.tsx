"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Search, MapPin, Calendar, Filter, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const EventsPage = () => {
  const [events, setEvents] = React.useState<any[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [totalPages, setTotalPages] = React.useState(1);
  const [totalEvents, setTotalEvents] = React.useState(0);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/events?page=${page}&search=${search}&limit=9`);
      const data = await response.json();
      setEvents(data.events);
      setTotalPages(data.totalPages);
      setTotalEvents(data.totalCount);
    } catch (error) {
      console.warn('Error fetching events');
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

  return (
    <div className="min-h-screen pt-32 px-6 pb-20 bg-slate-50/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
           <h1 className="text-5xl font-black mb-4 tracking-tight">Explore <span className="text-primary underline decoration-primary/20 underline-offset-8">Events</span></h1>
           <p className="text-slate-500 max-w-2xl mx-auto font-medium">Discover premium concerts, exclusive workshops, and networking summits happening in your city.</p>
        </div>

        {/* Filter Bar */}
        <div className="glass-card p-4 mb-12 flex flex-col md:flex-row gap-4 items-center bg-white/80 backdrop-blur-xl border-black/5 shadow-xl shadow-black/5">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search by title or venue..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-100/50 border border-black/5 rounded-2xl py-4 pl-12 pr-4 focus:bg-white focus:border-primary/40 text-slate-900 font-bold outline-none transition-all placeholder:text-slate-400"
            />
          </div>
          <div className="flex gap-2 w-full md:w-auto">
            <button className="bg-white border border-black/5 px-6 py-4 rounded-2xl flex items-center gap-2 text-sm font-black text-slate-700 hover:bg-slate-50 transition-all cursor-pointer">
              <Filter className="w-4 h-4 text-primary" /> Filters
            </button>
            <select className="bg-white border border-black/5 text-slate-900 font-black rounded-2xl px-6 py-4 text-sm outline-none focus:border-primary/40 transition-all cursor-pointer">
              <option>All Categories</option>
              <option>Concerts</option>
              <option>Conferences</option>
            </select>
          </div>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-[450px] bg-white border border-black/5 rounded-[2.5rem] animate-pulse" />
            ))
          ) : events.length > 0 ? (
            events.map((event, i) => (
              <motion.div
                key={event._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-white border border-black/5 rounded-[2.5rem] overflow-hidden group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500"
              >
                <div className="h-64 bg-slate-100 relative overflow-hidden">
                  {event.bannerUrl ? (
                    <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                      <Calendar className="w-12 h-12 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
                  <div className="absolute bottom-6 left-6 z-20">
                    <span className="bg-primary text-white text-[10px] font-black px-3 py-1.5 rounded-lg uppercase tracking-widest shadow-lg shadow-primary/20">
                      {event.tickets?.[0]?.category || 'General Access'}
                    </span>
                  </div>
                  <div className="absolute top-6 right-6 z-20">
                    <span className="bg-white/90 backdrop-blur-md text-slate-900 text-xs font-black px-4 py-2 rounded-2xl shadow-xl">
                      {event.isFree ? 'FREE' : `₹${event.price || event.tickets?.[0]?.price || 0}`}
                    </span>
                  </div>
                </div>
                <div className="p-8">
                  <h3 title={event.title} className="text-xl font-black mb-4 group-hover:text-primary text-slate-900 transition-colors line-clamp-1 tracking-tight">{event.title}</h3>
                  
                  <div className="space-y-4 mb-8">
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-bold">
                      <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center border border-black/5">
                        <Calendar className="w-4 h-4 text-primary" />
                      </div>
                      <span>{new Date(event.dateTime).toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-bold">
                      <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center border border-black/5">
                        <MapPin className="w-4 h-4 text-primary" />
                      </div>
                      <span title={event.venue} className="line-clamp-1">{event.venue}</span>
                    </div>
                  </div>

                  <Link 
                    href={`/events/${event._id}/register`}
                    className="flex items-center justify-center gap-2 w-full bg-slate-900 hover:bg-primary text-white py-4 rounded-2xl font-black transition-all shadow-xl shadow-black/10 hover:shadow-primary/20 group/btn active:scale-95"
                  >
                    Register for Event
                    <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                      <ArrowRight className="w-4 h-4" />
                    </motion.span>
                  </Link>
                </div>
              </motion.div>
            ))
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
          <div className="mt-20 flex items-center justify-center gap-3">
             <button 
               disabled={page === 1}
               onClick={() => setPage(p => p - 1)}
               className="p-4 bg-white border border-black/5 rounded-2xl text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:text-primary transition-all shadow-sm"
             >
               <ArrowRight className="w-5 h-5 rotate-180" />
             </button>
             
             <div className="flex gap-2">
               {Array.from({ length: totalPages }).map((_, i) => (
                 <button
                   key={i}
                   onClick={() => setPage(i + 1)}
                   className={`w-12 h-12 rounded-2xl font-black transition-all border ${page === i + 1 ? 'bg-primary text-white border-primary shadow-xl shadow-primary/20' : 'bg-white text-slate-600 border-black/5 hover:border-primary/30'}`}
                 >
                   {i + 1}
                 </button>
               ))}
             </div>

             <button 
               disabled={page === totalPages}
               onClick={() => setPage(p => p + 1)}
               className="p-4 bg-white border border-black/5 rounded-2xl text-slate-600 disabled:opacity-30 disabled:cursor-not-allowed hover:text-primary transition-all shadow-sm"
             >
               <ArrowRight className="w-5 h-5" />
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
