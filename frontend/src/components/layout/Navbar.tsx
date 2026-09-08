"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { 
  LogOut, 
  LayoutDashboard, 
  User as UserIcon, 
  Menu, 
  X, 
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { secureGetItem, secureGetToken } from '@/utils/secureStorage';

const Navbar = () => {
  const [user, setUser] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Setup Global Axios Response Interceptor for 401 Unauthorized
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        const isLoginEndpoint = error.config?.url?.includes('/login');
        if (error.response && error.response.status === 401 && !isLoginEndpoint && pathname !== '/login') {
          localStorage.clear();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [pathname]);

  useEffect(() => {
    const storedUser = secureGetItem('user');
    const storedToken = secureGetToken();

    // Protect private routes: Redirect to login page if token is missing
    const isProtectedRoute = pathname.startsWith('/dashboard') || 
                             (pathname.startsWith('/organizer') && pathname !== '/organizer/register' && pathname !== '/organizer/login') || 
                             pathname.startsWith('/gate');

    if (isProtectedRoute && !storedToken) {
      setUser(null);
      window.location.href = '/login';
      return;
    }

    if (storedUser && storedToken) {
      setUser(storedUser);
    } else {
      setUser(null);
    }
  }, [pathname]);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    localStorage.clear();
    setUser(null);
    setIsOpen(false);
    window.location.href = '/login';
  };

  const getDashboardLink = () => {
    if (!user) return '/';
    if (user.role === 'ADMIN') return '/dashboard';
    if (user.role === 'ORGANIZER') return '/organizer/dashboard';
    if (user.role === 'STAFF') return '/gate';
    return '/';
  };

  const navLinks = [
    { name: 'Events', href: '/#events' },
    { name: 'Find Pass', href: '/find-my-pass' },
    { name: 'Resources', href: '/resources' },
    { name: 'Partners', href: '/partners' },
    { name: 'About', href: '/about' },
    { name: 'Contact Us', href: '/#solutions' },
  ];

  const isPortalRoute = pathname.startsWith('/dashboard') || 
                        (pathname.startsWith('/organizer') && pathname !== '/organizer/register' && pathname !== '/organizer/login') || 
                        pathname.startsWith('/gate');

  if (isPortalRoute) {
    return null;
  }

  return (
    <>
      <nav className="global-navbar fixed top-0 left-0 right-0 z-[1000] bg-white border-b border-slate-200/80 shadow-xs">
        <div className="w-full max-w-[1720px] mx-auto px-6 sm:px-10 lg:px-14 xl:px-18 h-20 sm:h-24 flex items-center justify-between">
          <Link href="/" className="flex items-center group py-1">
            <Image
              src="/headerlogo.png"
              alt="Eventora Logo"
              width={240}
              height={88}
              className="h-16 sm:h-20 md:h-22 w-auto object-contain transition-transform duration-300 group-hover:scale-105"
              priority
            />
          </Link>

          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href || (link.href !== '/' && !link.href.includes('#') && pathname.startsWith(link.href));
              return (
                <Link 
                  key={link.name} 
                  href={link.href} 
                  className={`text-[15px] transition-all relative py-1.5 outline-none focus:outline-none select-none ${
                    isActive 
                      ? 'text-primary font-black' 
                      : 'text-slate-600 hover:text-primary font-bold'
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div 
                      layoutId="navbar-indicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link 
                  href={getDashboardLink()}
                  className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 px-4 py-2 rounded-xl text-sm font-bold transition-all border border-black/5 text-slate-900"
                >
                  <LayoutDashboard className="w-4 h-4 text-primary" />
                  Dashboard
                </Link>
                <button 
                  onClick={handleLogout}
                  className="p-2 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-xl transition-all cursor-pointer"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            ) : (
              <Link 
                href="/login"
                className="bg-primary hover:bg-primary-hover text-white px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-primary/20"
              >
                Host an Event
              </Link>
            )}
          </div>

          <button 
            className="md:hidden p-2 text-slate-900 hover:text-primary z-[1100] relative cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation menu"
          >
            {isOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>
      </nav>

      <AnimatePresence mode="wait">
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[1050] bg-white md:hidden flex flex-col pt-24 pb-12 px-6 overflow-y-auto"
          >
            <div className="flex-1 space-y-6">
              {navLinks.map((link) => (
                <Link 
                  key={link.name} 
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-between p-5 bg-white border border-black/5 rounded-[2rem] group shadow-sm"
                >
                  <span className="text-xl font-bold text-slate-900">{link.name}</span>
                  <ChevronRight className="w-6 h-6 text-primary group-hover:translate-x-1 transition-transform" />
                </Link>
              ))}

              <div className="pt-6">
                {user ? (
                  <div className="space-y-4">
                    <div className="p-5 bg-white border border-black/5 rounded-[2rem] flex items-center gap-4 mb-6 shadow-sm">
                       <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                          <UserIcon className="w-8 h-8" />
                       </div>
                       <div>
                          <p className="font-bold text-lg text-slate-900">{user.name}</p>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest font-black">{user.role.replace('_', ' ')}</p>
                       </div>
                    </div>
                    <Link 
                      href={getDashboardLink()}
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center gap-3 w-full bg-primary py-5 rounded-2xl font-black text-lg text-white shadow-xl shadow-primary/20"
                    >
                      <LayoutDashboard className="w-6 h-6" />
                      DASHBOARD
                    </Link>
                    <button 
                      onClick={handleLogout}
                      className="w-full py-5 rounded-2xl font-black border-2 border-red-100 text-red-500 hover:bg-red-50 transition-all uppercase tracking-widest text-sm cursor-pointer"
                    >
                      Logout
                    </button>
                  </div>
                ) : (
                  <Link 
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center justify-center w-full bg-primary hover:bg-primary-hover text-white py-5 rounded-2xl font-black text-xl shadow-xl shadow-primary/20 transition-all"
                  >
                    SIGN IN
                  </Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
