# AI Resume & Developer Portfolio Generator

A lightweight, distraction-free **AI Resume & Developer Portfolio Generator** built with pure vanilla web technologies (**HTML5, CSS3, JavaScript**) and powered by the **Google Gemini API**.

**Author**: **Sarthak Gaur**  
**Institute**: **GLA University, Mathura** (B.Tech CSE - AIML)  
**GitHub Profile**: [`@Placement-Milegi`](https://github.com/Placement-Milegi)  
**Repository**: [`Ai-Resume-and-Portfolio-Generator-Template`](https://github.com/Placement-Milegi/Ai-Resume-and-Portfolio-Generator-Template)

---

## 🌟 Key Features & Workflow

### 1. Two Generation Modes:
* **Option 1: Default Form Mode ("Default Way")**:
  - Direct structured input fields for Name, Title, Contact, Summary, Skills, Projects, Education, and Certifications.
  - **1-Click Load Sarthak's Data**: Pre-fills the entire form with verified credentials (GLA University AIML, Microsoft Azure AZ-900, 6 GitHub projects).
* **Option 2: Gemini AI Prompt Mode ("Prompt Way")**:
  - Enter raw natural language prompts (e.g. *"I am Sarthak Gaur, B.Tech CSE student at GLA University with AZ-900 certificate, skilled in Python, React, C++, and built DevBoard and Crop-Yield-Projection..."*).
  - Direct integration with **Google Gemini API** (`gemini-2.5-flash` / `gemini-1.5-flash`) with structured JSON schema extraction.
  - Built-in smart client-side NLP fallback engine when operating offline or without an API key.

### 2. Dual Live Output Views:
* **📄 ATS Resume View**:
  - Clean, high-contrast, single-column resume optimized for Automated Tracking Systems (ATS).
  - Proper typographic hierarchy and clean section dividers.
* **🌐 Web Portfolio View**:
  - Modern interactive developer portfolio preview featuring avatar, technical badges, repository cards with GitHub links, and verified certification badges.

### 3. Clean Export Actions:
* 🖨️ **Save as PDF / Print**: Uses `@media print` CSS rules for instant print-to-PDF formatting.
* 💾 **Download HTML File**: Generates a standalone, self-contained HTML file ready to share or host.
* 📋 **Copy Raw JSON**: Copies standardized structured JSON to clipboard.

### 4. Pure Vanilla Architecture (Zero-Build):
* No React, Node modules, Vite, or complex build tooling.
* Simply double-click `index.html` to open in any web browser!

---
Work Distribution Plan
Team Member 1: Project Manager & QA Lead

Core Responsibilities: Organize the workflow using an Agile approach, manage tasks on a Kanban board (like Notion or Jira), and ensure the project stays on schedule.

Technical Tasks:

Review and approve GitHub Pull Requests from the rest of the team.

Conduct end-to-end bug testing on the final application.

Test the UI across different screen sizes (mobile, tablet, desktop).

Team Member 2: UI/UX & Frontend Developer

Core Responsibilities: Own the visual structure and styling of the application.

Technical Tasks:

Build out the form structure in index.html where users input their details.

Write the responsive design in css/style.css.

Ensure the generated resume and portfolio sections look clean and professional.

Team Member 3: Core JavaScript Developer

Core Responsibilities: Handle the client-side logic and DOM manipulation.

Technical Tasks:

Write the core functions in js/app.js.

Capture user input from the HTML forms and validate the data before sending it to the AI.

Take the returned AI data and inject it dynamically back into the HTML to display the final resume/portfolio.

Team Member 4: AI & API Integration Engineer

Core Responsibilities: Manage the connection between the frontend and Google's Gemini API.

Technical Tasks:

Write the asynchronous fetch requests in js/geminiService.js.

Design and optimize the system prompts to ensure the AI generates high-quality, professional resume bullet points.

Handle API error states (e.g., if the user doesn't have an API key or the connection fails).

Team Member 5: DevOps & Documentation Specialist

Core Responsibilities: Manage the deployment and onboarding experience for the project.

Technical Tasks:

Maintain the README.md and .env.example files to ensure new developers can easily set up the project.

Manage the repository's settings and deploy the final application using a static hosting service like GitHub Pages or Vercel.

Research and select the best professional templates or layouts for the AI to follow.
## 📁 Project Structure

```text
Ai-Resume-and-Portfolio-Generator-Template/
├── index.html              # Main dual-pane generator web application
├── favicon.svg             # Brand vector icon
├── avatar.jpg              # Sarthak Gaur portrait avatar
├── .nojekyll               # GitHub Pages deployment configuration
├── css/
│   └── style.css           # Dual-pane styling, ATS resume paper & print CSS
├── js/
│   ├── geminiService.js    # Google Gemini API client & intelligent NLP parser
│   └── app.js              # Vanilla JS controller, form syncing & export logic
├── assets/
│   └── avatar.jpg          # Profile avatar asset
└── README.md
```

---

## 💻 How to Run & Host

### Run Locally:
Open `index.html` directly in Chrome, Edge, Firefox, or Safari:
```bash
# Or run with any local static server:
npx serve .
# Or Python:
python -m http.server 8000
```

### Host on GitHub Live (GitHub Pages):
1. Push to your repository:
   ```bash
   git add .
   git commit -m "Pure vanilla dual-mode AI Resume and Portfolio Generator with Gemini API"
   git push origin main
   ```
2. Go to **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: **`main` / `(root)`** → Click **Save**.
3. Live URL: `https://placement-milegi.github.io/Ai-Resume-and-Portfolio-Generator-Template/`
