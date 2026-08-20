import { ResumeData, ATSAnalysisResult } from '../types/resume';

const STRONG_ACTION_VERBS = new Set([
  'architected', 'spearheaded', 'engineered', 'optimized', 'streamlined',
  'developed', 'designed', 'implemented', 'orchestrated', 'deployed',
  'accelerated', 'automated', 'boosted', 'championed', 'delivered',
  'expanded', 'generated', 'initiated', 'maximized', 'pioneered',
  'reduced', 'refactored', 'resolved', 'transformed', 'upgraded',
  'led', 'collaborated', 'created', 'built', 'analyzed', 'managed'
]);

const COMMON_TECH_KEYWORDS = [
  'react', 'typescript', 'javascript', 'python', 'java', 'sql', 'c++', 'go',
  'node.js', 'express', 'next.js', 'docker', 'kubernetes', 'aws', 'azure', 'gcp',
  'postgresql', 'mongodb', 'redis', 'graphql', 'rest api', 'git', 'ci/cd',
  'microservices', 'agile', 'scrum', 'tailwind', 'html5', 'css3', 'linux'
];

export class ATSService {
  public static analyzeResume(resume: ResumeData, targetJobDescription: string = ''): ATSAnalysisResult {
    let scoreCompleteness = 0;
    let scoreActionVerbs = 0;
    let scoreMetrics = 0;
    let scoreFormatting = 0;

    const formattingWarnings: string[] = [];
    const suggestions: ATSAnalysisResult['suggestions'] = [];

    // 1. Completeness Check (Max 25 pts)
    const { personal, summary, experience, education, projects, skills } = resume;

    if (personal.fullName && personal.email && personal.phone) {
      scoreCompleteness += 8;
    } else {
      formattingWarnings.push('Missing essential contact details (Name, Email, or Phone).');
      suggestions.push({
        category: 'Formatting',
        tip: 'Ensure full name, professional email, and phone number are clearly provided.',
        priority: 'high',
      });
    }

    if (summary && summary.trim().length >= 80) {
      scoreCompleteness += 5;
    } else {
      suggestions.push({
        category: 'Summary',
        tip: 'Expand your professional summary to at least 2-3 sentences highlighting core strengths.',
        priority: 'medium',
      });
    }

    if (experience && experience.length > 0) scoreCompleteness += 4;
    if (education && education.length > 0) scoreCompleteness += 3;
    if (projects && projects.length > 0) scoreCompleteness += 3;
    if (skills && skills.length > 0) scoreCompleteness += 2;

    // 2. Action Verbs Check (Max 25 pts)
    const allBullets: string[] = [
      ...experience.flatMap((e) => e.bulletPoints || []),
      ...projects.flatMap((p) => p.bulletPoints || []),
    ];

    let actionVerbCount = 0;
    allBullets.forEach((bullet) => {
      const firstWord = bullet.trim().split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '');
      if (firstWord && STRONG_ACTION_VERBS.has(firstWord)) {
        actionVerbCount++;
      }
    });

    const actionVerbRatio = allBullets.length > 0 ? actionVerbCount / allBullets.length : 0;
    scoreActionVerbs = Math.min(25, Math.round(actionVerbRatio * 30));

    if (actionVerbRatio < 0.6) {
      suggestions.push({
        category: 'Action Verbs',
        tip: 'Start bullet points with high-impact power verbs like "Architected", "Engineered", or "Optimized".',
        priority: 'high',
      });
    }

    // 3. Quantifiable Metrics Check (Max 25 pts)
    const metricRegex = /\b\d+(\.\d+)?%|\b\d+x\b|\b\$\d+|\b\d+\+?\s*(users|clients|requests|ms|gb|stars|teams|projects|services|records|qps)/i;
    let metricBulletCount = 0;

    allBullets.forEach((bullet) => {
      if (metricRegex.test(bullet) || /\d+/.test(bullet)) {
        metricBulletCount++;
      }
    });

    const metricRatio = allBullets.length > 0 ? metricBulletCount / allBullets.length : 0;
    scoreMetrics = Math.min(25, Math.round(metricRatio * 32));

    if (metricRatio < 0.4) {
      suggestions.push({
        category: 'Impact & Metrics',
        tip: 'Add measurable impact to project & experience bullets (e.g. "reduced latency by 35%", "handled 10k+ requests").',
        priority: 'high',
      });
    }

    // 4. Formatting and Clarity (Max 25 pts)
    scoreFormatting = 20;
    if (personal.linkedin) scoreFormatting += 3;
    if (personal.github || personal.portfolio) scoreFormatting += 2;

    if (allBullets.length < 3) {
      formattingWarnings.push('Your resume has very few bullet points; add more details to showcase impact.');
      scoreFormatting -= 5;
    }

    // 5. Keyword Matching against Job Description
    const detectedSkills: string[] = [];
    skills.forEach((sc) => {
      sc.skills.forEach((s) => {
        if (!detectedSkills.includes(s)) detectedSkills.push(s);
      });
    });

    const matchedKeywords: string[] = [];
    const missingKeywords: string[] = [];

    const resumeFullText = (
      summary +
      ' ' +
      allBullets.join(' ') +
      ' ' +
      detectedSkills.join(' ')
    ).toLowerCase();

    if (targetJobDescription.trim().length > 20) {
      const jdTokens = Array.from(
        new Set(
          targetJobDescription
            .toLowerCase()
            .split(/[\s,.;:()/\n]+/)
            .filter((t) => t.length > 2)
        )
      );

      jdTokens.forEach((token) => {
        if (COMMON_TECH_KEYWORDS.includes(token)) {
          if (resumeFullText.includes(token)) {
            matchedKeywords.push(token);
          } else {
            missingKeywords.push(token);
          }
        }
      });

      if (missingKeywords.length > 0) {
        suggestions.push({
          category: 'Skills',
          tip: `Consider including missing target job keywords: ${missingKeywords.slice(0, 5).join(', ')}.`,
          priority: 'medium',
        });
      }
    } else {
      // Default standard matching
      COMMON_TECH_KEYWORDS.forEach((kw) => {
        if (resumeFullText.includes(kw)) {
          matchedKeywords.push(kw);
        }
      });
    }

    const totalScore = Math.min(100, Math.max(20, scoreCompleteness + scoreActionVerbs + scoreMetrics + scoreFormatting));

    let overallAssessment: ATSAnalysisResult['overallAssessment'] = 'Needs Improvement';
    if (totalScore >= 88) overallAssessment = 'Excellent';
    else if (totalScore >= 75) overallAssessment = 'Good';
    else if (totalScore < 50) overallAssessment = 'Critical Issues';

    return {
      score: totalScore,
      overallAssessment,
      matchedKeywords,
      missingKeywords,
      detectedSkills,
      formattingWarnings,
      suggestions,
      scoreBreakdown: {
        completeness: Math.min(25, scoreCompleteness),
        actionVerbs: Math.min(25, scoreActionVerbs),
        quantifiableMetrics: Math.min(25, scoreMetrics),
        formattingAndClarity: Math.min(25, scoreFormatting),
      },
    };
  }
}
