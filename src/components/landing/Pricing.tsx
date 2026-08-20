import React, { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';

interface Props {
  onSelectPlan: (plan: string) => void;
}

export const Pricing: React.FC<Props> = ({ onSelectPlan }) => {
  const [annual, setAnnual] = useState(true);

  const plans = [
    {
      id: 'free',
      name: 'Free Starter',
      price: '$0',
      description: 'Ideal for trying out the AI builder and creating your first resume.',
      features: [
        '1 Resume Project',
        '1 Portfolio Website',
        'Standard PDF Downloads',
        'Basic ATS Keyword Check',
        'Smart Local NLP AI Engine',
      ],
      cta: 'Start Free',
      popular: false,
    },
    {
      id: 'pro',
      name: 'Pro Career',
      price: annual ? '$9' : '$12',
      period: '/ month',
      description: 'Full power for active job seekers needing unlimited resumes and advanced ATS analysis.',
      features: [
        'Unlimited Resumes & Portfolios',
        'All 8 Resume & 4 Portfolio Templates',
        'Full AI Text Enhancer & Bullet Generator',
        'Advanced ATS Job Description Matcher',
        'High-Resolution Vector PDF & HTML Export',
        'Custom Domain & Shareable Portfolio Links',
      ],
      cta: 'Upgrade to Pro',
      popular: true,
      badge: 'Most Popular',
    },
    {
      id: 'enterprise',
      name: 'Team & University',
      price: '$29',
      period: '/ month',
      description: 'For university career centers, bootcamps, and recruitment agencies.',
      features: [
        'Everything in Pro',
        'Custom Institutional Branding',
        'Batch Student / Candidate Export',
        'Dedicated Career Advisor Support',
        'API Access & Webhooks',
      ],
      cta: 'Contact Sales',
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-12 font-sans">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          Transparent Pricing
        </h2>
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Invest in your next career step
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Start for free, upgrade when you are ready to apply at scale.
        </p>

        {/* Monthly / Annual Toggle */}
        <div className="inline-flex items-center gap-3 pt-2 text-xs font-semibold">
          <span className={!annual ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400'}>
            Monthly
          </span>
          <button
            onClick={() => setAnnual(!annual)}
            className="w-12 h-6 rounded-full bg-brand-500 p-1 transition-colors relative"
          >
            <div
              className={`w-4 h-4 rounded-full bg-white transition-transform ${
                annual ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
          <span className={annual ? 'text-slate-900 dark:text-white font-bold' : 'text-slate-400'}>
            Annual <span className="text-[10px] text-emerald-500 font-bold">(Save 25%)</span>
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {plans.map((p) => (
          <div
            key={p.id}
            className={`rounded-3xl p-8 flex flex-col justify-between transition-all relative ${
              p.popular
                ? 'bg-white dark:bg-slate-900 border-2 border-brand-500 shadow-2xl ring-4 ring-brand-500/10'
                : 'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-subtle'
            }`}
          >
            {p.badge && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 text-[10px] font-extrabold uppercase px-3 py-1 rounded-full bg-brand-500 text-white shadow-md">
                {p.badge}
              </span>
            )}

            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-bold text-slate-900 dark:text-white">{p.name}</h4>
                <p className="text-xs text-slate-500 mt-1">{p.description}</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-4xl font-black text-slate-900 dark:text-white">{p.price}</span>
                {p.period && <span className="text-xs text-slate-500">{p.period}</span>}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                {p.features.map((f, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => onSelectPlan(p.id)}
              className={`w-full mt-8 py-3 rounded-2xl font-bold text-xs transition-all ${
                p.popular
                  ? 'bg-brand-500 hover:bg-brand-600 text-white shadow-glow'
                  : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-white'
              }`}
            >
              {p.cta}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};
