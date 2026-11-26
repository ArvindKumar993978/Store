import React from "react";
import { useNavigate } from "react-router-dom";

const LAST_UPDATED = "November 26, 2026";

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0b1c30] font-sans flex flex-col">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-[#bfc7d2] h-16 px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg text-[#3f4850] hover:bg-[#eff4ff] hover:text-[#006194] transition-colors cursor-pointer"
            title="Go Back"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate("/")}>
            <span className="material-symbols-outlined text-[#006194] text-2xl">shield_lock</span>
            <span className="font-bold text-lg text-[#006194]">Krishna General Store</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => navigate("/terms")}
            className="px-3 py-1.5 text-xs font-semibold text-[#006194] hover:bg-[#eff4ff] rounded-lg transition-colors cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
          <button
            onClick={() => navigate("/storefront")}
            className="px-3.5 py-1.5 text-xs font-bold bg-[#006194] text-white rounded-lg hover:bg-[#007bb9] transition-colors cursor-pointer"
          >
            Storefront
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-10">
        <div className="bg-white rounded-2xl border border-[#bfc7d2] shadow-sm p-6 sm:p-10 space-y-8">
          <div className="border-b border-[#bfc7d2]/50 pb-6">
            <span className="inline-block px-3 py-1 bg-[#eff4ff] text-[#006194] text-[11px] font-bold uppercase tracking-wider rounded-full mb-3">
              Legal &amp; Data Protection
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0b1c30]">Privacy Policy</h1>
            <p className="text-xs sm:text-sm text-[#565e74] mt-2">
              Effective Date: {LAST_UPDATED} • Applicable to Krishna General Store POS, Online Storefront, Digital Khata &amp; Staff Portals
            </p>
          </div>

          <section className="space-y-2.5 text-sm text-[#3f4850] leading-relaxed">
            <h2 className="text-lg font-bold text-[#0b1c30]">1. Information We Collect</h2>
            <p>
              To provide seamless retail billing, online grocery delivery, credit ledger (Khata) management, and staff operations, Krishna General Store collects only essential operational data:
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Customer Identity &amp; Delivery Data:</strong> Name, phone number, email address, delivery street address, and order history.
              </li>
              <li>
                <strong>Billing &amp; Ledger Records:</strong> POS invoice items, GST tax breakdowns, coupon usage, and Digital Khata credit/settlement balances.
              </li>
              <li>
                <strong>Staff &amp; Operational Records:</strong> Employee name, role, attendance logs, shift records, and payroll summaries.
              </li>
              <li>
                <strong>Device Hardware Permissions:</strong> Camera access is requested solely on-demand for live barcode scanning at the POS counter. Camera video streams remain strictly in local browser memory and are never recorded or transmitted to external servers.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 text-sm text-[#3f4850] leading-relaxed">
            <h2 className="text-lg font-bold text-[#0b1c30]">2. Payment &amp; UPI Security</h2>
            <p>
              Digital payments use standard NPCI UPI deep-links and dynamically generated QR codes containing only the merchant VPA, store name, invoice reference, and exact payable amount.
              We <strong>never</strong> collect, view, or store your UPI PIN, net-banking passwords, or full card CVV/PIN credentials.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#3f4850] leading-relaxed">
            <h2 className="text-lg font-bold text-[#0b1c30]">3. Cloud Storage, Networking &amp; Offline Caching</h2>
            <p>
              Operational records are synchronized in real time with <strong>Google Firebase Cloud Firestore</strong> using TLS encryption in transit and Google-managed encryption at rest.
              To guarantee uninterrupted store billing during internet outages, data is cached locally in your browser via IndexedDB and <code>localStorage</code> and automatically reconciled with the cloud when connectivity resumes.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#3f4850] leading-relaxed">
            <h2 className="text-lg font-bold text-[#0b1c30]">4. Communications (WhatsApp &amp; SMS)</h2>
            <p>
              Order confirmations, tax invoices, and Khata payment reminders are dispatched on your explicit action via in-app notification logs, WhatsApp Click-to-Chat links, or your device&apos;s native SMS composer. We do not sell or share phone numbers with third-party marketing brokers.
            </p>
          </section>

          <section className="space-y-2.5 text-sm text-[#3f4850] leading-relaxed">
            <h2 className="text-lg font-bold text-[#0b1c30]">5. Your Data Rights &amp; Portability</h2>
            <p>
              In alignment with the Digital Personal Data Protection Act (DPDP Act 2023) and international privacy standards, users and store administrators may request data access, CSV/JSON export, correction, or deletion at any time.
            </p>
          </section>

          <section className="p-4 bg-[#eff4ff] rounded-xl border border-[#006194]/20 text-xs sm:text-sm text-[#3f4850]">
            <p className="font-bold text-[#006194] mb-1">Privacy &amp; Data Protection Contact</p>
            <p>Krishna General Store • Shop No. 12, Main Market, Sector 4, HSR Layout, Bengaluru - 560102</p>
            <p>Email: support@krishnastore.in • Phone: +91 98765 43210</p>
          </section>
        </div>
      </main>

      <footer className="bg-white border-t border-[#bfc7d2] py-4 px-6 text-center text-xs text-[#565e74]">
        © {new Date().getFullYear()} Krishna General Store. All rights reserved.
      </footer>
    </div>
  );
}
