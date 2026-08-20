import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Mail, Phone, MapPin, Linkedin, Github, GraduationCap, Award } from 'lucide-react';

interface Props {
  data: ResumeData;
}

export const StudentTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, education, projects, internships, experience, skills, certifications, achievements, extracurricular, style } = data;
  const accent = style.accentColor || '#0284c7';

  return (
    <div className="w-full bg-white text-slate-800 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-sans">
      {/* Header */}
      <div className="border-b-2 pb-5" style={{ borderColor: accent }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {personal.fullName || 'Student Name'}
            </h1>
            <p className="text-sm font-semibold text-slate-600 mt-0.5">
              {personal.jobTitle || 'Computer Science & Engineering Student'}
            </p>
          </div>
          {personal.photoUrl && style.showPhoto && (
            <img
              src={personal.photoUrl}
              alt={personal.fullName}
              className="w-16 h-16 rounded-xl object-cover border-2 shadow-xs"
              style={{ borderColor: accent }}
            />
          )}
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 mt-3">
          {personal.email && <span>{personal.email}</span>}
          {personal.phone && <span>• {personal.phone}</span>}
          {personal.location && <span>• {personal.location}</span>}
          {personal.linkedin && <span>• {personal.linkedin}</span>}
          {personal.github && <span>• {personal.github}</span>}
        </div>
      </div>

      <div className="space-y-4 mt-5">
        {/* Education (Top priority for students) */}
        {education && education.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-white px-2.5 py-1 rounded mb-2 inline-flex items-center gap-1.5" style={{ backgroundColor: accent }}>
              <GraduationCap className="w-3.5 h-3.5" /> Education & Academic Background
            </h2>
            <div className="space-y-2.5">
              {education.map((edu) => (
                <div key={edu.id} className="border-l-2 pl-3 border-slate-200">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900">{edu.degree}</h3>
                    <span className="text-[10px] font-semibold text-slate-500">{edu.startDate} – {edu.endDate}</span>
                  </div>
                  <div className="text-xs text-slate-700 font-medium">{edu.institution} {edu.gpa && `| GPA: ${edu.gpa}`}</div>
                  {edu.highlights && edu.highlights.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc ml-4">
                      {edu.highlights.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Technical Skills */}
        {skills && skills.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2">
              Technical Skills & Competencies
            </h2>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {skills.map((cat) => (
                <div key={cat.id}>
                  <strong className="text-slate-900">{cat.name}: </strong>
                  <span className="text-slate-600">{cat.skills.join(', ')}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Projects */}
        {projects && projects.length > 0 && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Academic & Personal Projects
            </h2>
            <div className="space-y-3">
              {projects.map((proj) => (
                <div key={proj.id}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900">
                      {proj.title}{' '}
                      {proj.techStack && (
                        <span className="font-normal text-[10px] text-slate-500">
                          | {proj.techStack.join(', ')}
                        </span>
                      )}
                    </h3>
                  </div>
                  {proj.description && <p className="text-[11px] text-slate-600 mt-0.5">{proj.description}</p>}
                  {proj.bulletPoints && (
                    <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc ml-4">
                      {proj.bulletPoints.map((bp, i) => (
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

        {/* Internships or Experience */}
        {((internships && internships.length > 0) || (experience && experience.length > 0)) && (
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-2.5">
              Internships & Practical Experience
            </h2>
            <div className="space-y-3">
              {[...(internships || []), ...(experience || [])].map((item: any) => (
                <div key={item.id}>
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-bold text-slate-900">{item.role || item.position}</h3>
                    <span className="text-[10px] text-slate-500">{item.startDate} – {item.endDate}</span>
                  </div>
                  <div className="text-xs text-slate-600 font-medium">{item.company}</div>
                  {item.bulletPoints && (
                    <ul className="mt-1 space-y-0.5 text-xs text-slate-600 list-disc ml-4">
                      {item.bulletPoints.map((bp: string, i: number) => (
                        <li key={i} className="leading-snug">{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Certifications & Achievements */}
        <div className="grid grid-cols-2 gap-4">
          {certifications && certifications.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5">
                Certifications
              </h2>
              <div className="space-y-1 text-xs">
                {certifications.map((c) => (
                  <div key={c.id}>
                    <div className="font-semibold text-slate-800">{c.name}</div>
                    <div className="text-[10px] text-slate-500">{c.issuer} ({c.issueDate})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {achievements && achievements.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 border-b border-slate-200 pb-1 mb-1.5">
                Honors & Achievements
              </h2>
              <div className="space-y-1 text-xs">
                {achievements.map((a) => (
                  <div key={a.id}>
                    <div className="font-semibold text-slate-800">{a.title}</div>
                    <p className="text-[10px] text-slate-600">{a.description}</p>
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
