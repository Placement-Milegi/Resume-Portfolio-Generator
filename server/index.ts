import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// AI Resume Generation Proxy
app.post('/api/ai/generate-resume', async (req: Request, res: Response) => {
  const { prompt, provider = 'gemini', apiKey } = req.body;
  const key = apiKey || process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  try {
    // If Gemini
    if (provider === 'gemini' && key) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`;
      const systemPrompt = `You are a professional resume writer. Convert the user prompt into structured JSON resume data matching the standard schema. Do not invent false experience. Return raw JSON.`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nUser Input: ${prompt}` }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });

      const data = await response.json();
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
      return res.json(JSON.parse(text));
    }

    // Default response
    return res.json({ message: 'Use client-side smart parser or provide valid backend key.' });
  } catch (err: any) {
    console.error('AI Proxy Error:', err);
    return res.status(500).json({ error: err.message || 'AI generation failed' });
  }
});

app.listen(PORT, () => {
  console.log(`NovaCV AI Proxy Server running on http://localhost:${PORT}`);
});
