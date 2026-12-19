# Luma Study Buddy

Luma is a responsive study chatbot that explains topics, offers examples, and helps learners practice.

## Features

- A study-buddy system prompt in `index.js`
- Conversation memory using messages loaded from MongoDB in chronological order
- A model dropdown, currently set to Gemini 3.5 Flash Lite
- Markdown responses and the original Session-4 chat layout

The current app shares one conversation history across all visitors.

## Tech stack

Node.js, Express, EJS, Vercel AI SDK, Google Gemini, MongoDB, and Mongoose.

## Local setup

1. Install Node.js 22 or newer and create a MongoDB database.
2. Run `npm ci` in this directory.
3. Copy `.env.example` to `.env` and fill in the environment variables.
4. Run `npm run dev` and open [http://localhost:3000](http://localhost:3000).

## Environment variables

- `GOOGLE_GENERATIVE_AI_API_KEY` for the Google Gemini API
- `MONGO_URI` for the MongoDB connection
- `PORT` to override the local port, if needed

## Deployment

Import the project into Vercel and set the two required environment variables in the project settings. Use `ai-app` as the root directory if deploying from the session repository. Deploy and verify that the database permits connections from the deployment.

## Live link

Deployment URL pending.
