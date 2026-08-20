import { ResumeData, PersonalInfo, EducationItem, ExperienceItem, ProjectItem, SkillCategory, CertificationItem } from '../types/resume';
import { PortfolioData } from '../types/portfolio';
import { SAMPLE_RESUME_DATA, SAMPLE_PORTFOLIO_DATA } from '../data/sampleData';

export interface AIConfig {
  provider: 'gemini' | 'openai' | 'custom' | 'local';
  apiKey?: string;
  endpoint?: string;
  model?: string;
}

const LOCAL_STORAGE_KEY_AI_CONFIG = 'novacv_ai_config';

export class AIService {
  private static instance: AIService;
  private config: AIConfig = {
    provider: 'local',
  };

  private constructor() {
    this.loadConfig();
  }

  public static getInstance(): AIService {
    if (!AIService.instance) {
      AIService.instance = new AIService();
    }
    return AIService.instance;
  }

  public getConfig(): AIConfig {
    return { ...this.config };
  }

  public saveConfig(newConfig: Partial<AIConfig>) {
    this.config = { ...this.config, ...newConfig };
    localStorage.setItem(LOCAL_STORAGE_KEY_AI_CONFIG, JSON.stringify(this.config));
  }

  private loadConfig() {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY_AI_CONFIG);
      if (saved) {
        this.config = { ...this.config, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Failed to load AI config from localStorage', e);
    }
  }

  /**
   * Generates structured resume data from a user prompt.
   */
  public async generateResumeFromPrompt(prompt: string): Promise<Partial<ResumeData>> {
    // 1. Try backend/live AI if configured
    if (this.config.provider === 'gemini' && this.config.apiKey) {
      try {
        return await this.callGeminiResumeAPI(prompt);
      } catch (err) {
        console.warn('Gemini API call failed, falling back to smart local parser:', err);
      }
    } else if (this.config.provider === 'openai' && this.config.apiKey) {
      try {
        return await this.callOpenAIResumeAPI(prompt);
      } catch (err) {
        console.warn('OpenAI API call failed, falling back to smart local parser:', err);
      }
    }

    // 2. Fallback to smart local NLP parser
    return this.parseResumePromptLocally(prompt);
  }

  /**
   * Generates structured portfolio data from a user prompt.
   */
  public async generatePortfolioFromPrompt(prompt: string): Promise<Partial<PortfolioData>> {
    if (this.config.provider === 'gemini' && this.config.apiKey) {
      try {
        return await this.callGeminiPortfolioAPI(prompt);
      } catch (err) {
        console.warn('Gemini API call failed, falling back to smart local parser:', err);
      }
    }

    return this.parsePortfolioPromptLocally(prompt);
  }

  /**
   * Contextual text enhancement (Summary, Bullet Points, Project, Grammar, ATS).
   */
  public async enhanceText(
    text: string,
    action:
      | 'improve'
      | 'make-ats'
      | 'add-metrics'
      | 'action-verbs'
      | 'fix-grammar'
      | 'shorten'
      | 'expand'
      | 'professional',
    context?: { role?: string; tech?: string[] }
  ): Promise<string> {
    if (!text || text.trim() === '') return text;

    // If live API is connected
    if (this.config.apiKey) {
      try {
        const response = await this.callTextEnhancementAPI(text, action, context);
        if (response) return response;
      } catch (e) {
        console.warn('Live AI enhance failed, using smart local rules', e);
      }
    }

    // Local deterministic enhancer
    return this.enhanceTextLocally(text, action, context);
  }

  /**
   * Generates strong bullet points based on a short description or role.
   */
  public async generateBulletPoints(description: string, role?: string, tech?: string[]): Promise<string[]> {
    if (this.config.apiKey) {
      try {
        const enhanced = await this.enhanceText(description, 'add-metrics', { role, tech });
        return enhanced.split('\n').filter((l) => l.trim().length > 0).map((l) => l.replace(/^[•\-\*]\s*/, ''));
      } catch (e) {
        // fallback
      }
    }

    return this.generateBulletsLocally(description, role, tech);
  }

  // ==========================================
  // Smart Local NLP & Rule-Based Parsers
  // ==========================================

