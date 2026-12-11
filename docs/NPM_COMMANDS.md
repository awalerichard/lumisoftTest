# 🚀 Chiron AI - Quick Start Guide

## One Command to Start Everything

```bash
npm run dev
```

This single command starts **both** the Next.js frontend and Express backend API simultaneously!

---

## 📋 All Available NPM Commands

### 🚀 **Development Commands**

#### Start Everything (Recommended)
```bash
npm run dev
```
Starts both frontend (port 3000) and backend (port 4000) concurrently.

#### Start Frontend Only
```bash
npm run dev:frontend
```
Starts only the Next.js frontend on port 3000.

#### Start Backend API Only
```bash
npm run dev:backend
```
or
```bash
npm run server
```
Starts only the Express backend on port 4000.

---

### 🏗️ **Build Commands**

#### Build for Production
```bash
npm run build
```
Creates an optimized production build using Turbopack.

#### Start Production Server
```bash
npm start
```
Runs the production Next.js server (requires `npm run build` first).

---

### 🧪 **Testing Commands**

#### Test Backend Services
```bash
npm run test:server
```
Runs Node.js native tests for backend services.

#### Test Gemini AI Integration
```bash
npm run test:ai
```
or
```bash
node test-gemini.js
```
Tests the Gemini AI integration with a sample conversation.

---

## 🎯 Quick Start Instructions

### 1️⃣ **First Time Setup**

```bash
# Clone the repository
git clone <your-repo-url>
cd ChironAi

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Edit .env.local with your API keys
# Required: GEMINI_API_KEY, TWILIO credentials
```

### 2️⃣ **Configure Environment Variables**

Edit `.env.local` with your credentials:

```bash
# AI Configuration (Already set for Gemini)
AI_PROVIDER=gemini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp

# Optional: OpenAI fallback
OPENAI_API_KEY=sk-your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini

# Twilio (for voice calls)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token

# WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_VERIFY_TOKEN=your_verify_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id

# Restaurant Info
RESTAURANT_NAME=Your Restaurant Name
RESTAURANT_ADDRESS=123 Main St, City, State
RESTAURANT_PHONE=+1-555-0123
RESTAURANT_EMAIL=info@restaurant.com
```

### 3️⃣ **Test AI Integration**

```bash
npm run test:ai
```

Expected output:
```
✅ Gemini AI integration test PASSED!
🎉 Your Chiron agent is now powered by Gemini AI
```

### 4️⃣ **Start Development**

```bash
npm run dev
```

This starts:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000

---

## 🌐 Access Points

### Frontend (Next.js)
- **Homepage**: http://localhost:3000
- **Dashboard**: http://localhost:3000/dashboard

### Backend API (Express)
- **Base URL**: http://localhost:4000
- **Health Check**: http://localhost:4000/health
- **WhatsApp Webhook**: http://localhost:4000/api/webhooks/whatsapp
- **Voice Webhook**: http://localhost:4000/api/webhooks/voice

---

## 📦 What Gets Started

When you run `npm run dev`, the following services start automatically:

### ✅ **Next.js Frontend** (Port 3000)
- Homepage with quick actions
- Dashboard with real-time stats
- Booking interface
- Review management
- WhatsApp API routes

### ✅ **Express Backend** (Port 4000)
- Gemini AI conversation service
- Twilio voice call handling
- WhatsApp message processing
- Session management
- Logging with Pino

---

## 🛠️ Troubleshooting

### Port Already in Use

If ports 3000 or 4000 are already in use:

```bash
# Kill process on port 3000
lsof -ti:3000 | xargs kill -9

# Kill process on port 4000
lsof -ti:4000 | xargs kill -9

# Then restart
npm run dev
```

### Module Not Found

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Gemini API Errors

```bash
# Test your API key
npm run test:ai

# Check .env.local has correct values
cat .env.local | grep GEMINI
```

---

## 📊 Service Status Check

### Check What's Running

```bash
# Check port 3000 (Next.js)
lsof -i :3000

# Check port 4000 (Express)
lsof -i :4000

# Check all Node processes
ps aux | grep node
```

### View Logs

When running `npm run dev`, you'll see color-coded logs:

- **[NEXT]** (Cyan) - Next.js frontend logs
- **[API]** (Magenta) - Express backend logs

---

## 🎯 Development Workflow

### Standard Development
```bash
# 1. Start both servers
npm run dev

# 2. Make changes to code
# Files auto-reload on save

# 3. Test your changes in browser
# Frontend: http://localhost:3000
# Backend: http://localhost:4000
```

### Backend-Only Development
```bash
# If you only need the backend
npm run server

# Test backend directly
curl http://localhost:4000/health
```

### Frontend-Only Development
```bash
# If you only need the frontend
npm run dev:frontend
```

---

## 🚀 Production Deployment

### 1. Build for Production
```bash
npm run build
```

### 2. Test Production Build Locally
```bash
npm start
```

### 3. Deploy to Hosting

#### Vercel (Recommended for Next.js)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
```

#### Railway / Render / DigitalOcean
```bash
# These platforms auto-detect Next.js
# Just push to Git and they'll build & deploy

# Make sure to set environment variables:
# - GEMINI_API_KEY
# - TWILIO_ACCOUNT_SID
# - TWILIO_AUTH_TOKEN
# - All other .env.local variables
```

---

## 🔧 Advanced Commands

### Run Specific Tests
```bash
# Test specific backend service
node --test src/server/tests/twilio-voice-service.test.js

# Test with verbose output
node --test --test-reporter=spec src/server/tests
```

### Debug Mode
```bash
# Start with Node debugger
node --inspect src/server/index.js

# Then attach debugger from VS Code or Chrome
```

### Check Dependencies
```bash
# List installed packages
npm list

# Check for outdated packages
npm outdated

# Update packages
npm update
```

---

## 📚 Documentation References

- **AI Activation**: See `AI_ACTIVATION_GUIDE.md`
- **Quick Start**: See `QUICK_START.md`
- **Backend Docs**: See `src/server/README.md`
- **Activation Summary**: See `ACTIVATION_SUMMARY.md`
- **Checklist**: See `ACTIVATION_CHECKLIST.md`

---

## ✅ Quick Checklist

Before running `npm run dev`, ensure:

- [ ] Node.js v18+ installed
- [ ] Dependencies installed (`npm install`)
- [ ] `.env.local` file created and configured
- [ ] `GEMINI_API_KEY` is valid
- [ ] Ports 3000 and 4000 are available
- [ ] AI test passes (`npm run test:ai`)

---

## 🎉 You're Ready!

Run this command to start everything:

```bash
npm run dev
```

Then open:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000/health

Your Chiron AI agent is now live! 🤖✨

---

## 💡 Pro Tips

### Automatic Restart on Code Changes
Both servers automatically reload when you save files:
- Next.js: Fast Refresh for React components
- Express: Nodemon-like behavior (manual restart needed)

### Quick Actions Work!
The homepage quick actions are fully functional:
- **Launch Dashboard** → Navigates to /dashboard
- **View Features** → Smooth scrolls to features section

### View Backend Logs
Backend logs are structured with Pino:
```bash
# Start backend only to see detailed logs
npm run server
```

### Stop All Servers
Press `Ctrl + C` in the terminal running `npm run dev`

---

**Need Help?** Check the documentation files or run `./commands.sh` for a command reference.
