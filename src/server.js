
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import OpenAI from 'openai';

const app = express();
const port = Number(process.env.PORT || 3000);

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: '32kb' }));
app.use(rateLimit({
  windowMs: 60000,
  limit: 30
}));

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    service: 'AICasinoMaster',
    aiConfigured: Boolean(client)
  });
});

app.post('/api/assistant', async (req, res) => {
  try {
    const {
      message,
      language = 'ar',
      game = 'general',
      history = []
    } = req.body || {};

    if (typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({
        error: 'message_required'
      });
    }

    if (!client) {
      return res.status(503).json({
        error: 'ai_not_configured'
      });
    }

    const lang = ['ar', 'fr', 'en'].includes(language)
      ? language : 'ar';

    const safeHistory = Array.isArray(history)
      ? history
          .filter(x =>
            x &&
            ['user', 'assistant'].includes(x.role) &&
            typeof x.content === 'string'
          )
          .slice(-12)
          .map(x => ({
            role: x.role,
            content: x.content.slice(0, 1500)
          }))
      : [];

    const instructions = `
You are AICasinoMaster.
Reply in ${lang === 'ar' ? 'Arabic' : lang === 'fr' ? 'French' : 'English'}.
You explain casino game rules, mathematical probabilities,
and simulated outcomes using virtual credits only.
Never promise guaranteed winnings or claim to predict random outcomes.
Do not encourage real-money gambling or chasing losses.
Game: ${String(game).slice(0, 80)}.
`;

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      instructions,
      input: [
        ...safeHistory,
        { role: 'user', content: message.trim() }
      ]
    });

    res.json({
      ok: true,
      answer: response.output_text || 'No response generated.'
    });

  } catch (error) {
    console.error('AI error:', error.message);
    res.status(500).json({
      error: 'assistant_request_failed'
    });
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`AICasinoMaster running on port ${port}`);
});
