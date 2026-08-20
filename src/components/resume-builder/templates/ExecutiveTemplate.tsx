import React from 'react';
import { ResumeData } from '../../../types/resume';

interface Props {
  data: ResumeData;
}

export const ExecutiveTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, style } = data;
  const accent = style.accentColor || '#0f172a';

  return (
    <div className="w-full bg-white text-slate-800 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-serif">
      {/* Header */}
      <div className="text-center pb-6 border-b-2 border-slate-900">
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
          {personal.fullName || 'Executive Name'}
        </h1>
        <p className="text-xs font-sans tracking-widest uppercase font-semibold text-slate-600 mt-1">
          {personal.jobTitle || 'Chief Executive Officer / VP of Engineering'}
        </p>

        <div className="flex flex-wrap justify-center gap-x-4 text-xs font-sans text-slate-600 mt-2.5">
          {personal.location && <span>{personal.location}</span>}
          {personal.phone && <span>• {personal.phone}</span>}
          {personal.email && <span>• {personal.email}</span>}
          {personal.linkedin && <span>• {personal.linkedin}</span>}
        </div>
      </div>

      {/* Body */}
      <div className="space-y-5 mt-5">
        {/* Executive Summary */}
        {summary && (
          <div>
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
              Executive Profile
            </h2>
            <p className="text-xs leading-relaxed text-slate-800 text-justify italic">{summary}</p>
          </div>
        )}

        {/* Core Competencies / Leadership Areas */}
        {skills && skills.length > 0 && (
          <div>
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
              Areas of Expertise
            </h2>
            <div className="grid grid-cols-3 gap-2 text-xs font-sans">
              {skills.flatMap((c) => c.skills).slice(0, 12).map((s, i) => (
                <div key={i} className="flex items-center gap-1.5 text-slate-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                  <span>{s}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Professional Experience */}
        {experience && experience.length > 0 && (
          <div>
            <h2 className="text-xs font-sans font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-3">
              Professional Experience & Leadership
            </h2>
            <div className="space-y-4 font-sans">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900 font-serif text-sm">{exp.position}</h3>
                    <span className="text-[10px] font-semibold text-slate-600">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-slate-700">
                    {exp.company} {exp.location && `| ${exp.location}`}
                  </div>
                  {exp.bulletPoints && (
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-700 list-disc ml-4">
                      {exp.bulletPoints.map((bp, i) => (
                        <li key={i} className="leading-snug">
                          {bp}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education & Certs */}
        <div className="grid grid-cols-2 gap-6 pt-2 font-sans">
          {education && education.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Education
              </h2>
              <div className="space-y-2 text-xs">
                {education.map((edu) => (
                  <div key={edu.id}>
                    <div className="font-bold text-slate-900 font-serif">{edu.degree}</div>
                    <div className="text-slate-600">{edu.institution} ({edu.startDate} – {edu.endDate})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications && certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 border-b border-slate-300 pb-1 mb-2">
                Board & Credentials
              </h2>
              <div className="space-y-1.5 text-xs">
                {certifications.map((c) => (
                  <div key={c.id}>
                    <div className="font-semibold text-slate-800">{c.name}</div>
                    <div className="text-[10px] text-slate-500">{c.issuer}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
