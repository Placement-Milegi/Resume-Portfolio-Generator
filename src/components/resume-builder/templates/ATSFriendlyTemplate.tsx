import React from 'react';
import { ResumeData } from '../../../types/resume';

interface Props {
  data: ResumeData;
}

export const ATSFriendlyTemplate: React.FC<Props> = ({ data }) => {
  const { personal, summary, experience, education, projects, skills, certifications, achievements, languages } = data;

  return (
    <div className="w-full bg-white text-black p-8 shadow-sm print:shadow-none print:p-6 min-h-[297mm] font-sans leading-normal">
      {/* ATS Header */}
      <div className="text-center pb-3">
        <h1 className="text-xl font-bold tracking-tight uppercase text-black">
          {personal.fullName || 'YOUR NAME'}
        </h1>
        <div className="text-[11px] text-black mt-1">
          {personal.location && <span>{personal.location} | </span>}
          {personal.phone && <span>{personal.phone} | </span>}
          {personal.email && <span>{personal.email}</span>}
          {personal.linkedin && <span> | {personal.linkedin}</span>}
          {personal.github && <span> | {personal.github}</span>}
        </div>
      </div>

      {/* Professional Summary */}
      {summary && (
        <div className="mt-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">
            PROFESSIONAL SUMMARY
          </h2>
          <p className="text-xs text-black leading-relaxed">{summary}</p>
        </div>
      )}

      {/* Technical Skills */}
      {skills && skills.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">
            TECHNICAL SKILLS
          </h2>
          <div className="space-y-1 text-xs">
            {skills.map((cat) => (
              <div key={cat.id}>
                <strong>{cat.name}:</strong> {cat.skills.join(', ')}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Work Experience */}
      {experience && experience.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">
            PROFESSIONAL EXPERIENCE
          </h2>
          <div className="space-y-3">
            {experience.map((exp) => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline text-xs font-bold">
                  <span>{exp.company}</span>
                  <span>{exp.location}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs italic">
                  <span>{exp.position}</span>
                  <span>
                    {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                  </span>
                </div>
                {exp.bulletPoints && exp.bulletPoints.length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-xs list-disc ml-5">
                    {exp.bulletPoints.map((bp, i) => (
                      <li key={i}>{bp}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key Projects */}
      {projects && projects.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2">
            PROJECTS
          </h2>
          <div className="space-y-2.5">
            {projects.map((proj) => (
              <div key={proj.id}>
                <div className="flex justify-between items-baseline text-xs font-bold">
                  <span>
                    {proj.title}{' '}
                    {proj.techStack && (
                      <span className="font-normal italic">| {proj.techStack.join(', ')}</span>
                    )}
                  </span>
                  {proj.link && <span className="font-normal text-[10px]">{proj.link}</span>}
                </div>
                {proj.description && <p className="text-xs mt-0.5">{proj.description}</p>}
                {proj.bulletPoints && proj.bulletPoints.length > 0 && (
                  <ul className="mt-0.5 space-y-0.5 text-xs list-disc ml-5">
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

      {/* Education */}
      {education && education.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">
            EDUCATION
          </h2>
          <div className="space-y-2">
            {education.map((edu) => (
              <div key={edu.id}>
                <div className="flex justify-between items-baseline text-xs font-bold">
                  <span>{edu.institution}</span>
                  <span>{edu.location}</span>
                </div>
                <div className="flex justify-between items-baseline text-xs italic">
                  <span>{edu.degree}</span>
                  <span>
                    {edu.startDate} – {edu.endDate} {edu.gpa && `| GPA: ${edu.gpa}`}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Certifications */}
      {certifications && certifications.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">
            CERTIFICATIONS
          </h2>
          <div className="space-y-1 text-xs">
            {certifications.map((c) => (
              <div key={c.id}>
                <strong>{c.name}</strong> – {c.issuer} ({c.issueDate})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Languages */}
      {languages && languages.length > 0 && (
        <div className="mt-3.5">
          <h2 className="text-xs font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-1.5">
            LANGUAGES
          </h2>
          <div className="text-xs">
            {languages.map((l) => `${l.language} (${l.proficiency})`).join(' | ')}
          </div>
        </div>
      )}
    </div>
  );
};
