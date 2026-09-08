"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  Users,
  Plus,
  MoreVertical,
  ArrowUpRight,
  UserPlus,
  ShieldCheck,
  Mail,
  Smartphone,
  Trash2,
  Loader2,
  LayoutGrid,
  Settings,
  Ticket,
  Activity,
  LogOut,
  Edit,
  Eye,
  EyeOff,
  X,
  Upload,
  Share2,
  Download,
  Menu,
  User
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetItem, secureSetItem, secureGetToken } from '@/utils/secureStorage';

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

const OrganizerDashboard = () => {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('events');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    activeEvents: '0',
    totalRegistrations: '0',
    validationRate: '0%',
    recentScans: []
  });
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', mobile: '', password: '' });
  const router = useRouter();

  // Management Action States
  const [selectedViewEvent, setSelectedViewEvent] = useState<any>(null);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<string | null>(null);
  const [deletingEvent, setDeletingEvent] = useState(false);
  const [uploadingEditImage, setUploadingEditImage] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [savingStaffEdit, setSavingStaffEdit] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState<string | null>(null);
  const [deletingStaff, setDeletingStaff] = useState(false);
  const [selectedViewStaff, setSelectedViewStaff] = useState<any>(null);
  const [showNewStaffPassword, setShowNewStaffPassword] = useState(false);
  const [showEditStaffPassword, setShowEditStaffPassword] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Registration Tab States
  const [registeredUsers, setRegisteredUsers] = useState<any[]>([]);
  const [loadingRegistrations, setLoadingRegistrations] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [eventFilter, setEventFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage] = useState(10);

  const handleEditBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingEvent) return;

    const uploadData = new FormData();
    uploadData.append('banner', file);

    setUploadingEditImage(true);
    const toastId = toast.loading('Uploading replacement banner image...');
    try {
      const res = await axios.post('http://localhost:5000/api/upload', uploadData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setEditingEvent({ ...editingEvent, bannerUrl: res.data.url });
      toast.success('New banner image uploaded!', { id: toastId });
    } catch (error) {
      toast.error('Failed to upload image.', { id: toastId });
    } finally {
      setUploadingEditImage(false);
    }
  };

  const handleEditTicketChange = (index: number, field: string, value: string | number) => {
    if (!editingEvent) return;
    const updatedTickets = [...(editingEvent.tickets || [])];
    updatedTickets[index] = {
      ...updatedTickets[index],
      [field]: field === 'category' ? value : Number(value)
    };
    const newCapacity = updatedTickets.reduce((acc: number, t: any) => acc + Number(t.limit || 0), 0);
    setEditingEvent({ ...editingEvent, tickets: updatedTickets, ticketsBreakdown: updatedTickets, capacity: newCapacity });
  };

  const addEditTicketCategory = () => {
    if (!editingEvent) return;
    const currentTickets = editingEvent.tickets || [];
    const updatedTickets = [...currentTickets, { category: 'Custom Segment', price: 0, limit: 50, sold: 0 }];
    const newCapacity = updatedTickets.reduce((acc: number, t: any) => acc + Number(t.limit || 0), 0);
    setEditingEvent({ ...editingEvent, tickets: updatedTickets, ticketsBreakdown: updatedTickets, capacity: newCapacity });
  };

  const removeEditTicketCategory = (index: number) => {
    if (!editingEvent) return;
    const currentTickets = editingEvent.tickets || [];
    if (currentTickets.length <= 1) {
      toast.error("At least one active ticket category is mandatory.");
      return;
    }
    const updatedTickets = currentTickets.filter((_: any, i: number) => i !== index);
    const newCapacity = updatedTickets.reduce((acc: number, t: any) => acc + Number(t.limit || 0), 0);
    setEditingEvent({ ...editingEvent, tickets: updatedTickets, ticketsBreakdown: updatedTickets, capacity: newCapacity });
  };


  const confirmDeleteEvent = async () => {
    if (!eventToDelete) return;
    setDeletingEvent(true);
    try {
      const token = secureGetToken();
      await axios.delete(`http://localhost:5000/api/organizer/events/${eventToDelete}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Event removed successfully!");
      setEventToDelete(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error deleting event");
    } finally {
      setDeletingEvent(false);
    }
  };

  const handleUpdateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;
    setSavingEdit(true);
    try {
      const sumLimit = (editingEvent.tickets || []).reduce((acc: number, t: any) => acc + Number(t.limit || 0), 0);
      if (sumLimit > Number(editingEvent.capacity || 0)) {
        toast.error("Ticket capacity cannot exceed the total event capacity.");
        setSavingEdit(false);
        return;
      }

      const token = secureGetToken();
      const { ticketsBreakdown, totalRegistered, ...rest } = editingEvent;
      const payload = {
        ...rest,
        isFree: !rest.isPaid,
        ...(rest.isPaid ? { paymentMethod: rest.paymentMethod } : {})
      };
      await axios.put(`http://localhost:5000/api/organizer/events/${editingEvent._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Event details updated successfully!");
      setEditingEvent(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error updating event details");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (event: any) => {
    try {
      const token = secureGetToken();
      const updatedStatus = event.isPublished === false ? true : false;
      await axios.put(`http://localhost:5000/api/organizer/events/${event._id}`, {
        isPublished: updatedStatus
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`Event marked as ${updatedStatus ? 'Active' : 'Inactive'}!`);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update event status");
    }
  };

  useEffect(() => {
    setMounted(true);
    const token = secureGetToken();
    if (!token) {
      router.push('/login');
      return;
    }
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && ['events', 'staff', 'registrations', 'reports'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
    fetchData();

    const storedUser = secureGetItem('user');
    if (storedUser) {
      setCurrentUser(storedUser);
      setProfileForm({ name: storedUser.name || '', email: storedUser.email || '', mobile: storedUser.mobile || '', password: '' });
    }
    fetchMyProfile();
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'registrations' && mounted) {
      fetchData();
    }
  }, [currentPage, statusFilter, eventFilter]);

  // Handle Search Debounce & Reset Page
  useEffect(() => {
    if (activeTab === 'registrations' && mounted) {
      const timer = setTimeout(() => {
        setCurrentPage(1);
        fetchData();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [searchQuery]);

  useEffect(() => {
    if (mounted) {
      setCurrentPage(1);
    }
  }, [statusFilter, eventFilter]);

  const fetchMyProfile = async () => {
    try {
      const token = secureGetToken();
      const res = await axios.get('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentUser(res.data);
      setProfileForm({ name: res.data.name || '', email: res.data.email || '', mobile: res.data.mobile || '', password: '' });
      secureSetItem('user', res.data);
    } catch (e: any) {
      if (e.response?.status === 401 || e.response?.status === 404) {
        toast.error("Account validation failed or authority revoked. Session ended.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };

  const handleUpdateMyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const token = secureGetToken();
      const res = await axios.put('http://localhost:5000/api/profile', profileForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Profile updated successfully!');
      setCurrentUser(res.data.user);
      secureSetItem('user', res.data.user);
      setShowEditProfile(false);
      setProfileForm(prev => ({ ...prev, password: '' }));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const [regStats, setRegStats] = useState({ total: 0, checkedIn: 0, pending: 0 });

  const fetchData = async () => {
    try {
      const token = secureGetToken();
      if (activeTab === 'events') {
        const res = await axios.get('http://localhost:5000/api/organizer/my-events', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setEvents(res.data);
        const statsRes = await axios.get('http://localhost:5000/api/organizer/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(statsRes.data);
      } else if (activeTab === 'staff') {
        const res = await axios.get('http://localhost:5000/api/users?role=STAFF', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStaff(res.data);
      } else if (activeTab === 'registrations') {
        setLoadingRegistrations(true);
        try {
          const params = new URLSearchParams({
            page: currentPage.toString(),
            limit: itemsPerPage.toString(),
            search: searchQuery,
            eventId: eventFilter,
            status: statusFilter
          });
          const [regRes, evtRes, statsRes] = await Promise.all([
            axios.get(`http://localhost:5000/api/organizer/registrations?${params}`, { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('http://localhost:5000/api/organizer/my-events', { headers: { Authorization: `Bearer ${token}` } }),
            axios.get('http://localhost:5000/api/organizer/stats', { headers: { Authorization: `Bearer ${token}` } })
          ]);
          setRegisteredUsers(regRes.data.registrations);
          setTotalPages(regRes.data.totalPages);
          setTotalCount(regRes.data.totalCount);
          setRegStats({
            total: regRes.data.totalCount,
            checkedIn: regRes.data.checkedInCount,
            pending: regRes.data.pendingCount
          });
          setEvents(evtRes.data);
          setStats(statsRes.data);
        } finally {
          setLoadingRegistrations(false);
        }
      } else {
        const statsRes = await axios.get('http://localhost:5000/api/organizer/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(statsRes.data);
      }
    } catch (error: any) {
      console.warn('Error fetching stats');
      if (error.response?.status === 401 || error.response?.status === 404) {
        toast.error("Account access revoked or deleted. Please log in again.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };

  const handleExportCSV = async () => {
    try {
      const token = secureGetToken();
      const url = `http://localhost:5000/api/organizer/registrations/export${eventFilter !== 'ALL' ? `?eventId=${eventFilter}` : ''}`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) throw new Error('Export failed');
      
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `registrations-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      toast.success("CSV report exported successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to export registrations CSV.");
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  const handleCreateStaff = async () => {
    if (!newStaff.name || !newStaff.email || !newStaff.mobile || !newStaff.password) {
      return toast.error('Please fill all fields');
    }
    setLoading(true);
    try {
      const token = secureGetToken();
      await axios.post('http://localhost:5000/api/organizer/staff', newStaff, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Staff member created!');
      setShowAddStaff(false);
      setNewStaff({ name: '', email: '', mobile: '', password: '' });
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error creating staff');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff) return;
    setSavingStaffEdit(true);
    try {
      const token = secureGetToken();
      await axios.put(`http://localhost:5000/api/users/${editingStaff._id}`, editingStaff, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Staff profile updated successfully!");
      setEditingStaff(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error updating staff profile");
    } finally {
      setSavingStaffEdit(false);
    }
  };

  const confirmDeleteStaff = async () => {
    if (!staffToDelete) return;
    setDeletingStaff(true);
    try {
      const token = secureGetToken();
      await axios.delete(`http://localhost:5000/api/users/${staffToDelete}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Staff access revoked successfully!");
      setStaffToDelete(null);
      fetchData();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error revoking staff access");
    } finally {
      setDeletingStaff(false);
    }
  };

  if (!mounted) return null;

  const isInactive = currentUser?.isActive === false;
  const isSubscriptionInactive = currentUser?.subscription?.status && currentUser?.subscription?.status !== 'ACTIVE';
  const isLocked = isInactive || isSubscriptionInactive;
  const maxEventsAllowed = currentUser?.subscription?.maxEvents ?? 10;
  const isEventLimitReached = events.length >= maxEventsAllowed;
  const maxStaffAllowed = currentUser?.subscription?.maxStaff ?? 20;
  const isStaffLimitReached = staff.length >= maxStaffAllowed;

  const tabs = [
    { id: 'events', label: 'My Events', icon: <Calendar className="w-4 h-4" /> },
    { id: 'staff', label: 'Staff Team', icon: <Users className="w-4 h-4" /> },
    { id: 'registrations', label: 'Registered Users', icon: <Users className="w-4 h-4" /> },
    { id: 'reports', label: 'Activity', icon: <Activity className="w-4 h-4" /> },
  ];

  return (
    <div className="h-screen w-full flex bg-background overflow-hidden dashboard-layout">
      {/* Sidebar */}
      <div 
        className={`bg-white border-r border-black/5 flex flex-col justify-between shrink-0 hidden md:flex transition-all duration-300 ease-in-out overflow-hidden ${
          desktopSidebarOpen ? 'w-64' : 'w-0 border-r-0'
        }`}
      >
        <div className="w-64">
          {/* Logo */}
          <div className="h-20 px-6 flex items-center border-b border-black/5">
            <div className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:rotate-6 transition-transform">
                <Ticket className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-black tracking-tighter text-foreground">EVENT<span className="text-primary">ORA</span></span>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-4 space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all w-full cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-primary/5 text-primary'
                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="w-64 p-4 border-t border-black/5 space-y-2">
          {currentUser && (
            <div 
              onClick={() => {
                setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '' });
                setShowEditProfile(true);
              }}
              className="flex items-center gap-3 px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 transition-all cursor-pointer border border-black/5 group"
              title="Click to edit profile"
            >
              <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary font-black text-xs flex items-center justify-center border border-primary/20 shrink-0">
                {currentUser.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate group-hover:text-primary transition-colors">{currentUser.name}</p>
                <p className="text-[10px] text-primary uppercase tracking-widest font-black truncate">Organizer Profile</p>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all w-full cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-50 md:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-white z-50 shadow-2xl flex flex-col justify-between md:hidden"
            >
              <div>
                {/* Logo & Close */}
                <div className="h-20 px-6 flex items-center justify-between border-b border-black/5">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20">
                      <Ticket className="text-white w-5 h-5" />
                    </div>
                    <span className="text-lg font-black tracking-tighter text-foreground">
                      EVENT<span className="text-primary">ORA</span>
                    </span>
                  </div>
                  <button
                    onClick={() => setMobileSidebarOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Navigation */}
                <div className="p-4 space-y-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id);
                        setMobileSidebarOpen(false);
                      }}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all w-full cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-primary/5 text-primary'
                          : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                      }`}
                    >
                      {tab.icon}
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Section */}
              <div className="p-4 border-t border-black/5 space-y-2">
                {currentUser && (
                  <div 
                    onClick={() => {
                      setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '' });
                      setShowEditProfile(true);
                      setMobileSidebarOpen(false);
                    }}
                    className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs border border-primary/20 capitalize shrink-0">
                      {currentUser.name?.charAt(0) || 'U'}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-slate-900 truncate">{currentUser.name}</p>
                      <p className="text-[10px] text-primary uppercase tracking-widest font-black truncate">Organizer Profile</p>
                    </div>
                  </div>
                )}
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all w-full cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">

        {/* Mobile Header (Visible only on small screens) */}
        <div className="md:hidden bg-white border-b border-black/5 px-4 py-3 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md shadow-primary/20">
                <Ticket className="text-white w-4 h-4" />
              </div>
              <span className="text-sm font-black tracking-tight text-foreground block leading-none">
                EVENT<span className="text-primary">ORA</span>
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full py-1 px-2.5 shadow-xs">
              <div className={`w-1.5 h-1.5 rounded-full ${currentUser?.isActive === false ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              <span className="text-[10px] font-black text-emerald-950">
                {currentUser?.subscription?.plan || 'Starter'}
              </span>
            </div>
            {currentUser && (
              <button
                onClick={() => {
                  setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '' });
                  setShowEditProfile(true);
                }}
                className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xs border border-primary/20 capitalize cursor-pointer shrink-0"
                title="Edit Profile"
              >
                {currentUser.name?.charAt(0) || 'U'}
              </button>
            )}
            <button
              onClick={handleLogout}
              className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer shrink-0"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex gap-2 p-3 bg-white border-b border-black/5 overflow-x-auto no-scrollbar shrink-0">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${activeTab === tab.id ? 'bg-primary/5 text-primary' : 'text-slate-500 bg-slate-50'}`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Top Navbar (Desktop) */}
        <div className="hidden md:flex h-20 bg-white border-b border-black/5 px-8 items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setDesktopSidebarOpen(!desktopSidebarOpen)}
              className="p-2.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-all cursor-pointer border border-black/5 shadow-xs flex items-center justify-center group"
              title={desktopSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              aria-label="Toggle sidebar"
            >
              <Menu className="w-5 h-5 group-hover:text-primary transition-colors" />
            </button>
          </div>
          <div className="flex items-center gap-4">
            {/* Subscription Badge */}
            <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 rounded-2xl py-1.5 px-3.5 shadow-xs">
              <div className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${currentUser?.isActive === false ? 'bg-rose-500' : 'bg-emerald-500 animate-pulse'}`} />
                <span className="text-xs font-black text-slate-900">
                  {currentUser?.subscription?.plan || 'Starter'} Plan
                </span>
              </div>
              <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                (currentUser?.isActive !== false && currentUser?.subscription?.status === 'ACTIVE')
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}>
                {currentUser?.isActive === false ? 'Deactivated' : (currentUser?.subscription?.status || 'Active')}
              </span>
            </div>

            {currentUser && (
              <div
                onClick={() => {
                  setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '' });
                  setShowEditProfile(true);
                }}
                className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-all group p-1 rounded-full hover:bg-slate-50"
                title="Click to edit profile settings"
              >
                <div className="text-right hidden lg:block">
                  <p className="text-sm font-bold text-slate-900 leading-none mb-1 group-hover:text-primary transition-colors">{currentUser.name}</p>
                  <p className="text-[10px] text-primary uppercase tracking-widest font-black leading-none">{currentUser.role === 'ADMIN' ? 'Admin' : 'Organizer'}</p>
                </div>
                <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold shadow-sm border border-primary/20 capitalize">
                  {currentUser.name?.charAt(0) || 'U'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto space-y-8">
            <AnimatePresence mode="wait">
              {activeTab === 'events' && (
                <motion.div
                  key="events"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-black/5 p-6 md:px-8 rounded-[2rem]">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Active Platform Events</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Create and publish event pages, issue QR tickets, and monitor validation logs.</p>
                    </div>
                    {isLocked ? (
                      <button 
                        onClick={() => {
                          toast.error(isInactive ? "Account Inactive: Contact platform admin to restore access." : "Subscription Inactive: Please renew your plan.");
                        }} 
                        className="bg-rose-100 text-rose-600 cursor-not-allowed px-5 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" /> Create Event (Locked)
                      </button>
                    ) : isEventLimitReached ? (
                      <button 
                        onClick={() => {
                          toast.error(`Event limit reached (${maxEventsAllowed} events). Contact administrator to upgrade subscription plan.`);
                        }} 
                        className="bg-amber-100 text-amber-800 cursor-not-allowed px-5 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
                      >
                        <Plus className="w-4 h-4" /> Limit Reached ({events.length}/{maxEventsAllowed})
                      </button>
                    ) : (
                      <Link href="/organizer/events/new" className="bg-primary hover:opacity-90 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-md shadow-primary/10 flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer">
                        <Plus className="w-4 h-4" /> Create Event
                      </Link>
                    )}
                  </div>

                  {isLocked && (
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                      <span className="text-xl shrink-0">🚫</span>
                      <div className="space-y-1">
                        <p className="text-xs font-black text-rose-900">
                          {isInactive ? 'Organizer Account Inactive' : 'Subscription Inactive or Expired'}
                        </p>
                        <p className="text-[11px] font-medium text-rose-800 leading-relaxed">
                          {isInactive 
                            ? 'Your organizer profile has been deactivated by the platform administrator. All event creation, modifications, and gate staff scanning are currently disabled.' 
                            : 'Your current subscription plan status is inactive. Contact the platform administrator to activate your plan.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {!isLocked && isEventLimitReached && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                      <span className="text-xl shrink-0">⚠️</span>
                      <div className="space-y-1">
                        <p className="text-xs font-black text-amber-900">Subscription Quota Reached</p>
                        <p className="text-[11px] font-medium text-amber-800 leading-relaxed">
                          You have published {events.length} of {maxEventsAllowed} events permitted on your {currentUser?.subscription?.plan || 'Starter'} plan. Upgrade your plan to create more events.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-8">
                    {events.map((event, i) => (
                      <div key={event._id} className="bg-white border border-black/5 rounded-2xl sm:rounded-[2.5rem] p-5 sm:p-8 group hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500 relative flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                          <button
                            onClick={() => {
                              if (isLocked) {
                                toast.error("Account locked: Please contact admin to activate subscription.");
                                return;
                              }
                              handleToggleStatus(event);
                            }}
                            title={isLocked ? "Locked" : "Click to toggle Active/Inactive status"}
                            className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-1.5 ${
                              isLocked 
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                                : event.isPublished !== false
                                ? 'bg-accent/10 text-accent border-accent/20 hover:bg-accent/20 cursor-pointer'
                                : 'bg-slate-100 text-slate-400 border-slate-200 hover:bg-slate-200 cursor-pointer'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${event.isPublished !== false ? 'bg-accent animate-pulse' : 'bg-slate-400'}`} />
                            {event.isPublished !== false ? 'Active' : 'Inactive'}
                          </button>
                          <div className="flex items-center gap-1.5 bg-slate-50 p-1 rounded-xl border border-black/5 shrink-0">
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(`http://localhost:3000/events/${event._id}/register`);
                                toast.success("Registration link copied!");
                              }}
                              title="Copy Registration Link"
                              className="p-1.5 text-slate-400 hover:text-emerald-600 hover:bg-white rounded-lg transition-all cursor-pointer"
                            >
                              <Share2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setSelectedViewEvent(event)}
                              title="View Details & QR"
                              className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-white rounded-lg transition-all cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            {!isLocked && (
                              <>
                                <button
                                  onClick={() => setEditingEvent({
                                    ...event,
                                    isPaid: event.isPaid ?? !event.isFree,
                                    passUserLimit: event.passUserLimit || 1,
                                    paymentMethod:
                                      event.paymentMethod === 'offline' || event.paymentMethod === 'online' || event.paymentMethod === 'both'
                                        ? event.paymentMethod
                                        : 'online',
                                    dateTime: event.dateTime ? new Date(event.dateTime).toISOString().slice(0, 16) : '',
                                    tickets: event.tickets && event.tickets.length > 0 ? event.tickets : (event.ticketsBreakdown && event.ticketsBreakdown.length > 0 ? event.ticketsBreakdown : [{ category: 'GENERAL', price: 0, limit: 500, sold: 0 }])
                                  })}
                                  title="Edit Details"
                                  className="p-1.5 text-slate-400 hover:text-primary hover:bg-white rounded-lg transition-all cursor-pointer"
                                >
                                  <Edit className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setEventToDelete(event._id)}
                                  title="Delete Event"
                                  className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-white rounded-lg transition-all cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                        <h3 title={event.title} className="text-2xl font-black text-slate-900 mb-6 group-hover:text-primary transition-colors line-clamp-1">{event.title}</h3>
                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="bg-slate-50 rounded-2xl p-4 border border-black/5">
                            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Total Registered</p>
                            <p className="text-xl font-black text-primary">{event.totalRegistered !== undefined ? event.totalRegistered : event.sold || 0} <span className="text-xs text-slate-400 font-bold">/ {event.capacity}</span></p>
                          </div>
                          <div className="bg-slate-50 rounded-2xl p-4 border border-black/5">
                            <p className="text-[9px] text-slate-400 font-black uppercase tracking-widest mb-1">Base Price</p>
                            <p className="text-xl font-black text-slate-900">{(event.price || event.ticketsBreakdown?.[0]?.price || event.tickets?.[0]?.price) ? `₹${event.price || event.ticketsBreakdown?.[0]?.price || event.tickets?.[0]?.price}` : 'Free'}</p>
                          </div>
                        </div>

                        {/* Category-Wise Breakdown for Organizer */}
                        <div className="mb-6 space-y-2">
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Category Breakdown</p>
                          <div className="flex flex-wrap gap-2">
                            {event.ticketsBreakdown && event.ticketsBreakdown.length > 0 ? (
                              event.ticketsBreakdown.map((t: any, idx: number) => (
                                <div key={idx} className="bg-primary/5 border border-primary/10 px-3 py-2 rounded-xl flex items-center justify-between gap-3 text-xs w-full sm:w-auto sm:flex-1">
                                  <span className="font-bold text-slate-700">{t.category}</span>
                                  <span className="font-black text-primary">{t.sold} <span className="text-[9px] text-slate-400 font-normal">/ {t.limit}</span></span>
                                </div>
                              ))
                            ) : (
                              <div className="bg-slate-50 px-3 py-1.5 rounded-xl text-xs text-slate-400 font-bold w-full text-center">
                                Standard Entry: {event.totalRegistered || 0}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center text-[11px] text-slate-500 font-bold pt-6 border-t border-slate-50 mt-auto">
                          <span className="flex items-center gap-2"><Calendar className="w-4 h-4 text-primary" /> {new Date(event.dateTime).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                    {events.length === 0 && <div className="col-span-full py-24 text-center bg-white border border-black/5 rounded-[3rem] shadow-sm text-slate-400 font-bold">No events found in your inventory.</div>}
                  </div>
                </motion.div>
              )}

              {activeTab === 'staff' && (
                <motion.div
                  key="staff"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-black/5 p-6 md:p-10 rounded-[2.5rem] shadow-sm space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/5">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Gate Validators</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Register staff credentials to authorize real-time entry scanning via the secure scanner module.</p>
                    </div>
                    {isLocked ? (
                      <button
                        onClick={() => {
                          toast.error(isInactive ? "Account Inactive: Contact platform admin." : "Subscription Inactive: Please renew your plan.");
                        }}
                        className="bg-rose-100 text-rose-600 cursor-not-allowed px-5 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
                      >
                        <UserPlus className="w-4 h-4" /> Add Team Member (Locked)
                      </button>
                    ) : isStaffLimitReached ? (
                      <button
                        onClick={() => {
                          toast.error(`Staff quota reached (${maxStaffAllowed} members). Upgrade subscription to add more staff.`);
                        }}
                        className="bg-amber-100 text-amber-800 cursor-not-allowed px-5 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
                      >
                        <UserPlus className="w-4 h-4" /> Staff Limit Reached ({staff.length}/{maxStaffAllowed})
                      </button>
                    ) : (
                      <button
                        onClick={() => setShowAddStaff(true)}
                        className="bg-primary hover:opacity-90 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-md shadow-primary/10 flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" /> Add Team Member
                      </button>
                    )}
                  </div>

                  {isLocked && (
                    <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                      <span className="text-xl shrink-0">🚫</span>
                      <div className="space-y-1">
                        <p className="text-xs font-black text-rose-900">Staff Validation Disabled</p>
                        <p className="text-[11px] font-medium text-rose-800 leading-relaxed">
                          Because your organizer account or subscription is currently inactive, all your gate staff members are automatically blocked from logging into the portal and validating tickets.
                        </p>
                      </div>
                    </div>
                  )}

                  {!isLocked && isStaffLimitReached && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
                      <span className="text-xl shrink-0">⚠️</span>
                      <div className="space-y-1">
                        <p className="text-xs font-black text-amber-900">Staff Quota Limit Reached</p>
                        <p className="text-[11px] font-medium text-amber-800 leading-relaxed">
                          You have created {staff.length} of {maxStaffAllowed} gate staff members permitted under your subscription. Contact admin to expand staff capacity.
                        </p>
                      </div>
                    </div>
                  )}

                  {staff.length > 0 ? (
                    <>
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50">
                              <th className="pb-6">Staff Identity</th>
                              <th className="pb-6">Contact Channels</th>
                              <th className="pb-6">Verification</th>
                              <th className="pb-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="text-sm">
                            {staff.map((member, i) => (
                              <tr key={i} className="border-b border-slate-50 last:border-0 group">
                                <td className="py-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-black">{member.name[0]}</div>
                                    <span className="font-bold text-slate-900">{member.name}</span>
                                  </div>
                                </td>
                                <td className="py-6">
                                  <div className="flex flex-col">
                                    <span className="text-slate-600 font-medium">{member.email}</span>
                                    <span className="text-[10px] text-slate-400 font-bold">{member.mobile}</span>
                                  </div>
                                </td>
                                <td className="py-6">
                                  <span className="bg-accent/10 text-accent px-3 py-1 rounded-lg text-[10px] font-black uppercase">Verified</span>
                                </td>
                                <td className="py-6 text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <button
                                      onClick={() => setSelectedViewStaff(member)}
                                      className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                                      title="View Details"
                                    >
                                      <Eye className="w-4 h-4" />
                                    </button>
                                    {!isLocked && (
                                      <>
                                        <button
                                          onClick={() => setEditingStaff(member)}
                                          className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                                          title="Edit Staff"
                                        >
                                          <Edit className="w-4 h-4" />
                                        </button>
                                        <button
                                          onClick={() => setStaffToDelete(member._id)}
                                          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                          title="Delete Staff"
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Mobile List View */}
                      <div className="md:hidden space-y-4">
                        {staff.map((member, i) => (
                          <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-black/5 flex flex-col gap-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-white rounded-xl border border-black/5 flex items-center justify-center text-slate-500 font-black shrink-0">
                                  {member.name[0]}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900">{member.name}</p>
                                  <p className="text-[10px] text-slate-400 font-bold">{member.email}</p>
                                </div>
                              </div>
                              <span className="bg-accent/10 text-accent px-2 py-0.5 rounded text-[9px] font-black uppercase shrink-0">Verified</span>
                            </div>
                            <div className="flex items-center justify-end gap-1 pt-2 border-t border-black/5">
                              <button
                                onClick={() => setSelectedViewStaff(member)}
                                className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-primary bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" /> View
                              </button>
                              {!isLocked && (
                                <>
                                  <button
                                    onClick={() => setEditingStaff(member)}
                                    className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-amber-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                                  >
                                    <Edit className="w-3.5 h-3.5" /> Edit
                                  </button>
                                  <button
                                    onClick={() => setStaffToDelete(member._id)}
                                    className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-red-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" /> Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div className="py-20 text-center text-slate-400 font-bold">No gate staff registered yet.</div>
                  )}
                </motion.div>
              )}

              {activeTab === 'registrations' && (
                <motion.div
                  key="registrations"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-black/5 p-6 md:p-10 rounded-[2.5rem] shadow-sm space-y-6"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/5">
                    <div>
                      <h3 className="text-xl font-black text-slate-900 tracking-tight">Attendee Management</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">Track real-time registrations, subscription pass usage, and accompanying group details.</p>
                    </div>
                    <div className="flex flex-wrap gap-3 self-start sm:self-auto">
                      <button
                        onClick={handleExportCSV}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-600/20"
                      >
                        <Download className="w-3.5 h-3.5" /> Export CSV
                      </button>
                      <button
                        onClick={fetchData}
                        disabled={loadingRegistrations}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {loadingRegistrations ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "↻ Refresh List"}
                      </button>
                    </div>
                  </div>

                  {(() => {
                    const totalRegisteredCount = regStats.total;
                    const totalEnteredCount = regStats.checkedIn;
                    const pendingEntryCount = regStats.pending;
                    const arrivalRate = totalRegisteredCount > 0 ? Math.round((totalEnteredCount / totalRegisteredCount) * 100) : 0;

                    return (
                      <div className="space-y-6">
                        {/* Live Statistics Overview Pills */}
                        <div className="grid grid-cols-3 gap-4 pt-2">
                          <div className="bg-slate-50 p-4 rounded-2xl border border-black/5 text-center">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Registered</p>
                            <p className="text-xl font-black text-slate-900">{totalRegisteredCount}</p>
                          </div>
                          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-500/10 text-center">
                            <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Checked In</p>
                            <p className="text-xl font-black text-emerald-600">{totalEnteredCount}</p>
                          </div>
                          <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-500/10 text-center">
                            <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mb-1">Yet to Enter</p>
                            <p className="text-xl font-black text-amber-600">{pendingEntryCount}</p>
                          </div>
                        </div>

                        {/* Premium Visual Arrival Progress Bar */}
                        {totalRegisteredCount > 0 && (
                          <div className="bg-slate-50/60 border border-black/5 p-4 rounded-2xl space-y-2.5">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                              <span className="font-bold text-slate-700">
                                Event Verification Ratio: <span className="text-emerald-600 font-black">{totalEnteredCount}</span> out of <span className="text-slate-900 font-black">{totalRegisteredCount}</span> registered users arrived
                              </span>
                              <span className="font-black text-emerald-700 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-lg text-[10px] self-start sm:self-auto shrink-0">
                                {arrivalRate}% Verified Entry
                              </span>
                            </div>
                            <div className="w-full bg-slate-200/80 h-2.5 rounded-full overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }} 
                                animate={{ width: `${arrivalRate}%` }} 
                                transition={{ duration: 0.8, ease: "easeOut" }}
                                className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-full"
                              />
                            </div>
                          </div>
                        )}

                        {/* Interactive Query & Filtering Selectors */}
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            placeholder="Search attendee name, email, phone, ticket ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="flex-1 bg-slate-50 border border-black/5 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-900 placeholder:text-slate-400 outline-none focus:border-primary/40 transition-all"
                          />
                          
                          <select
                            value={eventFilter}
                            onChange={(e) => setEventFilter(e.target.value)}
                            className="bg-slate-50 border border-black/5 rounded-xl px-3 py-2.5 text-xs font-bold text-slate-700 outline-none focus:border-primary/40 transition-all cursor-pointer"
                          >
                            <option value="ALL">All Events ({events.length})</option>
                            {events.map((evt: any) => (
                              <option key={evt._id} value={evt._id}>{evt.title}</option>
                            ))}
                          </select>

                          <div className="flex bg-slate-50 border border-black/5 rounded-xl p-1 w-full sm:w-auto justify-between sm:justify-start">
                            <button
                              onClick={() => setStatusFilter('ALL')}
                              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer text-center ${statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                              All
                            </button>
                            <button
                              onClick={() => setStatusFilter('CHECKED_IN')}
                              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer text-center ${statusFilter === 'CHECKED_IN' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-emerald-600'}`}
                            >
                              Entered
                            </button>
                            <button
                              onClick={() => setStatusFilter('CONFIRMED')}
                              className={`flex-1 sm:flex-initial px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer text-center ${statusFilter === 'CONFIRMED' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-400 hover:text-amber-600'}`}
                            >
                              Pending
                            </button>
                          </div>
                        </div>

                        {loadingRegistrations ? (
                          <div className="py-24 flex items-center justify-center">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                          </div>
                        ) : registeredUsers.length > 0 ? (
                          <div className="space-y-6">
                            <div className="hidden md:block overflow-x-auto">
                              <table className="w-full text-left min-w-[700px]">
                                <thead>
                                  <tr className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50">
                                    <th className="pb-6">Attendee Profile</th>
                                    <th className="pb-6">Event Source</th>
                                    <th className="pb-6">Pass Details</th>
                                    <th className="pb-6 text-right">Status</th>
                                  </tr>
                                </thead>
                                <tbody className="text-sm">
                                  {registeredUsers.map((reg, i) => (
                                    <tr key={reg._id || i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                                      <td className="py-5">
                                        <div className="flex items-center gap-3">
                                          <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-black">
                                            {(reg.userId?.name || 'U')[0]}
                                          </div>
                                          <div>
                                            <p className="font-black text-slate-900">{reg.userId?.name || 'Unknown User'}</p>
                                            <p className="text-[10px] text-slate-400 font-bold tracking-tight">{reg.userId?.email || 'N/A'} • {reg.userId?.mobile || 'N/A'}</p>
                                          </div>
                                        </div>
                                      </td>
                                      <td className="py-5">
                                        <div className="flex items-center gap-2">
                                          <div className="w-2 h-2 rounded-full bg-primary/40" />
                                          <p className="text-xs font-bold text-slate-700">{reg.eventId?.title || 'External Event'}</p>
                                        </div>
                                      </td>
                                      <td className="py-5">
                                        <div className="space-y-1">
                                          <p className="text-[10px] font-black text-slate-900 uppercase tracking-widest">ID: {reg.registrationId || 'N/A'}</p>
                                          {reg.accompanyingUsers && reg.accompanyingUsers.length > 0 ? (
                                            <div className="flex flex-wrap gap-1 mt-1.5">
                                              {reg.accompanyingUsers.map((guest: string, gIdx: number) => (
                                                <span key={gIdx} className="bg-primary/5 border border-primary/10 text-primary px-2 py-0.5 rounded text-[9px] font-bold">
                                                  👤 {guest}
                                                </span>
                                              ))}
                                            </div>
                                          ) : (
                                            <span className="text-[10px] text-slate-400 italic">Single Guest Pass</span>
                                          )}
                                        </div>
                                      </td>
                                      <td className="py-5 text-right">
                                        <div className="flex flex-col items-end gap-1">
                                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase inline-block ${
                                            reg.hasEntered
                                              ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                              : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                                          }`}>
                                            {reg.hasEntered ? 'ENTERED' : (reg.status || 'CONFIRMED')}
                                          </span>
                                          {(reg.entryTimestamp || reg.scannedAt) && (
                                            <span className="text-[9px] text-slate-400 font-bold uppercase">
                                              Verified: {new Date(reg.entryTimestamp || reg.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </span>
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>

                            {/* Mobile List View */}
                            <div className="md:hidden space-y-4">
                              {registeredUsers.map((reg, i) => (
                                <div key={reg._id || i} className="p-4 bg-slate-50/70 rounded-2xl border border-black/5 flex flex-col gap-3">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="w-10 h-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center font-black shrink-0">
                                        {(reg.userId?.name || 'U')[0]}
                                      </div>
                                      <div className="min-w-0">
                                        <p className="font-black text-slate-900 text-sm truncate">{reg.userId?.name || 'Unknown User'}</p>
                                        <p className="text-[10px] text-slate-500 font-bold truncate">{reg.userId?.email || 'N/A'}</p>
                                        {reg.userId?.mobile && <p className="text-[10px] text-slate-400 font-bold">{reg.userId?.mobile}</p>}
                                      </div>
                                    </div>
                                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase shrink-0 ${
                                      reg.hasEntered
                                        ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
                                        : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                                    }`}>
                                      {reg.hasEntered ? 'ENTERED' : (reg.status || 'CONFIRMED')}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-black/5">
                                    <div>
                                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Event</span>
                                      <p className="font-bold text-slate-800 truncate text-[11px]">{reg.eventId?.title || 'External Event'}</p>
                                    </div>
                                    <div className="text-right">
                                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Pass ID</span>
                                      <p className="font-black text-slate-900 text-[11px]">{reg.registrationId || 'N/A'}</p>
                                    </div>
                                  </div>

                                  {reg.accompanyingUsers && reg.accompanyingUsers.length > 0 && (
                                    <div className="flex flex-wrap gap-1 pt-1">
                                      {reg.accompanyingUsers.map((guest: string, gIdx: number) => (
                                        <span key={gIdx} className="bg-primary/5 border border-primary/10 text-primary px-2 py-0.5 rounded text-[9px] font-bold">
                                          👤 {guest}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  {(reg.entryTimestamp || reg.scannedAt) && (
                                    <div className="text-[9px] text-slate-400 font-bold uppercase pt-1 border-t border-black/5 text-right">
                                      Verified: {new Date(reg.entryTimestamp || reg.scannedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>

                            {/* Pagination Controls - Only show if more than 10 total entries exist */}
                            {totalCount > 10 && (
                              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-6 border-t border-black/5">
                                <p className="text-xs text-slate-500 font-medium order-2 sm:order-1">
                                  Showing <span className="font-bold text-slate-900">{registeredUsers.length}</span> of <span className="font-bold text-slate-900">{totalCount}</span> entries
                                </p>
                                <div className="flex items-center gap-2 order-1 sm:order-2">
                                  <button
                                    disabled={currentPage === 1}
                                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                    className="px-4 py-2 bg-slate-50 border border-black/5 rounded-xl text-xs font-bold text-slate-600 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                                  >
                                    Previous
                                  </button>
                                  <div className="hidden md:flex items-center gap-1">
                                    {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                                      const pageNum = i + 1;
                                      return (
                                        <button
                                          key={pageNum}
                                          onClick={() => setCurrentPage(pageNum)}
                                          className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${currentPage === pageNum ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                                        >
                                          {pageNum}
                                        </button>
                                      );
                                    })}
                                    {totalPages > 5 && <span className="text-slate-300 px-1">...</span>}
                                    {totalPages > 5 && (
                                      <button
                                        onClick={() => setCurrentPage(totalPages)}
                                        className={`w-8 h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${currentPage === totalPages ? 'bg-primary text-white shadow-lg shadow-primary/20' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}
                                      >
                                        {totalPages}
                                      </button>
                                    )}
                                  </div>
                                  <div className="md:hidden bg-slate-50 px-3 py-2 rounded-xl text-xs font-bold text-slate-900 border border-black/5">
                                    Page {currentPage} of {totalPages}
                                  </div>
                                  <button
                                    disabled={currentPage === totalPages}
                                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                    className="px-4 py-2 bg-slate-50 border border-black/5 rounded-xl text-xs font-bold text-slate-600 hover:text-primary disabled:opacity-50 disabled:cursor-not-allowed transition-all cursor-pointer"
                                  >
                                    Next
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="py-20 text-center text-slate-400 font-bold">
                            No user registrations match the currently selected filter options or search string.
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </motion.div>
              )}

              {activeTab === 'reports' && (
                <motion.div
                  key="reports"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white border border-black/5 rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 md:p-12 shadow-sm"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
                    <div>
                      <h3 className="text-2xl font-black text-slate-900 tracking-tight">Activity <span className="text-primary">Log</span></h3>
                      <p className="text-slate-500 text-xs sm:text-sm font-medium">Real-time check-in updates across all your events.</p>
                    </div>
                    <div className="grid grid-cols-2 sm:flex gap-3 w-full sm:w-auto">
                      <div className="bg-slate-50 p-3 sm:p-4 rounded-2xl border border-black/5 text-center flex-1 sm:min-w-[120px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Registrations</p>
                        <p className="text-xl font-black text-slate-900">{stats.totalRegistrations}</p>
                      </div>
                      <div className="bg-slate-50 p-3 sm:p-4 rounded-2xl border border-black/5 text-center flex-1 sm:min-w-[120px]">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Entry Rate</p>
                        <p className="text-xl font-black text-primary">{stats.validationRate}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4">
                    {stats.recentScans?.map((scan: any, i: number) => (
                      <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-6 p-4 sm:p-6 bg-slate-50/50 border border-slate-100 rounded-2xl sm:rounded-[2rem] hover:border-primary/20 transition-all group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-primary shadow-sm group-hover:scale-110 transition-transform shrink-0">
                            <Activity className="w-5 h-5 sm:w-6 sm:h-6" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-black text-slate-900 text-sm truncate">{scan.user}</p>
                              <span className={`text-[9px] px-2 py-0.5 rounded font-black uppercase shrink-0 ${
                                scan.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                scan.status === 'ALREADY_USED' ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                                'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}>
                                {scan.status || 'Verified'}
                              </span>
                              <span className="text-[9px] bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded font-black shrink-0">
                                Scanned By: {scan.scannedByName || 'Staff Validator'}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1.5 truncate">
                              <Calendar className="w-3.5 h-3.5 text-primary shrink-0" /> {scan.event}
                              {scan.ticketIdentifier && (
                                <span className="text-slate-400 font-mono text-[10px] ml-2">Pass: {scan.ticketIdentifier}</span>
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between sm:justify-end gap-3 sm:text-right pl-16 sm:pl-0 border-t border-slate-100 sm:border-t-0 pt-2 sm:pt-0">
                          <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">ID: {scan.id?.slice(0, 8)}</p>
                          <p className="text-xs sm:text-sm font-black text-slate-900">{new Date(scan.time).toLocaleTimeString()}</p>
                        </div>
                      </div>
                    ))}
                    {(!stats.recentScans || stats.recentScans.length === 0) && (
                      <div className="py-24 text-center">
                        <Activity className="w-16 h-16 text-slate-100 mx-auto mb-6" />
                        <h3 className="text-2xl font-black text-slate-900 mb-2">No Activity Yet</h3>
                        <p className="text-slate-400 font-medium">Scanning data will appear here once your team starts validating tickets.</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {showAddStaff && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-10 rounded-[3rem] shadow-2xl">
            <h3 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Create Staff Account</h3>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Staff Name</p>
                <input type="text" placeholder="Full Name" value={newStaff.name} onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all placeholder:text-slate-300" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</p>
                <input type="email" placeholder="abc@gmail.com" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all placeholder:text-slate-300" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile</p>
                <input type="text" placeholder="Mobile Number" value={newStaff.mobile} onChange={(e) => setNewStaff({ ...newStaff, mobile: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all placeholder:text-slate-300" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Temporary Password</p>
                <div className="relative">
                  <input type={showNewStaffPassword ? "text" : "password"} placeholder="••••••••" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-bold transition-all placeholder:text-slate-300" />
                  <button type="button" onClick={() => setShowNewStaffPassword(!showNewStaffPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                    {showNewStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex gap-4 pt-8">
                <button onClick={() => setShowAddStaff(false)} className="flex-1 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
                <button
                  onClick={handleCreateStaff}
                  disabled={loading}
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Access"}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* View Event Modal */}
      {/* View Event Modal */}
      {selectedViewEvent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-2xl w-full rounded-[3rem] shadow-2xl overflow-hidden my-8 relative max-h-[90vh] flex flex-col">
            {selectedViewEvent.bannerUrl ? (
              <div className="w-full h-48 relative flex-shrink-0 bg-slate-100">
                <img src={selectedViewEvent.bannerUrl} alt="Event Cover" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent" />
              </div>
            ) : (
              <div className="w-full h-24 bg-gradient-to-r from-primary to-accent relative flex-shrink-0" />
            )}

            <button
              onClick={() => setSelectedViewEvent(null)}
              className="absolute top-4 right-4 bg-white/80 hover:bg-white text-slate-900 p-2 rounded-full backdrop-blur-sm transition-all shadow-md z-10"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="p-8 relative -mt-10 bg-white rounded-t-[2.5rem] flex-1 overflow-y-auto space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="bg-primary/10 text-primary px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-primary/20">
                    Complete Profile
                  </span>
                  {(selectedViewEvent.price || selectedViewEvent.ticketsBreakdown?.[0]?.price || selectedViewEvent.tickets?.[0]?.price) ? (
                    <span className="bg-slate-900 text-white px-3 py-1 rounded-lg text-[10px] font-black tracking-widest">
                      Base Price: ₹{selectedViewEvent.price || selectedViewEvent.ticketsBreakdown?.[0]?.price || selectedViewEvent.tickets?.[0]?.price}
                    </span>
                  ) : selectedViewEvent.isPaid || selectedViewEvent.isFree === false ? (
                    <span className="bg-slate-900 text-white px-3 py-1 rounded-lg text-[10px] font-black tracking-widest">
                      Paid{selectedViewEvent.paymentMethod ? ` · ${selectedViewEvent.paymentMethod === 'both' ? 'Both (Online & Offline)' : selectedViewEvent.paymentMethod}` : ''}
                    </span>
                  ) : selectedViewEvent.isFree ? (
                    <span className="bg-emerald-50 text-emerald-600 border border-emerald-200 px-3 py-1 rounded-lg text-[10px] font-black tracking-widest">
                      Free Event
                    </span>
                  ) : null}
                </div>
                <h2 className="text-3xl font-black text-slate-900 mb-2">{selectedViewEvent.title}</h2>
                <p className="text-xs text-slate-400 font-black uppercase tracking-widest">
                  {selectedViewEvent.venue || selectedViewEvent.location || "Digital Arena, NYC"}
                </p>
              </div>

              <div className="bg-slate-50 rounded-2xl p-6 border border-black/5 space-y-3">
                <p className="text-xs font-bold text-slate-600 leading-relaxed">
                  {selectedViewEvent.description || "No specific description configured for this event block."}
                </p>
                <div className="pt-3 border-t border-black/5 grid grid-cols-2 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block font-bold">Scheduled Timings:</span>
                    <span className="font-black text-slate-800">{new Date(selectedViewEvent.dateTime).toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Entry Mode:</span>
                    <span className="font-black text-primary">
                      {selectedViewEvent.isPaid || selectedViewEvent.isFree === false
                        ? `Paid${selectedViewEvent.paymentMethod ? ` (${selectedViewEvent.paymentMethod === 'both' ? 'Online & Offline' : selectedViewEvent.paymentMethod})` : ''}`
                        : 'Free Community Pass'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-bold">Guest Limit:</span>
                    <span className="font-black text-slate-800">{selectedViewEvent.passUserLimit || 1} Person(s) per pass</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Ticket Inventory Status</h4>
                <div className="space-y-3 mb-4">
                  {((selectedViewEvent.ticketsBreakdown && selectedViewEvent.ticketsBreakdown.length > 0) ? selectedViewEvent.ticketsBreakdown : (selectedViewEvent.tickets && selectedViewEvent.tickets.length > 0 ? selectedViewEvent.tickets : [])).map((t: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between p-3.5 bg-primary/5 rounded-xl border border-primary/10">
                      <div>
                        <span className="font-black text-sm text-slate-800 block">{t.category}</span>
                        <span className="text-[10px] font-bold text-slate-500 block">Price: ₹{t.price || selectedViewEvent.price || 0}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-primary block">{t.sold || 0} Sold</span>
                        <span className="text-[10px] text-slate-400 font-bold block">Capacity Limit: {t.limit || selectedViewEvent.capacity || 'N/A'}</span>
                      </div>
                    </div>
                  ))}
                  {(!selectedViewEvent.ticketsBreakdown?.length && !selectedViewEvent.tickets?.length) && (
                    <p className="text-xs text-slate-400">No complex tier distribution allocated.</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Registered</span>
                    <span className="font-black text-base text-primary">
                      {selectedViewEvent.totalRegistered !== undefined ? selectedViewEvent.totalRegistered : selectedViewEvent.sold || 0}
                    </span>
                  </div>
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex flex-col">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Sum Capacity</span>
                    <span className="font-black text-base text-slate-900">
                      {selectedViewEvent.capacity || (selectedViewEvent.ticketsBreakdown?.reduce((acc: any, t: any) => acc + Number(t.limit || 0), 0)) || 500} Attendees
                    </span>
                  </div>
                </div>
              </div>

              {/* Public Registration Link & Scannable QR Dispatcher */}
              <div className="pt-4 border-t border-black/5 space-y-4">
                <h4 className="text-xs font-black text-primary uppercase tracking-widest flex items-center gap-2">
                  🔗 Share Registration Portal Link & Scannable QR
                </h4>
                
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-black/5">
                  {/* Dynamic API QR Code Preview */}
                  <div className="w-28 h-28 shrink-0 bg-white p-2 rounded-xl border border-black/5 shadow-xs flex items-center justify-center">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`http://localhost:3000/events/${selectedViewEvent._id}/register`)}`} 
                      alt="Registration QR Code" 
                      className="w-full h-full object-contain"
                    />
                  </div>

                  <div className="flex-1 space-y-2 w-full">
                    <p className="text-xs text-slate-500 font-bold leading-tight">
                      Share this customized landing page URL or display the dynamic QR pass directly to your audience for real-time mobile signups.
                    </p>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        readOnly 
                        value={`http://localhost:3000/events/${selectedViewEvent._id}/register`}
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none select-all"
                      />
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`http://localhost:3000/events/${selectedViewEvent._id}/register`);
                          toast.success("Registration portal link copied to clipboard!");
                        }}
                        className="bg-primary hover:opacity-90 text-white px-4 py-2 rounded-xl text-xs font-black transition-all shrink-0 cursor-pointer shadow-xs"
                      >
                        Copy URL
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Link 
                    href={`/events/${selectedViewEvent._id}/register`} 
                    target="_blank"
                    className="text-xs font-black text-primary hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    Open Live Landing Page ↗
                  </Link>
                  <button
                    onClick={() => setSelectedViewEvent(null)}
                    className="bg-slate-900 text-white px-8 py-3 rounded-xl text-xs font-black hover:bg-black transition-all shadow-md hover:shadow-xl cursor-pointer"
                  >
                    Close Details
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-4xl w-full p-5 sm:p-8 rounded-2xl sm:rounded-[3rem] shadow-2xl my-auto relative max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Event Configuration</h3>
              <button onClick={() => setEditingEvent(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleUpdateEvent} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Title</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.title}
                    onChange={(e) => setEditingEvent({ ...editingEvent, title: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Event Category</label>
                  <select
                    value={editingEvent.category || 'Other'}
                    onChange={(e) => setEditingEvent({ ...editingEvent, category: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs cursor-pointer"
                  >
                    {['Religious', 'Cultural', 'Music', 'Sports', 'Education', 'Business', 'Community', 'Other'].map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={editingEvent.dateTime}
                    onChange={(e) => setEditingEvent({ ...editingEvent, dateTime: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Venue Name</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.venue}
                    onChange={(e) => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Banner Direct URL</label>
                  <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-1.5 px-3 focus-within:bg-white focus-within:border-primary transition-all shadow-xs">
                    <input
                      type="text"
                      placeholder="https://..."
                      value={editingEvent.bannerUrl || ''}
                      onChange={(e) => setEditingEvent({ ...editingEvent, bannerUrl: e.target.value })}
                      className="w-full bg-transparent outline-none text-xs text-slate-700 font-bold"
                    />
                    <label className="cursor-pointer shrink-0 text-primary hover:underline text-[10px] font-black flex items-center gap-0.5">
                      {uploadingEditImage ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                      <span>File</span>
                      <input type="file" accept="image/*" onChange={handleEditBannerUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Address</label>
                  <input
                    type="text"
                    placeholder="Full Address"
                    value={editingEvent.address || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, address: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2.5 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-xs shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                  <input
                    type="text"
                    placeholder="City"
                    value={editingEvent.city || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, city: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2.5 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-xs shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">State</label>
                  <input
                    type="text"
                    placeholder="State"
                    value={editingEvent.state || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, state: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2.5 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-xs shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Pincode</label>
                  <input
                    type="text"
                    placeholder="Pincode"
                    value={editingEvent.pincode || ''}
                    onChange={(e) => setEditingEvent({ ...editingEvent, pincode: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2.5 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-xs shadow-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description</label>
                <textarea
                  rows={2}
                  required
                  value={editingEvent.description}
                  onChange={(e) => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm resize-none shadow-xs"
                />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Overall Capacity</label>
                  <input
                    type="number"
                    required
                    value={editingEvent.capacity}
                    onChange={(e) => setEditingEvent({ ...editingEvent, capacity: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Base Price (₹)</label>
                  <input
                    type="number"
                    value={editingEvent.price || 0}
                    onChange={(e) => setEditingEvent({ ...editingEvent, price: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Entry type</label>
                  <select
                    value={editingEvent.isPaid ? 'paid' : 'free'}
                    onChange={(e) => setEditingEvent({ ...editingEvent, isPaid: e.target.value === 'paid' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm cursor-pointer shadow-xs"
                  >
                    <option value="free" className="bg-white text-slate-900 font-medium">Free pass</option>
                    <option value="paid" className="bg-white text-slate-900 font-medium">Paid tickets</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Guest Limit per Pass</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={editingEvent.passUserLimit || 1}
                    onChange={(e) => setEditingEvent({ ...editingEvent, passUserLimit: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm shadow-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Visibility Status</label>
                  <select
                    value={editingEvent.isPublished !== false ? 'true' : 'false'}
                    onChange={(e) => setEditingEvent({ ...editingEvent, isPublished: e.target.value === 'true' })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm cursor-pointer shadow-xs"
                  >
                    <option value="true" className="bg-white text-slate-900 font-medium">Published</option>
                    <option value="false" className="bg-white text-slate-900 font-medium">Hidden Draft</option>
                  </select>
                </div>
              </div>

              {editingEvent.isPaid && (
                <div className="space-y-1.5 max-w-md">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Payment method</label>
                  <select
                    value={editingEvent.paymentMethod || 'online'}
                    onChange={(e) =>
                      setEditingEvent({
                        ...editingEvent,
                        paymentMethod: e.target.value as 'online' | 'offline' | 'both'
                      })
                    }
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 outline-none focus:bg-white focus:border-primary text-slate-900 font-bold transition-all text-sm cursor-pointer shadow-xs"
                  >
                    <option value="online" className="bg-white text-slate-900 font-medium">Online Payment (Razorpay)</option>
                    <option value="offline" className="bg-white text-slate-900 font-medium">Offline Payment at Gate</option>
                    <option value="both" className="bg-white text-slate-900 font-medium">Both (Online &amp; Offline at Gate)</option>
                  </select>
                </div>
              )}

              <div className="pt-2 border-t border-slate-100 space-y-2.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ticket Breakdown Tiers</label>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-bold text-slate-500 bg-primary/5 px-2.5 py-1 rounded-lg border border-primary/10">
                      Summed Tiers Capacity: <strong className="font-black text-primary">{editingEvent.capacity || 0}</strong>
                    </span>
                    <button type="button" onClick={addEditTicketCategory} className="text-primary text-xs font-black hover:underline cursor-pointer">+ Add Tier</button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-36 overflow-y-auto pr-1">
                  {(editingEvent.tickets || []).map((ticket: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-2 shadow-xs">
                      <div className="flex-1">
                        <input
                          type="text"
                          placeholder="Category name"
                          value={ticket.category}
                          onChange={(e) => handleEditTicketChange(index, 'category', e.target.value)}
                          className="w-full bg-transparent outline-none text-xs font-bold text-slate-800 placeholder:text-slate-400"
                        />
                      </div>
                      <div className="w-16 border-l border-slate-200 pl-2">
                        <span className="text-[8px] font-black text-slate-400 block uppercase">Price (₹)</span>
                        <input
                          type="number"
                          value={ticket.price || 0}
                          onChange={(e) => handleEditTicketChange(index, 'price', e.target.value)}
                          className="w-full bg-transparent outline-none text-xs font-bold text-slate-800"
                        />
                      </div>
                      <div className="w-14 border-l border-slate-200 pl-2">
                        <span className="text-[8px] font-black text-slate-400 block uppercase">Limit</span>
                        <input
                          type="number"
                          value={ticket.limit || 0}
                          onChange={(e) => handleEditTicketChange(index, 'limit', e.target.value)}
                          className="w-full bg-transparent outline-none text-xs font-bold text-slate-800"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeEditTicketCategory(index)}
                        className="p-1 text-slate-400 hover:text-red-500 rounded-md transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4 shrink-0">
                <button type="button" onClick={() => setEditingEvent(null)} className="flex-1 py-3 text-xs font-black text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">Cancel</button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex-1 bg-primary text-white py-3 rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  {savingEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Event Modal */}
      {eventToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl text-center relative overflow-hidden my-auto max-h-[90vh] overflow-y-auto">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Delete Event?</h3>
            <p className="text-xs text-slate-500 font-bold mb-8 px-4 leading-relaxed">
              Are you absolutely sure you want to remove this event? All ticket sales data and linked scanner verification queues will be unrecoverable.
            </p>
            <div className="flex gap-4">
              <button
                disabled={deletingEvent}
                onClick={() => setEventToDelete(null)}
                className="flex-1 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl text-xs font-black transition-all"
              >
                Keep Event
              </button>
              <button
                disabled={deletingEvent}
                onClick={confirmDeleteEvent}
                className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all"
              >
                {deletingEvent ? <Loader2 className="w-4 h-4 animate-spin" /> : "Yes, Delete"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Staff Modal */}
      {editingStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-black text-slate-900">Edit Staff Profile</h3>
              <button onClick={() => setEditingStaff(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateStaff} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input type="text" value={editingStaff.name || ''} onChange={(e) => setEditingStaff({ ...editingStaff, name: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold transition-all text-xs" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input type="email" value={editingStaff.email || ''} onChange={(e) => setEditingStaff({ ...editingStaff, email: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold transition-all text-xs" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Contact</label>
                <input type="text" value={editingStaff.mobile || ''} onChange={(e) => setEditingStaff({ ...editingStaff, mobile: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold transition-all text-xs" required />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                <div className="relative">
                  <input type={showEditStaffPassword ? "text" : "password"} placeholder="Leave empty to keep unchanged" onChange={(e) => setEditingStaff({ ...editingStaff, password: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 pr-12 outline-none focus:border-primary text-slate-900 font-bold transition-all text-xs placeholder:text-slate-300" />
                  <button type="button" onClick={() => setShowEditStaffPassword(!showEditStaffPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                    {showEditStaffPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setEditingStaff(null)} className="flex-1 py-3 text-xs font-black text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
                <button type="submit" disabled={savingStaffEdit} className="flex-1 bg-primary text-white py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]">
                  {savingStaffEdit ? <Loader2 className="w-4 h-4 animate-spin" /> : "Update Profile"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Delete Staff Modal */}
      {staffToDelete && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl text-center relative overflow-hidden my-auto max-h-[90vh] overflow-y-auto">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-2">Revoke Scanner Access?</h3>
            <p className="text-xs text-slate-500 font-bold mb-8 px-4 leading-relaxed">
              Are you sure you want to permanently revoke this staff member's credentials? They will immediately lose validation capabilities at all event entrance gates.
            </p>
            <div className="flex gap-4">
              <button disabled={deletingStaff} onClick={() => setStaffToDelete(null)} className="flex-1 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-2xl text-xs font-black transition-all">Keep Account</button>
              <button disabled={deletingStaff} onClick={confirmDeleteStaff} className="flex-1 py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-2xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 transition-all">
                {deletingStaff ? <Loader2 className="w-4 h-4 animate-spin" /> : "Yes, Revoke"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* View Staff Details Modal */}
      {selectedViewStaff && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative overflow-hidden my-auto max-h-[90vh] overflow-y-auto">
            <div className="absolute top-0 left-0 right-0 h-2 bg-primary"></div>
            <div className="flex justify-between items-start mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-black text-lg">
                  {selectedViewStaff.name?.charAt(0)?.toUpperCase()}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{selectedViewStaff.name}</h3>
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest bg-primary/5 px-2 py-0.5 rounded-md">Gate Validator</span>
                </div>
              </div>
              <button onClick={() => setSelectedViewStaff(null)} className="text-slate-400 hover:text-slate-900 transition-colors p-1 bg-slate-50 rounded-full">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4 bg-slate-50/50 border border-black/5 rounded-2xl p-5 mb-6">
              <div>
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Registered Email</label>
                <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-primary" /> {selectedViewStaff.email}
                </p>
              </div>
              <div className="pt-2 border-t border-black/5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Mobile Contact</label>
                <p className="text-xs font-bold text-slate-800 flex items-center gap-2">
                  <Smartphone className="w-3.5 h-3.5 text-primary" /> {selectedViewStaff.mobile}
                </p>
              </div>
              <div className="pt-2 border-t border-black/5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-1">Account Role</label>
                <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Standard Staff Access
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedViewStaff(null)}
              className="w-full py-3 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-black transition-all shadow-lg"
            >
              Close Profile
            </button>
          </motion.div>
        </div>
      )}

      {/* Edit Personal Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h3>
              <button onClick={() => setShowEditProfile(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateMyProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                <input type="text" value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number</label>
                <input type="text" placeholder="Optional" value={profileForm.mobile} onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                <div className="relative">
                  <input type={showProfilePassword ? "text" : "password"} placeholder="Leave blank to keep unchanged" value={profileForm.password} onChange={(e) => setProfileForm({ ...profileForm, password: e.target.value })} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-medium transition-all placeholder:text-slate-300 text-xs" />
                  <button type="button" onClick={() => setShowProfilePassword(!showProfilePassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                    {showProfilePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="button" onClick={() => setShowEditProfile(false)} className="flex-1 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
                <button type="submit" disabled={updatingProfile} className="flex-1 bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]">
                  {updatingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

          </div>
  );
};

export default OrganizerDashboard;
