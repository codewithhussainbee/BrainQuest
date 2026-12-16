# BrainQuest – Learn, Play & Level Up 🎮

BrainQuest is an interactive 3D educational quiz-climbing game built using Three.js, JavaScript, Node.js, Express, and MongoDB.

🚀 **Live Demo:** [Play BrainQuest](https://brainquest-api-oxsk.onrender.com)

Answer questions, earn XP and coins, overcome challenges, and climb higher levels while learning different subjects.

## 🚀 Tech Stack

- **Frontend:** HTML, CSS, JavaScript, Three.js
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT

## ✨ Features

- 3D quiz-climbing gameplay
- User registration and login
- Six subjects and four difficulty levels
- Server-validated answers
- Timer-based challenges
- XP and coin rewards
- Checkpoints and boss questions
- Bubble Pop mini-game
- Leaderboard

## 💻 Run Locally

Requirements: Node.js 20+ and MongoDB (local or Atlas).

```bash
git clone https://github.com/codewithhussainbee/BrainQuest.git
cd BrainQuest
npm install
```

Create a `.env` file using `.env.example` and configure:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
PORT=4000
```

Start the development server:

```bash
npm run dev
```

Open: [http://localhost:4000](http://localhost:4000)

## ⚙️ Environment Variables

| **Variable** | **Description** |
| ------------ | --------------- |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret key for authentication |
| PORT | Server port (default: 4000) |

## 🌐 Deployment

BrainQuest can be deployed using Render or Railway.

- Build command: `npm install`
- Start command: `npm start`
- Configure MongoDB Atlas and environment variables.

The Express server hosts both the frontend and API.

## 🔮 Future Enhancements

- React/Vite frontend
- Multiplayer quiz battles
- Friends and live chat
- Additional mini-games
- Missions, badges and skins
- User profile page
- Forgot password functionality
- Automated testing

## 📌 Project Status

BrainQuest is actively under development. More features and improvements are planned.

---

**Learn Smart. Play Hard. Level Up!** 🚀

**Developed by Hussain Bee**
