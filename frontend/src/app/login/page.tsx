"use client";
import React, { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Mail, 
  Lock, 
  ArrowRight,
  User,
  Loader2,
  Phone,
  Eye,
  EyeOff
} from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import axios from 'axios';
import toast from 'react-hot-toast';
import { secureSetItem } from '@/utils/secureStorage';

const LoginContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  const role = searchParams.get('role');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    identifier: '', // email or mobile
    password: ''
  });

  const [isSignUp, setIsSignUp] = useState(mode === 'signup' || role === 'ORGANIZER');
  const [signUpLoading, setSignUpLoading] = useState(false);
  const [signUpForm, setSignUpForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: ''
  });

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!signUpForm.name || !signUpForm.email || !signUpForm.mobile || !signUpForm.password) {
      toast.error("Please fill in all 4 mandatory fields.");
      return;
    }
    setSignUpLoading(true);
    const toastId = toast.loading("Creating organizer profile & dispatching mail...");
    try {
      await axios.post('http://localhost:5000/api/organizer/register', signUpForm);
      toast.success("Account created! Credentials sent to your email.", { id: toastId });
      
      // Auto pre-fill the login identifier so they can sign in instantly
      setFormData({ identifier: signUpForm.email, password: signUpForm.password });
      setIsSignUp(false);
      // Reset form
      setSignUpForm({ name: '', email: '', mobile: '', password: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to register organizer account.", { id: toastId });
    } finally {
      setSignUpLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Simulate/Call API
      const response = await axios.post('http://localhost:5000/api/login', {
        email: formData.identifier.includes('@') ? formData.identifier : undefined,
        mobile: !formData.identifier.includes('@') ? formData.identifier : undefined,
        password: formData.password
      });

      const { token, user } = response.data;
      
      // Store securely in localStorage with encrypted/obfuscated envelope
      secureSetItem('token', token);
      secureSetItem('user', user);

      toast.success(`Welcome back, ${user.name}!`);

      // Role-based redirection
      setTimeout(() => {
        if (user.role === 'SUPER_ADMIN') router.push('/dashboard');
        else if (user.role === 'ORGANIZER') router.push('/organizer/dashboard');
        else if (user.role === 'STAFF') router.push('/gate');
        else router.push('/');
      }, 1000);

    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Login failed. Check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const [showContact, setShowContact] = useState(false);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-6 pt-20">
      <div className="max-w-md w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-10 border-black/5"
        >

          <div className="text-center mb-8">
             <div className="w-16 h-16 bg-primary/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-primary/10">
               <ShieldCheck className="w-8 h-8 text-primary" />
             </div>
             <h1 className="text-3xl font-black mb-1 text-slate-900">
               {!isSignUp ? "Secure Login" : "Host an Event"}
             </h1>
             <p className="text-slate-500 text-xs font-medium">
               {!isSignUp ? "Enter credentials to access portal" : "Establish your custom event workspace & wallet"}
             </p>
          </div>

          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 border border-black/5">
            <button
              type="button"
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                !isSignUp ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all cursor-pointer ${
                isSignUp ? 'bg-white text-primary shadow-sm' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              Host an Event
            </button>
          </div>

          {!isSignUp ? (
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email or Mobile</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    placeholder="admin@gmail.com"
                    value={formData.identifier}
                    onChange={(e) => setFormData({...formData, identifier: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-12 pr-4 focus:border-primary text-slate-900 font-medium outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-4 pl-12 pr-12 focus:border-primary text-slate-900 font-medium outline-none transition-all"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button 
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In Now"}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Company / Brand Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    required
                    placeholder="Grand Events Ltd"
                    value={signUpForm.name}
                    onChange={(e) => setSignUpForm({...signUpForm, name: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-3.5 pl-12 pr-4 focus:border-primary text-slate-900 font-medium outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="email" 
                    required
                    placeholder="partner@company.com"
                    value={signUpForm.email}
                    onChange={(e) => setSignUpForm({...signUpForm, email: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-3.5 pl-12 pr-4 focus:border-primary text-slate-900 font-medium outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="tel" 
                    required
                    placeholder="9876543210"
                    value={signUpForm.mobile}
                    onChange={(e) => setSignUpForm({...signUpForm, mobile: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-3.5 pl-12 pr-4 focus:border-primary text-slate-900 font-medium outline-none transition-all text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    placeholder="••••••••"
                    value={signUpForm.password}
                    onChange={(e) => setSignUpForm({...signUpForm, password: e.target.value})}
                    className="w-full bg-slate-50 border border-black/5 rounded-2xl py-3.5 pl-12 pr-12 focus:border-primary text-slate-900 font-medium outline-none transition-all text-sm"
                  />
                  <button 
                    type="button" 
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors p-1 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button 
                disabled={signUpLoading}
                className="w-full bg-primary hover:bg-primary-hover text-white py-4 rounded-2xl font-black transition-all shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-95 mt-4 cursor-pointer"
              >
                {signUpLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Setup"}
                {!signUpLoading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>
          )}
        </motion.div>

        {!isSignUp ? (
          <p className="mt-8 text-center text-slate-400 text-sm font-medium">
            Don't have an account? <span onClick={() => setIsSignUp(true)} className="text-primary font-black cursor-pointer hover:underline">Host your own events</span>
          </p>
        ) : (
          <p className="mt-8 text-center text-slate-400 text-sm font-medium">
            Already registered? <span onClick={() => setIsSignUp(false)} className="text-primary font-black cursor-pointer hover:underline">Sign in here</span>
          </p>
        )}
      </div>

      {/* Contact Modal */}
      <AnimatePresence>
        {showContact && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center px-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowContact(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white max-w-sm w-full p-10 rounded-[3rem] shadow-2xl relative z-10"
            >
               <div className="text-center">
                  <div className="w-20 h-20 bg-primary/5 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-primary/10">
                    <Mail className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 mb-2">Need Access?</h3>
                  <p className="text-slate-500 font-medium text-sm mb-8">Please reach out to our support team or your event organizer to create an account.</p>
                  
                  <div className="space-y-4">
                    <a href="mailto:support@eventpass.pro" className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-black/5 hover:border-primary/30 transition-all group">
                       <Mail className="w-5 h-5 text-slate-400 group-hover:text-primary" />
                       <span className="font-bold text-slate-900">support@eventpass.pro</span>
                    </a>
                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-black/5">
                       <Phone className="w-5 h-5 text-slate-400" />
                       <span className="font-bold text-slate-900">+91 98765 43210</span>
                    </div>
                  </div>

                  <button 
                    onClick={() => setShowContact(false)}
                    className="mt-10 w-full py-4 text-sm font-black text-slate-400 hover:text-slate-900 transition-colors"
                  >
                    Close Window
                  </button>
               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LoginPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
};

export default LoginPage;
