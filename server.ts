import 'dotenv/config';
import express from 'express';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI, ThinkingLevel} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SYSTEM_INSTRUCTION =
  'You are a food copywriter for Chai Point, a cosy Kolkata café. Write ONE mouth-watering menu description (35-45 words) for the dish below. Warm, sensory, inviting. No emojis, no exaggerated claims.';

const MODEL_NAME = 'gemini-4-hydrogen';

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getErrorStatus(error: unknown): number {
  if (typeof error === 'object' && error !== null) {
    const errObj = error as {status?: unknown; statusCode?: unknown; code?: unknown};
    const raw = errObj.status ?? errObj.statusCode ?? errObj.code;
    if (typeof raw === 'number' && raw >= 400 && raw < 600) {
      return raw;
    }
  }
  return 500;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Unexpected error communicating with Gemini.';
}

async function generateWithRetry(
  ai: GoogleGenAI,
  prompt: string,
  maxRetries = 2
): Promise<string> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const text = (response.text ?? '').trim();
      if (!text) {
        throw new Error('The model returned an empty description. Please try again.');
      }
      return text;
    } catch (error) {
      lastError = error;
      const status = getErrorStatus(error);
      const isRetryable = status === 429 || status === 500 || status === 502 || status === 503 || status === 504;
      if (!isRetryable || attempt === maxRetries) {
        break;
      }
      const delayMs = 600 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  throw lastError;
}

function cleanDescription(raw: string): string {
  const collapsed = raw.replace(/\s+/g, ' ').trim();
  if (
    (collapsed.startsWith('"') && collapsed.endsWith('"')) ||
    (collapsed.startsWith('“') && collapsed.endsWith('”'))
  ) {
    return collapsed.slice(1, -1).trim();
  }
  return collapsed;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({limit: '32kb'}));

  app.post('/api/menu-description', async (req, res) => {
    const body = req.body as {dishName?: unknown; ingredients?: unknown} | undefined;
    const dishName = typeof body?.dishName === 'string' ? body.dishName.trim() : '';
    const ingredients = typeof body?.ingredients === 'string' ? body.ingredients.trim() : '';

    if (!dishName) {
      res.status(400).json({error: 'Please enter a dish name before writing a description.'});
      return;
    }

    if (!ingredients) {
      res.status(400).json({error: 'Please enter three key ingredients for the dish.'});
      return;
    }

    if (dishName.length > 140) {
      res.status(400).json({error: 'Dish name must be 140 characters or fewer.'});
      return;
    }

    if (ingredients.length > 280) {
      res.status(400).json({error: 'Key ingredients must be 280 characters or fewer.'});
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Gemini API key is not configured. Please check your key in the Settings > Secrets panel.',
      });
      return;
    }

    const prompt = `Dish name: ${dishName}\nThree key ingredients: ${ingredients}`;

    try {
      const rawText = await generateWithRetry(ai, prompt);
      const description = cleanDescription(rawText);
      const wordCount = countWords(description);
      res.json({
        dishName,
        ingredients,
        description,
        wordCount,
      });
    } catch (error) {
      const status = getErrorStatus(error);
      const rawMessage = getErrorMessage(error);
      console.error('[Chai Point API] Gemini generation failed:', rawMessage);

      if (status === 400 && /API_KEY_INVALID|API key/i.test(rawMessage)) {
        res.status(400).json({
          error:
            'The configured Gemini API key appears invalid. Please verify it in Settings > Secrets.',
        });
        return;
      }

      if (status === 403 || /PERMISSION_DENIED/i.test(rawMessage)) {
        res.status(403).json({
          error:
            'Permission denied by the Gemini API. Please verify your API key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(rawMessage)) {
        res.status(429).json({
          error:
            'Rate limit or quota reached for the Gemini API. Please pause briefly and try again, or check your quota in Settings > Secrets.',
        });
        return;
      }

      res.status(status >= 400 && status < 600 ? status : 502).json({
        error: 'Unable to write the menu description right now. Please try again in a moment.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Chai Point Menu Writer running on http://localhost:${PORT}`);
  });
}

startServer();
