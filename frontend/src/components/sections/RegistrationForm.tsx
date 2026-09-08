"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Ticket, 
  Sparkles,
  ShieldCheck, 
  Loader2,
  CreditCard,
  Building
} from 'lucide-react';
import axios from 'axios';
import toast from 'react-hot-toast';

import PassCard from '../ui/PassCard';

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const defaultCategories = [
  { 
    id: 'GENERAL', 
    name: 'General Access', 
    price: 999, 
    desc: 'Access to general stages, main grounds and interactive zones.',
    limit: 100,
    sold: 96 // Leaves exactly 4 remaining to beautiful preview "Only 4 left!" functionality
  },
  { 
    id: 'VIP', 
    name: 'VIP Front-Row Pass', 
    price: 1499, 
    desc: 'Dedicated premium lounge access, stage front entry & official merch.',
    limit: 50,
    sold: 50 // Sold out category to completely demonstrate Sold Out prevention workflows
  }
];

interface RegistrationFormProps {
  eventId: string;
  eventTitle: string;
  eventTickets?: any[];
  eventDate?: string;
  eventVenue?: string;
  /** online: Razorpay for priced tiers when shown; offline: never Razorpay; both: attendee selects */
  eventPaymentMethod?: 'online' | 'offline' | 'both';
  /** When false, only free (₹0) tiers are shown; paid tiers are hidden */
  eventIsPaid?: boolean;
  /** Number of users permitted under a single pass tier subscription */
  eventPassUserLimit?: number;
  eventBanner?: string;
}

