# BrainQuest – Learn, Play & Level Up
3D quiz-climbing game. Express + MongoDB backend that serves a Three.js client (plain JavaScript).

## Run locally
Needs Node 20+ and MongoDB (local or Atlas).

    npm install
    cp .env.example .env    # then edit the values
    npm run dev             # open http://localhost:4000

## Environment variables
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: long random string
- `PORT`: optional, default 4000

## Deploy (Render or Railway)
Create a web service from this repo. Build command `npm install`, start command `npm start`.
Add `MONGODB_URI` (from MongoDB Atlas, with the host allowed in Network Access) and `JWT_SECRET`.
One service hosts both client and API, so Vercel is not needed.

## Included
Register and login, six subjects, four difficulties, server-checked answers, timer, XP, coins,
checkpoint, boss question, Bubble Pop (score is reported by the browser, capped at 40), leaderboard.

## Not yet built
React/Vite client, multiplayer, friends and chat, other mini-games, missions, badges, skins,
profile page, forgot password, tests.
