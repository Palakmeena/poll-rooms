#  Poll Rooms

A real-time polling application where users can create polls, share them, and watch results update live — no page refresh needed.

##  Features

- Create polls with a question and multiple options
- Shareable poll link for each poll
- Single vote per user (enforced by cookie + IP address)
- Real-time vote count updates using Socket.IO
- Persistent storage with SQLite
- Clean, responsive UI

##  Tech Stack

- **Backend:** Node.js + Express
- **Real-Time:** Socket.IO
- **Database:** SQLite (better-sqlite3)
- **Frontend:** HTML + CSS + Vanilla JavaScript

##  Run Locally

1. Clone or download this project
2. Navigate to the server folder:
```
   cd server
```
3. Install dependencies:
```
   npm install
```
4. Start the development server:
```
   npm run dev
```
5. Open your browser and go to:
```
   http://localhost:3000
```

##  Project Structure
```
poll-rooms/
├── server/
│   ├── index.js       # Express + Socket.IO server
│   ├── database.js    # SQLite setup + query functions
│   ├── routes.js      # API routes
│   └── package.json
├── client/
│   ├── index.html     # Home page (create poll)
│   ├── poll.html      # Poll voting page
│   ├── css/
│   │   └── style.css  # All styles
│   └── js/
│       ├── main.js    # Home page logic
│       └── poll.js    # Poll page + real-time logic
└── README.md
```

##  Fairness Mechanisms

1. **Cookie-based:** A unique voter ID cookie is set when a user votes
2. **IP-based:** The voter's IP address is stored and checked on every vote attempt

Both mechanisms must pass for a vote to be accepted.

## Deployment

