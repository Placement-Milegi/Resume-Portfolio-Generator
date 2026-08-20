import React, { useState } from 'react';
import { PortfolioData } from '../../../types/portfolio';
import { Github, Linkedin, Mail, ExternalLink, Download, ArrowUpRight } from 'lucide-react';

interface Props {
  data: PortfolioData;
}

export const MinimalLightPortfolio: React.FC<Props> = ({ data }) => {
  const { hero, about, skills, projects, experience, education, certifications, contact, customization } = data;
  const accent = customization.accentColor || '#2563eb';

  return (
    <div className="w-full bg-slate-50 text-slate-900 font-sans min-h-screen">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-slate-200 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="font-bold tracking-tight text-slate-900 text-lg">{hero.name}</div>
          <nav className="flex items-center gap-5 text-xs font-semibold text-slate-600">
            <a href="#about" className="hover:text-black">About</a>
            <a href="#projects" className="hover:text-black">Work</a>
            <a href="#experience" className="hover:text-black">Experience</a>
            <a href="#contact" className="hover:text-black">Contact</a>
          </nav>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-16 space-y-20">
        {/* Hero */}
        <section id="hero" className="space-y-6">
          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-widest text-slate-400">Software Engineer & Designer</div>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-950">
              {hero.tagline || hero.name}
            </h1>
          </div>
          <p className="text-lg text-slate-600 max-w-2xl leading-relaxed">{hero.bio || hero.subheadline}</p>

          <div className="flex items-center gap-4 pt-2">
            <a
              href="#projects"
              className="px-5 py-2.5 rounded-full text-xs font-bold text-white shadow-sm"
              style={{ backgroundColor: accent }}
            >
              View Selected Work
            </a>
            {hero.resumeDownloadUrl && (
              <a
                href={hero.resumeDownloadUrl}
                className="px-5 py-2.5 rounded-full text-xs font-bold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Resume
              </a>
            )}
          </div>
        </section>

        {/* Selected Work */}
        <section id="projects" className="space-y-8">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Selected Work</h2>
          </div>

          <div className="space-y-8">
            {projects.map((proj) => (
              <div key={proj.id} className="p-6 rounded-2xl bg-white border border-slate-200/80 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-baseline">
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                    {proj.title}
                    {proj.liveUrl && (
                      <a href={proj.liveUrl} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-900">
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                    )}
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">{proj.category}</span>
                </div>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{proj.description}</p>
                {proj.techStack && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {proj.techStack.map((tech, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Experience */}
        <section id="experience" className="space-y-6">
          <div className="border-b border-slate-200 pb-3">
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Experience</h2>
          </div>
          <div className="space-y-6">
            {experience.map((exp) => (
              <div key={exp.id} className="flex flex-col sm:flex-row justify-between gap-2">
                <div className="sm:w-1/3 text-xs text-slate-500 font-medium">{exp.period}</div>
                <div className="sm:w-2/3 space-y-1">
                  <div className="text-sm font-bold text-slate-900">{exp.role} — <span className="font-normal text-slate-600">{exp.company}</span></div>
                  <p className="text-xs text-slate-600 leading-relaxed">{exp.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Contact */}
        <section id="contact" className="p-8 rounded-3xl bg-white border border-slate-200 space-y-4 text-center">
          <h2 className="text-2xl font-bold text-slate-900">Let’s connect</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">{contact.subheading}</p>
          <div className="flex justify-center gap-3 pt-2">
            {contact.socials.github && (
              <a href={contact.socials.github} className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors">
                <Github className="w-4 h-4" />
              </a>
            )}
            {contact.socials.linkedin && (
              <a href={contact.socials.linkedin} className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {contact.socials.email && (
              <a href={contact.socials.email} className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors">
                <Mail className="w-4 h-4" />
              </a>
            )}
          </div>
        </section>

        <footer className="text-center text-xs text-slate-400 py-6">
          © {new Date().getFullYear()} {hero.name}. All rights reserved.
        </footer>
      </div>
    </div>
  );
};
