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
    <div className="min-h-screen pt-32 px-6 pb-20 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-24">
           <h1 className="text-5xl font-black mb-6">Simple <span className="text-primary">Pricing</span></h1>
           <p className="text-gray-500 max-w-2xl mx-auto">Choose a plan that fits your event scale. No hidden fees, just pure performance.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {plans.map((plan, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`glass-card p-10 flex flex-col relative ${plan.popular ? 'border-primary shadow-[0_0_40px_rgba(139,92,246,0.15)]' : 'border-white/5'}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest">Most Popular</div>
              )}
              
              <div className="mb-10">
                <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center mb-6">
                   {plan.icon}
                </div>
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-gray-500 text-sm">{plan.desc}</p>
              </div>

              <div className="mb-10">
                <div className="flex items-baseline gap-1">
                   <span className="text-4xl font-black">{plan.price === 'Custom' ? 'Custom' : `₹${plan.price}`}</span>
                   {plan.price !== 'Custom' && <span className="text-gray-500 font-medium">/per event</span>}
                </div>
              </div>

              <div className="space-y-4 mb-12 flex-1">
                {plan.features.map((feature, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-sm text-gray-300">
                    <div className="w-5 h-5 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                      <Check className="w-3 h-3 text-green-500" />
                    </div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                plan.popular ? 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20' : 'bg-white/5 hover:bg-white/10 text-white'
              }`}>
                {plan.buttonText} <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          ))}
        </div>

        <div className="mt-32 text-center p-12 glass border-dashed border-2 border-white/10 rounded-3xl">
           <h3 className="text-xl font-bold mb-4">Hosting a non-profit or student event?</h3>
           <p className="text-gray-500 mb-8">We offer special discounts and free credits for educational and charitable organizations.</p>
           <button className="text-primary font-bold hover:underline">Apply for NGO Grant</button>
        </div>
      </div>
    </div>
  );
};

export default PricingPage;
