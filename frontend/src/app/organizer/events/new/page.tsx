"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Upload,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  Ticket,
  Loader2,
  Trash2
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetToken, secureGetItem } from '@/utils/secureStorage';

const CreateEvent = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const token = secureGetToken();
    if (!token) {
      router.push('/login');
      return;
    }
    const user = secureGetItem('user');
    if (!user?.walletCoins || user?.walletCoins <= 0) {
      toast.error('Ecosystem locked: You need a positive wallet coin balance to create events.');
      router.push('/organizer/dashboard');
    }
  }, []);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    bannerUrl: '',
    venue: '',
    dateTime: '',
    capacity: 0,
    price: 0,
    isPaid: false,
    paymentMethod: 'online' as 'online' | 'offline',
    isPublished: true,
    passUserLimit: 1,
    tickets: [
      { category: 'GENERAL', price: 0, limit: 500, sold: 0 },
      { category: 'VIP', price: 99, limit: 50, sold: 0 }
    ]
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadData = new FormData();
    uploadData.append('banner', file);

    setUploadingImage(true);
    const toastId = toast.loading('Uploading banner image...');
    try {
      const res = await axios.post('http://localhost:5000/api/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setFormData({ ...formData, bannerUrl: res.data.url });
      toast.success('Banner uploaded successfully!', { id: toastId });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image.', { id: toastId });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleTicketChange = (index: number, field: string, value: string | number) => {
    const updatedTickets = [...formData.tickets];
    updatedTickets[index] = {
      ...updatedTickets[index],
      [field]: field === 'category' ? value : Number(value)
    };
    setFormData({ ...formData, tickets: updatedTickets });
  };

  const addTicketCategory = () => {
    setFormData({
      ...formData,
      tickets: [
        ...formData.tickets,
        { category: 'Custom Admission', price: 0, limit: 100, sold: 0 }
      ]
    });
  };

  const removeTicketCategory = (index: number) => {
    if (formData.tickets.length <= 1) {
      toast.error("You must retain at least one ticket category.");
      return;
    }
    const updatedTickets = formData.tickets.filter((_, i) => i !== index);
    setFormData({ ...formData, tickets: updatedTickets });
  };

  const handleNextStep1 = () => {
    if (!formData.title.trim()) {
      toast.error('Please provide an Event Title.');
      return;
    }
    if (!formData.description.trim()) {
      toast.error('Please provide an Event Description.');
      return;
    }
    if (!formData.venue.trim()) {
      toast.error('Please provide a Venue Location.');
      return;
    }
    if (!formData.dateTime) {
      toast.error('Please specify the Date & Time.');
      return;
    }
    if (!formData.isPaid) {
      if (Number(formData.capacity) < 1 || isNaN(Number(formData.capacity))) {
        toast.error('Please specify a valid Total Capacity of at least 1 for the free event.');
        return;
      }
      // Ensure a free ticket item exists matching capacity
      const freeTickets = [{ category: 'General Admission', price: 0, limit: Number(formData.capacity), sold: 0 }];
      setFormData({ ...formData, tickets: freeTickets });
      setStep(3);
    } else {
      setStep(2);
    }
  };

  const handleNextStep2 = () => {
    if (!formData.tickets || formData.tickets.length === 0) {
      toast.error('Please add at least one ticket tier.');
      return;
    }
    for (const t of formData.tickets) {
      if (!t.category.trim()) {
        toast.error('All ticket categories must have a valid name.');
        return;
      }
      if (Number(t.price) < 0 || isNaN(Number(t.price))) {
        toast.error(`Invalid price for category "${t.category}".`);
        return;
      }
      if (Number(t.limit) < 1 || isNaN(Number(t.limit))) {
        toast.error(`Please set a valid limit of at least 1 for category "${t.category}".`);
        return;
      }
    }
    const totalCap = formData.tickets.reduce((acc, t) => acc + Number(t.limit || 0), 0);
    setFormData({ ...formData, capacity: totalCap });
    setStep(3);
  };

  const handlePublish = async () => {
    const user = secureGetItem('user');
    if (!user?.walletCoins || user?.walletCoins <= 0) {
      toast.error('Ecosystem locked: Cannot publish event with an empty wallet balance.');
      return;
    }
    if (!formData.title.trim() || !formData.venue.trim() || !formData.dateTime) {
      toast.error('Incomplete event details detected. Please go back and complete them.');
      return;
    }
    setLoading(true);
    try {
      const token = secureGetToken();
      const payload = {
        title: formData.title,
        description: formData.description,
        bannerUrl: formData.bannerUrl,
        venue: formData.venue,
        dateTime: formData.dateTime,
        capacity: formData.capacity,
        passUserLimit: Number(formData.passUserLimit || 1),
        tickets: formData.tickets,
        isPaid: formData.isPaid,
        isFree: !formData.isPaid,
        ...(formData.isPaid ? { paymentMethod: formData.paymentMethod } : {})
      };
      await axios.post('http://localhost:5000/api/organizer/events', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Event published successfully!');
      router.push('/organizer/dashboard');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error publishing event');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 px-6 pb-20">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumbs */}
        <Link href="/organizer/dashboard" className="flex items-center gap-2 text-gray-500 hover:text-primary font-bold transition-colors mb-8 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        <div className="flex justify-between items-center mb-12">
          <h1 className="text-4xl font-black">Launch <span className="text-primary">Event</span></h1>
          <div className="flex gap-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`h-1.5 w-12 rounded-full transition-all ${step >= i ? 'bg-primary' : 'bg-slate-200'}`} />
            ))}
          </div>
        </div>

        <div className="glass-card p-10">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="space-y-6">
                <h3 className="text-xl font-bold text-slate-900">Basic Information</h3>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Event Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Summer Music Festival"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all placeholder:text-slate-400 shadow-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Description</label>
                  <textarea
                    rows={4}
                    placeholder="Tell your attendees about the event..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all resize-none placeholder:text-slate-400 shadow-xs"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Venue</label>
                    <div className="relative">
                      <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Location name"
                        value={formData.venue}
                        onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 pl-12 pr-4 font-bold outline-none transition-all placeholder:text-slate-400 shadow-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Date & Time</label>
                    <div className="relative">
                      <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="datetime-local"
                        value={formData.dateTime}
                        onChange={(e) => setFormData({ ...formData, dateTime: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 pl-12 pr-4 font-bold outline-none transition-all placeholder:text-slate-400 shadow-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Entry type</label>
                    <select
                      value={formData.isPaid ? 'paid' : 'free'}
                      onChange={(e) => {
                        const paid = e.target.value === 'paid';
                        setFormData({ ...formData, isPaid: paid });
                      }}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all shadow-xs cursor-pointer"
                    >
                      <option value="free" className="bg-white text-slate-900 font-medium">Free community event</option>
                      <option value="paid" className="bg-white text-slate-900 font-medium">Paid tickets</option>
                    </select>
                  </div>
                  {formData.isPaid && (
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Payment method</label>
                      <select
                        value={formData.paymentMethod}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            paymentMethod: e.target.value as 'online' | 'offline'
                          })
                        }
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all shadow-xs cursor-pointer"
                      >
                        <option value="online" className="bg-white text-slate-900 font-medium">Online Payment</option>
                        <option value="offline" className="bg-white text-slate-900 font-medium">Offline / Cash Collection</option>
                      </select>
                      <p className="text-xs text-gray-500 font-medium mt-1">
                        Online: prepay via platform. Offline: cash at venue.
                      </p>
                    </div>
                  )}
                  {!formData.isPaid && (
                    <div className="space-y-2">
                      <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Total Capacity</label>
                      <input
                        type="number"
                        placeholder="500"
                        value={formData.capacity || ''}
                        onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all shadow-xs"
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">Publishing Status</label>
                    <select
                      value={formData.isPublished ? 'true' : 'false'}
                      onChange={(e) => setFormData({ ...formData, isPublished: e.target.value === 'true' })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all shadow-xs cursor-pointer"
                    >
                      <option value="true" className="bg-white text-slate-900 font-medium">Active (Published Immediately)</option>
                      <option value="false" className="bg-white text-slate-900 font-medium">Inactive (Save as Draft)</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-500 uppercase tracking-widest block mb-2">
                      Pass Group User Limit (Subscription Accompanying Cap)
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={formData.passUserLimit || 1}
                      onChange={(e) => setFormData({ ...formData, passUserLimit: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-4 px-4 font-bold outline-none transition-all shadow-xs"
                      placeholder="1"
                    />
                    <p className="text-xs text-gray-500 font-medium mt-1">
                      Set to 1 for standard single entry pass. Set to 2+ to enable multi-attendee groups per ticket scan.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-slate-900">Banner Image</h3>
                <label className="block border-2 border-dashed border-slate-200 bg-slate-50/50 rounded-2xl p-12 text-center hover:border-primary/40 hover:bg-slate-50 transition-all cursor-pointer group relative overflow-hidden min-h-[200px] flex flex-col justify-center items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  {formData.bannerUrl ? (
                    <div className="absolute inset-0 w-full h-full">
                      <img src={formData.bannerUrl} alt="Banner Preview" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 font-bold text-sm text-white backdrop-blur-sm">
                        <Upload className="w-4 h-4 text-primary" /> Change Image
                      </div>
                    </div>
                  ) : uploadingImage ? (
                    <div className="py-4">
                      <Loader2 className="w-10 h-10 text-primary animate-spin mx-auto mb-2" />
                      <p className="text-sm font-bold text-gray-500">Uploading securely to server...</p>
                    </div>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-white border border-slate-100 shadow-sm rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                        <Upload className="w-8 h-8 text-slate-400 group-hover:text-primary transition-colors" />
                      </div>
                      <p className="font-bold text-slate-800 mb-1">Click to browse and upload banner</p>
                      <p className="text-sm text-gray-500">Stored statically on local server DB storage</p>
                    </>
                  )}
                </label>
              </div>

              <button
                onClick={handleNextStep1}
                className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 cursor-pointer"
              >
                {formData.isPaid ? "Continue to Ticketing" : "Continue to Review & Publish"}
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-slate-900">Ticketing & Capacity</h3>
                  <button onClick={addTicketCategory} className="text-primary text-sm font-bold hover:underline flex items-center gap-1 cursor-pointer">+ Add Category</button>
                </div>

                <div className="space-y-4">
                  {formData.tickets.map((ticket, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 p-4 bg-slate-50 rounded-2xl items-center border border-slate-200 relative group transition-all hover:border-primary/40 shadow-xs">
                      <div className="col-span-5 md:col-span-5">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Category Name</p>
                        <input
                          type="text"
                          value={ticket.category}
                          onChange={(e) => handleTicketChange(index, 'category', e.target.value)}
                          placeholder="e.g. Early Bird"
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-primary text-slate-900 text-sm font-bold shadow-xs placeholder:text-slate-400 transition-all"
                        />
                      </div>
                      <div className="col-span-3 md:col-span-3">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Price (₹)</p>
                        <input
                          type="number"
                          value={ticket.price}
                          onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                          min="0"
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-primary text-slate-900 text-sm font-bold shadow-xs transition-all"
                        />
                      </div>
                      <div className="col-span-3 md:col-span-3">
                        <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2">Limit</p>
                        <input
                          type="number"
                          value={ticket.limit}
                          onChange={(e) => handleTicketChange(index, 'limit', e.target.value)}
                          min="1"
                          className="w-full bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:border-primary text-slate-900 text-sm font-bold shadow-xs transition-all"
                        />
                      </div>
                      <div className="col-span-1 flex justify-center items-end h-full pb-1">
                        <button
                          onClick={() => removeTicketCategory(index)}
                          title="Delete Category"
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors mt-6 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-6 bg-primary/5 border border-primary/20 rounded-2xl flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/10 rounded-xl">
                      <Users className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900">Total Capacity</p>
                      <p className="text-xs text-gray-500">Sum of all dynamic ticket allocations</p>
                    </div>
                  </div>
                  <span className="text-3xl font-black text-primary">{formData.tickets.reduce((acc, t) => acc + Number(t.limit || 0), 0)}</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(1)} className="flex-1 glass py-4 rounded-xl font-bold transition-all text-slate-800 hover:bg-slate-50 cursor-pointer">Back</button>
                <button onClick={handleNextStep2} className="flex-[2] bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 cursor-pointer">Review & Publish</button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-8 py-10">
              <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-500/20">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-black text-slate-900">Ready to go Live?</h2>
                <p className="text-gray-500 font-medium">Your event will be accessible to attendees immediately after publishing.</p>
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left space-y-4 max-w-md mx-auto shadow-xs">
                <div className="flex justify-between border-b border-slate-200 pb-3 items-center">
                  <span className="text-gray-500 font-medium">Event Title</span>
                  <span title={formData.title || 'Untitled Event'} className="font-black text-primary line-clamp-1 max-w-[200px] text-right">{formData.title || 'Untitled Event'}</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-3 items-center">
                  <span className="text-gray-500 font-medium">Ticket Categories</span>
                  <span className="font-black bg-primary/10 text-primary px-3 py-1 rounded-lg text-xs">{formData.tickets.length} Segments</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-3 items-center">
                  <span className="text-gray-500 font-medium">Total Capacity</span>
                  <span className="font-black text-slate-900">{formData.capacity || formData.tickets.reduce((acc, t) => acc + Number(t.limit || 0), 0)} Attendees</span>
                </div>
                <div className="flex justify-between border-b border-slate-200 pb-3 items-center">
                  <span className="text-gray-500 font-medium">Pricing</span>
                  <span className="font-black text-primary">
                    {formData.isPaid ? 'Paid event' : 'Free entry'}
                  </span>
                </div>
                {formData.isPaid && (
                  <div className="flex justify-between border-b border-slate-200 pb-3 items-center">
                    <span className="text-gray-500 font-medium">Payment method</span>
                    <span className="font-black capitalize text-slate-900">{formData.paymentMethod}</span>
                  </div>
                )}
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 font-medium">Entry Security</span>
                  <span className="font-bold text-green-500 flex items-center gap-1">Secure QR Pass</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={() => setStep(2)} className="flex-1 glass py-4 rounded-xl font-bold transition-all text-slate-800 hover:bg-slate-50 cursor-pointer">Review Details</button>
                <button
                  onClick={handlePublish}
                  disabled={loading}
                  className="flex-[2] bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Publish Event Now"}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
