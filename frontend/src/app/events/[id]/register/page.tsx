"use client";
import React, { useEffect, useState, useMemo } from 'react';
import RegistrationForm from '@/components/sections/RegistrationForm';
import { useParams } from 'next/navigation';
import { Toaster } from 'react-hot-toast';
import { Loader2, Calendar, MapPin, AlertCircle } from 'lucide-react';
import Link from 'next/link';

const EventRegistrationPage = () => {
  const params = useParams();
  const id = params.id as string;
  const [event, setEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEventDetails = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/events/${id}`);
        if (res.ok) {
          const data = await res.json();
          setEvent(data);
        } else {
          // If individual endpoint is not exposed, fallback to find from array
          const allRes = await fetch('http://localhost:5000/api/events');
          const allData = await allRes.json();
          const found = allData.find((e: any) => e._id === id);
          if (found) setEvent(found);
        }
      } catch (err) {
        console.warn("Failed to load event details dynamically", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEventDetails();
  }, [id]);

  const { tickets, eventIsPaid, eventPaymentMethod } = useMemo(() => {
    let t: any[] = [];
    if (event?.tickets && event.tickets.length > 0) {
      t = event.tickets.map((ticket: any) => ({
        id: ticket.category || 'GENERAL',
        name: ticket.category || 'General Access',
        price: Number(ticket.price || 0),
        desc: ticket.desc || `Access to ${ticket.category || 'General'} sections and complementary amenities.`,
        limit: Number(ticket.limit || event?.capacity || 100),
        sold: Number(ticket.sold || 0)
      }));
    } else if (event?.ticketsBreakdown && event.ticketsBreakdown.length > 0) {
      t = event.ticketsBreakdown.map((ticket: any) => ({
        id: ticket.category || 'GENERAL',
        name: ticket.category || 'General Access',
        price: Number(ticket.price || event?.price || 0),
        desc: `Admittance to ${ticket.category || 'General'} zones with valid scanner credential verification.`,
        limit: Number(ticket.limit || event?.capacity || 100),
        sold: Number(ticket.sold || 0)
      }));
    } else {
      t = [
        {
          id: 'GENERAL',
          name: 'Standard Registration',
          price: Number(event?.price || 0),
          desc: 'Full general access entry to the scheduled event sessions and venues.',
          limit: Number(event?.capacity || 100),
          sold: Number(event?.sold || event?.totalRegistered || 0)
        }
      ];
    }
    return {
      tickets: t,
      eventIsPaid: Boolean(event?.isPaid ?? event?.isFree === false),
      eventPaymentMethod: (event?.paymentMethod === 'offline' ? 'offline' : event?.paymentMethod === 'both' ? 'both' : 'online') as 'online' | 'offline' | 'both'
    };
  }, [event]);

  if (loading) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Event Interface...</p>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen pt-32 pb-20 px-6 flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4 max-w-md mx-auto bg-white p-8 sm:p-10 rounded-[2.5rem] border border-black/5 shadow-sm">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-100">
            <AlertCircle className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-slate-900">Event Not Found</h2>
          <p className="text-sm text-slate-500 font-medium">The requested event could not be located or may have been removed.</p>
          <div className="pt-2">
            <Link href="/events" className="inline-block bg-primary text-white font-bold px-6 py-3.5 rounded-xl text-xs uppercase tracking-wider shadow-lg shadow-primary/20 hover:bg-primary-hover transition-all">
              Browse Active Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const title = event.title;
  const description = event.description || "No description provided for this event.";
  const dateTimeStr = event.dateTime ? new Date(event.dateTime).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : "To be announced";
  const venueStr = event.venue || event.location || "To be announced";
  const bannerUrl = event.bannerUrl || "/concert.png";

  return (
    <div className="min-h-screen pt-20 sm:pt-24 pb-16 px-4 sm:px-6 bg-slate-50">
      <Toaster position="top-right" />
      
      {/* Background Decor */}
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-primary/5 rounded-full blur-[120px] -z-10 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        
        {/* Left Side: Event Info */}
        <div className="space-y-6 sm:space-y-8">
          <div className="glass-card overflow-hidden border-black/5 shadow-sm rounded-2xl sm:rounded-[2.5rem]">
            <div className="h-48 sm:h-64 bg-slate-100 relative">
               <img src={bannerUrl} className="absolute inset-0 w-full h-full object-cover" alt="Event Banner" />
               <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent z-10" />
            </div>
            <div className="p-6 sm:p-10 space-y-6 sm:space-y-8">
              <div>
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">About the Event</h3>
                <p title={description} className="text-slate-500 leading-relaxed font-medium whitespace-pre-line text-sm sm:text-base">
                  {description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-8 pt-6 sm:pt-8 border-t border-slate-100">
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-primary" /> Date & Time
                  </h3>
                  <p className="font-bold text-slate-900 text-sm">{dateTimeStr}</p>
                </div>
                <div>
                  <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-primary" /> Location
                  </h3>
                  <p title={venueStr} className="font-bold text-slate-900 text-sm">{venueStr}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-card p-6 sm:p-10 border-black/5 shadow-sm rounded-2xl sm:rounded-[2.5rem]">
            <h3 className="font-black text-slate-900 mb-6 flex items-center gap-2">
               <span className="w-1.5 h-6 bg-primary rounded-full" />
               Registration Policy
            </h3>
            <ul className="space-y-4 text-sm text-slate-500 font-medium">
              <li className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                 One registration per mobile number
              </li>
              <li className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                 Digital QR pass required for entry
              </li>
              <li className="flex items-center gap-3">
                 <div className="w-1.5 h-1.5 bg-primary rounded-full" />
                 Non-transferable tickets
              </li>
            </ul>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="lg:sticky lg:top-32">
          <RegistrationForm 
            eventId={id} 
            eventTitle={title} 
            eventTickets={tickets}
            eventDate={dateTimeStr.split('•')[0].trim()}
            eventVenue={venueStr}
            eventPaymentMethod={eventPaymentMethod}
            eventIsPaid={eventIsPaid}
            eventPassUserLimit={event?.passUserLimit || 1}
            eventBanner={bannerUrl}
          />
        </div>

      </div>
    </div>
  );
};

export default EventRegistrationPage;
