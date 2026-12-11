# Chiron AI - Restaurant Booking Agent 🤖

An intelligent AI-powered restaurant booking agent that handles customer interactions through WhatsApp, voice calls, and web interfaces. Built with Next.js, JavaScript (React), and powered by **Google Gemini AI**.

## ✅ Status: LIVE & ACTIVATED

Your Chiron AI is fully operational and powered by **Google Gemini** (gemini-2.0-flash-exp)!

📖 **Quick Start**: See [QUICK_START.md](./QUICK_START.md)  
📖 **AI Activation Guide**: See [AI_ACTIVATION_GUIDE.md](./AI_ACTIVATION_GUIDE.md)

## Features ✨

- **WhatsApp Integration**: Handle customer inquiries and bookings via WhatsApp Business API
- **Voice Call Support**: Process phone calls with speech-to-text and automated responses
- **Smart Booking System**: Manage reservations with availability checking and confirmations
- **Review Management**: Collect and respond to customer feedback
- **Multi-Platform Support**: Works across WhatsApp, voice calls, and web chat
- **Real-time Dashboard**: Monitor bookings, messages, and system status
- **AI-Powered Responses**: Context-aware conversations using Google Gemini AI

## Tech Stack 🛠️

- **Frontend**: Next.js 15, React, JavaScript, Tailwind CSS
- **AI**: OpenAI GPT-4 and Google Gemini for natural language processing
- **Communications**: WhatsApp Business API, Twilio for voice
- **Database**: In-memory storage (easily extensible to PostgreSQL/MongoDB)
- **Deployment**: Vercel-ready

## Quick Start 🚀

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd ChironAi
npm install
```

### 2. Environment Setup

Copy the example environment file and configure your keys:

```bash
cp .env.example .env.local
```

Edit `.env.local` with your API keys:

```env
# Required
AI_PROVIDER=openai
OPENAI_API_KEY=sk-your_openai_api_key_here
OPENAI_MODEL=gpt-4o-mini
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-1.5-flash
RESTAURANT_NAME=Your Restaurant Name
RESTAURANT_ADDRESS=123 Main St, Your City, State 12345

# WhatsApp Business API (optional but recommended)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_VERIFY_TOKEN=your_custom_verify_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id

