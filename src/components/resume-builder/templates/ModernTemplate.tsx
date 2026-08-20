import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Mail, Phone, MapPin, Globe, Linkedin, Github, ExternalLink } from 'lucide-react';

interface Props {
  data: ResumeData;
}

export const ModernTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, languages, style } = data;
  const accent = style.accentColor || '#2563eb';

  return (
    <div className="w-full bg-white text-slate-800 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm]">
      {/* Header */}
      <div className="flex items-center justify-between border-b pb-6" style={{ borderColor: `${accent}30` }}>
        <div className="flex-1">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900" style={{ color: accent }}>
            {personal.fullName || 'Your Name'}
          </h1>
          <p className="text-lg font-medium text-slate-600 mt-1">{personal.jobTitle || 'Professional Title'}</p>
        </div>

        {personal.photoUrl && style.showPhoto && (
          <img
            src={personal.photoUrl}
            alt={personal.fullName}
            className="w-20 h-20 rounded-xl object-cover border-2 shadow-sm"
            style={{ borderColor: accent }}
          />
        )}
      </div>

      {/* Contact Bar */}
      <div className="flex flex-wrap gap-y-2 gap-x-4 text-xs text-slate-600 mt-3 pb-4 border-b border-slate-100">
        {personal.email && (
          <div className="flex items-center gap-1.5">
            <Mail className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.email}</span>
          </div>
        )}
        {personal.phone && (
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.phone}</span>
          </div>
        )}
        {personal.location && (
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.location}</span>
          </div>
        )}
        {personal.linkedin && (
          <div className="flex items-center gap-1.5">
            <Linkedin className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.linkedin}</span>
          </div>
        )}
        {personal.github && (
          <div className="flex items-center gap-1.5">
            <Github className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.github}</span>
          </div>
        )}
        {personal.website && (
          <div className="flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" style={{ color: accent }} />
            <span>{personal.website}</span>
          </div>
        )}
      </div>

      {/* 2 Column Body */}
      <div className="grid grid-cols-12 gap-6 mt-6">
        {/* Main Column (8 cols) */}
        <div className="col-span-8 space-y-6">
          {/* Summary */}
          {summary && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Professional Summary
              </h2>
              <p className="text-xs leading-relaxed text-slate-700 text-justify">{summary}</p>
            </div>
          )}

          {/* Experience */}
          {experience && experience.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Work Experience
              </h2>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="relative pl-3 border-l-2" style={{ borderColor: `${accent}40` }}>
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-slate-900">{exp.position}</h3>
                      <span className="text-[10px] font-semibold text-slate-500">
                        {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-slate-700">
                      {exp.company} {exp.location && `• ${exp.location}`}
                    </div>
                    {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600 list-disc list-outside ml-3.5">
                        {exp.bulletPoints.map((bp, idx) => (
                          <li key={idx} className="leading-snug">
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
              <h2 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Featured Projects
              </h2>
              <div className="space-y-3.5">
                {projects.map((proj) => (
                  <div key={proj.id} className="bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                    <div className="flex justify-between items-center">
                      <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1">
                        {proj.title}
                        {proj.link && <ExternalLink className="w-2.5 h-2.5 text-slate-400" />}
                      </h3>
                      {proj.techStack && (
                        <div className="flex flex-wrap gap-1">
                          {proj.techStack.slice(0, 4).map((tech, i) => (
                            <span
                              key={i}
                              className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-white text-slate-700 border border-slate-200"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    {proj.description && <p className="text-[11px] text-slate-600 mt-1">{proj.description}</p>}
                    {proj.bulletPoints && proj.bulletPoints.length > 0 && (
                      <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc list-outside ml-3.5">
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
        </div>

        {/* Sidebar Column (4 cols) */}
        <div className="col-span-4 space-y-6">
          {/* Skills */}
          {skills && skills.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Skills & Tech
              </h2>
              <div className="space-y-2.5">
                {skills.map((cat) => (
                  <div key={cat.id}>
                    <div className="text-[11px] font-semibold text-slate-700 mb-1">{cat.name}</div>
                    <div className="flex flex-wrap gap-1">
                      {cat.skills.map((s, i) => (
                        <span
                          key={i}
                          className="text-[10px] px-2 py-0.5 rounded-full font-medium"
                          style={{ backgroundColor: `${accent}15`, color: accent }}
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

          {/* Education */}
          {education && education.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Education
              </h2>
              <div className="space-y-3">
                {education.map((edu) => (
                  <div key={edu.id} className="text-xs">
                    <div className="font-bold text-slate-900 leading-tight">{edu.degree}</div>
                    <div className="text-slate-600 font-medium">{edu.institution}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      {edu.startDate} – {edu.endDate} {edu.gpa && `| GPA: ${edu.gpa}`}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications */}
          {certifications && certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Certifications
              </h2>
              <div className="space-y-2">
                {certifications.map((cert) => (
                  <div key={cert.id} className="text-xs">
                    <div className="font-semibold text-slate-800 leading-tight">{cert.name}</div>
                    <div className="text-[10px] text-slate-500">
                      {cert.issuer} • {cert.issueDate}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Achievements */}
          {achievements && achievements.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Achievements
              </h2>
              <div className="space-y-2">
                {achievements.map((ach) => (
                  <div key={ach.id} className="text-xs">
                    <div className="font-semibold text-slate-800">{ach.title}</div>
                    <p className="text-[10px] text-slate-600 leading-tight mt-0.5">{ach.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages */}
          {languages && languages.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider mb-2 flex items-center gap-2" style={{ color: accent }}>
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent }} />
                Languages
              </h2>
              <div className="flex flex-wrap gap-2 text-xs text-slate-700">
                {languages.map((l) => (
                  <span key={l.id} className="text-[11px]">
                    <strong className="font-semibold">{l.language}</strong> ({l.proficiency})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
