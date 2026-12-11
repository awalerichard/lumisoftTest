# Chiron AI - React Component Architecture

## Overview

Chiron AI has been fully refactored into a modular React component architecture. This document provides a complete guide to the component structure, custom hooks, and context providers.

---

## 📁 Project Structure

```
src/
├── hooks/                    # Custom React hooks
│   ├── index.js             # Central export
│   ├── useAI.js             # AI provider hook
│   ├── useConversation.js   # Multi-turn conversations
│   ├── useTwilioVoice.js    # Voice call management
│   ├── useWhatsApp.js       # WhatsApp messaging
│   ├── useBooking.js        # Booking CRUD operations
│   └── useRestaurantInfo.js # Restaurant data
│
├── contexts/                 # Global state management
│   ├── index.js             # Central export
│   ├── AIContext.jsx        # AI provider state
│   ├── TwilioContext.jsx    # Twilio state
│   └── BookingContext.jsx   # Booking state
│
├── components/               # React UI components
│   ├── chat/                # Chat interface
│   │   ├── ChatContainer.jsx
│   │   ├── ChatWindow.jsx
│   │   └── MessageInput.jsx
│   │
│   ├── voice/               # Voice call interface
│   │   └── VoiceCallPanel.jsx
│   │
│   └── booking/             # Booking management
│       ├── BookingForm.jsx
│       └── BookingList.jsx
│
├── app/api/                  # Next.js API routes
│   ├── ai/
│   │   ├── config/route.js
│   │   └── chat/route.js
│   ├── twilio/
│   │   ├── config/route.js
│   │   └── make-call/route.js   # Disabled placeholder (outbound removed)
│   └── bookings/
│       └── route.js
│
└── lib/                      # Utility libraries
    ├── chiron-agent.js      # Core AI agent
    └── ai-providers/        # AI provider implementations
```

---

## 🎣 Custom Hooks

### `useAI`
Manages AI interactions with support for multiple providers (Gemini, OpenAI).

```jsx
import { useAI } from '@/hooks';

function MyComponent() {
  const { sendMessage, isLoading, response, error } = useAI({
    provider: 'gemini',
    model: 'gemini-2.0-flash-exp'
  });

  const handleSend = async () => {
    const result = await sendMessage('Hello, AI!', {
      context: { user: 'John' }
    });
  };

  return (
    <div>
      {isLoading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {response && <p>{response.text}</p>}
    </div>
  );
}
```

### `useConversation`
Manages multi-turn conversations with message history and context.

```jsx
import { useConversation } from '@/hooks';

function ChatComponent() {
  const {
    messages,
    sendMessage,
    clearConversation,
    isLoading,
    context,
  } = useConversation({
    provider: 'gemini',
    restaurantInfo: {...}
  });

  return (
    <div>
      {messages.map(msg => (
        <div key={msg.id}>{msg.content}</div>
      ))}
      <button onClick={() => sendMessage('Book a table')}>
        Send
      </button>
    </div>
  );
}
```

### `useTwilioVoice`
Monitors inbound Twilio voice sessions. Outbound dialing is intentionally disabled so the agent only answers calls.

```jsx
import { useTwilioVoice } from '@/hooks';

function VoiceComponent() {
  const {
    endCall,
    isCallActive,
    callStatus,
    transcript,
  } = useTwilioVoice({
    onCallEnded: (callSid) => console.log('Ended:', callSid),
  });

  return (
    <div>
      {isCallActive ? (
        <>
          <p>Status: {callStatus}</p>
          <p>Transcript: {transcript}</p>
          <button onClick={endCall}>End Call</button>
        </>
      ) : (
        <p>Waiting for inbound calls...</p>
      )}
    </div>
  );
}
```

### `useBooking`
Manages booking operations (CRUD).

```jsx
import { useBooking } from '@/hooks';

function BookingComponent() {
  const {
    bookings,
    createBooking,
    updateBooking,
    cancelBooking,
    checkAvailability,
  } = useBooking();

  const handleCreate = async () => {
    const booking = await createBooking({
      date: '2025-10-15',
      time: '19:00',
      partySize: 4,
      customerName: 'John Smith',
      customerPhone: '+1-555-0123',
    });
  };

  return (
    <div>
      {bookings.map(booking => (
        <div key={booking.id}>{booking.customerName}</div>
      ))}
    </div>
  );
}
```

### `useWhatsApp`
Manages WhatsApp message sending.

```jsx
import { useWhatsApp } from '@/hooks';

function WhatsAppComponent() {
  const {
    sendMessage,
    sendQuickReplies,
    messages,
  } = useWhatsApp();

  const handleSend = async () => {
    await sendMessage('+1-555-0123', 'Hello!');
  };

  return <button onClick={handleSend}>Send WhatsApp</button>;
}
```

---

## 🌍 Context Providers

### `AIProvider`
Provides global AI configuration.

```jsx
import { AIProvider, useAIContext } from '@/contexts';

function App() {
  return (
    <AIProvider defaultProvider="gemini">
      <YourApp />
    </AIProvider>
  );
}

function YourComponent() {
  const { provider, model, switchProvider } = useAIContext();

  return (
    <div>
      <p>Current Provider: {provider}</p>
      <button onClick={() => switchProvider('openai')}>
        Switch to OpenAI
      </button>
    </div>
  );
}
```

