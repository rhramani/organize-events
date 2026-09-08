"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Check, ArrowRight, Zap, Shield, Rocket } from 'lucide-react';

const plans = [
  {
    name: "Starter",
    price: "0",
    desc: "Perfect for local meetups and free community events.",
    icon: <Zap className="w-6 h-6 text-yellow-400" />,
    features: ["Up to 100 Registrations", "Standard QR Tickets", "Basic Analytics", "Single Gate Access", "Email Support"],
    buttonText: "Start Free",
    popular: false
  },
  {
    name: "Professional",
    price: "2499",
    desc: "For organizers hosting paid concerts or seminars.",
    icon: <Rocket className="w-6 h-6 text-primary" />,
    features: ["Unlimited Registrations", "Premium Pass Design", "Live Entry Dashboard", "Multi-Gate Tracking", "Payment Integration", "Priority Support"],
    buttonText: "Get Pro",
    popular: true
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "Tailored solutions for massive festivals and expos.",
    icon: <Shield className="w-6 h-6 text-emerald-400" />,
    features: ["Custom Branding", "Dedicated Account Manager", "White-label Portal", "Offline Scanner Hardware", "API Access", "On-site Staff Support"],
    buttonText: "Contact Sales",
    popular: false
  }
];

const PricingPage = () => {
  return (
    <div className="min-h-screen pt-28 sm:pt-32 px-4 sm:px-6 pb-16 sm:pb-20 overflow-hidden bg-slate-50/50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12 sm:mb-20">
           <h1 className="text-3xl sm:text-5xl font-black mb-4 sm:mb-6 tracking-tight">Simple <span className="text-primary">Pricing</span></h1>
           <p className="text-slate-500 max-w-2xl mx-auto text-sm sm:text-base font-medium">Choose a plan that fits your event scale. No hidden fees, just pure performance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`bg-white border rounded-2xl sm:rounded-[2.5rem] p-6 sm:p-10 flex flex-col relative shadow-sm ${plan.popular ? 'border-primary shadow-xl shadow-primary/10 ring-2 ring-primary/20' : 'border-black/5'}`}
            >
              {plan.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-primary text-white text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-md shadow-primary/20">Most Popular</div>
              )}
              
              <div className="mb-8 sm:mb-10">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                   {plan.icon}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold mb-2 text-slate-900">{plan.name}</h3>
                <p className="text-slate-500 text-xs sm:text-sm font-medium">{plan.desc}</p>
              </div>

              <div className="mb-8 sm:mb-10">
                <div className="flex items-baseline gap-1">
                   <span className="text-3xl sm:text-4xl font-black text-slate-900">{plan.price === 'Custom' ? 'Custom' : `₹${plan.price}`}</span>
                   {plan.price !== 'Custom' && <span className="text-slate-500 font-medium text-xs sm:text-sm">/per event</span>}
                </div>
              </div>

              <div className="space-y-3.5 sm:space-y-4 mb-8 sm:mb-12 flex-1">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-xs sm:text-sm text-slate-600 font-medium">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-emerald-600" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 cursor-pointer text-sm ${
                plan.popular ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20' : 'bg-slate-900 hover:bg-black text-white shadow-md'
              }`}>
                {plan.buttonText} <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-20 sm:mt-32 text-center p-6 sm:p-12 bg-white/80 border-dashed border-2 border-slate-200 rounded-2xl sm:rounded-3xl shadow-sm">
           <h3 className="text-lg sm:text-xl font-bold mb-2 sm:mb-4 text-slate-900">Hosting a non-profit or student event?</h3>
           <p className="text-slate-500 text-xs sm:text-sm font-medium mb-6 sm:mb-8 max-w-xl mx-auto">We offer special discounts and free credits for educational and charitable organizations.</p>
           <button className="text-primary font-bold text-xs sm:text-sm hover:underline cursor-pointer">Apply for NGO Grant</button>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