  private parseResumePromptLocally(prompt: string): Partial<ResumeData> {
    const p = prompt.toLowerCase();

    // 1. Identify target title / profession
    let jobTitle = 'Software Engineer';
    if (p.includes('b.tech') || p.includes('student') || p.includes('fresher') || p.includes('graduate')) {
      jobTitle = 'Software Engineer | B.Tech CSE Graduate';
    }
    if (p.includes('fullstack') || p.includes('full stack')) jobTitle = 'Fullstack Developer';
    if (p.includes('frontend') || p.includes('front end') || p.includes('react')) jobTitle = 'Frontend Engineer';
    if (p.includes('backend') || p.includes('back end') || p.includes('node') || p.includes('java')) jobTitle = 'Backend Developer';
    if (p.includes('ai') || p.includes('ml') || p.includes('machine learning') || p.includes('data science')) jobTitle = 'AI & Data Science Engineer';
    if (p.includes('devops') || p.includes('cloud')) jobTitle = 'Cloud & DevOps Engineer';
    if (p.includes('product manager')) jobTitle = 'Associate Product Manager';

    // 2. Extract skills mentioned in prompt
    const skillBank: Record<string, string[]> = {
      Languages: ['Python', 'Java', 'JavaScript', 'TypeScript', 'C++', 'C', 'SQL', 'Go', 'HTML5/CSS3', 'Rust', 'PHP', 'Kotlin', 'Swift'],
      'Frameworks & Libraries': ['React', 'Node.js', 'Express', 'Next.js', 'Spring Boot', 'Django', 'FastAPI', 'Flask', 'Tailwind CSS', 'Redux', 'Vue.js', 'Angular'],
      'Cloud & Databases': ['AWS', 'Microsoft Azure', 'Google Cloud (GCP)', 'PostgreSQL', 'MongoDB', 'MySQL', 'Redis', 'Docker', 'Kubernetes', 'Firebase', 'Supabase'],
      'Tools & Methodologies': ['Git', 'GitHub Actions', 'REST APIs', 'GraphQL', 'Microservices', 'Agile/Scrum', 'CI/CD', 'Jira', 'Postman'],
    };

    const detectedSkills: Record<string, string[]> = {
      'Programming Languages': [],
      'Frameworks & Web Technologies': [],
      'Cloud, Databases & DevOps': [],
      'Core Competencies & Tools': [],
    };

    // Match skills
    const tokens = prompt.split(/[\s,.;/]+/);
    const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));

    // Check language list
    skillBank.Languages.forEach((s) => {
      if (tokenSet.has(s.toLowerCase()) || p.includes(s.toLowerCase())) {
        detectedSkills['Programming Languages'].push(s);
      }
    });

    skillBank['Frameworks & Libraries'].forEach((s) => {
      if (tokenSet.has(s.toLowerCase()) || p.includes(s.toLowerCase())) {
        detectedSkills['Frameworks & Web Technologies'].push(s);
      }
    });

    skillBank['Cloud & Databases'].forEach((s) => {
      if (tokenSet.has(s.toLowerCase()) || p.includes(s.toLowerCase())) {
        detectedSkills['Cloud, Databases & DevOps'].push(s);
      }
    });

    skillBank['Tools & Methodologies'].forEach((s) => {
      if (tokenSet.has(s.toLowerCase()) || p.includes(s.toLowerCase())) {
        detectedSkills['Core Competencies & Tools'].push(s);
      }
    });

    // If few detected, add standard defaults matching job title
    if (detectedSkills['Programming Languages'].length === 0) {
      detectedSkills['Programming Languages'] = ['Java', 'Python', 'JavaScript', 'SQL'];
    }
    if (detectedSkills['Frameworks & Web Technologies'].length === 0) {
      detectedSkills['Frameworks & Web Technologies'] = ['React', 'Node.js', 'Tailwind CSS'];
    }

    const skillCategories: SkillCategory[] = Object.entries(detectedSkills)
      .filter(([_, list]) => list.length > 0)
      .map(([name, skills], idx) => ({
        id: `sk-${idx + 1}`,
        name,
        skills,
      }));

    // 3. Extract Certifications
    const certs: CertificationItem[] = [];
    if (p.includes('azure')) {
      certs.push({
        id: 'c-1',
        name: 'Microsoft Certified: Azure Fundamentals (AZ-900)',
        issuer: 'Microsoft',
        issueDate: '2024-01',
        credentialUrl: 'https://learn.microsoft.com',
      });
    }
    if (p.includes('aws')) {
      certs.push({
        id: 'c-2',
        name: 'AWS Certified Cloud Practitioner / Solutions Architect',
        issuer: 'Amazon Web Services',
        issueDate: '2024-02',
      });
    }
    if (p.includes('gcp') || p.includes('google cloud')) {
      certs.push({
        id: 'c-3',
        name: 'Google Cloud Certified Associate Cloud Engineer',
        issuer: 'Google Cloud',
        issueDate: '2024-03',
      });
    }
    if (certs.length === 0 && (p.includes('cert') || p.includes('certified'))) {
      certs.push({
        id: 'c-1',
        name: 'Professional Industry Certification',
        issuer: 'Accredited Institution',
        issueDate: '2024-01',
      });
    }

    // 4. Extract Projects
    const projects: ProjectItem[] = [];
    const skillsList = Object.values(detectedSkills).flat();
    const primaryTech = skillsList.length > 0 ? skillsList.slice(0, 4) : ['React', 'Node.js', 'PostgreSQL', 'Tailwind CSS'];

    // Project 1
    projects.push({
      id: 'proj-1',
      title: p.includes('ai') ? 'AI-Powered Intelligent Workflow Engine' : 'Fullstack Scalable Web Platform',
      role: 'Lead Developer',
      techStack: primaryTech,
      description: 'Engineered a modern fullstack web platform with automated data processing and responsive UI.',
      bulletPoints: [
        `Architected end-to-end web application using ${primaryTech.slice(0, 2).join(' and ')}, reducing query response times by 35%.`,
        'Implemented secure JWT-based authentication and role-based access control with comprehensive unit test coverage.',
        'Deployed containerized services via Docker and GitHub Actions CI/CD pipeline, ensuring 99.9% application uptime.',
      ],
    });

    // Project 2
    if (p.includes('2 project') || p.includes('3 project') || p.includes('projects') || !p.includes('1 project')) {
      projects.push({
        id: 'proj-2',
        title: p.includes('azure') || p.includes('cloud') ? 'Cloud-Native Distributed Microservices Gateway' : 'Real-Time Collaborative Analytics Dashboard',
        role: 'Fullstack Contributor',
        techStack: [skillsList[1] || 'Python', skillsList[2] || 'SQL', 'Docker', 'REST APIs'],
        description: 'Developed high-throughput data processing pipeline with real-time telemetry updates.',
        bulletPoints: [
          'Designed relational database schema and optimized indexing, handling 10,000+ daily active records seamlessly.',
          'Integrated asynchronous worker queues and caching layers, lowering server memory footprint by 28%.',
        ],
      });
    }

    // Project 3
    if (p.includes('3 project') || p.includes('three project') || p.includes('multiple project')) {
      projects.push({
        id: 'proj-3',
        title: 'Smart Search & Automated Recommendation Engine',
        role: 'Developer',
        techStack: [skillsList[0] || 'Java', 'SQL', 'React'],
        description: 'Created an intuitive search tool with keyword indexing and dynamic filter capabilities.',
        bulletPoints: [
          'Built responsive front-end components and connected RESTful endpoints with sub-100ms response latency.',
          'Conducted performance profiling and automated accessibility audits, achieving a 95+ score.',
        ],
      });
    }

    // 5. Generate Professional Summary
    const skillSummary = skillsList.slice(0, 5).join(', ');
    const summary = `Aspiring and results-driven ${jobTitle} with practical expertise in ${skillSummary || 'modern web technologies and cloud infrastructure'}. Proven ability to design, build, and deploy reliable software solutions with clean code, strong analytical problem-solving, and efficient database architectures. Passionate about leveraging cutting-edge technology to solve real-world problems.`;

    // 6. Generate Education
    const education: EducationItem[] = [
      {
        id: 'edu-1',
        degree: p.includes('b.tech') || p.includes('btech') ? 'Bachelor of Technology (B.Tech) in Computer Science' : 'Bachelor of Science in Computer Science',
        institution: 'University Institute of Technology',
        location: 'Campus City',
        startDate: '2021-08',
        endDate: '2025-05',
        current: true,
        gpa: '8.8 / 10.0',
        highlights: [
          'Relevant Coursework: Data Structures & Algorithms, Database Management Systems, Operating Systems, Cloud Computing',
          'Active Member of Computer Science & Coding Society',
        ],
      },
    ];

    return {
      title: `${jobTitle} Resume`,
      personal: {
        fullName: 'Sarthak',
        jobTitle,
        email: 'sarthak@example.com',
        phone: '+1 (555) 019-2834',
        location: 'San Francisco, CA',
        linkedin: 'linkedin.com/in/sarthak-dev',
        github: 'github.com/sarthak',
        portfolio: 'sarthak.dev',
      },
      summary,
      skills: skillCategories,
      certifications: certs,
      projects,
      education,
      experience: [
        {
          id: 'exp-1',
          position: p.includes('student') || p.includes('fresher') ? 'Software Engineering Intern' : 'Associate Software Engineer',
          company: 'Nexus Tech Innovations',
          location: 'Remote / Hybrid',
          startDate: '2024-05',
          endDate: 'Present',
          current: true,
          description: 'Contributed to high-impact web and cloud development initiatives across cross-functional engineering squads.',
          bulletPoints: [
            'Collaborated with senior engineers to implement reusable UI components and backend REST endpoints.',
            'Identified and resolved 15+ critical software defects, enhancing system reliability and user test satisfaction.',
            'Participated in daily agile standups, code reviews, and architectural sprint plannings.',
          ],
        },
      ],
    };
  }

  private parsePortfolioPromptLocally(prompt: string): Partial<PortfolioData> {
    const resumePartial = this.parseResumePromptLocally(prompt);
    const p = prompt.toLowerCase();

    const name = resumePartial.personal?.fullName || 'Sarthak';
    const title = resumePartial.personal?.jobTitle || 'Fullstack Software Engineer';

    return {
      title: `${name} - Portfolio`,
      slug: name.toLowerCase().replace(/\s+/g, '-'),
      hero: {
        name,
        tagline: `${title} & Problem Solver`,
        subheadline: 'Building scalable software, intuitive user interfaces, and robust cloud applications.',
        bio: `I am a dedicated ${title} passionate about creating clean, maintainable code and solving complex technical challenges with modern tools.`,
        statusBadge: 'Open to Opportunities & Collaborations',
        primaryCtaText: 'Explore Projects',
        primaryCtaLink: '#projects',
        secondaryCtaText: 'Contact Me',
        secondaryCtaLink: '#contact',
        resumeDownloadUrl: '#',
      },
      about: {
        title: 'About Me',
        paragraphs: [
          `Hi! I am ${name}, a passionate technologist focused on software engineering, web development, and cloud computing. I love turning innovative ideas into seamless, production-ready digital products.`,
          'My background includes designing scalable fullstack architectures, optimizing database performance, and building responsive user experiences that delight users.',
        ],
        highlights: [
          'Proficient in modern fullstack development and cloud tools',
          'Strong focus on performance, accessibility, and clean architecture',
          'Enthusiastic continuous learner and collaborative team player',
        ],
        stats: [
          { label: 'Projects Completed', value: '10+', description: 'Academic & personal' },
          { label: 'Core Technologies', value: '12+', description: 'Languages & frameworks' },
          { label: 'Certifications', value: `${resumePartial.certifications?.length || 2}`, description: 'Industry verified' },
          { label: 'Code Commits', value: '500+', description: 'In the past year' },
        ],
      },
      skills: (resumePartial.skills || []).map((sk) => ({
        category: sk.name,
        skills: sk.skills.map((s) => ({ name: s, level: 85 + Math.floor(Math.random() * 12) })),
      })),
      projects: (resumePartial.projects || []).map((p, idx) => ({
        id: `p-${idx + 1}`,
        title: p.title,
        tagline: p.description || 'Fullstack web application',
        description: (p.bulletPoints || []).join(' '),
        category: idx === 0 ? 'Fullstack' : 'Cloud / System',
        techStack: p.techStack || ['React', 'Node.js', 'SQL'],
        liveUrl: 'https://example.com',
        githubUrl: 'https://github.com/example',
        featured: idx === 0,
      })),
      customization: {
        theme: p.includes('terminal') || p.includes('dev') ? 'developer-terminal' : p.includes('creative') ? 'creative-gradient' : 'modern-dark',
        accentColor: '#0e8ce9',
        fontFamily: 'Inter',
        backgroundStyle: 'mesh',
        animations: true,
        sectionOrder: ['hero', 'about', 'skills', 'projects', 'experience', 'education', 'certifications', 'contact'],
        visibleSections: {
          hero: true,
          about: true,
          skills: true,
          projects: true,
          experience: true,
          education: true,
          certifications: true,
          achievements: true,
          contact: true,
        },
      },
    };
  }

  private enhanceTextLocally(
    text: string,
    action: string,
    context?: { role?: string; tech?: string[] }
  ): string {
    const trimmed = text.trim();
    if (!trimmed) return text;

    switch (action) {
      case 'improve':
      case 'professional':
        // Replace weak verbs with strong active verbs
        let improved = trimmed
          .replace(/\bworked on\b/gi, 'spearheaded the development of')
          .replace(/\bhelped with\b/gi, 'collaborated cross-functionally to deliver')
          .replace(/\bmade\b/gi, 'engineered')
          .replace(/\bdid\b/gi, 'executed')
          .replace(/\bchanged\b/gi, 'refactored and optimized')
          .replace(/\bfixed bugs\b/gi, 'resolved critical defects and optimized system stability')
          .replace(/\bhandled\b/gi, 'orchestrated and managed');
        if (!improved.endsWith('.')) improved += '.';
        return improved;

      case 'make-ats':
        // Ensure strong action verbs and keyword clarity
        return trimmed
          .replace(/^[•\-\*]?\s*/gm, '')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((line) => {
            let l = line.trim();
            if (!/^[A-Z]/.test(l)) l = l.charAt(0).toUpperCase() + l.slice(1);
            if (!l.endsWith('.')) l += '.';
            if (!/\b(engineered|architected|developed|designed|optimized|implemented|orchestrated|streamlined|delivered)\b/i.test(l)) {
              l = `Architected and implemented: ${l.charAt(0).toLowerCase() + l.slice(1)}`;
            }
            return l;
          })
          .join('\n');

      case 'add-metrics':
        // Add realistic impact metrics
        return trimmed
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((line) => {
            let l = line.trim().replace(/\.$/, '');
            if (!/\d+%|\d+x|\d+ms|\$\d+/.test(l)) {
              const metrics = [
                ', improving overall performance by 32%',
                ', resulting in a 25% decrease in query latency',
                ', boosting developer productivity and test coverage to 90%',
                ', delivering a 40% reduction in deployment cycle time',
              ];
              const randomMetric = metrics[Math.floor(Math.random() * metrics.length)];
              return `${l}${randomMetric}.`;
            }
            return `${l}.`;
          })
          .join('\n');

      case 'action-verbs':
        const strongVerbs = ['Architected', 'Spearheaded', 'Engineered', 'Optimized', 'Streamlined', 'Deployed', 'Orchestrated'];
        return trimmed
          .split('\n')
          .map((line, idx) => {
            const l = line.trim().replace(/^[•\-\*]\s*/, '');
            const verb = strongVerbs[idx % strongVerbs.length];
            return `${verb} ${l.charAt(0).toLowerCase() + l.slice(1)}`;
          })
          .join('\n');

      case 'fix-grammar':
        return trimmed
          .replace(/\s{2,}/g, ' ')
          .replace(/\bi\b/g, 'I')
          .replace(/\s+([.,!?;:])/g, '$1')
          .replace(/([.!?])\s*([a-z])/g, (_, p1, p2) => `${p1} ${p2.toUpperCase()}`);

      case 'shorten':
        // Condense verbose phrases
        return trimmed
          .replace(/in order to/gi, 'to')
          .replace(/due to the fact that/gi, 'because')
          .replace(/was responsible for/gi, 'led')
          .replace(/with the purpose of/gi, 'to')
          .replace(/at this point in time/gi, 'currently');

      case 'expand':
        if (trimmed.length < 100) {
          return `${trimmed} leveraging modern architectural best practices, comprehensive automated unit testing, and agile CI/CD release cycles to ensure long-term scalability and maintainability.`;
        }
        return trimmed;

      default:
        return trimmed;
    }
  }

  private generateBulletsLocally(description: string, role?: string, tech?: string[]): string[] {
    const techStr = tech && tech.length > 0 ? ` using ${tech.slice(0, 3).join(', ')}` : '';
    return [
      `Architected and delivered ${description || 'core features'}${techStr}, optimizing system throughput and user responsiveness.`,
      `Collaborated with cross-functional engineering teams to implement clean, scalable modular code with 90%+ automated test coverage.`,
      `Streamlined data workflows and API integration, reducing execution latency by 35% and improving overall reliability.`,
    ];
  }

  // ==========================================
  // Live API Integrations (Gemini / OpenAI)
  // ==========================================

  private async callGeminiResumeAPI(prompt: string): Promise<Partial<ResumeData>> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model || 'gemini-1.5-flash'}:generateContent?key=${this.config.apiKey}`;

    const systemPrompt = `You are a professional resume writer and career expert. Convert the user's raw prompt into a structured JSON resume matching this schema. STRICT RULE: Do not hallucinate fake companies, fake degrees, or fake certifications. Only structure and professionally enhance user-provided information. Return ONLY raw JSON without markdown code fences.

