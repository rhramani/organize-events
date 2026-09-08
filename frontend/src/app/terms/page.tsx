"use client";
import React from 'react';
import { FileText, ShieldAlert, CheckCircle2, ArrowRight, Scale } from 'lucide-react';
import Link from 'next/link';

export default function TermsAndConditionsPage() {
  const lastUpdated = "September 8, 2026";

  const sections = [
    {
      id: "acceptance",
      title: "1. Acceptance of Terms",
      content: `By accessing or using the Eventora platform ("Eventora", "Service", "we", "us"), including purchasing tickets, generating passes, accessing our web portal, or scanning gate QR codes, you agree to be legally bound by these Terms and Conditions. If you do not agree to these terms, please do not use the platform.`
    },
    {
      id: "organizer-terms",
      title: "2. Organizer Obligations & Wallet Billing",
      content: `Organizers hosting events through Eventora agree to:
• Provide truthful, accurate event schedules, venue locations, tier pricing, and age requirements.
• Maintain active wallet coin credits to cover attendee registration fees. Coins are non-refundable once credited to issued passes.
• Ensure adequate security personnel, physical turnstiles, and authorized gate operators during event hours.
• Strictly honor all validly issued passes presented by legitimate ticket holders at designated admission gates.`
    },
    {
      id: "attendee-terms",
      title: "3. Attendee Passes, Non-Transferability & Scalping",
      content: `• Each digital pass with embedded QR code is personal and grants access to one individual unless explicitly designated as a group pass.
• Once scanned and admitted at a gate, the pass is instantly invalidated in the central ledger to prevent duplicate reentry.
• Scalping, duplicating, or transferring passes through unauthorized third-party resale sites without the organizer's permission is strictly prohibited and renders the pass subject to immediate forfeiture without refund.`
    },
    {
      id: "gate-entry",
      title: "4. Gate Admission & Refusal of Entry",
      content: `Venue management and gate staff reserve the statutory right to refuse entry or eject any individual:
• Presenting a pass that has already been scanned or bears an invalid cryptographic HMAC signature.
• Refusing mandatory security searches, weapon checks, or valid government-issued photo identification when requested.
• Exhibiting unruly, disorderly, or dangerous conduct that threatens attendee or performer safety.`
    },
    {
      id: "refunds",
      title: "5. Event Cancellations & Refund Policy",
      content: `• Eventora acts as the technical operating infrastructure provider. Primary refund obligations rest with the individual Event Organizer.
• In the event of event cancellation or indefinite postponement by the organizer, refund procedures will be processed in accordance with the organizer's posted policy via the original payment method.
• Platform service fees incurred for pass processing, wallet coin issuance, or gate logistics are generally non-refundable once tickets have been generated.`
    },
    {
      id: "liability",
      title: "6. Limitation of Liability",
      content: `To the maximum extent permitted by applicable law, Eventora Systems Inc. shall not be liable for any direct, indirect, incidental, punitive, or consequential damages resulting from:
• Cellular network failures, electrical blackouts, or gate hardware defects at physical venues.
• Acts of God, adverse weather conditions, or governmental restrictions leading to event postponement.
• Unauthorized access, altered transmissions, or physical conduct of attendees at event venues.`
    },
    {
      id: "governing-law",
      title: "7. Governing Law & Dispute Resolution",
      content: `These terms shall be governed by and construed in accordance with applicable laws. Any dispute arising out of or related to these terms shall first be addressed through good-faith negotiation. If unresolved, disputes shall be submitted to binding arbitration.`
    }
  ];

  return (
    <div className="min-h-screen pt-28 sm:pt-36 pb-20 bg-slate-50/50">
      <div className="w-full max-w-[1020px] mx-auto px-6 sm:px-10">
        
        {/* Header */}
        <div className="mb-12 pb-8 border-b border-slate-200">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-700 text-xs font-black uppercase tracking-widest mb-4">
            <Scale className="w-3.5 h-3.5" /> Platform Governance
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight mb-3">
            Terms & Conditions
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm font-semibold">
            Last Updated: {lastUpdated} • Version 3.1
          </p>
        </div>

        {/* Notice Box */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 mb-12 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
          <div className="text-xs sm:text-sm text-amber-900 space-y-1">
            <p className="font-bold">Important Notice Regarding Gate Validation</p>
            <p className="leading-relaxed font-medium">
              Screenshots and counterfeit duplications of Eventora passes are automatically denied at gates. Always display your original pass directly from the Eventora portal or saved mobile pass.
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

        {/* Bottom Bar */}
        <div className="mt-14 p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div>
            <h4 className="text-sm font-black">Have questions about these terms?</h4>
            <p className="text-xs text-slate-300">Contact our legal team at kurminfotech1@gmail.com</p>
          </div>
          <Link 
            href="/privacy" 
            className="text-cyan-400 hover:text-cyan-300 text-xs font-black uppercase tracking-wider underline underline-offset-4"
          >
            Review Privacy Policy →
          </Link>
        </div>

      </div>
    </div>
  );
}