# Twilio for Voice (optional)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
```

### 3. Test Gemini AI Integration

```bash
node test-gemini.js
```

You should see a successful conversation with Gemini AI! ✅

### 4. Run Development Servers

**Frontend (Next.js)**:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the application.

**Backend (Express)**:
```bash
npm run server
```
Backend API will be available at [http://localhost:4000](http://localhost:4000)

**Run Tests**:
```bash
npm run test:server
```

### Debug: MCP restaurant fetch
1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_MCP_BASE_URL` plus `FRONTEND_ORIGIN`.
2. Start the backend (`npm run server`) and frontend (`npm run dev`).
3. Open the dashboard at [http://localhost:3000/dashboard](http://localhost:3000/dashboard) and check the browser console for `[MCP] primary restaurant: ...`.

### Auth & Protected Routes
- The dashboard and future admin pages are protected with a client auth gate. See `src/components/auth/AuthGate.jsx`.
- Pages render a full-page loader while Supabase session state is unknown, then either redirect to `/login?redirectTo=...` or render the protected content.
- To protect a new route, wrap its page component with `<AuthGate>` and keep business logic inside that gate to avoid flashing private UI.

## Integration Setup 📱

### WhatsApp Business API

1. Create a [Meta Developer](https://developers.facebook.com/) account
2. Set up WhatsApp Business API
3. Configure webhook URL: `https://your-domain.com/api/webhooks/whatsapp`
4. Add your access token and verify token to `.env.local`

### Twilio Voice (Optional)

1. Create a [Twilio](https://www.twilio.com/) account
2. Purchase a phone number
3. Configure webhook for voice calls
4. Add credentials to `.env.local`

## API Endpoints 🔌

### WhatsApp Webhook
- **GET** `/api/webhooks/whatsapp` - Webhook verification
- **POST** `/api/webhooks/whatsapp` - Handle incoming messages

### Voice Webhook (Coming Soon)
- **POST** `/api/webhooks/voice` - Handle voice calls

## Project Structure 📁

```
src/
├── app/
│   ├── api/webhooks/          # API webhook handlers
│   ├── dashboard/             # Admin dashboard
│   ├── globals.css           # Global styles
│   ├── layout.jsx            # App layout
│   └── page.jsx              # Home page
├── lib/
│   ├── chiron-agent.js       # Main AI agent logic
│   ├── whatsapp-service.js   # WhatsApp API integration
│   └── booking-service.js    # Booking management
└── components/               # React components
```

## Key Components 🧩

### ChironAgent Class
The core AI agent that processes messages and generates responses:

```javascript
const agent = new ChironAgent({
  aiProvider: process.env.AI_PROVIDER,
  openaiApiKey: process.env.OPENAI_API_KEY,
  openaiModel: process.env.OPENAI_MODEL,
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL,
  restaurantInfo: { /* restaurant details */ }
});

const { response, updatedContext } = await agent.processMessage(
  userMessage,
  conversation
);
```

### WhatsAppService Class
Handles WhatsApp Business API integration:

```javascript
const whatsApp = new WhatsAppService(config);
await whatsApp.sendMessage(phoneNumber, message);
await whatsApp.sendQuickReplies(phoneNumber, message, buttons);
```

## Configuration Options ⚙️

### AI Provider
Select which LLM powers Chiron via the `AI_PROVIDER` environment variable:

- `openai` (default): Uses OpenAI GPT-4o mini or any model you configure via `OPENAI_MODEL`.
- `gemini`: Uses Google Gemini models configured via `GEMINI_MODEL`.

Ensure the corresponding API key (`OPENAI_API_KEY` or `GEMINI_API_KEY`) is set when enabling a provider.

### Restaurant Information
Configure your restaurant details in environment variables or programmatically:

```javascript
const restaurantInfo = {
  name: "Demo Restaurant",
  address: "123 Main St, City, State",
  cuisine: ["Italian", "American"],
  hours: {
    Monday: "11:00 AM - 10:00 PM",
    // ...
  },
  amenities: ["Outdoor Seating", "Full Bar"]
};
```

### AI Behavior
Customize the AI agent's responses and behavior:

- **Response Style**: Formal, casual, or friendly
- **Auto-confirmation**: Automatically confirm bookings
- **Intent Recognition**: Booking, inquiry, review, complaint handling

## Development 🔧

### Running Tests (Coming Soon)
```bash
npm run test
```

### Building for Production
```bash
npm run build
npm start
```

### Code Quality
```bash
npm run lint
npm run type-check
```

## Deployment 🚀

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect repository to Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy automatically

### Manual Deployment
```bash
npm run build
# Deploy the .next folder to your hosting provider
```

## Troubleshooting 🔍

### Common Issues

1. **WhatsApp webhook not receiving messages**
   - Verify webhook URL is publicly accessible
   - Check verify token matches Meta configuration
   - Ensure HTTPS is enabled

2. **OpenAI API errors**
   - Verify API key is valid and has credits
   - Check rate limits and usage

3. **Environment variables not loading**
   - Ensure `.env.local` exists in root directory
   - Restart development server after changes

### Debug Mode
Enable debug logging:
```env
NODE_ENV=development
DEBUG=chiron:*
```

## Contributing 🤝

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a pull request

## Roadmap 🗺️

- [ ] Voice call integration with Twilio
- [ ] Database persistence (PostgreSQL/MongoDB)
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Integration with POS systems
- [ ] Customer loyalty program integration
- [ ] SMS notifications
- [ ] Email integration

## License 📄

This project is licensed under the MIT License - see the LICENSE file for details.

## Support 💬

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Contact the development team

---

Built with ❤️ using Next.js and modern AI providers (OpenAI & Gemini)

## API Routes

This directory contains example API routes for the headless API app.

For more details, see [route.js file convention](https://nextjs.org/docs/app/api-reference/file-conventions/route).
