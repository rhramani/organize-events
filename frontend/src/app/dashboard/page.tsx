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
  Trash2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { secureGetItem, secureSetItem, secureGetToken } from '@/utils/secureStorage';

const data = [
  { name: '18:00', value: 120 },
  { name: '19:00', value: 450 },
  { name: '20:00', value: 890 },
  { name: '21:00', value: 1240 },
  { name: '22:00', value: 980 },
];

const AdminDashboard = () => {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddOrganizer, setShowAddOrganizer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showOrgPassword, setShowOrgPassword] = useState(false);
  const [organizers, setOrganizers] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    totalOrganizers: '0',
    activeEvents: '0',
    totalRegistrations: '0',
    validationRate: '0%',
    trends: []
  });
  const [newOrg, setNewOrg] = useState({ name: '', email: '', mobile: '', password: '' });
  const [selectedViewOrg, setSelectedViewOrg] = useState<any>(null);
  const [editingOrg, setEditingOrg] = useState<any>(null);
  const [savingOrgEdit, setSavingOrgEdit] = useState(false);
  const [orgToDelete, setOrgToDelete] = useState<string | null>(null);
  const [deletingOrg, setDeletingOrg] = useState(false);
  const [showEditOrgPassword, setShowEditOrgPassword] = useState(false);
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
    fetchOrganizers();
    fetchStats();
    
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

  const fetchOrganizers = async () => {
    try {
      const token = secureGetToken();
      const response = await axios.get('http://localhost:5000/api/users?role=ORGANIZER', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrganizers(response.data);
    } catch (error: any) {
      console.warn('Error fetching organizers');
      if (error.response?.status === 401 || error.response?.status === 404) {
        toast.error("Session ended or user record deleted. Access revoked.");
        localStorage.clear();
        router.push('/login');
      }
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    toast.success('Logged out successfully');
    router.push('/login');
  };

  const handleCreateOrganizer = async () => {
    if (!newOrg.name || !newOrg.email || !newOrg.mobile || !newOrg.password) {
      return toast.error('Please fill all fields');
    }
    setLoading(true);
    try {
      const token = secureGetToken();
      await axios.post('http://localhost:5000/api/admin/organizers', newOrg, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Organizer created successfully!');
      setShowAddOrganizer(false);
      setNewOrg({ name: '', email: '', mobile: '', password: '' });
      fetchOrganizers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error creating organizer');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOrganizer = async () => {
    if (!editingOrg?.name || !editingOrg?.email || !editingOrg?.mobile) {
      return toast.error('Please fill required fields');
    }
    setSavingOrgEdit(true);
    try {
      const token = secureGetToken();
      const payload: any = {
        name: editingOrg.name,
        email: editingOrg.email,
        mobile: editingOrg.mobile
      };
      if (editingOrg.password) {
        payload.password = editingOrg.password;
      }
      await axios.put(`http://localhost:5000/api/users/${editingOrg._id}`, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Organizer updated successfully!');
      setEditingOrg(null);
      fetchOrganizers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error updating organizer');
    } finally {
      setSavingOrgEdit(false);
    }
  };

  const handleDeleteOrganizer = async (id: string) => {
    setDeletingOrg(true);
    try {
      const token = secureGetToken();
      await axios.delete(`http://localhost:5000/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success('Organizer deleted successfully!');
      setOrgToDelete(null);
      fetchOrganizers();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Error deleting organizer');
    } finally {
      setDeletingOrg(false);
    }
  };

  if (!mounted) return null;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'organizers', label: 'Organizers', icon: <Building className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="w-4 h-4" /> },
  ];

  return (
    <div className="h-screen w-full flex bg-background overflow-hidden dashboard-layout">
      {/* Sidebar */}
      <div className="w-64 bg-white border-r border-black/5 flex flex-col justify-between shrink-0 hidden md:flex">
        <div>
          {/* Logo */}
          <div className="h-20 px-6 flex items-center border-b border-black/5">
            <div className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:rotate-6 transition-transform">
                <Ticket className="text-white w-5 h-5" />
              </div>
              <span className="text-lg font-black tracking-tighter text-foreground">EVENT<span className="text-primary">PASS</span></span>
            </div>
          </div>
          
          {/* Navigation */}
          <div className="p-4 space-y-2">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">General</p>
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all w-full ${activeTab === tab.id ? 'bg-primary/5 text-primary' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'}`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Bottom Section */}
        <div className="p-4 border-t border-black/5">
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-all w-full"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Mobile Header (Visible only on small screens) */}
        <div className="md:hidden h-20 bg-white border-b border-black/5 px-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Ticket className="text-white w-5 h-5" />
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 text-red-500 bg-red-50 rounded-lg">
            <LogOut className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Tabs */}
        <div className="md:hidden flex gap-2 p-4 bg-white border-b border-black/5 overflow-x-auto no-scrollbar shrink-0">
           {tabs.map((tab) => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id ? 'bg-primary/5 text-primary' : 'text-slate-500 bg-slate-50'}`}
             >
               {tab.icon}
               {tab.label}
             </button>
           ))}
        </div>

        {/* Top Navbar (Desktop) */}
        <div className="hidden md:flex h-20 bg-white border-b border-black/5 px-8 items-center justify-between shrink-0">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight capitalize">{activeTab}</h1>
          </div>
          <div className="flex items-center gap-4">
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
                   <p className="text-[10px] text-primary uppercase tracking-widest font-black leading-none">Super Admin</p>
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
          <div className="max-w-6xl mx-auto space-y-8">
            <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-10"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Organizers', value: stats.totalOrganizers.toString(), icon: <Building className="text-primary" />, trend: '+2 week' },
                  { label: 'Active Events', value: stats.activeEvents.toString(), icon: <Calendar className="text-accent" />, trend: '+12 today' },
                  { label: 'Registrations', value: stats.totalRegistrations.toString(), icon: <Users className="text-primary" />, trend: '+1.2k today' },
                  { label: 'Validation Rate', value: stats.validationRate, icon: <Activity className="text-accent" />, trend: 'Stable' },
                ].map((stat, i) => (
                  <div key={i} className="bg-white border border-black/5 p-6 rounded-[2rem] shadow-sm">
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
                <div className="lg:col-span-2 bg-white border border-black/5 p-8 rounded-[2.5rem] shadow-sm">
                   <h3 className="text-xl font-black text-slate-900 mb-8">Traffic Dynamics</h3>
                   <div className="h-[300px] w-full">
                     <ResponsiveContainer width="100%" height="100%">
                       <AreaChart data={stats.trends.length > 0 ? stats.trends : data}>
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
                   </div>
                </div>
                <div className="bg-white border border-black/5 p-8 rounded-[2.5rem] shadow-sm">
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
              className="bg-white border border-black/5 p-6 md:p-10 rounded-[2.5rem] shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-black/5">
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Authorized Organizers</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Manage platform organizers and grant administrative event creation capabilities.</p>
                </div>
                <button 
                  onClick={() => setShowAddOrganizer(true)}
                  className="bg-primary hover:opacity-90 text-white px-5 py-3 rounded-xl text-xs font-black transition-all shadow-md shadow-primary/10 flex items-center justify-center gap-2 shrink-0 self-start sm:self-auto"
                >
                  <UserPlus className="w-4 h-4" /> Create Organizer
                </button>
              </div>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-50">
                      <th className="pb-6">Organizer Identity</th>
                      <th className="pb-6">Contact Channels</th>
                      <th className="pb-6">Verification</th>
                      <th className="pb-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {organizers.map((org, i) => (
                      <tr key={i} className="border-b border-slate-50 last:border-0 group">
                        <td className="py-6">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-500 font-black">{org.name[0]}</div>
                              <span className="font-bold text-slate-900">{org.name}</span>
                           </div>
                        </td>
                        <td className="py-6">
                           <div className="flex flex-col">
                             <span className="text-slate-600 font-medium">{org.email}</span>
                             <span className="text-[10px] text-slate-400 font-bold">{org.mobile}</span>
                           </div>
                        </td>
                        <td className="py-6">
                           <span className="bg-accent/10 text-accent px-3 py-1 rounded-lg text-[10px] font-black uppercase">Verified</span>
                        </td>
                        <td className="py-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button 
                              onClick={() => setSelectedViewOrg(org)}
                              className="p-2 text-slate-400 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setEditingOrg(org)}
                              className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                              title="Edit Organizer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button 
                              onClick={() => setOrgToDelete(org._id)}
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete Organizer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile List View */}
              <div className="md:hidden space-y-4">
                {organizers.map((org, i) => (
                  <div key={i} className="p-5 bg-slate-50 rounded-2xl border border-black/5 flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-xl border border-black/5 flex items-center justify-center text-slate-500 font-black shrink-0">
                          {org.name[0]}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{org.name}</p>
                          <p className="text-[10px] text-slate-400 font-bold">{org.email}</p>
                        </div>
                      </div>
                      <span className="bg-accent/10 text-accent px-2 py-0.5 rounded text-[9px] font-black uppercase shrink-0">Verified</span>
                    </div>
                    <div className="flex items-center justify-end gap-1 pt-2 border-t border-black/5">
                      <button 
                        onClick={() => setSelectedViewOrg(org)}
                        className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-primary bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" /> View
                      </button>
                      <button 
                        onClick={() => setEditingOrg(org)}
                        className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-amber-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button 
                        onClick={() => setOrgToDelete(org._id)}
                        className="flex-1 py-2 text-xs font-bold text-slate-500 hover:text-red-500 bg-white rounded-xl border border-black/5 flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </div>
                  </div>
                ))}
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

      {showAddOrganizer && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-10 rounded-[3rem] shadow-2xl">
             <h3 className="text-2xl font-black text-slate-900 mb-6">Setup Organizer</h3>
             <div className="space-y-4">
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</p>
                 <input type="text" placeholder="e.g. John Events" value={newOrg.name} onChange={(e) => setNewOrg({...newOrg, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Address</p>
                 <input type="email" placeholder="john@example.com" value={newOrg.email} onChange={(e) => setNewOrg({...newOrg, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Number</p>
                 <input type="text" placeholder="+91 9876543210" value={newOrg.mobile} onChange={(e) => setNewOrg({...newOrg, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
               </div>
               <div className="space-y-1">
                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Password</p>
                 <div className="relative">
                   <input type={showOrgPassword ? "text" : "password"} placeholder="••••••••" value={newOrg.password} onChange={(e) => setNewOrg({...newOrg, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-medium transition-all" />
                   <button type="button" onClick={() => setShowOrgPassword(!showOrgPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                     {showOrgPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>
               <div className="flex gap-4 pt-6">
                 <button onClick={() => setShowAddOrganizer(false)} className="flex-1 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors">Cancel</button>
                 <button 
                  onClick={handleCreateOrganizer}
                  disabled={loading}
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                 >
                   {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirm Setup"}
                 </button>
               </div>
             </div>
          </motion.div>
        </div>
      )}

      {/* Edit Personal Profile Modal */}
      {showEditProfile && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-10 rounded-[3rem] shadow-2xl relative">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Profile</h3>
               <button onClick={() => setShowEditProfile(false)} className="text-slate-400 hover:text-slate-900 transition-colors">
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
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                 <div className="relative">
                   <input type={showProfilePassword ? "text" : "password"} placeholder="Leave blank to keep unchanged" value={profileForm.password} onChange={(e) => setProfileForm({...profileForm, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-medium transition-all placeholder:text-slate-300 text-xs" />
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

      {/* View Organizer Modal */}
      {selectedViewOrg && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-8 md:p-10 rounded-[3rem] shadow-2xl relative">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">Organizer Profile</h3>
               <button onClick={() => setSelectedViewOrg(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                 <X className="w-5 h-5" />
               </button>
             </div>
             <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 rounded-2xl border border-black/5">
                <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-black text-xl shrink-0">
                  {selectedViewOrg.name[0]}
                </div>
                <div className="overflow-hidden">
                  <h4 title={selectedViewOrg.name} className="font-bold text-slate-900 text-lg truncate">{selectedViewOrg.name}</h4>
                  <span className="bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-md text-[9px] font-black uppercase inline-block mt-1 border border-emerald-100">Active Access</span>
                </div>
             </div>
             <div className="space-y-4">
               <div className="p-4 bg-slate-50 rounded-2xl border border-black/5 flex items-center gap-3">
                 <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Email</p>
                   <p title={selectedViewOrg.email} className="font-bold text-slate-800 text-sm truncate">{selectedViewOrg.email}</p>
                 </div>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-black/5 flex items-center gap-3">
                 <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                 <div className="overflow-hidden">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Mobile</p>
                   <p title={selectedViewOrg.mobile || 'Not provided'} className="font-bold text-slate-800 text-sm truncate">{selectedViewOrg.mobile || 'Not provided'}</p>
                 </div>
               </div>
               <div className="p-4 bg-slate-50 rounded-2xl border border-black/5 flex items-center gap-3">
                 <Building className="w-5 h-5 text-slate-400 shrink-0" />
                 <div>
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">Role Type</p>
                   <p className="font-bold text-slate-800 text-sm">Organizer Authority</p>
                 </div>
               </div>
             </div>
             <div className="pt-6">
               <button onClick={() => setSelectedViewOrg(null)} className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 py-4 rounded-2xl font-black transition-all">
                 Close View
               </button>
             </div>
          </motion.div>
        </div>
      )}

      {/* Edit Organizer Modal */}
      {editingOrg && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-md w-full p-8 md:p-10 rounded-[3rem] shadow-2xl relative">
             <div className="flex justify-between items-center mb-6">
               <h3 className="text-2xl font-black text-slate-900 tracking-tight">Edit Organizer</h3>
               <button onClick={() => setEditingOrg(null)} className="text-slate-400 hover:text-slate-900 transition-colors">
                 <X className="w-5 h-5" />
               </button>
             </div>
             <div className="space-y-4">
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name</label>
                 <input type="text" value={editingOrg.name} onChange={(e) => setEditingOrg({...editingOrg, name: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                 <input type="email" value={editingOrg.email} onChange={(e) => setEditingOrg({...editingOrg, email: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile</label>
                 <input type="text" value={editingOrg.mobile || ''} onChange={(e) => setEditingOrg({...editingOrg, mobile: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 outline-none focus:border-primary text-slate-900 font-bold transition-all" />
               </div>
               <div className="space-y-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">New Password (Optional)</label>
                 <div className="relative">
                   <input type={showEditOrgPassword ? "text" : "password"} placeholder="Leave empty to keep current" value={editingOrg.password || ''} onChange={(e) => setEditingOrg({...editingOrg, password: e.target.value})} className="w-full bg-slate-50 border border-black/5 rounded-2xl p-4 pr-12 outline-none focus:border-primary text-slate-900 font-bold transition-all placeholder:text-slate-300 text-xs" />
                   <button type="button" onClick={() => setShowEditOrgPassword(!showEditOrgPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1">
                     {showEditOrgPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                   </button>
                 </div>
               </div>
               <div className="flex gap-4 pt-6">
                 <button onClick={() => setEditingOrg(null)} className="flex-1 py-4 text-sm font-black text-slate-400 hover:text-slate-600 transition-colors">Discard</button>
                 <button 
                  onClick={handleUpdateOrganizer}
                  disabled={savingOrgEdit}
                  className="flex-1 bg-primary text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02]"
                 >
                   {savingOrgEdit ? <Loader2 className="w-5 h-5 animate-spin" /> : "Save Updates"}
                 </button>
               </div>
             </div>
          </motion.div>
        </div>
      )}

      {/* Delete Organizer Modal */}
      {orgToDelete && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[9999] flex items-center justify-center p-4">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-white max-w-sm w-full p-8 rounded-[2.5rem] shadow-2xl text-center">
            <div className="w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <Trash2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2">Revoke Authority?</h3>
            <p className="text-xs text-slate-500 font-medium mb-8">This action permanently deletes the organizer account and revokes all linked platform permissions.</p>
            <div className="flex gap-3">
              <button onClick={() => setOrgToDelete(null)} className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-600 py-3 rounded-xl font-black transition-all text-xs">Keep Account</button>
              <button 
                onClick={() => handleDeleteOrganizer(orgToDelete)} 
                disabled={deletingOrg}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-black transition-all flex items-center justify-center gap-2 shadow-lg shadow-red-500/20 text-xs"
              >
                {deletingOrg ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirm Revoke"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
