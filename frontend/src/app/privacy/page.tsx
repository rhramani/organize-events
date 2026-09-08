"use client";
import React from 'react';
import { ShieldCheck, Lock, Eye, Server, RefreshCw, FileText, Mail } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPolicyPage() {
  const lastUpdated = "September 8, 2026";

  const sections = [
    {
      id: "scope",
      title: "1. Scope & Commitment",
      content: `Eventora Systems Inc. ("Eventora", "we", "us", or "our") provides an event infrastructure operating platform comprising attendee ticketing, organizer management tools, digital passes, and gate validation scanners. We take data privacy seriously and adhere strictly to global data protection laws including the General Data Protection Regulation (GDPR) and the Digital Personal Data Protection Act (DPDP).`
    },
    {
      id: "data-collected",
      title: "2. Information We Collect",
      content: `We collect only information essential to event ticketing, safety, and check-in:
• Attendee Identifiers: Full name, verified email address, mobile phone number for ticket dispatch.
• Transaction & Pass Metadata: Ticket tier, payment reference ID, unique pass serial number, seat or gate designation. (Note: We do not store raw credit/debit card numbers; transactions are handled by PCI-DSS Level 1 certified gateways).
• Gate Verification Logs: Timestamp of pass scan, scanner device ID, entry turnstile number, check-in status (Admitted / Denied).
• Organizer Business Data: Legal entity name, business registration, contact mobile, wallet billing balance.`
    },
    {
      id: "ticket-crypto",
      title: "3. QR Code Cryptography & Pass Security",
      content: `Every digital event pass issued by Eventora incorporates cryptographic hash signatures (HMAC-SHA256). The raw data encoded in the QR contains temporary, sealed tokens rather than sensitive unencrypted personal identity files. When gate staff scan the pass, the token is verified against the organizer's event registry without exposing attendee private records to unauthorized observers.`
    },
    {
      id: "use-of-data",
      title: "4. How We Use Collected Data",
      content: `Your data is utilized strictly for:
• Generating and emailing digital passes with encrypted QR entry credentials.
• Allowing gate attendants to validate legitimate access and prevent duplicate entries.
• Notifying attendees of critical schedule adjustments, venue changes, or emergency updates.
• Enabling attendees to retrieve misplaced passes via our Find My Pass portal.
• Providing event organizers with aggregate attendance analytics (total entries, peak arrival windows).`
    },
    {
      id: "data-sharing",
      title: "5. Information Sharing & Third Parties",
      content: `We DO NOT sell, rent, or trade your personal data to data brokers, ad networks, or unaffiliated commercial marketers. Data is shared solely with:
• The specific Event Organizer hosting the event you registered for.
• Trusted infrastructure subprocessors (e.g., cloud hosting, transactional email delivery) under strict confidentiality agreements.
• Law enforcement or emergency services only when required by legal court order or critical public safety mandates.`
    },
    {
      id: "retention-rights",
      title: "6. Data Retention & Attendee Rights",
      content: `You retain full rights over your personal data:
• Right to Access: You may request a copy of all personal records associated with your ticket.
• Right to Rectification: Correct erroneous email or contact numbers before event entry.
• Right to Erasure: Request permanent deletion of your profile and scan records post-event, subject to statutory tax and financial audit retention laws.`
    },
    {
      id: "contact",
      title: "7. Data Protection Officer (DPO) Contact",
      content: `For questions, data deletion requests, or privacy compliance matters, contact our dedicated privacy desk:
• Email: kurminfotech1@gmail.com
• Subject Line: Privacy & Data Protection Inquiry
• Response SLA: Within 48 business hours.`
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1020px] mx-auto px-6 sm:px-10">
        
        {/* Header */}
        <div className="mb-12 pb-8 border-b border-slate-200">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-4">
            <ShieldCheck className="w-3.5 h-3.5" /> Legal & Security
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-3">
            Privacy Policy
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm font-semibold">
            Last Updated: {lastUpdated} • Version 2.4
          </p>
        </div>

        {/* Highlights Callout */}
        <div className="bg-primary/5 border border-primary/15 rounded-2xl p-6 mb-12 flex items-start gap-4">
          <Lock className="w-6 h-6 text-primary shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-slate-700 space-y-1">
            <p className="font-bold text-slate-900">Your Privacy is Protected by Design</p>
            <p className="text-slate-600 leading-relaxed font-medium">
              We never monetize or sell attendee data. All event passes utilize dynamic cryptographic signatures to shield personal identities from scanner snooping.
            </p>
          </div>
        </div>

        {/* Policy Sections */}
        <div className="space-y-10">
          {sections.map((sec) => (
            <div key={sec.id} className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-6 sm:p-10 shadow-xs">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 mb-4 pb-3 border-b border-slate-100">
                {sec.title}
              </h2>
              <div className="text-slate-600 text-xs sm:text-sm leading-relaxed font-medium whitespace-pre-line">
                {sec.content}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Contact Note */}
        <div className="mt-14 p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="text-sm font-black">Need assistance with your data?</h4>
            <p className="text-xs text-slate-300">Contact our privacy compliance team at kurminfotech1@gmail.com</p>
          </div>
          <Link 
            href="/terms" 
            className="text-cyan-400 hover:text-cyan-300 text-xs font-black uppercase tracking-wider underline underline-offset-4"
          >
            View Terms & Conditions →
          </Link>
        </div>

      </div>
    </div>
  );
}