### `TwilioProvider`
Provides Twilio connection state.

```jsx
import { TwilioProvider, useTwilioContext } from '@/contexts';

function App() {
  return (
    <TwilioProvider>
      <YourApp />
    </TwilioProvider>
  );
}

function YourComponent() {
  const { isConnected, activeCall, config } = useTwilioContext();

  return (
    <div>
      {isConnected ? 'Connected' : 'Disconnected'}
      {activeCall && <p>Call in progress</p>}
    </div>
  );
}
```

### `BookingProvider`
Provides global booking state.

```jsx
import { BookingProvider, useBookingContext } from '@/contexts';

function App() {
  return (
    <BookingProvider>
      <YourApp />
    </BookingProvider>
  );
}

function YourComponent() {
  const { bookings, selectedDate, setSelectedDate } = useBookingContext();

  return (
    <div>
      <input
        type="date"
        value={selectedDate}
        onChange={(e) => setSelectedDate(e.target.value)}
      />
      <p>Bookings: {bookings.length}</p>
    </div>
  );
}
```

---

## 🧩 React Components

### `ChatContainer`
Complete chat interface with AI conversation.

```jsx
import ChatContainer from '@/components/chat/ChatContainer';

function Page() {
  return (
    <div className="h-screen">
      <ChatContainer
        provider="gemini"
        restaurantInfo={{
          name: 'Demo Restaurant',
          address: '123 Main St',
        }}
      />
    </div>
  );
}
```

### `BookingForm`
Form for creating new bookings.

```jsx
import BookingForm from '@/components/booking/BookingForm';

function Page() {
  return (
    <BookingForm
      onSuccess={(booking) => console.log('Created:', booking)}
      onCancel={() => console.log('Cancelled')}
    />
  );
}
```

### `BookingList`
Display and manage bookings.

```jsx
import BookingList from '@/components/booking/BookingList';

function Page() {
  return (
    <BookingList
      filters={{ status: 'confirmed', date: '2025-10-15' }}
    />
  );
}
```

### `VoiceCallPanel`
Voice call interface.

```jsx
import VoiceCallPanel from '@/components/voice/VoiceCallPanel';

function Page() {
  return <VoiceCallPanel />;
}
```

---

## 🚀 Complete Example

Here's a complete example of a page using multiple components:

```jsx
'use client';

import { AIProvider, TwilioProvider, BookingProvider } from '@/contexts';
import ChatContainer from '@/components/chat/ChatContainer';
import VoiceCallPanel from '@/components/voice/VoiceCallPanel';
import BookingList from '@/components/booking/BookingList';
import { useRestaurantInfo } from '@/hooks';

export default function DashboardPage() {
  const { info: restaurantInfo, isLoading } = useRestaurantInfo();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <AIProvider defaultProvider="gemini">
      <TwilioProvider>
        <BookingProvider>
          <div className="grid md:grid-cols-2 gap-6 p-6">
            {/* Chat Interface */}
            <div className="h-[600px]">
              <ChatContainer
                provider="gemini"
                restaurantInfo={restaurantInfo}
              />
            </div>

            {/* Voice Call Panel */}
            <div>
              <VoiceCallPanel />
            </div>

            {/* Bookings */}
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold mb-4">Today's Bookings</h2>
              <BookingList
                filters={{
                  date: new Date().toISOString().split('T')[0],
                }}
              />
            </div>
          </div>
        </BookingProvider>
      </TwilioProvider>
    </AIProvider>
  );
}
```

---

## 🔧 Twilio Integration

The Twilio integration is now fully configured with your credentials:

- **Account SID**: `YOUR_TWILIO_ACCOUNT_SID`
- **Phone Number**: `+17084016197`
- **Auth Token**: Configured in `.env.local`

### Testing Voice Calls

1. Start the app: `npm run dev`
2. Navigate to a page with `VoiceCallPanel`
3. Enter a phone number
4. Click "Make Call"
5. The AI will handle the conversation automatically

---

## 🎯 Benefits of Component Architecture

1. **Reusability**: Use components anywhere in your app
2. **Maintainability**: Each component has a single responsibility
3. **Testability**: Easy to test individual components
4. **Type Safety**: Can add TypeScript easily
5. **Performance**: React's optimization benefits
6. **Scalability**: Add new features without touching existing code

---

## 📚 Next Steps

1. **Add TypeScript**: Convert `.jsx` to `.tsx` for type safety
2. **Add Tests**: Write unit tests for hooks and components
3. **Add Storybook**: Document components visually
4. **Add Error Boundaries**: Better error handling
5. **Add Loading States**: Skeleton screens and spinners
6. **Add Animations**: Framer Motion for smooth transitions

---

## 🆘 Troubleshooting

### Hooks Not Working
- Ensure you're using hooks inside functional components
- Wrap your app with the required context providers

### API Routes Failing
- Check `.env.local` has all required variables
- Ensure backend server is running (`npm run server`)
- Check browser console for error details

### Twilio Calls Not Working
- Verify Twilio credentials in `.env.local`
- Check your Twilio account has sufficient balance
- Ensure phone numbers are in E.164 format (+1234567890)

---

**Your Chiron AI is now a fully componentized React application!** 🎉