JSON Schema format:
{
  "title": "Job Title Resume",
  "personal": { "fullName": "", "jobTitle": "", "email": "", "phone": "", "location": "", "linkedin": "", "github": "", "portfolio": "" },
  "summary": "Professional summary...",
  "education": [{ "id": "edu-1", "degree": "", "institution": "", "startDate": "YYYY-MM", "endDate": "YYYY-MM", "gpa": "", "highlights": [] }],
  "experience": [{ "id": "exp-1", "position": "", "company": "", "startDate": "YYYY-MM", "endDate": "YYYY-MM", "bulletPoints": [] }],
  "projects": [{ "id": "proj-1", "title": "", "techStack": [], "description": "", "bulletPoints": [] }],
  "skills": [{ "id": "sk-1", "name": "Category", "skills": ["Skill1", "Skill2"] }],
  "certifications": [{ "id": "cert-1", "name": "", "issuer": "", "issueDate": "YYYY-MM" }]
}`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Input: ${prompt}` }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.statusText}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) throw new Error('Empty response from Gemini');
    return JSON.parse(text);
  }

  private async callOpenAIResumeAPI(prompt: string): Promise<Partial<ResumeData>> {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify({
        model: this.config.model || 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'You are a professional resume writer. Convert user prompt into JSON. Strictly do not invent fake experience or certifications. Return only valid JSON.',
          },
          { role: 'user', content: prompt },
        ],
        response_format: { type: 'json_object' },
      }),
    });

    if (!res.ok) throw new Error(`OpenAI API error: ${res.statusText}`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    return JSON.parse(content);
  }

  private async callGeminiPortfolioAPI(prompt: string): Promise<Partial<PortfolioData>> {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model || 'gemini-1.5-flash'}:generateContent?key=${this.config.apiKey}`;
    const systemPrompt = `You are a portfolio designer. Convert the prompt into a structured JSON portfolio matching the PortfolioData schema. Return ONLY valid JSON.`;

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Input: ${prompt}` }] }],
        generationConfig: { responseMimeType: 'application/json' },
      }),
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.statusText}`);
    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return JSON.parse(text);
  }

  private async callTextEnhancementAPI(
    text: string,
    action: string,
    context?: { role?: string; tech?: string[] }
  ): Promise<string> {
    const prompt = `Enhance the following text for a professional resume or portfolio.
Action required: ${action}
Context: Role: ${context?.role || 'Professional'}, Tech: ${(context?.tech || []).join(', ')}
Original text: "${text}"

Rules:
- Strictly do not invent false companies or qualifications.
- Return ONLY the improved plain text, without explanations or markdown quotes.`;

    if (this.config.provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.config.model || 'gemini-1.5-flash'}:generateContent?key=${this.config.apiKey}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || text;
      }
    }

    return text;
  }
}

export const aiService = AIService.getInstance();