This app is ready to deploy on [Render.com](https://render.com) for free.

- **Build Command:** `cd server && npm install`
- **Start Command:** `cd server && node index.js`
- **Root Directory:** leave blank (use repo root)
```

5. Press **Ctrl + S** to save

---

##  Step 10.4 — Push Your Project to GitHub

**What are we doing?** GitHub stores your code online. Render (our free host) will pull the code directly from GitHub to deploy it.

---

### Step A — Install Git (if you don't have it)

1. Open your terminal and type:
```
git --version
```

###  If you see something like `git version 2.x.x` → Git is installed, skip to Step B.

###  If you see `'git' is not recognized`:
- **Windows:** Go to https://git-scm.com → Download → Install (accept all defaults) → restart VS Code
- **Mac:** Type `xcode-select --install` in terminal → follow prompts

---

###  Step B — Create a GitHub Account (if you don't have one)

1. Go to **https://github.com**
2. Click **Sign Up**
3. Follow the steps to create a free account
4. Verify your email

---

###  Step C — Create a New Repository on GitHub

1. Go to **https://github.com/new**
2. Fill in:
   - **Repository name:** `poll-rooms`
   - **Description:** `Real-time polling app with Socket.IO`
   - **Visibility:** Select **Public**
   - Do **NOT** check "Add a README file" — we already have one
3. Click **Create repository**
4. GitHub shows you a page with setup instructions — **keep this tab open**

---

###  Step D — Connect Your Local Project to GitHub

In the VS Code terminal, first make sure you're in the **root** `poll-rooms` folder (NOT inside `server`):
```
cd ..
```

Check you're in the right place:
```
pwd
```

###  Should end with `poll-rooms` not `poll-rooms/server`

Now run these commands **one at a time**, pressing Enter after each:

**1. Initialize git in your project:**
```
git init
```

**2. Add all your files:**
```
git add .
```

**3. Create your first commit:**
```
git commit -m "Initial commit - Poll Rooms app"
```

**4. Rename the branch to main:**
```
git branch -M main
```

**5. Connect to your GitHub repo:**
```
git remote add origin https://github.com/YOURUSERNAME/poll-rooms.git
```
 Replace `YOURUSERNAME` with your actual GitHub username!

**6. Push your code to GitHub:**
```
git push -u origin main
```

###  What you should see:
```
Enumerating objects: ...
Counting objects: ...
Writing objects: 100% (...)
Branch 'main' set up to track remote branch 'main' from 'origin'
```

###  Verify it worked:
Go to `https://github.com/YOURUSERNAME/poll-rooms` in your browser.

###  You should see:
All your project files listed on GitHub — `server/`, `client/`, `README.md`, `.gitignore`

###  Common mistakes:
- If you see `error: remote origin already exists` → type `git remote remove origin` then redo step 5
- If you see `Permission denied` → you need to set up GitHub authentication. Type `gh auth login` if you have GitHub CLI, or set up a Personal Access Token at github.com/settings/tokens

---

##  Step 10.5 — Deploy to Render.com (Free Hosting)

**What are we doing?** Putting your app on the internet so anyone can use it.

**Why Render?** It's free, easy, and supports Node.js apps with no credit card required.

---

###  Step A — Create a Render Account

1. Go to **https://render.com**
2. Click **Get Started for Free**
3. Sign up with your **GitHub account** (click "Sign up with GitHub" — this is the easiest option)
4. Authorize Render to access your GitHub

---

###  Step B — Create a New Web Service

1. Once logged in, click the **"New +"** button at the top right
2. Click **"Web Service"**
3. Under **"Connect a repository"** you should see your GitHub repos listed
4. Find `poll-rooms` and click **Connect**

---

###  Step C — Configure the Deployment Settings

Fill in these settings **exactly**:

| Setting | Value |
|---|---|
| **Name** | `poll-rooms` (or anything you like) |
| **Region** | Choose closest to you |
| **Branch** | `main` |
| **Root Directory** | leave this **blank** |
| **Runtime** | `Node` |
| **Build Command** | `cd server && npm install` |
| **Start Command** | `cd server && node index.js` |
| **Instance Type** | `Free` |

###  Important:
- Make sure **Build Command** is exactly: `cd server && npm install`
- Make sure **Start Command** is exactly: `cd server && node index.js`
- Leave **Root Directory** completely blank

---

###  Step D — Click Deploy

1. Scroll down and click **"Create Web Service"**
2. Render will start building your app
3. You'll see a log of the build process

###  Watch the build log — you should see:
```
==> Cloning from https://github.com/YOURUSERNAME/poll-rooms
==> Running build command: cd server && npm install
added 80 packages
==> Build successful
==> Starting service: cd server && node index.js
 Server is running at http://localhost:10000
```

 The port number will be different (Render uses a different port) but that's fine — `process.env.PORT` handles this automatically from Step 10.2.

---

###  Step E — Get Your Live URL

1. At the top of the Render dashboard for your service, you'll see a URL like:
```
https://poll-rooms-xxxx.onrender.com
```
2. Click it!

###  What you should see:
Your actual Poll Rooms app — **live on the internet!** 

---

##  Step 10.6 — Test the Live Deployed App

**What are we doing?** Making sure everything works exactly the same online as it did locally.

###  Run through these tests on your live URL:

**Test 1 — Create a poll:**
1. Go to `https://your-app.onrender.com`
2. Create a poll with 3 options
3.  Share box appears with a live URL

**Test 2 — Vote:**
1. Click Go to Poll
2. Vote for an option
3.  Results show with progress bars

**Test 3 — Real-time on live server:**
1. Copy the poll URL
2. Open it on your **phone** (different network/device!)
3. Vote from your phone
4.  Your laptop tab updates instantly — real real-time! 🎉

**Test 4 — Share with a friend:**
1. Send the poll URL to a friend or family member
2. Ask them to vote
3.  Watch the results update on your screen as they vote

###  Note about the free tier:
Render's free tier **spins down** after 15 minutes of inactivity. The first visit after inactivity may take **30-60 seconds** to load while it wakes up. This is normal for the free plan. Paid plans don't have this limitation.

---

##  Step 10.7 — The Grand Final Checklist

Go through every single item:
```
PROJECT STRUCTURE
□ poll-rooms/ folder exists
□ server/ has index.js, database.js, routes.js
□ client/ has index.html, poll.html
□ client/css/ has style.css
□ client/js/ has main.js and poll.js
□ .gitignore has node_modules/, *.db, .env
□ README.md exists at root

BACKEND
□ Express server starts with no errors
□ SQLite database creates polls.db automatically
□ All 3 tables created (polls, options, votes)
□ POST /api/polls creates a poll
□ GET /api/polls/:id returns a poll
□ POST /api/polls/:id/vote records a vote
□ Validation rejects empty questions
□ Validation rejects less than 2 options

FAIRNESS
□ Cookie prevents double voting
□ IP address stored in votes table
□ Both checks happen on every vote

REAL-TIME
□ Socket.IO connected on poll page
□ User joins poll room on connection
□ Vote triggers io.emit('vote-updated')
□ All tabs in room receive update
□ Progress bars animate smoothly

FRONTEND
□ Home page loads and looks correct
□ Form validation shows error messages
□ Poll creates and shows share box
□ Copy button works
□ Poll page shows question + options
□ LIVE badge pulses
□ Selecting option enables vote button
□ Voting shows progress bars + percentages
□ Refresh remembers vote
□ Not found page works for bad IDs

DEPLOYMENT
□ Code pushed to GitHub
□ Deployed on Render.com
□ Live URL works
□ Real-time works on live server
□ Tested from a different device
□ PORT uses process.env.PORT
```

---

## What You've Built & What You've Learned

By completing this project you have learned and used:
```
BACKEND SKILLS
├── Node.js — Running JavaScript on a server
├── Express — Building a REST API with routes
├── SQLite — Creating tables and running queries
├── Transactions — Safe multi-step database writes
├── Middleware — cookie-parser, express.json
└── Environment variables — process.env.PORT

REAL-TIME SKILLS
├── WebSockets — Persistent browser-server connection
├── Socket.IO — Rooms, emit, on events
└── Broadcasting — Sending events to multiple clients

FRONTEND SKILLS
├── Fetch API — Making HTTP requests from browser
├── DOM Manipulation — Creating elements dynamically
├── URLSearchParams — Reading URL query strings
└── Clipboard API — Copy to clipboard

SECURITY SKILLS
├── Cookie-based voting fairness
├── IP-based voting fairness
├── Input validation (frontend + backend)
└── XSS prevention with escapeHtml()

DEPLOYMENT SKILLS
├── Git — Version control
├── GitHub — Remote code hosting
└── Render.com — Cloud deployment
```

---

##  Ideas to Extend This Project

Now that you have a working app, here are features you could add next:

| Feature | Difficulty | What you'd learn |
|---|---|---|
| Poll expiry time | ⭐ Easy | Date comparison in SQL |
| Delete a poll | ⭐ Easy | DELETE SQL query |
| Poll creator password | ⭐⭐ Medium | Hashing with bcrypt |
| Multiple choice voting | ⭐⭐ Medium | Array handling |
| Poll results chart | ⭐⭐ Medium | Chart.js library |
| User accounts | ⭐⭐⭐ Hard | JWT authentication |
| Poll categories | ⭐⭐⭐ Hard | JOIN queries in SQL |

---

##  PHASE 10 COMPLETE — PROJECT COMPLETE!
```
 CONGRATULATIONS!

You have built a complete full-stack
real-time web application from scratch.

You went from zero to a deployed,
working app that anyone in the world
can use right now.

That is genuinely impressive for a beginner.
Be proud of what you built! 
```

---

## Quick Reference Card

Save this for future use:
```
START SERVER LOCALLY:
  cd server
  npm run dev
  → http://localhost:3000

PUSH UPDATES TO GITHUB:
  git add .
  git commit -m "describe your change"
  git push

RENDER AUTO-DEPLOYS:
  Every push to GitHub
  automatically redeploys on Render 

YOUR LIVE URL:
  https://poll-rooms-xxxx.onrender.com