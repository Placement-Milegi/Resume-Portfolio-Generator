import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

interface Props {
  data: ResumeData;
}

export const ProfessionalTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, languages, style } = data;
  const accent = style.accentColor || '#1e3a8a';

  return (
    <div className="w-full bg-white text-slate-800 shadow-sm print:shadow-none min-h-[297mm] font-sans">
      {/* Full Width Top Banner */}
      <div className="p-8 text-white" style={{ backgroundColor: accent }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight uppercase text-white">
              {personal.fullName || 'Your Name'}
            </h1>
            <p className="text-sm font-light text-slate-200 tracking-wider uppercase mt-0.5">
              {personal.jobTitle || 'Executive Title'}
            </p>
          </div>
          {personal.photoUrl && style.showPhoto && (
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="w-16 h-16 rounded-full object-cover border-2 border-white/80 shadow-md"
            />
          )}
        </div>

        {/* Contact info inside banner */}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-200 mt-4 pt-3 border-t border-white/20">
          {personal.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-white/80" /> {personal.email}
            </span>
          )}
          {personal.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3 h-3 text-white/80" /> {personal.phone}
            </span>
          )}
          {personal.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3 text-white/80" /> {personal.location}
            </span>
          )}
          {personal.linkedin && (
            <span className="flex items-center gap-1">
              <Linkedin className="w-3 h-3 text-white/80" /> {personal.linkedin}
            </span>
          )}
          {personal.github && (
            <span className="flex items-center gap-1">
              <Github className="w-3 h-3 text-white/80" /> {personal.github}
            </span>
          )}
        </div>
      </div>

      {/* Content Body */}
      <div className="p-8 space-y-5">
        {/* Executive Summary */}
        {summary && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-2" style={{ borderColor: accent }}>
              Executive Summary
            </h2>
            <p className="text-xs leading-relaxed text-slate-700 text-justify">{summary}</p>
          </div>
        )}

        {/* Work Experience */}
        {experience && experience.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-3" style={{ borderColor: accent }}>
              Professional Experience
            </h2>
            <div className="space-y-4">
              {experience.map((exp) => (
                <div key={exp.id}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900">{exp.position}</h3>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-slate-700" style={{ color: accent }}>
                    {exp.company} {exp.location && `• ${exp.location}`}
                  </div>
                  {exp.bulletPoints && (
                    <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc ml-4">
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
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-3" style={{ borderColor: accent }}>
              Key Projects & Initiatives
            </h2>
            <div className="space-y-3">
              {projects.map((proj) => (
                <div key={proj.id} className="border-l-2 pl-3" style={{ borderColor: accent }}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                    {proj.techStack && (
                      <span className="text-[10px] text-slate-500 font-medium">
                        [{proj.techStack.join(', ')}]
                      </span>
                    )}
                  </div>
                  {proj.description && <p className="text-[11px] text-slate-600 mt-0.5">{proj.description}</p>}
                  {proj.bulletPoints && (
                    <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc ml-4">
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

        {/* 2 Column Bottom Grid: Skills & Education */}
        <div className="grid grid-cols-2 gap-6 pt-2">
          {/* Skills */}
          {skills && skills.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-2" style={{ borderColor: accent }}>
                Core Competencies
              </h2>
              <div className="space-y-1.5 text-xs">
                {skills.map((cat) => (
                  <div key={cat.id}>
                    <span className="font-bold text-slate-800">{cat.name}: </span>
                    <span className="text-slate-600">{cat.skills.join(', ')}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education & Certs */}
          <div>
            {education && education.length > 0 && (
              <div className="mb-4">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-2" style={{ borderColor: accent }}>
                  Education
                </h2>
                <div className="space-y-2 text-xs">
                  {education.map((edu) => (
                    <div key={edu.id}>
                      <div className="font-bold text-slate-900">{edu.degree}</div>
                      <div className="text-slate-600">{edu.institution}</div>
                      <div className="text-[10px] text-slate-500">{edu.startDate} – {edu.endDate}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {certifications && certifications.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 border-b-2 mb-2" style={{ borderColor: accent }}>
                  Certifications
                </h2>
                <div className="space-y-1 text-xs">
                  {certifications.map((c) => (
                    <div key={c.id}>
                      <span className="font-semibold text-slate-800">{c.name}</span>{' '}
                      <span className="text-slate-500 text-[10px]">({c.issuer})</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
