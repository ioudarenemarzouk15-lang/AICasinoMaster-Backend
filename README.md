# AICasinoMaster Backend

Backend API for the AICasinoMaster Android simulator. It provides a health endpoint and an AI assistant endpoint in Arabic, French, and English.

## Safety and architecture
- Designed for virtual credits and simulation only.
- The OpenAI API key is read only from the server environment.
- Never put the API key in Android source code or commit it to GitHub.
- Rate limiting and basic HTTP security headers are enabled.

## Run locally
1. Install Node.js 20 or later.
2. Copy `.env.example` to `.env`.
3. Set `OPENAI_API_KEY` in `.env` using a newly generated key.
4. Run `npm install` then `npm start`.
5. Check `http://localhost:3000/health`.

## API
`GET /health`

`POST /api/assistant`

Example JSON:
```json
{
  "message": "اشرح احتمالات لعبة الروليت",
  "language": "ar",
  "game": "roulette",
  "history": []
}
```

Response:
```json
{ "ok": true, "answer": "..." }
```

## Deploy on Render
Create a Web Service from this repository, use `npm install` as build command and `npm start` as start command. Add `OPENAI_API_KEY` as a secret environment variable in Render. Do not add it to this repository.
