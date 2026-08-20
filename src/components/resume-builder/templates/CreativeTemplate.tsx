import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Mail, Phone, MapPin, Linkedin, Github, Globe, Sparkles } from 'lucide-react';

interface Props {
  data: ResumeData;
}

export const CreativeTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, languages, style } = data;
  const accent = style.accentColor || '#7c3aed';

  return (
    <div className="w-full bg-white text-slate-800 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-sans">
      {/* Creative Header */}
      <div className="relative overflow-hidden rounded-2xl p-6 mb-6" style={{ background: `linear-gradient(135deg, ${accent}15, ${accent}05)` }}>
        <div className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-2" style={{ backgroundColor: `${accent}20`, color: accent }}>
              <Sparkles className="w-3 h-3" /> Creative Portfolio Resume
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {personal.fullName || 'Your Name'}
            </h1>
            <p className="text-base font-semibold text-slate-600 mt-0.5">{personal.jobTitle || 'Creative Technologist'}</p>
          </div>

          {personal.photoUrl && style.showPhoto && (
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="w-20 h-20 rounded-2xl object-cover border-2 shadow-md"
              style={{ borderColor: accent }}
            />
          )}
        </div>

        {/* Contact info badges */}
        <div className="flex flex-wrap gap-2 text-xs text-slate-700 mt-4">
          {personal.email && (
            <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 flex items-center gap-1.5 shadow-2xs">
              <Mail className="w-3 h-3" style={{ color: accent }} /> {personal.email}
            </span>
          )}
          {personal.phone && (
            <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 flex items-center gap-1.5 shadow-2xs">
              <Phone className="w-3 h-3" style={{ color: accent }} /> {personal.phone}
            </span>
          )}
          {personal.location && (
            <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 flex items-center gap-1.5 shadow-2xs">
              <MapPin className="w-3 h-3" style={{ color: accent }} /> {personal.location}
            </span>
          )}
          {personal.linkedin && (
            <span className="px-2.5 py-1 rounded-lg bg-white/80 border border-slate-200 flex items-center gap-1.5 shadow-2xs">
              <Linkedin className="w-3 h-3" style={{ color: accent }} /> {personal.linkedin}
            </span>
          )}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column (7 cols) */}
        <div className="col-span-7 space-y-6">
          {summary && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                About Me
              </h2>
              <p className="text-xs text-slate-700 leading-relaxed text-justify">{summary}</p>
            </div>
          )}

          {experience && experience.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                Experience
              </h2>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative pl-3.5 border-l-2" style={{ borderColor: accent }}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">{exp.position}</h3>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{ backgroundColor: `${accent}15`, color: accent }}>
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-600">{exp.company}</div>
                    {exp.bulletPoints && (
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc ml-3.5">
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

          {projects && projects.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-3 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                Highlighted Projects
              </h2>
              <div className="space-y-3">
                {projects.map((proj) => (
                  <div key={proj.id} className="p-3 rounded-xl border border-slate-200 bg-slate-50/50">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">{proj.title}</h3>
                    </div>
                    {proj.description && <p className="text-[11px] text-slate-600 mt-1">{proj.description}</p>}
                    {proj.techStack && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {proj.techStack.map((tech, i) => (
                          <span key={i} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white border border-slate-200 text-slate-700">
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column (5 cols) */}
        <div className="col-span-5 space-y-6">
          {skills && skills.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                Creative & Tech Skills
              </h2>
              <div className="space-y-3">
                {skills.map((cat) => (
                  <div key={cat.id}>
                    <div className="text-[11px] font-bold text-slate-700 mb-1">{cat.name}</div>
                    <div className="flex flex-wrap gap-1.5">
                      {cat.skills.map((s, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-md font-semibold text-white shadow-2xs"
                          style={{ backgroundColor: accent }}
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {education && education.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2.5 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                Education
              </h2>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div key={edu.id} className="p-2.5 rounded-xl border border-slate-100 bg-slate-50 text-xs">
                    <div className="font-bold text-slate-900">{edu.degree}</div>
                    <div className="text-slate-600">{edu.institution}</div>
                    <div className="text-[10px] text-slate-500 mt-1">{edu.startDate} – {edu.endDate}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications && certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-sm" style={{ backgroundColor: accent }} />
                Certifications
              </h2>
              <div className="space-y-1.5 text-xs">
                {certifications.map((c) => (
                  <div key={c.id} className="text-slate-800">
                    <div className="font-semibold">{c.name}</div>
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