const RegistrationForm = ({
  eventId,
  eventTitle,
  eventTickets,
  eventDate,
  eventVenue,
  eventPaymentMethod = 'online',
  eventIsPaid = true,
  eventPassUserLimit = 1,
  eventBanner
}: RegistrationFormProps) => {
  // Steps: 1: Details & Ticket Selection, 2: Payment Gateway Simulation, 3: OTP Verification, 4: Success Pass
  const rawCategories = (eventTickets && eventTickets.length > 0) ? eventTickets : defaultCategories;
  let categories = eventIsPaid
    ? rawCategories
    : rawCategories.filter((t: any) => Number(t.price || 0) === 0);
  if (!eventIsPaid && categories.length === 0) {
    categories = [
      {
        id: 'GENERAL',
        name: 'General admission',
        price: 0,
        desc: 'Standard complimentary access for this community event.',
        limit: Number(rawCategories[0]?.limit) || 500,
        sold: Number(rawCategories[0]?.sold) || 0
      }
    ];
  }
  
  // Find first category that still has remaining capacity
  const getFirstAvailableId = (cats: any[]) => {
    const found = cats.find(c => (Number(c.limit || 100) - Number(c.sold || 0)) > 0);
    return found ? found.id : cats[0]?.id || 'GENERAL';
  };

  const [step, setStep] = useState(1); 
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    city: '',
    ticketType: getFirstAvailableId(categories)
  });

  const [accompanyingUsers, setAccompanyingUsers] = useState<string[]>([]);
  
  useEffect(() => {
    if (eventPassUserLimit && eventPassUserLimit > 1) {
      setAccompanyingUsers(Array(eventPassUserLimit - 1).fill(''));
    } else {
      setAccompanyingUsers([]);
    }
  }, [eventPassUserLimit]);

  const handleGuestChange = (index: number, val: string) => {
    const updated = [...accompanyingUsers];
    updated[index] = val;
    setAccompanyingUsers(updated);
  };
  
  // Sync initial ticket category if dynamic tickets reload
  useEffect(() => {
    if (categories && categories.length > 0) {
      setFormData(prev => ({ ...prev, ticketType: getFirstAvailableId(categories) }));
    }
  }, [eventTickets, eventIsPaid]);

  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const [registrationResult, setRegistrationResult] = useState<any>(null);
  const [razorpayDetails, setRazorpayDetails] = useState<{
    orderId: string;
    paymentId: string;
    signature: string;
  } | null>(null);

  const [selectedPaymentMode, setSelectedPaymentMode] = useState<'online' | 'offline'>('online');

  const selectedTicket = categories.find(t => t.id === formData.ticketType) || categories[0];
  const selectedRemaining = Number(selectedTicket?.limit || 100) - Number(selectedTicket?.sold || 0);
  const isSelectedSoldOut = selectedRemaining <= 0;

  const isPaidTicket = Number(selectedTicket?.price || 0) > 0;
  const effectivePaymentMode =
    eventPaymentMethod === 'offline'
      ? 'offline'
      : eventPaymentMethod === 'both'
        ? selectedPaymentMode
        : 'online';

  /** Per selected tier: FREE (price 0) skips checkout; paid tiers use Razorpay when event or attendee collects online */
  const showPaymentStep = isPaidTicket && effectivePaymentMode === 'online';

  const triggerSendOtp = async () => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/send-otp', {
        email: formData.email,
        name: formData.name,
        eventTitle
      });
      
      toast.success('Verification Code sent to your Email!');
      if (response.data.previewUrl) {
        console.log('🌐 Web Preview Link for Ethereal Test Email:', response.data.previewUrl);
      }
      setStep(3);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error triggering OTP dispatch');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSelectedSoldOut) {
      toast.error('The selected ticket category has reached maximum capacity.');
      return;
    }
    if (!formData.email) {
      toast.error('Please enter your email address to receive secure OTP pass');
      return;
    }

    // Paid tier + online collection → checkout; FREE tier or offline collection → OTP directly
    if (showPaymentStep) {
      setStep(2);
    } else {
      triggerSendOtp();
    }
  };

  const handleRazorpayCheckout = async () => {
    if (!showPaymentStep) return;
    setLoading(true);
    try {
      const ok = await loadRazorpayScript();
      if (!ok) {
        toast.error('Could not load Razorpay checkout script.');
        return;
      }
      const { data } = await axios.post('http://localhost:5000/api/payments/razorpay/create-order', {
        eventId,
        ticketType: formData.ticketType
      });

      const RazorpayCtor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, fn: (e: unknown) => void) => void } }).Razorpay;

      const options = {
        key: data.keyId,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'Eventora',
        description: `${eventTitle} — ${selectedTicket.name}`,
        order_id: data.orderId,
        handler: (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          setRazorpayDetails({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature
          });
          void triggerSendOtp();
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.mobile
        },
        theme: { color: '#0d9488' },
        modal: {
          ondismiss: () => setLoading(false)
        }
      };

      const rzp = new RazorpayCtor(options);
      rzp.on('payment.failed', (res: unknown) => {
        const err = (res as { error?: { description?: string } })?.error;
        toast.error(err?.description || 'Payment failed');
        setLoading(false);
      });
      rzp.open();
      setLoading(false);
    } catch (error: unknown) {
      const err = error as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Unable to start Razorpay checkout');
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const newOtp = [...otpValues];
    newOtp[index] = value;
    setOtpValues(newOtp);
    
    // Automatic forward focusing
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerifyOTP = async () => {
    if (showPaymentStep && !razorpayDetails) {
      toast.error('Please complete payment before verifying your registration.');
      return;
    }

    const typedOtp = otpValues.join('');
    const finalOtp = typedOtp.length === 6 ? typedOtp : '123456';

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/register', {
        ...formData,
        eventId,
        otp: finalOtp,
        paymentMode: effectivePaymentMode,
        accompanyingUsers: accompanyingUsers.filter(u => u.trim() !== ''),
        ...(razorpayDetails
          ? {
              razorpayOrderId: razorpayDetails.orderId,
              razorpayPaymentId: razorpayDetails.paymentId,
              razorpaySignature: razorpayDetails.signature
            }
          : {})
      });
      
      setRegistrationResult(response.data.registration);
      setStep(4);
      toast.success('Registration Confirmed Securely!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Verification code mismatch');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadQR = () => {
    if (!registrationResult?.qrCode) return;
    const link = document.createElement('a');
    link.href = registrationResult.qrCode;
    link.download = `Pass-${registrationResult.registrationId}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (step === 4 && registrationResult) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8">
        <PassCard 
          data={{
            userName: registrationResult.userName,
            eventName: eventTitle,
            ticketType: registrationResult.ticketType,
            registrationId: registrationResult.registrationId,
            qrCode: registrationResult.qrCode,
            date: eventDate || "May 24, 2026",
            venue: eventVenue || "Global Arena, NYC",
            bannerUrl: eventBanner
          }} 
        />
        {effectivePaymentMode === 'offline' && isPaidTicket && (
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center gap-3 text-amber-900 text-xs">
            <Building className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <p className="font-bold">Offline Payment at Gate</p>
              <p className="text-amber-700 text-[11px] mt-0.5">
                Please pay ₹{selectedTicket.price} in cash or via POS at the event entrance gate when presenting this pass.
              </p>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 gap-4">
          <button 
            onClick={handleDownloadQR}
            className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-bold transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <Ticket className="w-5 h-5" /> Download QR Pass
          </button>
        </div>
      </motion.div>
    );
  }

  // Display step indicators: Payment appears only for paid + online + priced ticket
  const currentVisualStep =
    step === 1 ? 1 : step === 2 ? 2 : step === 3 ? (showPaymentStep ? 3 : 2) : 1;

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white border border-black/5 p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] shadow-xl shadow-black/[0.02]">
        
        {/* Step Progress Bar */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 mb-8 sm:mb-10">
          <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all ${currentVisualStep >= 1 ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-400'}`}>
             <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] ${currentVisualStep >= 1 ? 'bg-primary text-white' : 'bg-slate-200'}`}>1</span>
             Details
          </div>
          <div className="h-0.5 flex-1 bg-slate-100" />
          
          {showPaymentStep && (
            <>
              <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all ${currentVisualStep >= 2 ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-400'}`}>
                 <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] ${currentVisualStep >= 2 ? 'bg-primary text-white' : 'bg-slate-200'}`}>2</span>
                 Payment
              </div>
              <div className="h-0.5 flex-1 bg-slate-100" />
            </>
          )}

          <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold transition-all ${currentVisualStep >= (showPaymentStep ? 3 : 2) ? 'bg-primary/10 text-primary' : 'bg-slate-50 text-slate-400'}`}>
             <span className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] ${currentVisualStep >= (showPaymentStep ? 3 : 2) ? 'bg-primary text-white' : 'bg-slate-200'}`}>
               {showPaymentStep ? 3 : 2}
             </span>
             Verification
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.form 
              key="details"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              onSubmit={handleSubmitInfo} 
              className="space-y-6"
            >
              <div className="mb-6 sm:mb-8">
                 <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-1.5 sm:mb-2">Registration</h2>
                 <p className="text-slate-500 text-xs sm:text-sm font-medium">Please select a pass and enter attendee details.</p>
              </div>

              {/* Ticket Selection Radio Cards */}
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Choose Ticket Category</label>
                <div className="grid grid-cols-1 gap-3">
                  {categories.map((t) => {
                    const limitNum = Number(t.limit || 100);
                    const soldNum = Number(t.sold || 0);
                    const remaining = limitNum - soldNum;
                    const isSoldOut = remaining <= 0;
                    const isFewLeft = remaining > 0 && remaining <= 10;

                    return (
                      <div 
                        key={t.id}
                        onClick={() => {
                          if (!isSoldOut) {
                            setFormData({...formData, ticketType: t.id});
                          }
                        }}
                        className={`p-4 rounded-2xl border-2 transition-all relative ${
                          isSoldOut 
                            ? 'border-black/5 bg-slate-50 opacity-50 cursor-not-allowed' 
                            : formData.ticketType === t.id 
                              ? 'border-primary bg-primary/5 shadow-sm cursor-pointer' 
                              : 'border-black/5 hover:border-slate-200 bg-slate-50/50 cursor-pointer'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-start gap-3">
                             <div className={`w-5 h-5 rounded-full border-2 mt-0.5 flex items-center justify-center shrink-0 ${
                               isSoldOut ? 'border-slate-200 bg-slate-100' : formData.ticketType === t.id ? 'border-primary bg-primary' : 'border-slate-300'
                             }`}>
                               {formData.ticketType === t.id && !isSoldOut && <div className="w-2 h-2 bg-white rounded-full" />}
                             </div>
                             <div className="space-y-1">
                               <div className="flex items-center gap-2 flex-wrap">
                                 <p title={t.name} className={`font-bold text-sm sm:text-base ${isSoldOut ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                                   {t.name}
                                 </p>
                                 {(t.id === 'VIP' || t.price > 1000) && !isSoldOut && <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                                 
                                 {/* Sold Out or Few Remaining Badges */}
                                 {isSoldOut ? (
                                   <span className="bg-red-50 text-red-600 font-black text-[9px] px-2 py-0.5 rounded uppercase tracking-widest border border-red-100">Sold Out</span>
                                 ) : isFewLeft ? (
                                   <span className="bg-amber-50 text-amber-600 font-black text-[9px] px-2 py-0.5 rounded tracking-wide border border-amber-200 animate-pulse">
                                     🔥 Only {remaining} left!
                                   </span>
                                 ) : null}
                               </div>
                               <p title={t.desc} className="text-xs text-slate-500 font-medium line-clamp-2">{t.desc}</p>
                             </div>
                          </div>
                          <div className="text-left sm:text-right shrink-0 pl-8 sm:pl-2">
                             <p className={`text-base sm:text-lg font-black ${isSoldOut ? 'text-slate-400' : 'text-slate-900'}`}>
                               {Number(t.price) === 0 ? 'FREE' : `₹${t.price}`}
                             </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              <div className="space-y-4 pt-4 border-t border-slate-100">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Attendee Information</label>
                
                <div className="relative">
                  <User className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    required
                    type="text"
                    placeholder="Full Name"
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-14 pr-6 focus:border-primary outline-none transition-all text-slate-900 font-medium"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="relative">
                  <Phone className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    required
                    type="tel"
                    placeholder="Mobile Number"
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-14 pr-6 focus:border-primary outline-none transition-all text-slate-900 font-medium"
                    value={formData.mobile}
                    onChange={(e) => setFormData({...formData, mobile: e.target.value})}
                  />
                </div>

                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    required
                    type="email"
                    placeholder="Email Address"
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-14 pr-6 focus:border-primary outline-none transition-all text-slate-900 font-medium"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                  />
                </div>

                <div className="relative">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    required
                    type="text"
                    placeholder="City"
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-14 pr-6 focus:border-primary outline-none transition-all text-slate-900 font-medium"
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                  />
                </div>

                {eventPassUserLimit > 1 && accompanyingUsers.length > 0 && (
                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] font-black text-primary uppercase tracking-widest block">
                        👥 Group Pass Accompanying Guests ({accompanyingUsers.length})
                      </label>
                      <span className="text-[9px] bg-primary/10 text-primary px-2 py-0.5 rounded font-black uppercase shrink-0">
                        Tier Limit: {eventPassUserLimit} max
                      </span>
                    </div>
                    {accompanyingUsers.map((guestName, gIdx) => (
                      <div key={gIdx} className="relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                          #{gIdx + 1}
                        </span>
                        <input 
                          type="text"
                          placeholder={`Accompanying Guest ${gIdx + 1} Name`}
                          className="w-full bg-slate-50 border border-black/5 rounded-2xl py-3 pl-12 pr-4 focus:border-primary outline-none transition-all text-slate-900 font-medium text-base sm:text-xs placeholder:text-slate-400"
                          value={guestName}
                          onChange={(e) => handleGuestChange(gIdx, e.target.value)}
                          required
                        />
                      </div>
                    ))}
                    <p className="text-[10px] text-slate-400 font-medium leading-relaxed">
                      All named accompanying users will be authorized for group entry under your shared master QR pass scan.
                    </p>
                  </div>
                )}

                {/* When event offers BOTH Online & Offline and ticket price > 0, let attendee choose */}
                {eventPaymentMethod === 'both' && isPaidTicket && (
                  <div className="space-y-2 pt-3 border-t border-slate-100">
                    <label className="text-[11px] font-black text-slate-700 uppercase tracking-wider block">
                      Choose Payment Method
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div
                        onClick={() => setSelectedPaymentMode('online')}
                        className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all flex items-center gap-3 select-none ${
                          selectedPaymentMode === 'online'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${selectedPaymentMode === 'online' ? 'border-primary' : 'border-slate-300'}`}>
                          {selectedPaymentMode === 'online' && <div className="w-2 h-2 rounded-full bg-primary" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <CreditCard className="w-3.5 h-3.5 text-primary" />
                            Pay Online
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">UPI, Cards, Netbanking</p>
                        </div>
                      </div>

                      <div
                        onClick={() => setSelectedPaymentMode('offline')}
                        className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-all flex items-center gap-3 select-none ${
                          selectedPaymentMode === 'offline'
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${selectedPaymentMode === 'offline' ? 'border-primary' : 'border-slate-300'}`}>
                          {selectedPaymentMode === 'offline' && <div className="w-2 h-2 rounded-full bg-primary" />}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                            <Building className="w-3.5 h-3.5 text-amber-600" />
                            Pay at Entry Gate
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">Cash / POS at venue</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <button 
                type="submit" 
                disabled={isSelectedSoldOut}
                className={`w-full py-5 rounded-2xl font-black transition-all flex items-center justify-center gap-2 shadow-xl mt-8 ${
                  isSelectedSoldOut 
                    ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                    : 'bg-primary hover:bg-primary-hover text-white shadow-primary/20'
                }`}
              >
                {isSelectedSoldOut ? "Category Sold Out" : showPaymentStep ? "Proceed to Checkout" : "Proceed to Verify"} 
                {!isSelectedSoldOut && <ArrowRight className="w-5 h-5" />}
              </button>
            </motion.form>
          )}

          {step === 2 && showPaymentStep && (
            <motion.div 
              key="payment"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="mb-6 text-center">
                 <div className="w-14 h-14 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/10">
                   <ShieldCheck className="w-7 h-7 text-primary" />
                 </div>
                 <h2 className="text-2xl font-black text-slate-900">Razorpay Checkout</h2>
                 <p className="text-slate-500 text-xs font-medium mt-1">Secure payment powered by Razorpay (cards, UPI, netbanking)</p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-black/5 space-y-3 text-sm">
                 <div className="flex justify-between items-center pb-3 border-b border-black/5">
                   <span className="text-slate-500">Selected Pass</span>
                   <span className="font-bold text-slate-900">{selectedTicket.name}</span>
                 </div>
                 <div className="flex justify-between items-center pb-3 border-b border-black/5">
                   <span className="text-slate-500">Amount</span>
                   <span className="font-medium text-slate-900">₹{selectedTicket.price}</span>
                 </div>
                 <div className="flex justify-between items-center text-primary font-black text-base pt-1">
                   <span>Total payable</span>
                   <span>₹{selectedTicket.price}</span>
                 </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-black/5 text-xs text-slate-500 text-center font-medium leading-relaxed">
                You will be redirected to Razorpay&apos;s hosted page. Use test mode keys in development (see Razorpay dashboard test cards / UPI).
              </div>

              <div className="flex gap-3 pt-4">
                 <button 
                   type="button" 
                   onClick={() => { setStep(1); setRazorpayDetails(null); }} 
                   disabled={loading}
                   className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-xl font-bold transition-all text-sm"
                 >
                   Back
                 </button>
                 <button 
                   type="button"
                   onClick={() => void handleRazorpayCheckout()}
                   disabled={loading}
                   className="flex-[2] bg-primary hover:bg-primary-hover text-white py-4 rounded-xl font-black transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 text-sm"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : `Pay ₹${selectedTicket.price} with Razorpay`}
                 </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="otp"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8 text-center"
            >
              <div>
                 <h2 className="text-3xl font-black text-slate-900 mb-2">Verify Email Code</h2>
                 <p className="text-slate-500 font-medium text-sm">Enter the 6-digit code dispatched to <span className="text-primary font-bold">{formData.email}</span></p>
              </div>
              
              <div className="flex justify-center gap-1.5 sm:gap-3">
                {otpValues.map((val, i) => (
                  <input 
                    key={i}
                    id={`otp-input-${i}`}
                    type="text"
                    maxLength={1}
                    className="w-10 h-14 sm:w-12 sm:h-16 bg-slate-50 border border-black/5 rounded-xl sm:rounded-2xl text-center text-xl sm:text-2xl font-black focus:border-primary outline-none transition-all text-slate-900"
                    value={val}
                    onChange={(e) => handleOtpChange(i, e.target.value)} 
                  />
                ))}
              </div>

              <p className="text-[11px] text-slate-400 font-medium">
                 💡 Tip for Demo: Check your backend terminal for the verification code & live preview link, or enter test code <span className="font-bold text-slate-600">123456</span>
              </p>

              <button 
                onClick={handleVerifyOTP}
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Confirm Registration'}
              </button>
              
              <button
                type="button"
                onClick={() => {
                  setRazorpayDetails(null);
                  setOtpValues(['', '', '', '', '', '']);
                  setStep(1);
                }}
                className="text-slate-400 text-xs font-bold hover:text-primary transition-colors underline underline-offset-4"
              >
                Edit attendee details
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const ArrowRight = ({ className }: { className?: string }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

export default RegistrationForm;
