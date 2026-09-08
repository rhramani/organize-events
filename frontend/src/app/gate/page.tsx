"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  QrCode, 
  History, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck, 
  Activity,
  User,
  Ticket,
  Building,
  AlertCircle,
  Search,
  LogOut,
  Eye,
  EyeOff,
  X,
  Loader2,
  Menu
} from 'lucide-react';
import QRScanner from '@/components/ui/qr-scanner';
import Link from 'next/link';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetItem, secureSetItem, secureGetToken } from '@/utils/secureStorage';

const StaffDashboard = () => {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('scanner');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [scanResult, setScanResult] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', mobile: '', password: '' });
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const router = useRouter();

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
      if (tabParam && ['scanner', 'lookup', 'history'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
    fetchHistory();

    const storedUser = secureGetItem('user');
    if (storedUser) {
      setCurrentUser(storedUser);
      setProfileForm({ name: storedUser.name || '', email: storedUser.email || '', mobile: storedUser.mobile || '', password: '' });
    }
    fetchMyProfile();
  }, []);

  const fetchMyProfile = async () => {
    try {
      const token = secureGetToken();
      const res = await axios.get('http://localhost:5000/api/profile', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCurrentUser(res.data);
      setProfileForm({ name: res.data.name || '', email: res.data.email || '', mobile: res.data.mobile || '', password: '' });
      secureSetItem('user', res.data);
    } catch(e: any){
      if (e.response?.status === 401 || e.response?.status === 404) {
        toast.error("Staff credentials invalid or revoked. Session terminated.");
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
    } catch(err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const token = secureGetToken();
      const response = await axios.get('http://localhost:5000/api/staff/scans', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory(response.data);
    } catch (error: any) {
      console.warn('Error fetching scan history');
      if (error.response?.status === 401 || error.response?.status === 404) {
        toast.error("Staff session unverified or revoked. Session ended.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };


  const handleScanSuccess = async (data: string) => {
    try {
      const token = secureGetToken();
      const response = await axios.post('http://localhost:5000/api/validate', 
        { qrToken: data, registrationId: data },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setScanResult({ success: true, ...response.data });
      fetchHistory();
      toast.success('Access Granted!');
    } catch (error: any) {
      const respData = error.response?.data;
      const isAlreadyUsed = respData?.status === 'ALREADY_USED';
      const msg = isAlreadyUsed 
        ? `Pass already scanned for entry by ${respData?.attendeeName || 'Attendee'}${respData?.entryTime ? ` at ${new Date(respData.entryTime).toLocaleTimeString()}` : ''}`
        : respData?.message || 'Invalid QR Code';

      setScanResult({ 
        success: false, 
        status: respData?.status,
        message: msg,
        tokenOrId: respData?.tokenOrId
      });
      fetchHistory();
      toast.error(isAlreadyUsed ? 'Ticket Already Scanned' : 'Access Denied');
    }
  };

  const handleResetTicketStatus = async () => {
    if (!scanResult?.tokenOrId) return;
    try {
      await axios.post('http://localhost:5000/api/validate/reset', { tokenOrId: scanResult.tokenOrId });
      toast.success('Pass status reset successfully! Scan again to demonstrate success flow.');
      setScanResult(null);
    } catch (err) {
      toast.error('Failed to reset pass status');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupResults, setLookupResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);

  const tabs = [
    { id: 'scanner', label: 'QR Scanner', icon: <QrCode className="w-4 h-4" /> },
    { id: 'lookup', label: 'Manual Lookup', icon: <Search className="w-4 h-4" /> },
    { id: 'history', label: 'Scan History', icon: <History className="w-4 h-4" /> },
  ];

  const handleManualSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!lookupQuery.trim()) return;
    
    setSearching(true);
    try {
      const token = secureGetToken();
      const res = await axios.get(`http://localhost:5000/api/validate/search?query=${lookupQuery}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLookupResults(res.data);
    } catch (err) {
      toast.error('Search failed');
    } finally {
      setSearching(true);
      // Wait a bit to show a nice transition
      setTimeout(() => setSearching(false), 300);
    }
  };

  const handleManualCheckIn = async (reg: any) => {
    if (reg.hasEntered) {
      toast.error('Attendee already checked in');
      return;
    }

    const toastId = toast.loading(`Checking in ${reg.userId?.name || 'Attendee'}...`);
    try {
      const token = secureGetToken();
      const response = await axios.post('http://localhost:5000/api/validate', 
        { registrationId: reg.registrationId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Check-in successful!', { id: toastId });
      
      // Update local state
      setLookupResults(prev => prev.map(r => r._id === reg._id ? { ...r, hasEntered: true, entryTimestamp: new Date() } : r));
      fetchHistory();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Check-in failed', { id: toastId });
    }
  };

  return (
    <div className="h-screen w-full flex bg-background overflow-hidden dashboard-layout">
      {/* Sidebar (Desktop) */}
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
                <p className="text-[10px] text-slate-500 font-bold truncate">
                  {currentUser?.organizationName || (typeof currentUser?.organizerId === 'object' ? currentUser?.organizerId?.name : null) || 'Staff Validator'}
                </p>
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

      {/* Mobile Drawer Sidebar */}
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
              <div className="p-4 border-t border-black/5 space-y-3">
                {currentUser && (
                  <div
                    onClick={() => {
                      setProfileForm({
                        name: currentUser?.name || '',
                        email: currentUser?.email || '',
                        mobile: currentUser?.mobile || '',
                        password: ''
                      });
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
                      <p className="text-[10px] text-primary uppercase tracking-widest font-black truncate">Validator Profile</p>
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
              <div>
                <span className="text-sm font-black tracking-tight text-foreground block leading-none">
                  EVENT<span className="text-primary">ORA</span>
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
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
              className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer" 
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
               className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${activeTab === tab.id ? 'bg-primary/5 text-primary' : 'text-slate-500 bg-slate-50'}`}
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
            {/* Organization Affiliation Badge */}
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-slate-50 border border-black/5 rounded-full">
              <Building className="w-3.5 h-3.5 text-primary" />
              <span className="text-xs font-bold text-slate-700">
                {currentUser?.organizationName || (typeof currentUser?.organizerId === 'object' ? currentUser?.organizerId?.name : null) || 'Eventora Organizer'}
              </span>
            </div>
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent rounded-full border border-accent/20">
               <div className="w-2 h-2 bg-accent rounded-full animate-pulse" />
               <span className="text-[10px] font-black uppercase tracking-widest">Online</span>
            </div>
            <div className="h-8 w-px bg-black/5 mx-2"></div>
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
                   <p className="text-[10px] text-primary uppercase tracking-widest font-black leading-none">Validator</p>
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
          <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto space-y-6">
            {/* Inactive State Banner */}
            {currentUser?.isActive === false && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-black text-rose-900">Access Suspended</h4>
                  <p className="text-xs text-rose-800 font-medium mt-0.5">
                    Your staff validator account or parent organizer has been set to Inactive by the platform administrator. Ticket scanning and attendee search are currently restricted.
                  </p>
                </div>
              </div>
            )}
            <AnimatePresence mode="wait">
          {activeTab === 'scanner' && (
            <motion.div
              key="scanner"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6 sm:space-y-8"
            >
              <div className="bg-white border border-black/5 rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 md:p-12 shadow-xl shadow-black/[0.02] flex flex-col items-center">
                <div className="w-full max-w-sm sm:max-w-md min-h-[280px] sm:min-h-[320px] bg-slate-50/50 rounded-2xl sm:rounded-[2.5rem] border-2 border-dashed border-slate-200 p-3 sm:p-4 flex items-center justify-center mb-8 sm:mb-10 transition-all">
                   <QRScanner onScanSuccess={handleScanSuccess} />
                </div>

                <div className="w-full space-y-6">
                  {scanResult ? (
                    <motion.div 
                      initial={{ scale: 0.9, opacity: 0 }} 
                      animate={{ scale: 1, opacity: 1 }}
                      className={`p-5 sm:p-8 rounded-2xl sm:rounded-[2rem] border-2 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 ${scanResult.success ? 'bg-emerald-50 border-emerald-100' : (scanResult.status === 'ALREADY_USED' ? 'bg-amber-50 border-amber-100' : 'bg-red-50 border-red-100')}`}
                    >
                      {scanResult.success ? (
                        <CheckCircle2 className="w-10 h-10 sm:w-12 sm:h-12 text-emerald-500 shrink-0" />
                      ) : scanResult.status === 'ALREADY_USED' ? (
                        <History className="w-10 h-10 sm:w-12 sm:h-12 text-amber-500 shrink-0" />
                      ) : (
                        <XCircle className="w-10 h-10 sm:w-12 sm:h-12 text-red-500 shrink-0" />
                      )}
                      <div className="flex-1">
                        <h4 className={`text-lg sm:text-xl font-black ${scanResult.success ? 'text-emerald-900' : (scanResult.status === 'ALREADY_USED' ? 'text-amber-900' : 'text-red-900')}`}>
                          {scanResult.success ? 'Access Granted' : (scanResult.status === 'ALREADY_USED' ? 'Ticket Already Scanned' : 'Access Denied')}
                        </h4>
                        <p className={`text-xs sm:text-sm font-medium ${scanResult.success ? 'text-emerald-600' : (scanResult.status === 'ALREADY_USED' ? 'text-amber-700' : 'text-red-600')}`}>
                          {scanResult.success ? `Welcome, ${scanResult.attendeeName || scanResult.registration?.userName || 'Attendee'}` : scanResult.message}
                        </p>
                        {scanResult.status === 'ALREADY_USED' && scanResult.tokenOrId && (
                          <button 
                            onClick={handleResetTicketStatus} 
                            className="mt-3 text-xs font-black bg-amber-500 text-white px-3 py-1.5 rounded-xl hover:bg-amber-600 transition-colors shadow-sm block cursor-pointer"
                          >
                            🔄 Reset Pass Status (Demo Mode)
                          </button>
                        )}
                      </div>
                      <button 
                        onClick={() => setScanResult(null)}
                        className="self-end sm:self-center ml-auto bg-white/50 p-2 rounded-xl hover:bg-white transition-colors cursor-pointer"
                      >
                        <XCircle className="w-5 h-5 text-slate-400" />
                      </button>
                    </motion.div>
                  ) : (
                    <div className="text-center py-6">
                       <div className="flex justify-center gap-4 mb-4">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" />
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.2s]" />
                          <div className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce [animation-delay:0.4s]" />
                       </div>
                       <p className="text-slate-400 font-bold text-xs sm:text-sm uppercase tracking-widest">Waiting for QR Code...</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                 <div className="bg-white border border-black/5 p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Session Check-ins</p>
                    <p className="text-2xl font-black text-slate-900">{history.length}</p>
                 </div>
                 <div className="bg-white border border-black/5 p-5 sm:p-6 rounded-2xl sm:rounded-[2rem] shadow-sm">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Gate Health</p>
                    <p className="text-2xl font-black text-accent">Optimum</p>
                 </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'lookup' && (
            <motion.div
              key="lookup"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6"
            >
              <div className="bg-white border border-black/5 rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 md:p-10 shadow-sm">
                <h3 className="text-xl font-black text-slate-900 mb-6">Manual <span className="text-primary">Search</span></h3>
                
                <form onSubmit={handleManualSearch} className="flex flex-col sm:flex-row gap-3 mb-6 sm:mb-10">
                  <div className="flex-1 relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="text" 
                      placeholder="Search by name, email, or registration ID..." 
                      value={lookupQuery}
                      onChange={(e) => setLookupQuery(e.target.value)}
                      className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-900 outline-none focus:border-primary transition-all"
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={searching}
                    className="bg-primary text-white px-8 py-4 sm:py-0 rounded-2xl font-black text-sm shadow-lg shadow-primary/20 hover:scale-[1.02] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Search"}
                  </button>
                </form>

                <div className="space-y-4">
                  {lookupResults.length > 0 ? (
                    lookupResults.map((reg) => (
                      <div key={reg._id} className="bg-slate-50/50 border border-slate-100 rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 hover:border-primary/20 transition-all flex flex-col md:flex-row md:items-center gap-4 sm:gap-6">
                        <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center text-primary font-black text-xl shadow-sm shrink-0">
                          {reg.userId?.name?.[0] || 'A'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <h4 className="font-black text-slate-900">{reg.userId?.name}</h4>
                            <span className="text-[10px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded font-black uppercase tracking-tighter">{reg.ticketType}</span>
                          </div>
                          <p className="text-xs text-slate-500 font-bold mb-2 truncate">{reg.userId?.email} • {reg.userId?.mobile}</p>
                          <div className="flex items-center gap-4 flex-wrap">
                             <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                               <Ticket className="w-3 h-3 text-primary" /> {reg.registrationId}
                             </div>
                             <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                               <Activity className="w-3 h-3 text-primary" /> {reg.eventId?.title}
                             </div>
                          </div>
                        </div>
                        <div className="shrink-0 w-full sm:w-auto">
                          {reg.hasEntered ? (
                            <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start">
                              <span className="bg-emerald-50 text-emerald-600 border border-emerald-100 px-4 py-2 rounded-xl text-xs font-black flex items-center gap-2">
                                <CheckCircle2 className="w-4 h-4" /> ENTERED
                              </span>
                              <span className="text-[10px] text-slate-400 font-bold sm:mt-1 uppercase tracking-tighter">
                                At {new Date(reg.entryTimestamp).toLocaleTimeString()}
                              </span>
                            </div>
                          ) : (
                            <button 
                              onClick={() => handleManualCheckIn(reg)}
                              className="w-full sm:w-auto bg-slate-900 text-white px-6 py-3 rounded-xl text-xs font-black hover:bg-black transition-all shadow-md cursor-pointer"
                            >
                              Check In
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    lookupQuery && !searching && (
                      <div className="py-16 sm:py-20 text-center">
                        <User className="w-16 h-16 text-slate-100 mx-auto mb-6" />
                        <h4 className="text-xl font-black text-slate-900 mb-2">No Attendees Found</h4>
                        <p className="text-slate-400 font-medium text-xs sm:text-sm">We couldn't find any registrations matching "{lookupQuery}".</p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div
              key="history"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-black/5 rounded-2xl sm:rounded-[3rem] p-5 sm:p-8 shadow-sm overflow-hidden"
            >
              <div className="flex items-center justify-between mb-6 sm:mb-8">
                 <h3 className="text-xl font-black text-slate-900">Recent <span className="text-primary">Entries</span></h3>
                 <button className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"><Search className="w-5 h-5" /></button>
              </div>

              <div className="space-y-3 sm:space-y-4">
                {history.map((entry, i) => (
                  <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 bg-slate-50/50 border border-slate-100 rounded-2xl hover:border-primary/20 transition-all group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 sm:w-10 sm:h-10 bg-white border border-slate-200 rounded-xl flex items-center justify-center text-slate-400 font-bold shadow-sm shrink-0 text-xs sm:text-sm">
                         {i+1}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold text-slate-900 text-sm truncate">{entry.user || 'Guest Attendee'}</p>
                          <span className="text-[10px] bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded font-black shrink-0">
                            Scanned By: {entry.scannedByName || currentUser?.name || 'Staff Validator'}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                          {entry.event && <span className="font-bold text-slate-700 mr-2">{entry.event}</span>}
                          Pass: <span className="font-mono text-slate-600 font-bold">{entry.ticketIdentifier || (entry.id ? entry.id.slice(0, 10) : 'N/A')}</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0 shrink-0">
                       <span className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${
                         (entry.status === 'Success' || entry.status === 'SUCCESS')
                           ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' 
                           : (entry.status === 'Already Used' || entry.status === 'ALREADY_USED')
                           ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                           : 'bg-red-50 text-red-600 border border-red-100'
                       }`}>
                         {entry.status}
                       </span>
                       <p className="text-xs font-black text-slate-900">{new Date(entry.time).toLocaleTimeString()}</p>
                    </div>
                  </div>
                ))}
                {history.length === 0 && (
                  <div className="py-16 sm:py-20 text-center">
                    <Activity className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                    <p className="text-slate-400 font-bold text-sm">No check-ins recorded yet in this session.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Edit Personal Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] shadow-2xl relative my-auto">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h3>
               <button onClick={() => setShowEditProfile(false)} className="text-slate-400 hover:text-slate-900 transition-colors cursor-pointer">
                 <X className="w-5 h-5" />
               </button>
             </div>
             <form onSubmit={handleUpdateMyProfile} className="space-y-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                 <input type="text" value={profileForm.name} onChange={(e) => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 sm:p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all text-sm" required />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                 <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 sm:p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all text-sm" required />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number</label>
                 <input type="text" placeholder="Optional" value={profileForm.mobile} onChange={(e) => setProfileForm({...profileForm, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 sm:p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all text-sm" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                 <div className="relative">
                   <input type={showProfilePassword ? "text" : "password"} placeholder="Leave blank to keep unchanged" value={profileForm.password} onChange={(e) => setProfileForm({...profileForm, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 sm:p-4 pr-12 outline-none focus:border-primary text-slate-900 font-medium transition-all placeholder:text-slate-300 text-xs" />
                   <button type="button" onClick={() => setShowProfilePassword(!showProfilePassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer">
                     {showProfilePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>
               <div className="flex gap-3 sm:gap-4 pt-4 sm:pt-6">
                 <button type="button" onClick={() => setShowEditProfile(false)} className="flex-1 py-3.5 sm:py-4 text-xs sm:text-sm font-black text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">Cancel</button>
                 <button type="submit" disabled={updatingProfile} className="flex-1 bg-primary text-white py-3.5 sm:py-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] cursor-pointer">
                   {updatingProfile ? <Loader2 className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" /> : "Save Changes"}
                 </button>
               </div>
             </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default StaffDashboard;
