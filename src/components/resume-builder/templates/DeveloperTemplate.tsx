import React from 'react';
import { ResumeData } from '../../../types/resume';
import { Terminal, Github, Globe, Mail, Phone, MapPin, Code2 } from 'lucide-react';

interface Props {
  data: ResumeData;
}

export const DeveloperTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, style } = data;
  const accent = style.accentColor || '#059669';

  return (
    <div className="w-full bg-slate-900 text-slate-100 p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-mono text-xs">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between bg-slate-950 px-4 py-2 rounded-t-xl border border-slate-800">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
          <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
          <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
          <span className="text-[11px] text-slate-400 font-sans ml-2">resume.json — dev-environment</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] text-emerald-400">
          <Terminal className="w-3 h-3" /> zsh: active
        </div>
      </div>

      {/* Main Terminal Body */}
      <div className="bg-slate-950/80 p-6 rounded-b-xl border-x border-b border-slate-800 space-y-6">
        {/* Profile Command */}
        <div>
          <div className="text-slate-400 text-[11px]">
            <span className="text-emerald-400">$</span> cat /etc/developer-profile
          </div>
          <div className="mt-2 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white font-sans">
                {personal.fullName || 'Developer Name'}
              </h1>
              <p className="text-emerald-400 text-sm mt-0.5 font-mono">{personal.jobTitle || 'Software Engineer'}</p>
            </div>
            {personal.photoUrl && style.showPhoto && (
              <img
                src={personal.photoUrl}
                alt={personal.fullName}
                className="w-16 h-16 rounded-lg object-cover border border-emerald-500/50 shadow-glow"
              />
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-300 mt-3 pt-2 border-t border-slate-800/80">
            {personal.email && <span>email: {personal.email}</span>}
            {personal.phone && <span>tel: {personal.phone}</span>}
            {personal.location && <span>loc: {personal.location}</span>}
            {personal.github && <span>gh: {personal.github}</span>}
            {personal.linkedin && <span>li: {personal.linkedin}</span>}
          </div>
        </div>

        {/* Summary */}
        {summary && (
          <div>
            <div className="text-slate-400 text-[11px] mb-1.5">
              <span className="text-emerald-400">$</span> echo $SUMMARY
            </div>
            <p className="text-slate-300 leading-relaxed font-sans text-xs bg-slate-900/60 p-3 rounded-lg border border-slate-800">
              {summary}
            </p>
          </div>
        )}

        {/* Skills */}
        {skills && skills.length > 0 && (
          <div>
            <div className="text-slate-400 text-[11px] mb-2">
              <span className="text-emerald-400">$</span> inspect --tech-stack
            </div>
            <div className="grid grid-cols-2 gap-3">
              {skills.map((cat) => (
                <div key={cat.id} className="bg-slate-900/40 p-2.5 rounded-lg border border-slate-800">
                  <div className="text-emerald-400 font-bold text-[10px] uppercase mb-1">{cat.name}</div>
                  <div className="flex flex-wrap gap-1">
                    {cat.skills.map((s, i) => (
                      <span
                        key={i}
                        className="text-[9px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700 font-mono"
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

        {/* Experience */}
        {experience && experience.length > 0 && (
          <div>
            <div className="text-slate-400 text-[11px] mb-2">
              <span className="text-emerald-400">$</span> git log --work-history
            </div>
            <div className="space-y-3.5">
              {experience.map((exp) => (
                <div key={exp.id} className="border-l-2 border-emerald-500/50 pl-3">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-white text-xs">{exp.position}</span>
                    <span className="text-[10px] text-slate-400">
                      [{exp.startDate} -&gt; {exp.current ? 'HEAD' : exp.endDate}]
                    </span>
                  </div>
                  <div className="text-emerald-400 text-[11px]">{exp.company}</div>
                  {exp.bulletPoints && (
                    <ul className="mt-1 space-y-0.5 text-slate-300 font-sans text-xs list-disc ml-4">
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
            <div className="text-slate-400 text-[11px] mb-2">
              <span className="text-emerald-400">$</span> ls -la ./projects
            </div>
            <div className="space-y-2.5">
              {projects.map((proj) => (
                <div key={proj.id} className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                  <div className="flex justify-between items-baseline">
                    <span className="font-bold text-emerald-300 text-xs">{proj.title}</span>
                    {proj.techStack && (
                      <span className="text-[9px] text-slate-400">
                        {proj.techStack.join(' | ')}
                      </span>
                    )}
                  </div>
                  {proj.description && <p className="text-[11px] text-slate-300 font-sans mt-0.5">{proj.description}</p>}
                  {proj.bulletPoints && (
                    <ul className="mt-1 space-y-0.5 text-slate-400 font-sans text-[11px] list-disc ml-4">
                      {proj.bulletPoints.map((bp, i) => (
                        <li key={i}>{bp}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Education & Certs */}
        <div className="grid grid-cols-2 gap-4">
          {education && education.length > 0 && (
            <div>
              <div className="text-slate-400 text-[11px] mb-1">
                <span className="text-emerald-400">$</span> cat /etc/education
              </div>
              <div className="space-y-1.5">
                {education.map((edu) => (
                  <div key={edu.id} className="text-slate-300">
                    <div className="font-bold text-white">{edu.degree}</div>
                    <div className="text-[10px] text-slate-400">{edu.institution} ({edu.startDate} - {edu.endDate})</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {certifications && certifications.length > 0 && (
            <div>
              <div className="text-slate-400 text-[11px] mb-1">
                <span className="text-emerald-400">$</span> verify --certifications
              </div>
              <div className="space-y-1">
                {certifications.map((c) => (
                  <div key={c.id} className="text-slate-300 text-[11px]">
                    <span className="text-emerald-400">✔</span> {c.name}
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
