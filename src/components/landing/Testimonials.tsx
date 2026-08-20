import React from 'react';
import { Star } from 'lucide-react';

export const Testimonials: React.FC = () => {
  const reviews = [
    {
      name: 'Sarah Chen',
      role: 'Fullstack Engineer at Stripe',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      content:
        'NovaCV helped me turn my messy notes into a clean, ATS-optimized resume in 5 minutes. Got 4 interview callbacks within the first week of applying!',
      rating: 5,
    },
    {
      name: 'David Rodriguez',
      role: 'B.Tech Graduate & Cloud Intern',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      content:
        'The student template and AI project bullet generator gave my resume real impact. The developer portfolio generator also saved me days of frontend work.',
      rating: 5,
    },
    {
      name: 'Elena Rostova',
      role: 'Senior Product Manager',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      content:
        'The split-screen editor is super fast and the PDF exports cleanly without broken page breaks. Best resume builder I have used so far.',
      rating: 5,
    },
  ];

  return (
    <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-12 font-sans">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <h2 className="text-xs font-bold uppercase tracking-widest text-brand-600 dark:text-brand-400">
          User Success Stories
        </h2>
        <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Trusted by engineers, designers & graduates
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {reviews.map((r, idx) => (
          <div
            key={idx}
            className="bg-white dark:bg-slate-900 p-6 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-subtle flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center gap-1 text-amber-400">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">
                "{r.content}"
              </p>
            </div>

            <div className="flex items-center gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
              <img src={r.image} alt={r.name} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <div className="font-bold text-xs text-slate-900 dark:text-white">{r.name}</div>
                <div className="text-[10px] text-slate-500">{r.role}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
