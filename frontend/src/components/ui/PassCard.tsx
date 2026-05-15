"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, MapPin, User, Ticket as TicketIcon } from 'lucide-react';

interface PassCardProps {
  data: {
    userName: string;
    eventName: string;
    ticketType: string;
    registrationId: string;
    qrCode: string;
    date: string;
    venue: string;
    bannerUrl?: string;
  };
}

const PassCard = ({ data }: PassCardProps) => {
  const handleAddToCalendar = () => {
    const title = encodeURIComponent(data.eventName);
    const details = encodeURIComponent(`Digital Event Pass: ${data.registrationId}\nVenue: ${data.venue}`);
    const location = encodeURIComponent(data.venue);
    // Google Calendar Templated Link
    const googleCalendarUrl = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
    window.open(googleCalendarUrl, '_blank');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      className="relative w-full max-w-md mx-auto"
    >
      {/* Ticket Main Body */}
      <div className="bg-white border border-black/5 rounded-[2.5rem] overflow-hidden shadow-2xl">
        {/* Top Section - Event Banner Area */}
        <div className="h-40 bg-gradient-to-br from-primary to-accent relative overflow-hidden flex flex-col justify-end p-6">
          {data.bannerUrl ? (
            <img 
              src={data.bannerUrl} 
              alt="Event Banner" 
              className="absolute inset-0 w-full h-full object-cover"
            />
          ) : null}
          {/* Subtle overlay gradient ensuring text remains 100% white & premium legible */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/30 to-transparent z-10" />
        </div>

        {/* Info Section */}
        <div className="p-8 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Attendee</p>
              <p className="font-bold text-slate-900 flex items-center gap-2"><User className="w-3 h-3 text-primary" /> {data.userName}</p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Ticket ID</p>
              <p className="font-mono text-xs font-bold text-primary">{data.registrationId}</p>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
                <Calendar className="w-4 h-4 text-primary" />
                <span>{data.date}</span>
              </div>
              <button 
                onClick={handleAddToCalendar}
                className="text-[10px] font-black text-primary hover:underline uppercase tracking-widest cursor-pointer"
              >
                + Add to Calendar
              </button>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-600 font-medium">
              <MapPin className="w-4 h-4 text-primary" />
              <span>{data.venue}</span>
            </div>
          </div>
        </div>

        {/* Perforation Line */}
        <div className="relative h-6 flex items-center px-4 bg-white">
          <div className="absolute -left-3 w-6 h-6 bg-slate-50 rounded-full border border-black/5" />
          <div className="flex-1 border-t-2 border-dashed border-slate-200 mx-4" />
          <div className="absolute -right-3 w-6 h-6 bg-slate-50 rounded-full border border-black/5" />
        </div>

        {/* QR Section */}
        <div className="p-10 flex flex-col items-center gap-4">
          <div className="bg-slate-50 p-4 rounded-3xl border border-black/5 shadow-inner">
            <img src={data.qrCode} alt="Scan QR" className="w-36 h-36" />
          </div>
          <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">Scan at Entrance</p>
        </div>
      </div>

      {/* Decorative Orbs */}
      <div className="absolute -z-10 -top-10 -left-10 w-40 h-40 bg-primary/10 blur-[60px] rounded-full" />
      <div className="absolute -z-10 -bottom-10 -right-10 w-40 h-40 bg-accent/10 blur-[60px] rounded-full" />
    </motion.div>
  );
};

export default PassCard;
