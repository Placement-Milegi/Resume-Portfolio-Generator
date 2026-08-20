# NovaCV — AI-Powered Resume & Portfolio Generator SaaS

NovaCV is a modern, full-featured AI-powered Resume and Portfolio Generator SaaS application built with React, TypeScript, Tailwind CSS, and Supabase.

---

## 🌟 Key Features

1. **AI Prompt-to-Resume & Portfolio**
   - Natural language input parses directly into structured sections.
   - Built-in intelligent rule & NLP parser works out of the box with zero setup.
   - Supports Google Gemini and OpenAI API keys configured via settings or backend proxy.
   - Strictly enhances provided information without hallucinating fake experience.

2. **8 Professional Resume Templates**
   - **Modern Clean**: 2-column sidebar design with subtle accent banners.
   - **Minimalist Sans**: Typographic single column with clean lines.
   - **ATS Maximum Score**: 100% ATS parseable single-column layout.
   - **Executive Corporate**: Corporate header block for leadership roles.
   - **Creative Accent**: Vibrant pills and visual badge indicators.
   - **Tech & Developer**: Monospace tags and code-inspired layout.
   - **Student & Graduate**: Education & coursework front-and-center.
   - **Elite Executive**: Leadership summary with refined serif typography.

3. **Real-Time ATS Resume Scanner**
   - Live 0-100 ATS scoring gauge.
   - Target job description keyword matching.
   - Action verbs, quantifiable metrics, and formatting checks.

4. **Live Split-Screen A4 Preview & High-Res PDF**
   - Instant live updates as you type.
   - Zoom in/out, fullscreen preview, font family selector, and accent colors.
   - Pixel-perfect A4 PDF downloads with selectable text and clean pagination.

5. **AI Portfolio Website Generator**
   - 4 Portfolio themes (Neon Dark, Clean Light, Creative Aurora, Terminal).
   - Responsive device preview container (Desktop, Tablet, Mobile).
   - Standalone self-contained HTML export and portfolio PDF generation.

6. **Dashboard & Project Management**
   - Duplicate, rename, delete, and download cards.
   - Undo/Redo history stack (Ctrl+Z / Ctrl+Y).
   - JSON export and import.
   - Supabase Auth + instant 1-click Demo account fallback.

---

## 🚀 Quick Start & Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 3. Build for Production
```bash
npm run build
```

---

## 📁 Project Structure

```
E:\ai-resume-portfolio-generator/
├── src/
│   ├── components/
│   │   ├── auth/           # AuthModal, SettingsModal
│   │   ├── dashboard/      # Dashboard, CreateModal, ProjectCards
│   │   ├── landing/        # Navbar, Hero, Features, Templates, Pricing, FAQ, Footer
│   │   ├── resume-builder/ # Editor, Live A4 Preview, ATS Modal, 8 Templates
│   │   └── portfolio-builder/ # Editor, Device Preview, Customizer, 4 Themes
│   ├── context/            # Auth, Theme, Toast, Resume, Portfolio Contexts
│   ├── data/               # Sample data and Template definitions
│   ├── services/           # AI Service, ATS Service, PDF Service, Supabase, Storage
│   └── types/              # TypeScript models for Resumes and Portfolios
├── server/                 # Express backend proxy for AI endpoints
├── supabase/               # PostgreSQL schema with Row Level Security (RLS)
├── package.json
└── vite.config.ts
```
