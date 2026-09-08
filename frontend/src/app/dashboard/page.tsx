"use client";
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Calendar, 
  Activity, 
  ShieldCheck, 
  UserPlus, 
  Building,
  Mail,
  Phone,
  Loader2,
  LayoutDashboard,
  ClipboardList,
  BarChart3,
  LogOut,
  Ticket,
  Eye,
  EyeOff,
  X,
  Edit,
  Trash2,
  Menu,
  Search,
  User as UserIcon,
  QrCode,
  MapPin,
  Coins,
  Check,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Power,
  Sliders,
  Filter,
  RefreshCw,
  Sparkles,
  Shield
} from 'lucide-react';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetItem, secureSetItem, secureGetToken } from '@/utils/secureStorage';


const AdminDashboard = () => {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showAddOrganizer, setShowAddOrganizer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showOrgPassword, setShowOrgPassword] = useState(false);
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [userRoleFilter, setUserRoleFilter] = useState<'ALL' | 'ORGANIZER' | 'STAFF' | 'ADMIN'>('ALL');
  const [userStatusFilter, setUserStatusFilter] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [approvingOrgId, setApprovingOrgId] = useState<string | null>(null);
  const [rejectingOrg, setRejectingOrg] = useState<any | null>(null);
  const [rejectionReasonInput, setRejectionReasonInput] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [stats, setStats] = useState<any>({
    totalOrganizers: '0',
    pendingOrganizers: '0',
    activeEvents: '0',
    totalRegistrations: '0',
    validationRate: '0%',
    trends: []
  });
  const [newOrg, setNewOrg] = useState({ 
    name: '', 
    email: '', 
    mobile: '', 
    password: '', 
    role: 'ORGANIZER', 
    city: '', 
    gender: ''
  });
  const [selectedViewOrg, setSelectedViewOrg] = useState<any>(null);
  const [editingOrg, setEditingOrg] = useState<any>(null);
  const [savingOrgEdit, setSavingOrgEdit] = useState(false);
  const [orgToDelete, setOrgToDelete] = useState<string | null>(null);
  const [deletingOrg, setDeletingOrg] = useState(false);
  const [showEditOrgPassword, setShowEditOrgPassword] = useState(false);

  // Subscription Management & Gate Scans Audit State
  const [scanLogs, setScanLogs] = useState<any[]>([]);
  const [loadingScans, setLoadingScans] = useState(false);
  const [scanOrgFilter, setScanOrgFilter] = useState('ALL');
  const [scanStatusFilter, setScanStatusFilter] = useState('ALL');
  const [scanSearchQuery, setScanSearchQuery] = useState('');
  const [managingSubscriptionOrg, setManagingSubscriptionOrg] = useState<any | null>(null);
  const [subscriptionForm, setSubscriptionForm] = useState({
    plan: 'Starter',
    status: 'ACTIVE',
    endDate: '',
    maxEvents: 10,
    maxStaff: 20,
    notes: '',
    isActive: true
  });
  const [updatingSubscription, setUpdatingSubscription] = useState(false);

  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({ name: '', email: '', mobile: '', password: '', city: '', gender: '' });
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
      if (tabParam && ['overview', 'organizers', 'scans', 'analytics'].includes(tabParam)) {
        setActiveTab(tabParam as any);
      }
    }
    fetchOrganizers('ALL', '');
    fetchStats();
    
    const storedUser = secureGetItem('user');
    if (storedUser) {
      setCurrentUser(storedUser);
      setProfileForm({ 
        name: storedUser.name || '', 
        email: storedUser.email || '', 
        mobile: storedUser.mobile || '', 
        password: '',
        city: storedUser.city || '',
        gender: storedUser.gender || ''
      });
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
      setProfileForm({ 
        name: res.data.name || '', 
        email: res.data.email || '', 
        mobile: res.data.mobile || '', 
        password: '',
        city: res.data.city || '',
        gender: res.data.gender || ''
      });
      secureSetItem('user', res.data);
    } catch(e: any){
      if (e.response?.status === 401 || e.response?.status === 404) {
        toast.error("Session ended or user record deleted. Access revoked.");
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

  const fetchStats = async () => {
    try {
      const token = secureGetToken();
      const response = await axios.get('http://localhost:5000/api/admin/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error: any) {
      console.warn('Error fetching stats');
      if (error.response?.status === 401 || error.response?.status === 404) {
        toast.error("Session ended or user record deleted. Access revoked.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };

  const fetchOrganizers = async (
    roleFilter: string = userRoleFilter, 
    search: string = userSearchQuery,
    statusFilter: string = userStatusFilter
  ) => {
    try {
      const token = secureGetToken();
      const params: any = {};
      if (roleFilter && roleFilter !== 'ALL') params.role = roleFilter;
      if (statusFilter && statusFilter !== 'ALL') params.status = statusFilter;
      if (search && search.trim() !== '') params.search = search.trim();
      const response = await axios.get('http://localhost:5000/api/users', {
        headers: { Authorization: `Bearer ${token}` },
        params
      });
      setOrganizers(response.data);
    } catch (error: any) {
      console.warn('Error fetching users');
      if (error.response?.status === 401 || error.response?.status === 404) {
        toast.error("Session ended or user record deleted. Access revoked.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };

  const handleApproveOrganizer = async (id: string, name: string) => {
    setApprovingOrgId(id);
    const toastId = toast.loading(`Approving ${name} & dispatching credentials email...`);
    try {
      const token = secureGetToken();
      const res = await axios.put(`http://localhost:5000/api/admin/organizers/${id}/approve`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data?.message || 'Organizer approved and credentials dispatched to email!', { id: toastId });
      fetchOrganizers(userRoleFilter, userSearchQuery, userStatusFilter);
      fetchStats();
      if (selectedViewOrg?._id === id) {
        setSelectedViewOrg((prev: any) => ({ ...prev, status: 'APPROVED', approvedAt: new Date() }));
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to approve organizer', { id: toastId });
    } finally {
      setApprovingOrgId(null);
    }
  };

  const handleRejectOrganizer = async () => {
    if (!rejectingOrg) return;
    const toastId = toast.loading(`Rejecting organizer request...`);
    try {
      const token = secureGetToken();
      const res = await axios.put(`http://localhost:5000/api/admin/organizers/${rejectingOrg._id}/reject`, {
        reason: rejectionReasonInput.trim() || undefined
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(res.data?.message || 'Organizer request rejected.', { id: toastId });
      const rejectedId = rejectingOrg._id;
      const reason = rejectionReasonInput;
      setRejectingOrg(null);
      setRejectionReasonInput('');
      fetchOrganizers(userRoleFilter, userSearchQuery, userStatusFilter);
      fetchStats();
      if (selectedViewOrg?._id === rejectedId) {
        setSelectedViewOrg((prev: any) => ({ ...prev, status: 'REJECTED', rejectionReason: reason }));
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to reject organizer', { id: toastId });
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  const handleCreateOrganizer = async () => {
    if (!newOrg.name || !newOrg.mobile || !newOrg.password) {
      return toast.error('Please fill all mandatory fields (Name, Mobile, Password)');
    }
    setLoading(true);
    try {
      const token = secureGetToken();
      await axios.post('http://localhost:5000/api/users', newOrg, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success(`${newOrg.role} user created successfully!`);
      setShowAddOrganizer(false);
      setNewOrg({ 
        name: '', 
        email: '', 
        mobile: '', 
        password: '', 
        role: 'ORGANIZER', 
        city: '', 
        gender: ''
      });
      fetchOrganizers(userRoleFilter, userSearchQuery);
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error creating user');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrganizer = async () => {
    if (!editingOrg?.name || !editingOrg?.mobile) {
      return toast.error('Please fill required fields (Name and Mobile)');
    }
    setSavingOrgEdit(true);
    try {
      const token = secureGetToken();
      const payload: any = {
        name: editingOrg.name,
        email: editingOrg.email,
        mobile: editingOrg.mobile,
        role: editingOrg.role,
        city: editingOrg.city,
        gender: editingOrg.gender
      };
      if (editingOrg.password && editingOrg.password.trim() !== '') {
        payload.password = editingOrg.password;
      }
      await axios.put(`http://localhost:5000/api/users/${editingOrg._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User updated successfully!');
      setEditingOrg(null);
      fetchOrganizers(userRoleFilter, userSearchQuery);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error updating user');
    } finally {
      setSavingOrgEdit(false);
    }
  };

  const handleDeleteOrganizer = async (id: string) => {
    if (currentUser && (currentUser._id === id || currentUser.id === id)) {
      toast.error('You cannot delete your own active administrator account!');
      setOrgToDelete(null);
      return;
    }
    setDeletingOrg(true);
    try {
      const token = secureGetToken();
      await axios.delete(`http://localhost:5000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('User deleted successfully!');
      setOrgToDelete(null);
      fetchOrganizers(userRoleFilter, userSearchQuery);
      fetchStats();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error deleting user');
    } finally {
      setDeletingOrg(false);
    }
  };

  const handleToggleOrganizerActive = async (orgId: string, currentActive: boolean, orgName: string) => {
    const nextStatus = !currentActive;
    const toastId = toast.loading(`${nextStatus ? 'Activating' : 'Deactivating'} ${orgName}...`);
    try {
      const token = secureGetToken();
      await axios.put(`http://localhost:5000/api/admin/organizers/${orgId}/status`, 
        { isActive: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${orgName} is now ${nextStatus ? 'ACTIVE' : 'INACTIVE'}. All associated staff access updated.`, { id: toastId });
      fetchOrganizers(userRoleFilter, userSearchQuery);
      fetchStats();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update organizer status', { id: toastId });
    }
  };

  const handleOpenSubscriptionModal = (org: any) => {
    setManagingSubscriptionOrg(org);
    const sub = org.subscription || {};
    setSubscriptionForm({
      plan: sub.plan || 'Starter',
      status: sub.status || 'ACTIVE',
      endDate: sub.endDate ? new Date(sub.endDate).toISOString().split('T')[0] : '',
      maxEvents: sub.maxEvents ?? 10,
      maxStaff: sub.maxStaff ?? 20,
      notes: sub.notes || '',
      isActive: org.isActive !== false
    });
  };

  const handleSaveSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!managingSubscriptionOrg) return;
    setUpdatingSubscription(true);
    const toastId = toast.loading('Saving subscription changes...');
    try {
      const token = secureGetToken();
      await axios.put(`http://localhost:5000/api/admin/organizers/${managingSubscriptionOrg._id}/subscription`,
        subscriptionForm,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success('Subscription & organizer parameters updated successfully!', { id: toastId });
      setManagingSubscriptionOrg(null);
      fetchOrganizers(userRoleFilter, userSearchQuery);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update subscription', { id: toastId });
    } finally {
      setUpdatingSubscription(false);
    }
  };

  const fetchScanLogs = async (orgFilter: string = scanOrgFilter) => {
    setLoadingScans(true);
    try {
      const token = secureGetToken();
      const url = `http://localhost:5000/api/admin/scans?limit=150${orgFilter !== 'ALL' ? `&organizerId=${orgFilter}` : ''}`;
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScanLogs(res.data);
    } catch (err) {
      console.warn('Error fetching scan logs');
    } finally {
      setLoadingScans(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'scans') {
      fetchScanLogs(scanOrgFilter);
    }
  }, [activeTab, scanOrgFilter]);

  if (!mounted) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { 
      id: 'organizers', 
      label: 'User Management', 
      icon: <Users className="w-4 h-4" />,
      badge: Number(stats.pendingOrganizers) > 0 ? Number(stats.pendingOrganizers) : null 
    },
    { id: 'scans', label: 'Gate Scan Audit', icon: <QrCode className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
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
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="ml-auto bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="w-64 p-4 border-t border-black/5 space-y-2">
          {currentUser && (
            <div 
              onClick={() => {
                setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '', city: currentUser?.city || '', gender: currentUser?.gender || '' });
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
                <p className="text-[10px] text-primary uppercase tracking-widest font-black truncate">Admin Profile</p>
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
                    className="p-2 rounded-xl text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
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
                      <span>{tab.label}</span>
                      {tab.badge && (
                        <span className="ml-auto bg-amber-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Section */}
              <div className="p-4 border-t border-black/5 space-y-2">
                {currentUser && (
                  <div
                    onClick={() => {
                      setProfileForm({
                        name: currentUser?.name || '',
                        email: currentUser?.email || '',
                        mobile: currentUser?.mobile || '',
                        password: '',
                        city: currentUser?.city || '',
                        gender: currentUser?.gender || ''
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
                      <p className="text-[10px] text-primary uppercase tracking-widest font-black truncate">Super Admin</p>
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
            {currentUser && (
              <button
                onClick={() => {
                  setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '', city: currentUser?.city || '', gender: currentUser?.gender || '' });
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
            {currentUser && (
              <div 
                onClick={() => {
                  setProfileForm({ name: currentUser?.name || '', email: currentUser?.email || '', mobile: currentUser?.mobile || '', password: '', city: currentUser?.city || '', gender: currentUser?.gender || '' });
                  setShowEditProfile(true);
                }}
                className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-all group p-1 rounded-full hover:bg-slate-50"
                title="Click to edit profile settings"
              >
                <div className="text-right hidden lg:block">
                   <p className="text-sm font-bold text-slate-900 leading-none mb-1 group-hover:text-primary transition-colors">{currentUser.name}</p>
                   <p className="text-[10px] text-primary uppercase tracking-widest font-black leading-none">Admin</p>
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
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              {/* Pending Organizers Review Banner */}
              {Number(stats.pendingOrganizers) > 0 && (
                <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/20 flex items-center justify-center text-amber-700 shrink-0">
                      <Clock className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h4 className="font-black text-slate-900 text-sm sm:text-base flex items-center gap-2">
                        Action Required: {stats.pendingOrganizers} Registration {Number(stats.pendingOrganizers) === 1 ? 'Request' : 'Requests'} Awaiting Review
                      </h4>
                      <p className="text-xs text-slate-600 font-medium mt-0.5">
                        New organizers cannot log in or publish events until their registration is verified and approved.
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('organizers');
                      setUserRoleFilter('ORGANIZER');
                      setUserStatusFilter('PENDING');
                      fetchOrganizers('ORGANIZER', userSearchQuery, 'PENDING');
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-black px-5 py-3 rounded-xl transition-all shadow-md shadow-amber-600/20 shrink-0 cursor-pointer flex items-center gap-1.5"
                  >
                    <Clock className="w-4 h-4" /> Review Pending Organizers
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Organizers', value: stats.totalOrganizers.toString(), icon: <Building className="text-primary" />, trend: '+2 week' },
                  { label: 'Active Events', value: stats.activeEvents.toString(), icon: <Calendar className="text-accent" />, trend: '+12 today' },
                  { label: 'Registrations', value: stats.totalRegistrations.toString(), icon: <Users className="text-primary" />, trend: '+1.2k today' },
                  { label: 'Validation Rate', value: stats.validationRate, icon: <Activity className="text-accent" />, trend: 'Stable' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white border border-black/5 p-4 sm:p-6 rounded-2xl sm:rounded-[2rem] shadow-sm">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-slate-50 rounded-2xl">{stat.icon}</div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.trend}</span>
                    </div>
                    <p className="text-sm text-slate-500 font-medium mb-1">{stat.label}</p>
                    <p className="text-3xl font-black text-slate-900">{stat.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white border border-black/5 p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 mb-8">Traffic Dynamics</h3>
                   <div className="h-[300px] w-full">
                     {stats.trends && stats.trends.length > 0 ? (
                       <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={stats.trends}>
                           <defs>
                             <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                               <stop offset="5%" stopColor="#025864" stopOpacity={0.1}/>
                               <stop offset="95%" stopColor="#025864" stopOpacity={0}/>
                             </linearGradient>
                           </defs>
                           <CartesianGrid strokeDasharray="3 3" stroke="#00000005" vertical={false} />
                           <XAxis dataKey="name" stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} />
                           <YAxis stroke="#cbd5e1" fontSize={11} tickLine={false} axisLine={false} />
                           <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid rgba(0,0,0,0.05)', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }} />
                           <Area type="monotone" dataKey="value" stroke="#025864" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
                         </AreaChart>
                       </ResponsiveContainer>
                     ) : (
                       <div className="h-full flex flex-col items-center justify-center text-center p-6 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200">
                         <BarChart3 className="w-10 h-10 text-slate-300 mb-2" />
                         <p className="text-sm font-bold text-slate-700">No Traffic Recorded</p>
                         <p className="text-xs text-slate-400 mt-1">Real-time attendee registrations will chart dynamically as passes are issued.</p>
                       </div>
                     )}
                   </div>
                </div>
                <div className="bg-white border border-black/5 p-5 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 mb-8">Recent Onboarding</h3>
                   <div className="space-y-6">
                     {organizers.slice(0, 4).map((org, i) => (
                       <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-black/5">
                         <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary font-black">
                            {org.name[0]}
                         </div>
                         <div>
                            <p className="font-bold text-slate-900">{org.name}</p>
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Organizer</p>
                         </div>
                       </div>
                     ))}
                   </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'organizers' && (
            <motion.div
              key="organizers"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white border border-black/5 p-5 sm:p-8 md:p-10 rounded-2xl sm:rounded-[2.5rem] shadow-sm space-y-6"
            >
              {/* Header and Add Button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Platform User Management</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Provision, inspect, modify credentials, and manage roles across all platform users.</p>
                </div>
                <button 
                  onClick={() => setShowAddOrganizer(true)}
                  className="bg-primary hover:opacity-90 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-md shadow-primary/10 flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" /> Provision New User
                </button>
              </div>

              {/* Filters and Search Bar */}
              <div className="space-y-4">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                  {/* Role Tabs */}
                  <div className="flex items-center gap-1.5 p-1 bg-slate-100/80 rounded-2xl overflow-x-auto no-scrollbar">
                    {[
                      { id: 'ALL', label: 'All Users' },
                      { id: 'ORGANIZER', label: 'Organizers' },
                      { id: 'STAFF', label: 'Gate Staff' },
                      { id: 'ADMIN', label: 'Super Admins' },
                    ].map((filter) => (
                      <button
                        key={filter.id}
                        onClick={() => {
                          setUserRoleFilter(filter.id as any);
                          fetchOrganizers(filter.id, userSearchQuery, userStatusFilter);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                          userRoleFilter === filter.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>

                  {/* Search Box */}
                  <div className="relative w-full md:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search by name, email, mobile..."
                      value={userSearchQuery}
                      onChange={(e) => {
                        setUserSearchQuery(e.target.value);
                        fetchOrganizers(userRoleFilter, e.target.value, userStatusFilter);
                      }}
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
                    />
                    {userSearchQuery && (
                      <button
                        onClick={() => {
                          setUserSearchQuery('');
                          fetchOrganizers(userRoleFilter, '', userStatusFilter);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Status Filter Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-1">Review Status:</span>
                  {[
                    { id: 'ALL', label: 'All Statuses' },
                    { 
                      id: 'PENDING', 
                      label: 'Pending Review', 
                      badge: Number(stats.pendingOrganizers) > 0 ? Number(stats.pendingOrganizers) : null 
                    },
                    { id: 'APPROVED', label: 'Approved' },
                    { id: 'REJECTED', label: 'Rejected' },
                  ].map((sFilter) => (
                    <button
                      key={sFilter.id}
                      onClick={() => {
                        setUserStatusFilter(sFilter.id as any);
                        fetchOrganizers(userRoleFilter, userSearchQuery, sFilter.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                        userStatusFilter === sFilter.id
                          ? sFilter.id === 'PENDING'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300 shadow-xs'
                            : sFilter.id === 'REJECTED'
                            ? 'bg-rose-100 text-rose-900 border border-rose-300 shadow-xs'
                            : sFilter.id === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300 shadow-xs'
                            : 'bg-slate-900 text-white shadow-xs'
                          : 'bg-slate-100/80 text-slate-500 hover:text-slate-900 hover:bg-slate-200/60'
                      }`}
                    >
                      {sFilter.label}
                      {sFilter.badge && (
                        <span className="bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full shadow-xs">
                          {sFilter.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Table View (Desktop) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left min-w-[900px]">
                  <thead>
                    <tr className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50">
                      <th className="pb-4">User Identity</th>
                      <th className="pb-4">Assigned Role</th>
                      <th className="pb-4">Account Status</th>
                      <th className="pb-4">Subscription Plan</th>
                      <th className="pb-4">Contact Info</th>
                      <th className="pb-4">Organization / City</th>
                      <th className="pb-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {organizers.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                          No users found matching current filters.
                        </td>
                      </tr>
                    ) : (
                      organizers.map((org, i) => (
                        <tr key={org._id || i} className="border-b border-slate-50 last:border-0 group hover:bg-slate-50/50 transition-colors">
                          <td className="py-4">
                             <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm ${
                                  org.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                                  org.role === 'STAFF' ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'
                                }`}>
                                  {org.name ? org.name[0]?.toUpperCase() : 'U'}
                                </div>
                                <div>
                                  <span className="font-bold text-slate-900 block leading-tight">{org.name}</span>
                                  <span className="text-[11px] text-slate-400 font-medium">
                                    Joined {org.createdAt ? new Date(org.createdAt).toLocaleDateString() : 'Active'}
                                  </span>
                                </div>
                             </div>
                          </td>
                          <td className="py-4">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                              org.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                              org.role === 'STAFF' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-teal-50 text-teal-700 border-teal-200'
                            }`}>
                              {org.role === 'ADMIN' ? 'Super Admin' : org.role === 'STAFF' ? 'Gate Staff' : 'Organizer'}
                            </span>
                          </td>
                          <td className="py-4">
                            {org.role === 'ORGANIZER' ? (
                              <div className="flex flex-col gap-1.5 items-start">
                                <button
                                  onClick={() => handleToggleOrganizerActive(org._id, org.isActive !== false, org.name)}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer shadow-xs ${
                                    org.isActive !== false
                                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                      : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
                                  }`}
                                  title={org.isActive !== false ? "Click to deactivate organizer and their staff" : "Click to activate organizer and their staff"}
                                >
                                  <Power className={`w-3 h-3 ${org.isActive !== false ? 'text-emerald-600' : 'text-rose-600'}`} />
                                  {org.isActive !== false ? 'Active' : 'Inactive'}
                                </button>
                                {org.status === 'PENDING' && (
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200">
                                    <Clock className="w-2.5 h-2.5 text-amber-600 animate-pulse" /> Pending Review
                                  </span>
                                )}
                              </div>
                            ) : org.role === 'STAFF' ? (
                              org.organizerId?.isActive === false ? (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200" title="Deactivated because parent organizer is inactive">
                                  <Power className="w-3 h-3 text-rose-600" /> Inactive (Org Inactive)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  <Power className="w-3 h-3 text-emerald-600" /> Active
                                </span>
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-4">
                            {org.role === 'ORGANIZER' ? (
                              <div className="flex flex-col gap-0.5">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase bg-primary/10 text-primary border border-primary/20">
                                    <Sparkles className="w-2.5 h-2.5" />
                                    {org.subscription?.plan || 'Starter'}
                                  </span>
                                  <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                    org.subscription?.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                                    org.subscription?.status === 'EXPIRED' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-slate-100 text-slate-600 border border-slate-200'
                                  }`}>
                                    {org.subscription?.status || 'Active'}
                                  </span>
                                </div>
                                <span className="text-[10px] text-slate-400 font-medium">
                                  Max {org.subscription?.maxEvents ?? 10} events • {org.subscription?.maxStaff ?? 20} staff
                                </span>
                              </div>
                            ) : org.role === 'STAFF' ? (
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                                <Shield className="w-3 h-3 text-blue-500" /> Gate Scanner Access
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                                <Shield className="w-3 h-3 text-purple-500" /> Full Admin Control
                              </span>
                            )}
                          </td>
                          <td className="py-4">
                             <div className="flex flex-col text-xs">
                               <span className="text-slate-700 font-medium">{org.email || '—'}</span>
                               <span className="text-slate-400 font-bold">{org.mobile}</span>
                             </div>
                          </td>
                          <td className="py-4">
                            <div className="text-xs">
                              {org.role === 'STAFF' ? (
                                <div>
                                  <span className="text-slate-400 text-[10px] font-bold uppercase tracking-wider block">Assigned Org</span>
                                  <span className="font-bold text-slate-800">{org.organizerId?.name || 'Unassigned'}</span>
                                </div>
                              ) : (
                                <div>
                                  {org.city ? <span className="text-slate-700 font-medium">{org.city}</span> : <span className="text-slate-400">—</span>}
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="py-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              {org.role === 'ORGANIZER' && (
                                <button
                                  onClick={() => handleOpenSubscriptionModal(org)}
                                  className="p-2 text-primary hover:bg-primary/10 rounded-lg transition-colors cursor-pointer"
                                  title="Manage Organizer Subscription & Limits"
                                >
                                  <Sliders className="w-4 h-4" />
                                </button>
                              )}
                              {org.role === 'ORGANIZER' && org.status === 'PENDING' && (
                                <>
                                  <button 
                                    onClick={() => handleApproveOrganizer(org._id, org.name)}
                                    disabled={approvingOrgId === org._id}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                                    title="Approve Organizer and Send Credentials"
                                  >
                                    {approvingOrgId === org._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                    Approve
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setRejectingOrg(org);
                                      setRejectionReasonInput('');
                                    }}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                    title="Reject Organizer Request"
                                  >
                                    <X className="w-3 h-3" />
                                    Reject
                                  </button>
                                </>
                              )}
                              {org.role === 'ORGANIZER' && org.status === 'REJECTED' && (
                                <button 
                                  onClick={() => handleApproveOrganizer(org._id, org.name)}
                                  disabled={approvingOrgId === org._id}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                  title="Re-approve Organizer and Send Credentials"
                                >
                                  <Check className="w-3 h-3" />
                                  Re-approve
                                </button>
                              )}
                              <button 
                                onClick={() => setSelectedViewOrg(org)}
                                className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors cursor-pointer"
                                title="View User Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => setEditingOrg(org)}
                                className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                                title="Edit User Details & Role"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button 
                                onClick={() => setOrgToDelete(org._id)}
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                title="Delete User"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Mobile List View */}
              <div className="md:hidden space-y-3">
                {organizers.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs font-medium">
                    No users found matching current filters.
                  </div>
                ) : (
                  organizers.map((org, i) => (
                    <div key={org._id || i} className="p-4 bg-slate-50 rounded-2xl border border-black/5 flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                            org.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                            org.role === 'STAFF' ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'
                          }`}>
                            {org.name ? org.name[0]?.toUpperCase() : 'U'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm leading-tight">{org.name}</p>
                            <p className="text-[11px] text-slate-400 font-medium">{org.email || org.mobile}</p>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                            org.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                            org.role === 'STAFF' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-teal-50 text-teal-700 border-teal-200'
                          }`}>
                            {org.role}
                          </span>
                          {org.role === 'ORGANIZER' && (
                            <button
                              onClick={() => handleToggleOrganizerActive(org._id, org.isActive !== false, org.name)}
                              className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border flex items-center gap-1 cursor-pointer ${
                                org.isActive !== false ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              <Power className="w-2.5 h-2.5" />
                              {org.isActive !== false ? 'Active' : 'Inactive'}
                            </button>
                          )}
                        </div>
                      </div>

                      {org.role === 'ORGANIZER' && (
                        <div className="flex items-center justify-between text-xs bg-white p-2.5 rounded-xl border border-black/5">
                          <span className="text-[10px] font-black uppercase bg-primary/10 text-primary px-2 py-0.5 rounded-md">
                            {org.subscription?.plan || 'Starter'} Plan
                          </span>
                          <span className="text-[10px] text-slate-500 font-bold">
                            Max {org.subscription?.maxEvents ?? 10} events • {org.subscription?.maxStaff ?? 20} staff
                          </span>
                        </div>
                      )}

                      {org.role === 'STAFF' && (
                        <div className="text-xs bg-white p-2 rounded-xl border border-black/5 flex items-center justify-between">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Assigned Org:</span>
                          <span className="font-bold text-slate-800">{org.organizerId?.name || 'Unassigned'}</span>
                        </div>
                      )}

                      {org.role === 'ORGANIZER' && org.status === 'PENDING' && (
                        <div className="flex gap-2 pt-1">
                          <button
                            onClick={() => handleApproveOrganizer(org._id, org.name)}
                            disabled={approvingOrgId === org._id}
                            className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 shadow-xs cursor-pointer"
                          >
                            {approvingOrgId === org._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                            Approve
                          </button>
                          <button
                            onClick={() => {
                              setRejectingOrg(org);
                              setRejectionReasonInput('');
                            }}
                            className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            Reject
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-black/5">
                        {org.role === 'ORGANIZER' && (
                          <button
                            onClick={() => handleOpenSubscriptionModal(org)}
                            className="flex-1 py-1.5 text-xs font-bold text-primary bg-primary/5 rounded-xl border border-primary/20 flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Sliders className="w-3.5 h-3.5" /> Plan
                          </button>
                        )}
                        <button 
                          onClick={() => setSelectedViewOrg(org)}
                          className="flex-1 py-1.5 text-xs font-bold text-slate-600 hover:text-primary bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </button>
                        <button 
                          onClick={() => setEditingOrg(org)}
                          className="flex-1 py-1.5 text-xs font-bold text-slate-600 hover:text-amber-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button 
                          onClick={() => setOrgToDelete(org._id)}
                          className="flex-1 py-1.5 text-xs font-bold text-slate-600 hover:text-red-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {/* Gate Scans Audit Tab */}
          {activeTab === 'scans' && (
            <motion.div
              key="scans"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Header & Controls */}
              <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="p-2 bg-primary/10 text-primary rounded-xl">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <h3 className="text-xl font-black text-slate-900">Gate Scan Audit & History</h3>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Audit trail of all gate pass validations across organizations with exact staff member attribution.
                  </p>
                </div>

                <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
                  {/* Organizer Filter */}
                  <div className="flex items-center gap-1.5 bg-slate-50 border border-black/5 rounded-xl px-3 py-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      value={scanOrgFilter}
                      onChange={(e) => setScanOrgFilter(e.target.value)}
                      className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
                    >
                      <option value="ALL">All Organizations</option>
                      {organizers.filter(o => o.role === 'ORGANIZER').map((org) => (
                        <option key={org._id} value={org._id}>{org.name}</option>
                      ))}
                    </select>
                  </div>

                  {/* Status Filter */}
                  <select
                    value={scanStatusFilter}
                    onChange={(e) => setScanStatusFilter(e.target.value)}
                    className="bg-slate-50 border border-black/5 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    <option value="ALL">All Entry Statuses</option>
                    <option value="SUCCESS">Success (Allowed)</option>
                    <option value="ALREADY_USED">Already Used</option>
                    <option value="DENIED">Denied (Mismatch/Revoked)</option>
                    <option value="INVALID">Invalid Pass</option>
                  </select>

                  <button
                    onClick={() => fetchScanLogs(scanOrgFilter)}
                    disabled={loadingScans}
                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
                    title="Refresh Scans"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingScans ? 'animate-spin text-primary' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Search input */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter by attendee, ticket ID, event name, staff validator, or notes..."
                  value={scanSearchQuery}
                  onChange={(e) => setScanSearchQuery(e.target.value)}
                  className="w-full bg-white border border-black/5 rounded-2xl pl-11 pr-4 py-3 outline-none focus:border-primary text-sm font-medium text-slate-800 shadow-xs"
                />
              </div>

              {/* Scans Table (Desktop) */}
              <div className="bg-white border border-black/5 rounded-3xl p-6 shadow-xs hidden md:block overflow-x-auto">
                <table className="w-full text-left min-w-[950px]">
                  <thead>
                    <tr className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50">
                      <th className="pb-4">Attendee / User</th>
                      <th className="pb-4">Event Details</th>
                      <th className="pb-4">Ticket ID</th>
                      <th className="pb-4">Scan Timestamp</th>
                      <th className="pb-4">Entry Status</th>
                      <th className="pb-4">Scanned By (Staff)</th>
                      <th className="pb-4">Organizer</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {(() => {
                      const filteredScans = scanLogs.filter((s) => {
                        if (scanStatusFilter !== 'ALL' && s.rawStatus !== scanStatusFilter) return false;
                        if (!scanSearchQuery.trim()) return true;
                        const q = scanSearchQuery.toLowerCase();
                        return (
                          s.user?.toLowerCase().includes(q) ||
                          s.id?.toLowerCase().includes(q) ||
                          s.event?.toLowerCase().includes(q) ||
                          s.scannedBy?.toLowerCase().includes(q) ||
                          s.organizer?.toLowerCase().includes(q) ||
                          s.notes?.toLowerCase().includes(q)
                        );
                      });

                      if (loadingScans) {
                        return (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                              <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-primary" />
                              Loading gate scan logs...
                            </td>
                          </tr>
                        );
                      }

                      if (filteredScans.length === 0) {
                        return (
                          <tr>
                            <td colSpan={7} className="py-12 text-center text-slate-400 font-medium">
                              No gate scan logs found matching current filters.
                            </td>
                          </tr>
                        );
                      }

                      return filteredScans.map((scan, idx) => (
                        <tr key={scan._id || idx} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                          <td className="py-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-600 text-xs">
                                {scan.user ? scan.user[0]?.toUpperCase() : 'U'}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block leading-tight">{scan.user}</span>
                                <span className="text-[11px] text-slate-400 font-medium">{scan.userEmail || scan.userMobile || '—'}</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <span className="font-bold text-slate-800 block text-xs leading-snug">{scan.event}</span>
                            <span className="text-[10px] text-slate-400 font-medium">{scan.gateName}</span>
                          </td>
                          <td className="py-4">
                            <code className="text-xs font-mono font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                              {scan.id}
                            </code>
                            <span className="block text-[10px] text-slate-400 mt-0.5">{scan.ticket}</span>
                          </td>
                          <td className="py-4">
                            <span className="text-xs font-bold text-slate-800 block">
                              {new Date(scan.time).toLocaleTimeString()}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              {new Date(scan.time).toLocaleDateString()}
                            </span>
                          </td>
                          <td className="py-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${
                              scan.rawStatus === 'SUCCESS' 
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                                : scan.rawStatus === 'ALREADY_USED' 
                                ? 'bg-amber-50 text-amber-800 border-amber-200' 
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}>
                              {scan.rawStatus === 'SUCCESS' && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                              {scan.rawStatus === 'ALREADY_USED' && <Clock className="w-3 h-3 text-amber-600" />}
                              {(scan.rawStatus === 'DENIED' || scan.rawStatus === 'INVALID') && <XCircle className="w-3 h-3 text-rose-600" />}
                              {scan.status}
                            </span>
                            {scan.notes && (
                              <p className="text-[10px] text-slate-400 italic max-w-xs truncate mt-0.5" title={scan.notes}>
                                {scan.notes}
                              </p>
                            )}
                          </td>
                          <td className="py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg flex items-center justify-center font-black text-xs shrink-0">
                                {scan.scannedBy ? scan.scannedBy[0]?.toUpperCase() : 'S'}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 text-xs block leading-tight">{scan.scannedBy}</span>
                                <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Staff Validator</span>
                              </div>
                            </div>
                          </td>
                          <td className="py-4">
                            <span className="font-bold text-slate-700 text-xs">{scan.organizer}</span>
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>

              {/* Scans Cards (Mobile) */}
              <div className="md:hidden space-y-3">
                {scanLogs.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-xs font-medium">
                    No scan history available.
                  </div>
                ) : (
                  scanLogs.map((scan, i) => (
                    <div key={i} className="p-4 bg-white rounded-2xl border border-black/5 shadow-xs space-y-2.5">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{scan.user}</p>
                          <p className="text-[11px] text-slate-400">{scan.event}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border ${
                          scan.rawStatus === 'SUCCESS' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          scan.rawStatus === 'ALREADY_USED' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {scan.status}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold block">Scanned By:</span>
                          <span className="font-bold text-blue-700">{scan.scannedBy}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] text-slate-400 font-bold block">Time:</span>
                          <span className="font-bold text-slate-700">{new Date(scan.time).toLocaleTimeString()}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-20 text-center bg-white border border-black/5 rounded-[2.5rem] shadow-sm"
            >
              <Activity className="w-12 h-12 text-slate-200 mx-auto mb-6" />
              <h3 className="text-xl font-black text-slate-900 mb-2">Advanced Insights</h3>
              <p className="text-slate-500 font-medium">Detailed demographic and hourly conversion data will appear here.</p>
            </motion.div>
          )}
            </AnimatePresence>
          </div>
        </div>
    </div>

      {/* Provision User Modal */}
      {showAddOrganizer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
             <div className="flex items-center justify-between mb-5">
               <div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Provision Platform User</h3>
                 <p className="text-xs text-slate-500 font-medium mt-0.5">Select a role and enter contact credentials.</p>
               </div>
               <button onClick={() => setShowAddOrganizer(false)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer">
                 <X className="w-5 h-5" />
               </button>
             </div>

             <div className="space-y-4">
               {/* Role Selector */}
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Platform Role</p>
                 <select 
                   value={newOrg.role} 
                   onChange={(e) => setNewOrg({...newOrg, role: e.target.value as any})}
                   className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                 >
                   <option value="ORGANIZER">Event Organizer (Publishes Events & Manages Staff)</option>
                   <option value="STAFF">Gate Validator Staff (Scans QR Tickets at Gates)</option>
                   <option value="ADMIN">Super Administrator (Full System Access)</option>
                 </select>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name *</p>
                   <input type="text" placeholder="e.g. John Doe" value={newOrg.name} onChange={(e) => setNewOrg({...newOrg, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                 </div>
                 <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number *</p>
                   <input type="text" placeholder="10-digit mobile" value={newOrg.mobile} onChange={(e) => setNewOrg({...newOrg, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                 </div>
               </div>

               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</p>
                 <input type="email" placeholder="abc@gmail.com" value={newOrg.email} onChange={(e) => setNewOrg({...newOrg, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
               </div>

               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password *</p>
                 <div className="relative">
                   <input type={showOrgPassword ? "text" : "password"} placeholder="••••••••" value={newOrg.password} onChange={(e) => setNewOrg({...newOrg, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 pr-12 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                   <button type="button" onClick={() => setShowOrgPassword(!showOrgPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                     {showOrgPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City / Location</p>
                   <input type="text" placeholder="e.g. Mumbai, New York" value={newOrg.city} onChange={(e) => setNewOrg({...newOrg, city: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                 </div>
                 <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gender</p>
                   <select value={newOrg.gender} onChange={(e) => setNewOrg({...newOrg, gender: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm">
                     <option value="">Select Gender</option>
                     <option value="Male">Male</option>
                     <option value="Female">Female</option>
                     <option value="Non-Binary">Non-Binary</option>
                     <option value="Prefer not to say">Prefer not to say</option>
                   </select>
                 </div>
               </div>

                {newOrg.role === 'ORGANIZER' && (
                  <div className="p-3 bg-teal-50/60 rounded-xl border border-teal-100 flex items-center gap-3">
                    <ShieldCheck className="w-5 h-5 text-teal-600 shrink-0" />
                    <div>
                      <p className="text-[10px] font-black text-teal-700 uppercase tracking-widest leading-none mb-0.5">Subscription Tier</p>
                      <p className="text-xs text-slate-600 font-medium">New organizers are provisioned with an <strong className="text-teal-900">Active Starter Plan</strong> by default. You can adjust limits anytime.</p>
                    </div>
                  </div>
                )}

               <div className="flex gap-4 pt-4">
                 <button onClick={() => setShowAddOrganizer(false)} className="flex-1 py-3.5 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">Cancel</button>
                 <button 
                  onClick={handleCreateOrganizer}
                  disabled={loading}
                  className="flex-1 bg-primary text-white py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm & Provision"}
                 </button>
               </div>
             </div>
          </motion.div>
        </div>
      )}

      {/* View User Modal */}
      {selectedViewOrg && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-5">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">User Details</h3>
               <button onClick={() => setSelectedViewOrg(null)} className="text-slate-400 hover:text-slate-900 transition-colors cursor-pointer">
                 <X className="w-5 h-5" />
               </button>
             </div>

             <div className="flex items-center gap-4 mb-5 p-4 bg-slate-50 rounded-2xl border border-black/5">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-black text-xl shrink-0 ${
                  selectedViewOrg.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                  selectedViewOrg.role === 'STAFF' ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'
                }`}>
                  {selectedViewOrg.name ? selectedViewOrg.name[0]?.toUpperCase() : 'U'}
                </div>
                <div className="overflow-hidden">
                  <h4 title={selectedViewOrg.name} className="font-bold text-slate-900 text-lg truncate">{selectedViewOrg.name}</h4>
                  <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-black uppercase inline-block mt-1 border ${
                    selectedViewOrg.role === 'ADMIN' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                    selectedViewOrg.role === 'STAFF' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-teal-50 text-teal-700 border-teal-200'
                  }`}>
                    {selectedViewOrg.role === 'ADMIN' ? 'Super Administrator' : selectedViewOrg.role === 'STAFF' ? 'Gate Validator Staff' : 'Event Organizer'}
                  </span>
                </div>
             </div>

             {/* Organizer Approval Status Banner */}
             {selectedViewOrg.role === 'ORGANIZER' && (
               <div className={`p-4 rounded-2xl border mb-4 space-y-2 ${
                 selectedViewOrg.status === 'PENDING' ? 'bg-amber-50/80 border-amber-200/90 text-amber-900' :
                 selectedViewOrg.status === 'REJECTED' ? 'bg-rose-50/80 border-rose-200/90 text-rose-900' :
                 'bg-emerald-50/80 border-emerald-200/90 text-emerald-900'
               }`}>
                 <div className="flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     {selectedViewOrg.status === 'PENDING' ? (
                       <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                     ) : selectedViewOrg.status === 'REJECTED' ? (
                       <XCircle className="w-4 h-4 text-rose-600" />
                     ) : (
                       <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                     )}
                     <span className="text-[10px] font-black uppercase tracking-widest">
                       {selectedViewOrg.status === 'PENDING' ? 'Registration Review Pending' :
                        selectedViewOrg.status === 'REJECTED' ? 'Registration Rejected' :
                        'Registration Approved'}
                     </span>
                   </div>
                   <span className="text-[10px] font-medium opacity-75">
                     {selectedViewOrg.createdAt ? new Date(selectedViewOrg.createdAt).toLocaleDateString() : ''}
                   </span>
                 </div>
                 <p className="text-xs font-medium leading-relaxed">
                   {selectedViewOrg.status === 'PENDING' ? 'This organizer cannot log in until approved. Approving will automatically dispatch login credentials to their registered email.' :
                    selectedViewOrg.status === 'REJECTED' ? (selectedViewOrg.rejectionReason ? `Reason: ${selectedViewOrg.rejectionReason}` : 'This registration was rejected. Login access is blocked.') :
                    'This organizer is verified and authorized to log in and publish events.'}
                 </p>
               </div>
             )}

             <div className="space-y-3 text-xs">
               <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex items-center gap-3">
                 <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Email</p>
                   <p title={selectedViewOrg.email} className="font-bold text-slate-800 text-xs truncate">{selectedViewOrg.email || 'Not provided'}</p>
                 </div>
               </div>

               <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex items-center gap-3">
                 <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Mobile</p>
                   <p className="font-bold text-slate-800 text-xs">{selectedViewOrg.mobile}</p>
                 </div>
               </div>

               {selectedViewOrg.city && (
                 <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex items-center gap-3">
                   <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                   <div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Location</p>
                     <p className="font-bold text-slate-800 text-xs">{selectedViewOrg.city}</p>
                   </div>
                 </div>
               )}

               {selectedViewOrg.role === 'ORGANIZER' && (
                  <div className="p-3.5 bg-teal-50/60 rounded-xl border border-teal-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-teal-600 shrink-0" />
                        <span className="text-[10px] font-black text-teal-700 uppercase tracking-widest">Subscription Tier</span>
                      </div>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                        selectedViewOrg.subscription?.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {selectedViewOrg.subscription?.status || 'ACTIVE'}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between pt-1">
                      <p className="text-sm font-black text-slate-900">{selectedViewOrg.subscription?.plan || 'Starter'} Plan</p>
                      <p className="text-xs text-slate-500 font-bold">
                        Quotas: {selectedViewOrg.subscription?.maxEvents ?? 10} Events • {selectedViewOrg.subscription?.maxStaff ?? 20} Staff
                      </p>
                    </div>
                    {selectedViewOrg.subscription?.endDate && (
                      <p className="text-[11px] text-slate-500 font-medium">
                        Expires on: {new Date(selectedViewOrg.subscription.endDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                )}

               {selectedViewOrg.plainPassword && (
                 <div className="p-3.5 bg-slate-50 rounded-xl border border-black/5 flex items-center justify-between">
                   <div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Issued Password</p>
                     <p className="font-mono font-bold text-slate-800 text-xs">
                       {showEditOrgPassword ? selectedViewOrg.plainPassword : '••••••••••••'}
                     </p>
                   </div>
                   <button
                     type="button"
                     onClick={() => setShowEditOrgPassword(!showEditOrgPassword)}
                     className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                   >
                     {showEditOrgPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               )}
             </div>

             {/* Review Actions for Pending Organizers */}
             {selectedViewOrg.role === 'ORGANIZER' && selectedViewOrg.status === 'PENDING' && (
               <div className="flex gap-2.5 pt-5 border-t border-slate-100">
                 <button
                   onClick={() => handleApproveOrganizer(selectedViewOrg._id, selectedViewOrg.name)}
                   disabled={approvingOrgId === selectedViewOrg._id}
                   className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                 >
                   {approvingOrgId === selectedViewOrg._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                   Approve & Send Credentials
                 </button>
                 <button
                   onClick={() => {
                     setRejectingOrg(selectedViewOrg);
                     setRejectionReasonInput('');
                   }}
                   className="flex-1 py-3 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                 >
                   <X className="w-4 h-4" /> Reject Request
                 </button>
               </div>
             )}

             {/* Re-approve for Rejected Organizers */}
             {selectedViewOrg.role === 'ORGANIZER' && selectedViewOrg.status === 'REJECTED' && (
               <div className="pt-5 border-t border-slate-100">
                 <button
                   onClick={() => handleApproveOrganizer(selectedViewOrg._id, selectedViewOrg.name)}
                   disabled={approvingOrgId === selectedViewOrg._id}
                   className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
                 >
                   {approvingOrgId === selectedViewOrg._id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                   Re-approve & Send Credentials
                 </button>
               </div>
             )}

             <div className="pt-3">
               <button onClick={() => setSelectedViewOrg(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 rounded-xl font-bold transition-all text-xs cursor-pointer">
                 Close View
               </button>
             </div>
          </motion.div>
        </div>
      )}

      {/* Reject Organizer Confirmation Modal */}
      {rejectingOrg && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[10000] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-8 rounded-2xl sm:rounded-3xl shadow-2xl space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shrink-0">
                <XCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-900">Reject Organizer Request</h3>
                <p className="text-xs text-slate-500 font-medium">This will deny portal login access.</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Are you sure you want to reject the registration request for <strong className="text-slate-900">{rejectingOrg.name}</strong> ({rejectingOrg.email || rejectingOrg.mobile})?
            </p>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Reason for Rejection (Optional)</label>
              <textarea
                rows={3}
                value={rejectionReasonInput}
                onChange={(e) => setRejectionReasonInput(e.target.value)}
                placeholder="e.g. Entity credentials could not be verified..."
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-900 font-medium focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => {
                  setRejectingOrg(null);
                  setRejectionReasonInput('');
                }}
                className="flex-1 py-3 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectOrganizer}
                className="flex-1 py-3 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-all shadow-md shadow-rose-600/20 cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingOrg && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-lg w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-5">
               <div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit User Details</h3>
                 <p className="text-xs text-slate-500 font-medium mt-0.5">Modify role assignment, profile data, or reset password.</p>
               </div>
               <button onClick={() => setEditingOrg(null)} className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 cursor-pointer">
                 <X className="w-5 h-5" />
               </button>
             </div>

             <div className="space-y-4">
               {/* Role Selector */}
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Assigned Role</label>
                 <select 
                   value={editingOrg.role || 'ORGANIZER'} 
                   onChange={(e) => setEditingOrg({...editingOrg, role: e.target.value as any})}
                   className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                 >
                   <option value="ORGANIZER">Event Organizer</option>
                   <option value="STAFF">Gate Validator Staff</option>
                   <option value="ADMIN">Super Administrator</option>
                 </select>
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                   <input type="text" value={editingOrg.name || ''} onChange={(e) => setEditingOrg({...editingOrg, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm" />
                 </div>
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile</label>
                   <input type="text" value={editingOrg.mobile || ''} onChange={(e) => setEditingOrg({...editingOrg, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm" />
                 </div>
               </div>

               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                 <input type="email" value={editingOrg.email || ''} onChange={(e) => setEditingOrg({...editingOrg, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm" />
               </div>

               <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City / Location</label>
                   <input type="text" value={editingOrg.city || ''} onChange={(e) => setEditingOrg({...editingOrg, city: e.target.value})} placeholder="e.g. Mumbai" className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                 </div>
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gender</label>
                    <select value={editingOrg.gender || ""} onChange={(e) => setEditingOrg({...editingOrg, gender: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm">
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Non-Binary">Non-Binary</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                  </div>
                </div>

                {editingOrg.role === 'ORGANIZER' && (
                  <div className="p-3.5 bg-slate-50 border border-black/5 rounded-2xl flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Subscription & Quotas</p>
                      <p className="text-xs font-bold text-slate-700">Tier, Limits & Active Status</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const target = editingOrg;
                        setEditingOrg(null);
                        handleOpenSubscriptionModal(target);
                      }}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Sliders className="w-3.5 h-3.5" /> Manage Subscription
                    </button>
                  </div>
                )}
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Reset Password (Optional)</label>
                 <div className="relative">
                   <input type={showEditOrgPassword ? "text" : "password"} placeholder="Leave empty to keep unchanged" value={editingOrg.password || ''} onChange={(e) => setEditingOrg({...editingOrg, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 pr-12 outline-none focus:border-primary text-slate-900 font-medium text-sm" />
                   <button type="button" onClick={() => setShowEditOrgPassword(!showEditOrgPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer">
                     {showEditOrgPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>

               <div className="flex gap-4 pt-4">
                 <button onClick={() => setEditingOrg(null)} className="flex-1 py-3.5 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">Discard</button>
                 <button 
                  onClick={handleUpdateOrganizer}
                  disabled={savingOrgEdit}
                  className="flex-1 bg-primary text-white py-3.5 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
                 >
                   {savingOrgEdit ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
                 </button>
               </div>
             </div>
          </motion.div>
        </div>
      )}

      {/* Delete User Modal */}
      {orgToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-sm w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl text-center my-auto max-h-[90vh] overflow-y-auto">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Delete User Account?</h3>
            <p className="text-xs text-slate-500 font-medium mb-8">This action permanently removes the user and revokes all portal access tokens.</p>
            <div className="flex gap-3">
              <button onClick={() => setOrgToDelete(null)} className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 py-3 rounded-xl font-black transition-all text-xs cursor-pointer">Cancel</button>
              <button 
                onClick={() => handleDeleteOrganizer(orgToDelete)} 
                disabled={deletingOrg}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 text-xs cursor-pointer disabled:opacity-50"
              >
                {deletingOrg ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Delete"}
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Edit Personal Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-6 sm:p-10 rounded-2xl sm:rounded-[3rem] shadow-2xl relative my-auto max-h-[90vh] overflow-y-auto">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h3>
               <button onClick={() => setShowEditProfile(false)} className="text-slate-400 hover:text-slate-900 transition-colors cursor-pointer">
                 <X className="w-5 h-5" />
               </button>
             </div>
             <form onSubmit={handleUpdateMyProfile} className="space-y-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                 <input type="text" value={profileForm.name} onChange={(e) => setProfileForm({...profileForm, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" required />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
                 <input type="email" value={profileForm.email} onChange={(e) => setProfileForm({...profileForm, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" required />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number</label>
                 <input type="text" placeholder="Optional" value={profileForm.mobile} onChange={(e) => setProfileForm({...profileForm, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
               </div>
               <div className="grid grid-cols-2 gap-3">
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">City</label>
                   <input type="text" placeholder="City" value={profileForm.city} onChange={(e) => setProfileForm({...profileForm, city: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all text-sm" />
                 </div>
                 <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Gender</label>
                   <select value={profileForm.gender} onChange={(e) => setProfileForm({...profileForm, gender: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all text-sm">
                     <option value="">Select</option>
                     <option value="Male">Male</option>
                     <option value="Female">Female</option>
                     <option value="Non-Binary">Non-Binary</option>
                     <option value="Prefer not to say">Prefer not to say</option>
                   </select>
                 </div>
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                 <div className="relative">
                   <input type={showProfilePassword ? "text" : "password"} placeholder="Leave blank to keep unchanged" value={profileForm.password} onChange={(e) => setProfileForm({...profileForm, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-medium transition-all placeholder:text-slate-300 text-xs" />
                   <button type="button" onClick={() => setShowProfilePassword(!showProfilePassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer">
                     {showProfilePassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>
               <div className="flex gap-4 pt-6">
                 <button type="button" onClick={() => setShowEditProfile(false)} className="flex-1 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">Cancel</button>
                 <button type="submit" disabled={updatingProfile} className="flex-1 bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] cursor-pointer">
                   {updatingProfile ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Changes"}
                 </button>
               </div>
             </form>
          </motion.div>
        </div>
      )}
      {/* Manage Organizer Subscription & Status Modal */}
      {managingSubscriptionOrg && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-[9999] flex items-center justify-center p-4 overflow-y-auto">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }} 
            className="bg-white max-w-xl w-full p-6 sm:p-8 rounded-2xl sm:rounded-[2.5rem] shadow-2xl relative my-auto max-h-[92vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-5 pb-4 border-b border-black/5">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <ShieldCheck className="w-5 h-5 text-primary" />
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Manage Organizer Subscription</h3>
                </div>
                <p className="text-xs text-slate-500 font-medium">
                  Configure subscription plan, quotas, and access control for <strong className="text-slate-800">{managingSubscriptionOrg.name}</strong>.
                </p>
              </div>
              <button 
                onClick={() => setManagingSubscriptionOrg(null)} 
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSubscription} className="space-y-5">
              {/* Account Status Toggle */}
              <div className="p-4 rounded-2xl border transition-all bg-slate-50 border-black/5 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-xs font-black text-slate-900">Organizer Account Status</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${
                      subscriptionForm.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {subscriptionForm.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                    {subscriptionForm.isActive 
                      ? 'Organizer and all their associated gate staff can access the portal and scan tickets.' 
                      : 'Organizer is disabled. All staff under this organizer are strictly blocked from logging in or validating tickets.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSubscriptionForm({ ...subscriptionForm, isActive: !subscriptionForm.isActive })}
                  className={`px-4 py-2 rounded-xl text-xs font-black transition-all cursor-pointer shrink-0 flex items-center gap-1.5 ${
                    subscriptionForm.isActive 
                      ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200' 
                      : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20'
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {subscriptionForm.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </div>

              {/* Plan & Subscription Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subscription Plan</label>
                  <select
                    value={subscriptionForm.plan}
                    onChange={(e) => setSubscriptionForm({ ...subscriptionForm, plan: e.target.value })}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                  >
                    <option value="Starter">Starter Plan</option>
                    <option value="Pro">Pro Plan</option>
                    <option value="Enterprise">Enterprise Plan</option>
                    <option value="Custom">Custom Plan</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Plan Status</label>
                  <select
                    value={subscriptionForm.status}
                    onChange={(e) => setSubscriptionForm({ ...subscriptionForm, status: e.target.value })}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="EXPIRED">Expired</option>
                  </select>
                </div>
              </div>

              {/* Quotas: Max Events & Max Staff */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Events Allowed</label>
                  <input
                    type="number"
                    min="1"
                    value={subscriptionForm.maxEvents}
                    onChange={(e) => setSubscriptionForm({ ...subscriptionForm, maxEvents: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                    required
                  />
                  <span className="text-[10px] text-slate-400 ml-1">Total active/published events permitted.</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Max Staff Members</label>
                  <input
                    type="number"
                    min="0"
                    value={subscriptionForm.maxStaff}
                    onChange={(e) => setSubscriptionForm({ ...subscriptionForm, maxStaff: Number(e.target.value) })}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-bold text-sm"
                    required
                  />
                  <span className="text-[10px] text-slate-400 ml-1">Number of gate staff members organizer can create.</span>
                </div>
              </div>

              {/* Expiry Date */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subscription Expiry Date (Optional)</label>
                <input
                  type="date"
                  value={subscriptionForm.endDate}
                  onChange={(e) => setSubscriptionForm({ ...subscriptionForm, endDate: e.target.value })}
                  className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-sm"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Admin / Billing Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={subscriptionForm.notes}
                  onChange={(e) => setSubscriptionForm({ ...subscriptionForm, notes: e.target.value })}
                  placeholder="e.g. Annual billing agreement, renewed through bank transfer..."
                  className="w-full bg-slate-50 border border-black/5 rounded-2xl p-3.5 outline-none focus:border-primary text-slate-900 font-medium text-xs resize-none"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setManagingSubscriptionOrg(null)}
                  className="flex-1 py-3 text-xs font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingSubscription}
                  className="flex-1 bg-primary text-white py-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all hover:opacity-95 cursor-pointer disabled:opacity-50"
                >
                  {updatingSubscription ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Subscription'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
