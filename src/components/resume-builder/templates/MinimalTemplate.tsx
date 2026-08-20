import React from 'react';
import { ResumeData } from '../../../types/resume';

interface Props {
  data: ResumeData;
}

export const MinimalTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, languages, style } = data;
  const accent = style.accentColor || '#334155';

  return (
    <div className="w-full bg-white text-slate-800 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-sans">
      {/* Header */}
      <div className="text-center pb-5 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
          {personal.fullName || 'Your Name'}
        </h1>
        <p className="text-xs tracking-widest text-slate-500 uppercase mt-1">
          {personal.jobTitle || 'Professional Title'}
        </p>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[11px] text-slate-600 mt-2.5">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>• {personal.phone}</span>}
          {personal.location && <span>• {personal.location}</span>}
          {personal.linkedin && <span>• {personal.linkedin}</span>}
          {personal.github && <span>• {personal.github}</span>}
          {personal.portfolio && <span>• {personal.portfolio}</span>}
        </div>
      </div>

      {/* Summary */}
      {summary && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-2">
            Profile
          </h2>
          <p className="text-xs leading-relaxed text-slate-700 text-justify">{summary}</p>
        </div>
      )}

      {/* Experience */}
      {experience && experience.length > 0 && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-3">
            Experience
          </h2>
          <div className="space-y-3.5">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline">
                  <div className="text-xs font-bold text-slate-900">
                    {exp.position} — <span className="font-normal text-slate-600">{exp.company}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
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

      {/* Projects */}
      {projects && projects.length > 0 && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-3">
            Projects
          </h2>
          <div className="space-y-3">
            {projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex justify-between items-baseline">
                  <div className="text-xs font-bold text-slate-900">
                    {proj.title}{' '}
                    {proj.techStack && (
                      <span className="text-[10px] font-normal text-slate-500">
                        ({proj.techStack.join(', ')})
                      </span>
                    )}
                  </div>
                </div>
                {proj.description && <p className="text-[11px] text-slate-600 mt-0.5">{proj.description}</p>}
                {proj.bulletPoints && (
                  <ul className="mt-1 space-y-0.5 text-xs text-slate-700 list-disc ml-4">
                    {proj.bulletPoints.map((bp, i) => (
                      <li key={i} className="text-[11px] leading-snug">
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

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-3">
            Education
          </h2>
          <div className="space-y-2.5">
            {education.map((edu) => (
              <div key={edu.id} className="flex justify-between items-baseline">
                <div>
                  <div className="text-xs font-bold text-slate-900">{edu.degree}</div>
                  <div className="text-[11px] text-slate-600">{edu.institution}</div>
                </div>
                <div className="text-[10px] text-slate-500">
                  {edu.startDate} – {edu.endDate} {edu.gpa && `| GPA: ${edu.gpa}`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Skills */}
      {skills && skills.length > 0 && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-2">
            Skills
          </h2>
          <div className="space-y-1.5 text-xs">
            {skills.map((cat) => (
              <div key={cat.id} className="flex gap-2">
                <span className="font-semibold text-slate-800 shrink-0 w-32">{cat.name}:</span>
                <span className="text-slate-600">{cat.skills.join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications & Achievements */}
      {certifications && certifications.length > 0 && (
        <div className="mt-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-slate-900 border-b border-slate-200 pb-1 mb-2">
            Certifications
          </h2>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {certifications.map((c) => (
              <div key={c.id}>
                <span className="font-semibold text-slate-800">{c.name}</span>{' '}
                <span className="text-slate-500">({c.issuer}, {c.issueDate})</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
