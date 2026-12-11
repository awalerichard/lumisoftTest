#!/bin/bash

# Chiron AI - React Component Quick Reference
# Run this to see all available components and hooks

echo "🎨 ============================================"
echo "   Chiron AI - React Component Quick Reference"
echo "============================================"
echo ""

echo "📁 Project Structure:"
echo "  src/hooks/          - Custom React hooks"
echo "  src/contexts/       - Context providers"
echo "  src/components/     - UI components"
echo "  src/app/api/        - API routes"
echo ""

echo "🎣 Custom Hooks:"
echo "  useAI()             - AI provider integration"
echo "  useConversation()   - Multi-turn conversations"
echo "  useTwilioVoice()    - Inbound voice monitoring"
echo "  useWhatsApp()       - WhatsApp messaging"
echo "  useBooking()        - Booking CRUD operations"
echo "  useRestaurantInfo() - Restaurant data"
echo ""

echo "🌍 Context Providers:"
echo "  <AIProvider>        - Global AI state"
echo "  <TwilioProvider>    - Twilio connection state"
echo "  <BookingProvider>   - Global booking state"
echo ""

echo "🧩 UI Components:"
echo "  <ChatContainer />   - Complete chat interface"
echo "  <ChatWindow />      - Message display"
echo "  <MessageInput />    - Message input"
echo "  <VoiceCallPanel />  - Voice call UI"
echo "  <BookingForm />     - Create/edit bookings"
echo "  <BookingList />     - Display bookings"
echo ""

echo "🔌 API Routes:"
echo "  GET  /api/ai/config        - Get AI configuration"
echo "  POST /api/ai/chat          - Send messages to AI"
echo "  GET  /api/twilio/config    - Get Twilio config"
echo "  POST /api/twilio/make-call - Disabled (inbound only)"
echo ""

echo "🚀 Quick Start:"
echo "  1. npm run dev                    - Start development server"
echo "  2. Open http://localhost:3000     - View app"
echo "  3. Check REACT_COMPONENTS.md      - Full documentation"
echo ""

echo "📝 Example Usage:"
echo "  import { useConversation } from '@/hooks';"
echo "  import ChatContainer from '@/components/chat/ChatContainer';"
echo "  import { AIProvider } from '@/contexts';"
echo ""

echo "🔧 Twilio Configuration:"
echo "  Account SID: YOUR_TWILIO_ACCOUNT_SID"
echo "  Phone:       +17084016197"
echo "  Status:      ✅ Configured in .env.local"
echo ""

echo "📚 Documentation:"
echo "  REACT_COMPONENTS.md       - Component architecture guide"
echo "  REACT_REFACTOR_SUMMARY.md - Summary of changes"
echo "  AI_ACTIVATION_GUIDE.md    - AI setup guide"
echo ""

echo "💡 Tips:"
echo "  - All hooks must be used inside components"
echo "  - Wrap your app with context providers"
echo "  - Check console for errors"
echo "  - Use TypeScript for better DX"
echo ""

echo "✅ Everything is ready to use!"
echo "============================================"
