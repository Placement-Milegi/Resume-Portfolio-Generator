import React, { useState } from 'react';
import { PortfolioData } from '../../../types/portfolio';
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Code2,
  Briefcase,
  GraduationCap,
  Award,
  Send,
  Download,
  Terminal,
  Sparkles,
} from 'lucide-react';

interface Props {
  data: PortfolioData;
  isStandalone?: boolean;
}

export const ModernDarkPortfolio: React.FC<Props> = ({ data, isStandalone = false }) => {
  const { hero, about, skills, projects, experience, education, certifications, contact, customization } = data;
  const accent = customization.accentColor || '#0e8ce9';

  const [filterCategory, setFilterCategory] = useState<string>('All');
  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });

  const categories = ['All', ...Array.from(new Set(projects.map((p) => p.category)))];
  const filteredProjects = filterCategory === 'All' ? projects : projects.filter((p) => p.category === filterCategory);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 5000);
    setFormData({ name: '', email: '', message: '' });
  };

  return (
    <div className="w-full bg-slate-950 text-slate-100 font-sans min-h-screen selection:bg-brand-500 selection:text-white">
      {/* Background Glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div
          className="absolute -top-40 -left-40 w-96 h-96 rounded-full blur-3xl opacity-20"
          style={{ backgroundColor: accent }}
        />
        <div
          className="absolute top-1/2 -right-40 w-96 h-96 rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: '#8b5cf6' }}
        />
      </div>

      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-950/80 border-b border-slate-800/80 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <a href="#hero" className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span className="w-3 h-3 rounded-full animate-pulse" style={{ backgroundColor: accent }} />
            {hero.name}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-slate-300">
            <a href="#about" className="hover:text-white transition-colors">About</a>
            <a href="#skills" className="hover:text-white transition-colors">Skills</a>
            <a href="#projects" className="hover:text-white transition-colors">Projects</a>
            <a href="#experience" className="hover:text-white transition-colors">Experience</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </nav>

          <a
            href={hero.primaryCtaLink || '#contact'}
            className="text-xs font-semibold px-4 py-2 rounded-xl text-white shadow-glow transition-all hover:scale-105"
            style={{ backgroundColor: accent }}
          >
            {hero.primaryCtaText || 'Get in Touch'}
          </a>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 py-12 space-y-24">
        {/* Hero Section */}
        <section id="hero" className="pt-8 pb-12 flex flex-col md:flex-row items-center gap-10">
          <div className="flex-1 space-y-5">
            {hero.statusBadge && (
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-800 text-slate-300">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                {hero.statusBadge}
              </div>
            )}

            <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Hi, I’m <span style={{ color: accent }}>{hero.name}</span>
            </h1>

            <p className="text-xl sm:text-2xl font-semibold text-slate-300">{hero.tagline}</p>
            <p className="text-slate-400 text-base max-w-xl leading-relaxed">{hero.bio || hero.subheadline}</p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href={hero.primaryCtaLink || '#projects'}
                className="px-6 py-3 rounded-xl font-bold text-sm text-white shadow-glow transition-transform hover:-translate-y-0.5"
                style={{ backgroundColor: accent }}
              >
                {hero.primaryCtaText || 'Explore Projects'}
              </a>

              {hero.resumeDownloadUrl && (
                <a
                  href={hero.resumeDownloadUrl}
                  className="px-6 py-3 rounded-xl font-bold text-sm bg-slate-900 border border-slate-800 text-slate-200 hover:bg-slate-850 flex items-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" /> Download Resume
                </a>
              )}
            </div>
          </div>

          {hero.avatarUrl && (
            <div className="relative">
              <div
                className="absolute inset-0 rounded-3xl blur-2xl opacity-40 -z-10"
                style={{ backgroundColor: accent }}
              />
              <img
                src={hero.avatarUrl}
                alt={hero.name}
                className="w-64 h-64 sm:w-80 sm:h-80 rounded-3xl object-cover border-2 border-slate-800 shadow-2xl"
              />
            </div>
          )}
        </section>

        {/* About & Stats */}
        <section id="about" className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold" style={{ color: accent }}>
              Get to Know Me
            </h2>
            <h3 className="text-3xl font-extrabold text-white">{about.title || 'About Me'}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-slate-900/60 p-8 rounded-3xl border border-slate-800">
            <div className="space-y-4 text-slate-300 text-sm sm:text-base leading-relaxed">
              {about.paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {about.stats.map((stat, i) => (
                <div key={i} className="p-5 rounded-2xl bg-slate-950/80 border border-slate-800/80 text-center">
                  <div className="text-3xl font-black text-white" style={{ color: accent }}>
                    {stat.value}
                  </div>
                  <div className="text-xs font-bold text-slate-300 mt-1">{stat.label}</div>
                  {stat.description && <div className="text-[11px] text-slate-500 mt-0.5">{stat.description}</div>}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section id="skills" className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold" style={{ color: accent }}>
              Expertise
            </h2>
            <h3 className="text-3xl font-extrabold text-white">Skills & Technologies</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {skills.map((cat, i) => (
              <div key={i} className="bg-slate-900/50 p-6 rounded-2xl border border-slate-800 space-y-4">
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4" style={{ color: accent }} />
                  {cat.category}
                </h4>
                <div className="space-y-3">
                  {cat.skills.map((s, idx) => (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold text-slate-300">
                        <span>{s.name}</span>
                        {s.level && <span className="text-slate-500">{s.level}%</span>}
                      </div>
                      {s.level && (
                        <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${s.level}%`, backgroundColor: accent }}
                          />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div>
              <h2 className="text-xs uppercase tracking-widest font-bold" style={{ color: accent }}>
                Portfolio
              </h2>
              <h3 className="text-3xl font-extrabold text-white">Featured Work</h3>
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-medium transition-all ${
                    filterCategory === cat
                      ? 'text-white shadow-md'
                      : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                  }`}
                  style={filterCategory === cat ? { backgroundColor: accent } : {}}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((proj) => (
              <div
                key={proj.id}
                className="group bg-slate-900/60 rounded-2xl border border-slate-800 overflow-hidden hover:border-slate-700 transition-all duration-300 flex flex-col"
              >
                {proj.imageUrl && (
                  <div className="h-44 overflow-hidden relative">
                    <img
                      src={proj.imageUrl}
                      alt={proj.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 text-[10px] font-bold px-2 py-1 rounded-md bg-slate-950/80 text-white backdrop-blur-xs">
                      {proj.category}
                    </div>
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h4 className="text-lg font-bold text-white group-hover:text-brand-400 transition-colors">
                      {proj.title}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">{proj.description || proj.tagline}</p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-1.5">
                      {proj.techStack.map((tech, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 pt-2 border-t border-slate-800">
                      {proj.liveUrl && (
                        <a
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold flex items-center gap-1 text-white hover:underline"
                          style={{ color: accent }}
                        >
                          <ExternalLink className="w-3.5 h-3.5" /> Live Demo
                        </a>
                      )}
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold flex items-center gap-1 text-slate-400 hover:text-white"
                        >
                          <Github className="w-3.5 h-3.5" /> GitHub
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Experience & Education */}
        <section id="experience" className="space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold" style={{ color: accent }}>
              Career Path
            </h2>
            <h3 className="text-3xl font-extrabold text-white">Experience & Education</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Experience */}
            <div className="space-y-4">
              <h4 className="text-lg font-bold text-white flex items-center gap-2">
                <Briefcase className="w-4 h-4" style={{ color: accent }} /> Work History
              </h4>
              <div className="space-y-4">
                {experience.map((exp) => (
                  <div key={exp.id} className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2">
                    <div className="flex justify-between items-baseline">
                      <h5 className="text-sm font-bold text-white">{exp.role}</h5>
                      <span className="text-xs text-slate-400">{exp.period}</span>
                    </div>
                    <div className="text-xs font-semibold text-brand-400" style={{ color: accent }}>{exp.company}</div>
                    <p className="text-xs text-slate-300 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Education & Certs */}
            <div className="space-y-6">
              <div className="space-y-4">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <GraduationCap className="w-4 h-4" style={{ color: accent }} /> Education
                </h4>
                {education.map((edu) => (
                  <div key={edu.id} className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-1">
                    <div className="flex justify-between items-baseline">
                      <h5 className="text-sm font-bold text-white">{edu.degree}</h5>
                      <span className="text-xs text-slate-400">{edu.period}</span>
                    </div>
                    <div className="text-xs text-slate-300">{edu.institution}</div>
                    {edu.details && <div className="text-xs text-slate-400">{edu.details}</div>}
                  </div>
                ))}
              </div>

              {certifications && certifications.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-lg font-bold text-white flex items-center gap-2">
                    <Award className="w-4 h-4" style={{ color: accent }} /> Certifications
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {certifications.map((c) => (
                      <div key={c.id} className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 text-xs">
                        <div className="font-bold text-white">{c.title}</div>
                        <div className="text-slate-400 text-[11px]">{c.issuer} ({c.date})</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Contact Form & Socials */}
        <section id="contact" className="space-y-8 pt-8 border-t border-slate-800">
          <div className="max-w-2xl mx-auto text-center space-y-2">
            <h2 className="text-xs uppercase tracking-widest font-bold" style={{ color: accent }}>
              Contact
            </h2>
            <h3 className="text-3xl font-extrabold text-white">{contact.heading || 'Get In Touch'}</h3>
            <p className="text-sm text-slate-400">{contact.subheading}</p>
          </div>

          <div className="max-w-xl mx-auto bg-slate-900/70 p-8 rounded-3xl border border-slate-800 space-y-6">
            {contactSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-center font-medium text-sm">
                Thank you! Your message has been sent successfully.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Jordan Lee"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="jordan@example.com"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Message</label>
                  <textarea
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Let's discuss a project..."
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white text-sm focus:outline-none focus:border-brand-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl font-bold text-sm text-white shadow-glow flex items-center justify-center gap-2 hover:opacity-95 transition-opacity"
                  style={{ backgroundColor: accent }}
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}

            {/* Social Links */}
            <div className="flex justify-center items-center gap-4 pt-4 border-t border-slate-800">
              {contact.socials.github && (
                <a href={contact.socials.github} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-slate-950 text-slate-400 hover:text-white hover:border-slate-700 border border-slate-800 transition-colors">
                  <Github className="w-4 h-4" />
                </a>
              )}
              {contact.socials.linkedin && (
                <a href={contact.socials.linkedin} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-slate-950 text-slate-400 hover:text-white hover:border-slate-700 border border-slate-800 transition-colors">
                  <Linkedin className="w-4 h-4" />
                </a>
              )}
              {contact.socials.email && (
                <a href={contact.socials.email} className="p-2.5 rounded-xl bg-slate-950 text-slate-400 hover:text-white hover:border-slate-700 border border-slate-800 transition-colors">
                  <Mail className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center text-xs text-slate-500 py-6 border-t border-slate-800/80">
          © {new Date().getFullYear()} {hero.name}. Built with NovaCV AI Portfolio Builder.
        </footer>
      </div>
    </div>
  );
};
