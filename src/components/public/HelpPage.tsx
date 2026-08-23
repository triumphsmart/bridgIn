import React, { useState } from 'react';
import { Search, HelpCircle, Mail, MessageSquare, ChevronDown } from 'lucide-react';

export const HelpPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const articles = [
    {
      cat: 'Getting Started',
      q: 'How do I complete KYC Tier 2 verification?',
      a: 'To upgrade to Tier 2, provide your 11-digit BVN and NIN. Our automated NIBSS integration verifies name and date of birth instantly without manual document delays.',
    },
    {
      cat: 'Funding & Banking',
      q: 'How do I fund my USD, GBP, or EUR wallet?',
      a: 'You have two options: 1) Fund directly from your linked Nigerian bank account (GTBank, Access, OPay, etc.) via instant conversion, or 2) Share your dedicated virtual account details (US Routing, UK Sort Code, EU IBAN) with employers or clients for direct deposits.',
    },
    {
      cat: 'Security & PIN',
      q: 'What happens if I forget my transaction PIN?',
      a: 'You can reset your PIN from the Security Center using biometric authorization or one-time verification sent to your registered email/phone number.',
    },
    {
      cat: 'Beneficiaries',
      q: 'Why does my new beneficiary show "Cooling Off"?',
      a: 'To protect your account against social engineering and account takeovers, newly added beneficiaries are subject to a 24-hour security window with lower transfer caps. Full limit transfers resume automatically after 24 hours.',
    },
    {
      cat: 'Limits & Limits',
      q: 'What are the default daily transaction limits?',
      a: 'For Tier 2 verified users, standard daily limits are ₦5,000,000 for NGN, $10,000 for USD, £5,000 for GBP, and €5,000 for EUR.',
    },
  ];

  const filtered = articles.filter(
    (a) =>
      a.q.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.a.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.cat.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-slate-50 py-12 md:py-20 text-slate-900">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
            Support & Knowledge Base
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
            How can we help you today?
          </h1>

          <div className="max-w-md mx-auto relative pt-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-5" />
            <input
              type="text"
              placeholder="Search help articles, fees, BVN, transfer guides..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-xs shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>
        </div>

        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                {item.cat}
              </span>
              <h3 className="font-bold text-slate-900 text-sm">{item.q}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-800 rounded-xl">
              <Mail className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="font-semibold text-xs text-white">Still need assistance?</div>
              <div className="text-[11px] text-slate-400">Our 24/7 priority support team is ready to assist.</div>
            </div>
          </div>
          <a
            href="mailto:support@bridgn.com"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-xl transition-all"
          >
            Contact Support
          </a>
        </div>
      </div>
    </div>
  );
};
