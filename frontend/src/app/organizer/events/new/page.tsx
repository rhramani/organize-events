"use client";
import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Upload,
  MapPin,
  Calendar,
  Users,
  CheckCircle2,
  Ticket,
  Loader2,
  Trash2,
  Edit2,
  ShieldCheck,
  CreditCard,
  Building,
  FileText,
  Clock,
  Plus,
  AlertCircle,
  Sparkles,
  Info
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetToken, secureGetItem } from '@/utils/secureStorage';

interface TicketTier {
  category: string;
  price: number;
  limit: number;
  sold: number;
  maxPerUser: number;
  saleStart?: string;
  saleEnd?: string;
  description: string;
  isActive: boolean;
}

const CATEGORIES = [
  'Religious',
  'Cultural',
  'Music',
  'Sports',
  'Education',
  'Business',
  'Community',
  'Other'
];

const CreateEvent = () => {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State across all 5 steps
  const [formData, setFormData] = useState({
    // Step 1: Basic Information
    title: '',
    category: 'Religious',
    description: '',
    bannerUrl: '',
    startDate: '',
    startTime: '',
    endTime: '',
    venue: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
    mapLocation: '',
    capacity: 500,
    passUserLimit: 1,
    publishingStatus: 'published' as 'draft' | 'published' | 'scheduled',
    scheduledPublishTime: '',

    // Step 2: Tickets / Passes
    isPaid: false,
    paymentMethod: 'online' as 'online' | 'offline' | 'both',
    tickets: [
      {
        category: 'General Entry',
        price: 0,
        limit: 500,
        sold: 0,
        maxPerUser: 1,
        saleStart: '',
        saleEnd: '',
        description: 'Standard admission pass',
        isActive: true
      }
    ] as TicketTier[],

    // Step 4: Organizer & Additional Details
    organizerName: '',
    organizerContact: '',
    organizerEmail: '',
    website: '',
    socialMedia: '',
    ageRestriction: '',
    parkingInfo: '',
    accessibilityInfo: '',
    foodBeverageInfo: '',
    specialInstructions: '',
    termsAndConditions: '',
    cancellationPolicy: '',
    refundPolicy: ''
  });

  // Check auth and active subscription status; pre-fill organizer info
  useEffect(() => {
    const token = secureGetToken();
    if (!token) {
      router.push('/login');
      return;
    }
    const user = secureGetItem('user');
    if (user?.isActive === false || (user?.subscription?.status && user?.subscription?.status !== 'ACTIVE')) {
      toast.error('Account inactive: Your organizer account or subscription is currently inactive.');
      router.push('/organizer/dashboard');
      return;
    }

    // Pre-fill organizer profile if available
    setFormData((prev) => ({
      ...prev,
      organizerName: prev.organizerName || user.name || '',
      organizerContact: prev.organizerContact || user.mobile || '',
      organizerEmail: prev.organizerEmail || user.email || ''
    }));

    // Fetch fresh profile in background
    axios
      .get('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then((res) => {
        if (res.data) {
          setFormData((prev) => ({
            ...prev,
            organizerName: prev.organizerName || res.data.name || '',
            organizerContact: prev.organizerContact || res.data.mobile || '',
            organizerEmail: prev.organizerEmail || res.data.email || ''
          }));
        }
      })
      .catch((err) => console.warn('Could not auto-fetch profile', err));
  }, [router]);

  const isOnlinePaymentEnabled = formData.paymentMethod === 'online' || formData.paymentMethod === 'both';
  const isOfflinePaymentEnabled = formData.paymentMethod === 'offline' || formData.paymentMethod === 'both';

  const togglePaymentMode = (mode: 'online' | 'offline') => {
    if (mode === 'online') {
      if (isOnlinePaymentEnabled && !isOfflinePaymentEnabled) {
        toast.error('At least one payment mode must be enabled for paid events.');
        return;
      }
      const nextOnline = !isOnlinePaymentEnabled;
      const nextMethod = nextOnline && isOfflinePaymentEnabled ? 'both' : nextOnline ? 'online' : 'offline';
      setFormData((prev) => ({ ...prev, paymentMethod: nextMethod }));
    } else {
      if (isOfflinePaymentEnabled && !isOnlinePaymentEnabled) {
        toast.error('At least one payment mode must be enabled for paid events.');
        return;
      }
      const nextOffline = !isOfflinePaymentEnabled;
      const nextMethod = nextOffline && isOnlinePaymentEnabled ? 'both' : nextOffline ? 'offline' : 'online';
      setFormData((prev) => ({ ...prev, paymentMethod: nextMethod }));
    }
  };

  // Image Upload handler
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
      setFormData((prev) => ({ ...prev, bannerUrl: res.data.url }));
      toast.success('Banner uploaded successfully!', { id: toastId });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload image.', { id: toastId });
    } finally {
      setUploadingImage(false);
    }
  };

  // Ticket Management
  const handleTicketChange = (index: number, field: keyof TicketTier, value: any) => {
    const updatedTickets = [...formData.tickets];
    updatedTickets[index] = {
      ...updatedTickets[index],
      [field]: field === 'price' || field === 'limit' || field === 'maxPerUser' ? Number(value) : value
    };
    setFormData((prev) => ({ ...prev, tickets: updatedTickets }));
  };

  const addTicketCategory = () => {
    const remaining = Math.max(0, formData.capacity - allocatedCapacity);
    const newTier: TicketTier = {
      category: formData.isPaid ? 'VIP Pass' : `Pass Tier ${formData.tickets.length + 1}`,
      price: formData.isPaid ? 299 : 0,
      limit: remaining > 0 ? remaining : 100,
      sold: 0,
      maxPerUser: formData.isPaid ? 2 : 1,
      saleStart: '',
      saleEnd: '',
      description: '',
      isActive: true
    };
    setFormData((prev) => ({ ...prev, tickets: [...prev.tickets, newTier] }));
  };

  const removeTicketCategory = (index: number) => {
    if (formData.tickets.length <= 1) {
      toast.error('You must retain at least one ticket/pass category.');
      return;
    }
    const updatedTickets = formData.tickets.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, tickets: updatedTickets }));
  };

  // Live Capacity Calculations
  const allocatedCapacity = useMemo(() => {
    return formData.tickets.reduce((acc, t) => acc + Number(t.limit || 0), 0);
  }, [formData.tickets]);

  const remainingCapacity = formData.capacity - allocatedCapacity;
  const isCapacityExceeded = allocatedCapacity > formData.capacity;

  // Sync default ticket limit when capacity changes for a single ticket
  const handleTotalCapacityChange = (newCap: number) => {
    setFormData((prev) => {
      const updatedTickets = [...prev.tickets];
      if (updatedTickets.length === 1) {
        updatedTickets[0] = { ...updatedTickets[0], limit: newCap };
      }
      return { ...prev, capacity: newCap, tickets: updatedTickets };
    });
  };

  // Step 1 Validation
  const validateStep1 = () => {
    if (!formData.title.trim()) {
      toast.error('Event title is required.');
      return false;
    }
    if (!formData.category) {
      toast.error('Event category is required.');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Event description is required.');
      return false;
    }
    if (!formData.startDate) {
      toast.error('Event date is required.');
      return false;
    }
    if (!formData.startTime) {
      toast.error('Start time is required.');
      return false;
    }
    if (!formData.endTime) {
      toast.error('End time is required.');
      return false;
    }
    if (formData.startTime && formData.endTime) {
      const [sH, sM] = formData.startTime.split(':').map(Number);
      const [eH, eM] = formData.endTime.split(':').map(Number);
      if (eH * 60 + eM <= sH * 60 + sM) {
        toast.error('End time must be after start time.');
        return false;
      }
    }
    if (!formData.venue.trim()) {
      toast.error('Venue name is required.');
      return false;
    }
    if (!formData.address.trim()) {
      toast.error('Full address is required.');
      return false;
    }
    if (!formData.city.trim()) {
      toast.error('City is required.');
      return false;
    }
    if (!formData.state.trim()) {
      toast.error('State is required.');
      return false;
    }
    if (!formData.pincode.trim()) {
      toast.error('Pincode is required.');
      return false;
    }
    if (!formData.capacity || Number(formData.capacity) <= 0) {
      toast.error('Event capacity must be greater than 0.');
      return false;
    }
    if (formData.publishingStatus === 'scheduled' && !formData.scheduledPublishTime) {
      toast.error('Publish date & time is required for scheduled events.');
      return false;
    }
    return true;
  };

  // Step 2 Validation
  const validateStep2 = () => {
    if (!formData.tickets || formData.tickets.length === 0) {
      toast.error('Please configure at least one ticket/pass category.');
      return false;
    }
    for (const t of formData.tickets) {
      if (!t.category.trim()) {
        toast.error('All ticket/pass categories must have a name.');
        return false;
      }
      if (formData.isPaid && (t.price === undefined || isNaN(Number(t.price)) || Number(t.price) < 0)) {
        toast.error(`Invalid price for ticket "${t.category}".`);
        return false;
      }
      if (Number(t.limit) < 1 || isNaN(Number(t.limit))) {
        toast.error(`Please set a valid capacity of at least 1 for "${t.category}".`);
        return false;
      }
      if (Number(t.maxPerUser) < 1 || isNaN(Number(t.maxPerUser))) {
        toast.error(`Maximum per user must be at least 1 for "${t.category}".`);
        return false;
      }
    }
    if (allocatedCapacity > formData.capacity) {
      toast.error('Ticket capacity cannot exceed the total event capacity.');
      return false;
    }
    return true;
  };

  // Step 3 Validation
  const validateStep3 = () => {
    if (!formData.organizerName.trim()) {
      toast.error('Organizer name is required.');
      return false;
    }
    if (!formData.organizerContact.trim()) {
      toast.error('Organizer contact number is required.');
      return false;
    }
    if (!formData.organizerEmail.trim()) {
      toast.error('Organizer email address is required.');
      return false;
    }
    return true;
  };

  // Submit / Publish Event Payload Generator
  const buildPayload = (overrideStatus?: 'draft' | 'published' | 'scheduled') => {
    const status = overrideStatus || formData.publishingStatus;
    const isPublished = status === 'published';

    // Normalize tickets
    const ticketsPayload = formData.tickets.map((t) => ({
      category: t.category.trim(),
      price: formData.isPaid ? Number(t.price || 0) : 0,
      limit: Number(t.limit),
      sold: Number(t.sold || 0),
      maxPerUser: Number(t.maxPerUser || 1),
      saleStart: t.saleStart ? new Date(t.saleStart) : undefined,
      saleEnd: t.saleEnd ? new Date(t.saleEnd) : undefined,
      description: t.description || '',
      isActive: t.isActive !== false
    }));

    return {
      title: formData.title.trim(),
      category: formData.category,
      description: formData.description.trim(),
      bannerUrl: formData.bannerUrl,
      venue: formData.venue.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      pincode: formData.pincode.trim(),
      mapLocation: formData.mapLocation.trim(),
      startDate: formData.startDate,
      startTime: formData.startTime,
      endTime: formData.endTime,
      capacity: Number(formData.capacity),
      passUserLimit: Number(formData.passUserLimit || 1),
      isPaid: formData.isPaid,
      isFree: !formData.isPaid,
      paymentMethod: formData.isPaid ? formData.paymentMethod : undefined,
      publishingStatus: status,
      scheduledPublishTime: status === 'scheduled' && formData.scheduledPublishTime ? new Date(formData.scheduledPublishTime) : undefined,
      isPublished,
      tickets: ticketsPayload,
      organizerName: formData.organizerName.trim(),
      organizerContact: formData.organizerContact.trim(),
      organizerEmail: formData.organizerEmail.trim(),
      website: formData.website.trim(),
      socialMedia: formData.socialMedia.trim(),
      ageRestriction: formData.ageRestriction.trim(),
      parkingInfo: formData.parkingInfo.trim(),
      accessibilityInfo: formData.accessibilityInfo.trim(),
      foodBeverageInfo: formData.foodBeverageInfo.trim(),
      specialInstructions: formData.specialInstructions.trim(),
      termsAndConditions: formData.termsAndConditions.trim(),
      cancellationPolicy: formData.cancellationPolicy.trim(),
      refundPolicy: formData.refundPolicy.trim()
    };
  };

  // Execute API Save / Publish
  const handleFinalSubmit = async (overrideStatus?: 'draft' | 'published' | 'scheduled') => {
    const user = secureGetItem('user');
    if (user?.isActive === false || (user?.subscription?.status && user?.subscription?.status !== 'ACTIVE')) {
      toast.error('Account inactive: Your organizer account or subscription is currently inactive.');
      return;
    }

    if (!overrideStatus && (!validateStep1() || !validateStep2() || !validateStep3())) {
      return;
    }

    setLoading(true);
    const toastId = toast.loading('Processing event creation...');
    try {
      const token = secureGetToken();
      const payload = buildPayload(overrideStatus);

      await axios.post('http://localhost:5000/api/organizer/events', payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const actionText =
        payload.publishingStatus === 'published'
          ? 'Event published and live now!'
          : payload.publishingStatus === 'scheduled'
            ? 'Event scheduled successfully!'
            : 'Event saved as draft!';

      toast.success(actionText, { id: toastId });
      router.push('/organizer/dashboard');
    } catch (error: any) {
      console.error('Event creation error:', error);
      toast.error(error.response?.data?.message || 'Failed to save event. Please check required fields.', {
        id: toastId
      });
    } finally {
      setLoading(false);
    }
  };

  // Quick save as draft
  const handleSaveAsDraft = async () => {
    if (!formData.title.trim()) {
      toast.error('Event title is required to save as draft.');
      return;
    }
    setSavingDraft(true);
    try {
      await handleFinalSubmit('draft');
    } finally {
      setSavingDraft(false);
    }
  };

  const stepTitles = [
    'Basic Information',
    'Tickets / Passes',
    'Additional Details',
    'Review & Publish'
  ];

  return (
    <div className="min-h-screen pt-24 px-4 sm:px-6 pb-24 bg-slate-50 text-slate-900">
      <Toaster position="top-right" />
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between mb-8">
          <Link
            href="/organizer/dashboard"
            className="flex items-center gap-2 text-slate-500 hover:text-primary font-bold transition-colors group text-sm"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </Link>
          <button
            type="button"
            onClick={handleSaveAsDraft}
            disabled={savingDraft || loading}
            className="text-xs font-bold text-slate-600 hover:text-primary bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {savingDraft ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileText className="w-3.5 h-3.5" />}
            Save as Draft
          </button>
        </div>

        {/* Page Header & Step Indicator */}
        <div className="mb-10">
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900 mb-2">
            Create <span className="text-primary">Event</span>
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Configure your event information, ticketing tiers, entry security, and publishing options.
          </p>

          {/* Interactive Step Navigator */}
          <div className="mt-6 sm:mt-8 flex sm:grid sm:grid-cols-4 overflow-x-auto no-scrollbar gap-2 sm:gap-4 pb-2 sm:pb-0">
            {stepTitles.map((title, idx) => {
              const stepNum = idx + 1;
              const isCurrent = step === stepNum;
              const isPassed = step > stepNum;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    // Allow jumping back anytime, or jump forward if basic validations pass
                    if (stepNum < step) {
                      setStep(stepNum);
                    } else if (step === 1 && validateStep1()) {
                      setStep(stepNum);
                    } else if (step === 2 && validateStep2()) {
                      setStep(stepNum);
                    } else if (step === 3 && validateStep3()) {
                      setStep(stepNum);
                    }
                  }}
                  className={`text-left p-2.5 sm:p-3 rounded-xl border transition-all shrink-0 min-w-[140px] sm:min-w-0 sm:shrink ${
                    isCurrent
                      ? 'bg-primary text-white border-primary shadow-md shadow-primary/20'
                      : isPassed
                        ? 'bg-primary/10 text-primary border-primary/20 hover:bg-primary/15'
                        : 'bg-white text-slate-400 border-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${
                        isCurrent
                          ? 'bg-white text-primary'
                          : isPassed
                            ? 'bg-primary text-white'
                            : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      {isPassed ? '✓' : stepNum}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">
                      Step {stepNum}
                    </span>
                  </div>
                  <p className={`text-xs font-bold truncate ${isCurrent ? 'text-white' : isPassed ? 'text-slate-900' : 'text-slate-400'}`}>
                    {title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Card */}
        <div className="bg-white border border-slate-200 rounded-2xl sm:rounded-3xl p-4 sm:p-8 md:p-10 shadow-sm">
          {/* ================= STEP 1: BASIC INFORMATION ================= */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 1 — Basic Information</h3>
                <p className="text-slate-500 text-xs font-medium mt-1">Provide core event details, dates, venue, and publishing status.</p>
              </div>

              {/* Section 1: Event Information */}
              <div className="space-y-6 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Sparkles className="w-4 h-4" />
                  <span>EVENT INFORMATION</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-2 space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Event Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Shri Krishna Janmashtami Mahotsav 2026"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all placeholder:text-slate-400 text-sm"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Event Category <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm cursor-pointer"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                    Event Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell your attendees all about the event, scheduled performances, schedule, and cultural attractions..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl p-4 font-medium outline-none transition-all resize-none placeholder:text-slate-400 text-sm"
                  />
                </div>

                {/* Banner Upload with Preview, Replace, and Remove */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                    Banner Image <span className="text-red-500">*</span>
                  </label>
                  {formData.bannerUrl ? (
                    <div className="relative rounded-2xl overflow-hidden border border-slate-200 max-h-64 group bg-slate-100">
                      <img
                        src={formData.bannerUrl}
                        alt="Event Banner"
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                        <label className="bg-white text-slate-900 font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 cursor-pointer hover:bg-slate-50 transition-colors">
                          <Upload className="w-3.5 h-3.5 text-primary" /> Replace Image
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                        <button
                          type="button"
                          onClick={() => setFormData({ ...formData, bannerUrl: '' })}
                          className="bg-red-500 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-2 hover:bg-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="block border-2 border-dashed border-slate-200 bg-slate-50/60 rounded-2xl p-8 text-center hover:border-primary/50 hover:bg-primary/5 transition-all cursor-pointer group">
                      <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                      {uploadingImage ? (
                        <div className="py-4">
                          <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                          <p className="text-xs font-bold text-slate-500">Uploading banner to storage...</p>
                        </div>
                      ) : (
                        <div className="py-2">
                          <div className="w-12 h-12 bg-white border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                            <Upload className="w-5 h-5 text-slate-400 group-hover:text-primary transition-colors" />
                          </div>
                          <p className="font-bold text-slate-800 text-sm mb-0.5">Click to upload banner image</p>
                          <p className="text-xs text-slate-400">PNG, JPG, WEBP up to 10MB</p>
                        </div>
                      )}
                    </label>
                  )}
                </div>
              </div>

              {/* Section 2: Date & Time */}
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Calendar className="w-4 h-4" />
                  <span>DATE & TIME</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Event Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Start Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={formData.startTime}
                      onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      End Time <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="time"
                      value={formData.endTime}
                      onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Venue */}
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <MapPin className="w-4 h-4" />
                  <span>VENUE & LOCATION</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Venue Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Shree Krishna Community Hall"
                      value={formData.venue}
                      onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Full Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 123 Temple Road, Satellite"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ahmedabad"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Gujarat"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Pincode <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 380015"
                      value={formData.pincode}
                      onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Map Link / Coordinates <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Google Maps URL"
                      value={formData.mapLocation}
                      onChange={(e) => setFormData({ ...formData, mapLocation: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Section 4: Capacity & Pass Group Limit */}
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Users className="w-4 h-4" />
                  <span>CAPACITY & GROUP LIMITS</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Total Capacity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      placeholder="500"
                      value={formData.capacity || ''}
                      onChange={(e) => handleTotalCapacityChange(Number(e.target.value))}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                    <p className="text-[11px] text-slate-500">
                      Overall maximum attendee limit for this event venue.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Pass Group User Limit <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={formData.passUserLimit || 1}
                      onChange={(e) => setFormData({ ...formData, passUserLimit: Number(e.target.value) })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                    <p className="text-[11px] text-slate-500">
                      Set the maximum number of attendees allowed under a single pass (1 = Single attendee, 2 = Main + 1 guest, 3 = Main + 2 guests).
                    </p>
                  </div>
                </div>
              </div>

              {/* Section 5: Publishing Status */}
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Clock className="w-4 h-4" />
                  <span>PUBLISHING STATUS</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Publishing Status <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.publishingStatus}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          publishingStatus: e.target.value as 'draft' | 'published' | 'scheduled'
                        })
                      }
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm cursor-pointer"
                    >
                      <option value="published">Active / Published Immediately</option>
                      <option value="scheduled">Scheduled for Later</option>
                      <option value="draft">Save as Draft (Private)</option>
                    </select>
                  </div>

                  {formData.publishingStatus === 'scheduled' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                        Publish Date & Time <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.scheduledPublishTime}
                        onChange={(e) => setFormData({ ...formData, scheduledPublishTime: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                      />
                      <p className="text-[11px] text-slate-500">
                        The event will not be publicly visible before this scheduled time.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons for Step 1 */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-8 border-t border-slate-200">
                <button
                  type="button"
                  onClick={handleSaveAsDraft}
                  disabled={savingDraft || loading}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3.5 rounded-xl font-bold transition-all text-sm cursor-pointer justify-center text-center"
                >
                  Save as Draft
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep1()) {
                      setStep(2);
                    }
                  }}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  Continue to Tickets <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 2: TICKETS / PASSES ================= */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 2 — Tickets & Passes</h3>
              </div>

              {/* Entry Type & Payment Mode Selection */}
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-6">
                <div>
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-3">
                    ENTRY TYPE <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label
                      onClick={() => {
                        setFormData((prev) => {
                          const freeTickets = prev.tickets.map((t) => ({ ...t, price: 0 }));
                          return { ...prev, isPaid: false, tickets: freeTickets };
                        });
                      }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                        !formData.isPaid
                          ? 'border-primary bg-primary/5 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="entryType"
                        checked={!formData.isPaid}
                        onChange={() => {}}
                        className="accent-primary w-4 h-4"
                      />
                      <div>
                        <p className="font-black text-slate-900 text-sm">Free Event</p>
                      </div>
                    </label>

                    <label
                      onClick={() => {
                        setFormData((prev) => {
                          const paidTickets = prev.tickets.map((t, idx) => ({
                            ...t,
                            price: t.price > 0 ? t.price : idx === 0 ? 299 : 499
                          }));
                          return { ...prev, isPaid: true, tickets: paidTickets };
                        });
                      }}
                      className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 ${
                        formData.isPaid
                          ? 'border-primary bg-primary/5 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="entryType"
                        checked={formData.isPaid}
                        onChange={() => {}}
                        className="accent-primary w-4 h-4"
                      />
                      <div>
                        <p className="font-black text-slate-900 text-sm">Paid Event</p>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Payment Mode (only when Paid Event is selected) */}
                {formData.isPaid && (
                  <div className="pt-4 border-t border-slate-200">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
                      <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                        PAYMENT MODE <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-slate-400 font-medium">
                        Select one or both payment methods (Checkboxes)
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div
                        onClick={() => togglePaymentMode('online')}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 select-none ${
                          isOnlinePaymentEnabled
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isOnlinePaymentEnabled}
                          onChange={() => {}}
                          className="accent-primary w-4 h-4 rounded cursor-pointer pointer-events-none"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <CreditCard className="w-4 h-4 text-primary" />
                            <p className="font-black text-slate-900 text-sm">Online Payment</p>
                            {isOnlinePaymentEnabled && (
                              <span className="text-[10px] bg-primary/10 text-primary font-bold px-1.5 py-0.5 rounded ml-auto">Active</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div
                        onClick={() => togglePaymentMode('offline')}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center gap-3 select-none ${
                          isOfflinePaymentEnabled
                            ? 'border-primary bg-primary/5 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isOfflinePaymentEnabled}
                          onChange={() => {}}
                          className="accent-primary w-4 h-4 rounded cursor-pointer pointer-events-none"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-1.5">
                            <Building className="w-4 h-4 text-amber-600" />
                            <p className="font-black text-slate-900 text-sm">Offline Payment at Gate</p>
                            {isOfflinePaymentEnabled && (
                              <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded ml-auto">Active</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Ticket / Pass Categories Header & Live Capacity Indicator */}
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h4 className="text-base font-bold text-slate-900">
                      {formData.isPaid ? 'Ticket Categories' : 'Pass Categories'}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={addTicketCategory}
                    className="bg-primary/10 hover:bg-primary text-primary hover:text-white px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    {formData.isPaid ? 'Add Ticket Category' : 'Add Pass Category'}
                  </button>
                </div>

                {/* Live Capacity Meter */}
                <div
                  className={`p-4 rounded-2xl border transition-all ${
                    isCapacityExceeded
                      ? 'bg-red-50 border-red-200 text-red-700'
                      : 'bg-primary/5 border-primary/20 text-slate-900'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {isCapacityExceeded ? (
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                      ) : (
                        <Users className="w-5 h-5 text-primary shrink-0" />
                      )}
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider">
                          Ticket Allocation Status
                        </p>
                        <p className="text-xs font-medium opacity-80">
                          Allocated: <strong className="font-black">{allocatedCapacity}</strong> / {formData.capacity} Total Capacity
                          {!isCapacityExceeded && ` • Remaining: ${remainingCapacity}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`text-lg font-black px-3 py-1 rounded-xl ${
                          isCapacityExceeded
                            ? 'bg-red-100 text-red-600'
                            : remainingCapacity === 0
                              ? 'bg-green-100 text-green-700'
                              : 'bg-primary/10 text-primary'
                        }`}
                      >
                        {allocatedCapacity} / {formData.capacity}
                      </span>
                    </div>
                  </div>

                  {isCapacityExceeded && (
                    <p className="text-xs font-bold text-red-600 mt-2">
                      ⚠️ Ticket capacity cannot exceed the total event capacity. Please adjust the tier limits.
                    </p>
                  )}
                </div>

                {/* Ticket Tier Cards */}
                <div className="space-y-4">
                  {formData.tickets.map((ticket, index) => (
                    <div
                      key={index}
                      className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4 hover:border-slate-300 transition-all shadow-xs"
                    >
                      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                        <span className="text-xs font-black text-slate-400 uppercase tracking-wider">
                          Tier #{index + 1}
                        </span>
                        {formData.tickets.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeTicketCategory(index)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded-lg transition-colors cursor-pointer"
                            title="Delete tier"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
                        <div className="sm:col-span-4 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            {formData.isPaid ? 'Ticket Name *' : 'Pass Name *'}
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. General Entry or VIP Pass"
                            value={ticket.category}
                            onChange={(e) => handleTicketChange(index, 'category', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-bold text-sm text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="sm:col-span-2 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Price (₹) *
                          </label>
                          <input
                            type="number"
                            min="0"
                            disabled={!formData.isPaid}
                            value={formData.isPaid ? ticket.price : 0}
                            onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                            className={`w-full border rounded-xl p-3 font-bold text-sm outline-none transition-all ${
                              formData.isPaid
                                ? 'bg-white border-slate-200 text-slate-900 focus:border-primary'
                                : 'bg-slate-100 border-slate-200 text-slate-400 cursor-not-allowed'
                            }`}
                          />
                        </div>

                        <div className="sm:col-span-3 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Capacity Quota *
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={ticket.limit}
                            onChange={(e) => handleTicketChange(index, 'limit', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-bold text-sm text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="sm:col-span-3 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Max Per User *
                          </label>
                          <input
                            type="number"
                            min="1"
                            max="10"
                            value={ticket.maxPerUser || 1}
                            onChange={(e) => handleTicketChange(index, 'maxPerUser', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-bold text-sm text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>

                      {/* Additional Ticket Details: Description & Sale Period */}
                      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2">
                        <div className="sm:col-span-6 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Tier Description <span className="text-slate-400 font-normal">(Optional)</span>
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Stage front row access, complimentary refreshments"
                            value={ticket.description}
                            onChange={(e) => handleTicketChange(index, 'description', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-medium text-xs text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="sm:col-span-3 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Sale Start Date
                          </label>
                          <input
                            type="date"
                            value={ticket.saleStart || ''}
                            onChange={(e) => handleTicketChange(index, 'saleStart', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-medium text-xs text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>

                        <div className="sm:col-span-3 space-y-1.5">
                          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                            Sale End Date
                          </label>
                          <input
                            type="date"
                            value={ticket.saleEnd || ''}
                            onChange={(e) => handleTicketChange(index, 'saleEnd', e.target.value)}
                            className="w-full bg-white border border-slate-200 rounded-xl p-3 font-medium text-xs text-slate-900 outline-none focus:border-primary transition-all"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons for Step 2 */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-8 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3.5 rounded-xl font-bold transition-all text-sm cursor-pointer justify-center text-center"
                >
                  Back to Basic Info
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep2()) {
                      setStep(3);
                    }
                  }}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  Continue to Additional Details <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 3: ORGANIZER / ADDITIONAL DETAILS ================= */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Step 3 — Organizer &amp; Event Details</h3>
                <p className="text-slate-500 text-xs font-medium mt-1">
                  Organizer contact details (auto pre-filled) and optional attendee guidance.
                </p>
              </div>

              {/* Organizer Profile Information (Pre-filled) */}
              <div className="space-y-6 pt-4 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Building className="w-4 h-4" />
                  <span>ORGANIZER CONTACT DETAILS</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Organizer Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Shree Krishna Seva Samiti"
                      value={formData.organizerName}
                      onChange={(e) => setFormData({ ...formData, organizerName: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Contact Number <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9876543210"
                      value={formData.organizerContact}
                      onChange={(e) => setFormData({ ...formData, organizerContact: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      placeholder="e.g. contact@shreekrishnasamiti.org"
                      value={formData.organizerEmail}
                      onChange={(e) => setFormData({ ...formData, organizerEmail: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-bold outline-none transition-all text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Event Guidelines */}
              <div className="space-y-6 pt-6 border-t border-slate-100">
                <div className="flex items-center gap-2 text-primary font-bold text-sm">
                  <Info className="w-4 h-4" />
                  <span>OPTIONAL EVENT INFORMATION</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Official Website <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://example.org"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Social Media Handle / Link <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <input
                      type="text"
                      placeholder="@shreekrishnasamiti"
                      value={formData.socialMedia}
                      onChange={(e) => setFormData({ ...formData, socialMedia: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Age Restriction
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. All Ages Welcome"
                      value={formData.ageRestriction}
                      onChange={(e) => setFormData({ ...formData, ageRestriction: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Parking Information
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Free parking on premises"
                      value={formData.parkingInfo}
                      onChange={(e) => setFormData({ ...formData, parkingInfo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                      Food & Beverage
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Traditional Mahaprasad provided"
                      value={formData.foodBeverageInfo}
                      onChange={(e) => setFormData({ ...formData, foodBeverageInfo: e.target.value })}
                      className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl py-3.5 px-4 font-medium outline-none transition-all text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
                    Special Instructions for Attendees
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Please bring your QR pass and photo ID for swift scanner verification at Gate 1."
                    value={formData.specialInstructions}
                    onChange={(e) => setFormData({ ...formData, specialInstructions: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 focus:bg-white focus:border-primary text-slate-900 rounded-xl p-3.5 font-medium outline-none transition-all resize-none text-sm"
                  />
                </div>
              </div>

              {/* Action Buttons for Step 3 */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-8 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3.5 rounded-xl font-bold transition-all text-sm cursor-pointer justify-center text-center"
                >
                  Back to Tickets
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (validateStep3()) {
                      setStep(4);
                    }
                  }}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-md shadow-primary/20 flex items-center justify-center gap-2 text-sm cursor-pointer"
                >
                  Continue to Review &amp; Publish <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          )}

          {/* ================= STEP 4: REVIEW & PUBLISH ================= */}
          {step === 4 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Step 4 — Review &amp; Publish</h3>
                  <p className="text-slate-500 text-xs font-medium mt-1">
                    Carefully review all event configuration details before launching live.
                  </p>
                </div>
                <span
                  className={`text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider self-start sm:self-auto ${
                    formData.publishingStatus === 'published'
                      ? 'bg-green-100 text-green-700'
                      : formData.publishingStatus === 'scheduled'
                        ? 'bg-blue-100 text-blue-700'
                        : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {formData.publishingStatus === 'published'
                    ? 'Ready for Live Publishing'
                    : formData.publishingStatus === 'scheduled'
                      ? 'Scheduled Event'
                      : 'Draft Mode'}
                </span>
              </div>

              {/* Review Sections */}
              <div className="space-y-6">
                {/* 1. EVENT INFORMATION */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> 1. Event Information
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Title</span>
                      <p className="font-bold text-slate-900">{formData.title || 'Untitled Event'}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Category</span>
                      <p className="font-bold text-slate-900">{formData.category}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Date & Time</span>
                      <p className="font-bold text-slate-900">
                        {formData.startDate} • {formData.startTime} to {formData.endTime}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Venue & Location</span>
                      <p className="font-bold text-slate-900">
                        {formData.venue}, {formData.address}, {formData.city}, {formData.state} - {formData.pincode}
                      </p>
                    </div>
                    <div className="md:col-span-2">
                      <span className="text-slate-400 text-xs font-medium block">Description</span>
                      <p className="font-medium text-slate-600 text-xs mt-1 whitespace-pre-line">
                        {formData.description}
                      </p>
                    </div>
                    {formData.bannerUrl && (
                      <div className="md:col-span-2">
                        <span className="text-slate-400 text-xs font-medium block mb-2">Banner Preview</span>
                        <img
                          src={formData.bannerUrl}
                          alt="Banner"
                          className="w-full max-h-48 object-cover rounded-xl border border-slate-200"
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* 2. CAPACITY & GROUP PASS LIMIT */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <Users className="w-4 h-4" /> 2. Capacity & Limits
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-xs font-medium block">Total Capacity</span>
                      <p className="font-black text-slate-900 text-base">{formData.capacity}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-xs font-medium block">Allocated</span>
                      <p className="font-black text-primary text-base">{allocatedCapacity}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-xs font-medium block">Remaining</span>
                      <p className="font-black text-slate-700 text-base">{remainingCapacity}</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-xs font-medium block">Pass Group Limit</span>
                      <p className="font-black text-slate-900 text-base">
                        {formData.passUserLimit === 1 ? '1 Attendee' : `1 + ${formData.passUserLimit - 1} Guests`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 3. TICKETS / PASSES */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <Ticket className="w-4 h-4" /> 3. Tickets & Passes
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 uppercase font-black">
                          <th className="pb-2">Tier Name</th>
                          <th className="pb-2">Price</th>
                          <th className="pb-2">Capacity</th>
                          <th className="pb-2">Max / User</th>
                          <th className="pb-2">Sale Period</th>
                          <th className="pb-2 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {formData.tickets.map((t, idx) => (
                          <tr key={idx} className="font-bold text-slate-800">
                            <td className="py-2.5">{t.category}</td>
                            <td className="py-2.5 text-primary">
                              {formData.isPaid ? `₹${t.price}` : '₹0 (Free)'}
                            </td>
                            <td className="py-2.5">{t.limit}</td>
                            <td className="py-2.5">{t.maxPerUser}</td>
                            <td className="py-2.5 text-slate-500 font-medium">
                              {t.saleStart || t.saleEnd ? `${t.saleStart || 'Start'} to ${t.saleEnd || 'End'}` : 'Open Sale'}
                            </td>
                            <td className="py-2.5 text-right">
                              <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-black">
                                Active
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* 4. PRICING & PAYMENT */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4" /> 4. Pricing & Payment Mode
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Pricing Structure</span>
                      <p className="font-black text-slate-900">
                        {formData.isPaid ? 'Paid Tickets' : 'Free Entry'}
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Payment Method</span>
                      <p className="font-black text-slate-900">
                        {!formData.isPaid
                          ? 'Not Required (₹0)'
                          : formData.paymentMethod === 'both'
                            ? 'Both (Online & Offline at Gate)'
                            : formData.paymentMethod === 'online'
                              ? 'Online — Razorpay Gateway'
                              : 'Offline Payment at Gate'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* 5. ENTRY SECURITY */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" /> 5. Entry Security
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs font-bold text-slate-700">
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] uppercase block">Security Pass</span>
                      <p className="text-green-600 font-black">Secure Signed QR Pass</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] uppercase block">One-time Scan</span>
                      <p className="text-slate-900 font-black">Enabled</p>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200">
                      <span className="text-slate-400 text-[10px] uppercase block">Duplicate Protection</span>
                      <p className="text-slate-900 font-black">Strict Rejection</p>
                    </div>
                  </div>
                </div>

                {/* 6. ORGANIZER DETAILS */}
                <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-1.5">
                      <Building className="w-4 h-4" /> 6. Organizer Information
                    </span>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Organizer</span>
                      <p className="font-bold text-slate-900">{formData.organizerName || 'Organizer'}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Contact</span>
                      <p className="font-bold text-slate-900">{formData.organizerContact || 'N/A'}</p>
                    </div>
                    <div>
                      <span className="text-slate-400 text-xs font-medium block">Email</span>
                      <p className="font-bold text-slate-900">{formData.organizerEmail || 'N/A'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ready to go Live & Publish Callout */}
              <div className="p-6 bg-slate-50 border border-slate-200 rounded-2xl text-center space-y-3">
                {formData.publishingStatus === 'published' ? (
                  <>
                    <h4 className="text-lg font-black text-slate-900">Ready to go Live?</h4>
                    <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                      Your event will be accessible to attendees immediately after publishing according to your subscription plan limits.
                    </p>
                  </>
                ) : formData.publishingStatus === 'scheduled' ? (
                  <>
                    <h4 className="text-lg font-black text-slate-900">Ready to Schedule?</h4>
                    <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                      Your event will be published automatically on {formData.scheduledPublishTime || 'the selected scheduled date and time'}.
                    </p>
                  </>
                ) : (
                  <>
                    <h4 className="text-lg font-black text-slate-900">Save as Draft?</h4>
                    <p className="text-xs text-slate-500 font-medium max-w-md mx-auto">
                      Save without publishing. You can edit and launch this event anytime from your Organizer Dashboard.
                    </p>
                  </>
                )}
              </div>

              {/* Action Buttons for Step 4 */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-8 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3.5 rounded-xl font-bold transition-all text-sm cursor-pointer justify-center text-center"
                >
                  Back to Additional Details
                </button>
                <button
                  type="button"
                  onClick={() => handleFinalSubmit()}
                  disabled={loading || isCapacityExceeded}
                  className="w-full sm:w-auto bg-primary hover:bg-primary-hover text-white px-10 py-3.5 rounded-xl font-black transition-all shadow-lg shadow-primary/20 flex items-center justify-center gap-2 text-sm cursor-pointer disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Publishing...
                    </>
                  ) : formData.publishingStatus === 'published' ? (
                    'Publish Event Now'
                  ) : formData.publishingStatus === 'scheduled' ? (
                    'Schedule Event'
                  ) : (
                    'Save as Draft'
                  )}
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
