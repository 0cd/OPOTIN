# OPOTIN Frontend

A React-based chatbot interface for the TAMK Student Guide Assistant. This application provides students with instant answers about TAMK (Tampere University of Applied Sciences) through an AI-powered conversational interface.

## Features

- **Real-time Chat Interface** - WebSocket-based communication with the Copilot Studio agent via Direct Line API
- **Persistent Chat History** - Messages are stored in session storage
- **Markdown Support** - Bot responses support rich formatting including lists, tables, code blocks, and more
- **Responsive Design** - Mobile-friendly chat interface with smooth animations
- **Typing Indicators** - Visual feedback when the bot is processing a response
- **Auto-scroll Management** - Smart scrolling with manual control when needed
- **Message Timestamps** - Context-aware time formatting (Today, Yesterday, or Date)
- **Copy Message Feature** - Easy copying of messages to clipboard
- **Chat Management** - Clear conversation history to start fresh

## Tech Stack

- **React 19** - UI library
- **TypeScript** - Type-safe development
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **React Markdown** - Markdown rendering with GFM support
- **React Icons** - Icon library
- **Moment.js** - Date/time formatting

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn
- Running [backend server](../server/README.md) on `http://localhost:3000`

## Installation

1. **Install dependencies:**

   ```sh
   npm install
   ```

2. **Start the development server:**

   ```sh
   npm run dev
   ```

3. **Build for production:**

   ```sh
   npm run build
   ```

4. **Preview production build:**
   ```sh
   npm run preview
   ```

## Project Structure

```
frontend/
├── src/
│   ├── components/         # React components
│   │   ├── Chatbot.tsx     # Main chat component with WebSocket logic
│   │   ├── ChatHeader.tsx  # Chat header with controls
│   │   ├── ChatInput.tsx   # Message input with auto-resize
│   │   ├── ChatMessage.tsx # Individual message display
│   │   ├── Hero.tsx        # Landing page content
│   │   ├── LoadingIndicator.tsx
│   │   ├── ScrollToBottomButton.tsx
│   │   └── Tooltip.tsx     # Reusable tooltip component
│   ├── utils/              # Utility functions
│   │   ├── formatMessageText.tsx     # Markdown formatting
│   │   └── formatMessageTimestamp.ts # Time formatting
│   ├── types.ts            # TypeScript type definitions
│   ├── App.tsx             # Root component
│   ├── main.tsx            # Application entry point
│   ├── global.css          # Global styles and CSS variables
│   └── index.css           # Tailwind imports
├── index.html              # HTML template
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
└── package.json            # Dependencies and scripts
```

## Key Components

### Chatbot

The main component ([`Chatbot.tsx`](src/components/Chatbot.tsx)) handles:

- WebSocket connection to Direct Line API
- Message state management
- Session storage persistence
- Conversation initialization
- Response timeout handling (1 minute)
- Automatic reconnection on WebSocket disconnect

### ChatMessage

[`ChatMessage.tsx`](src/components/ChatMessage.tsx) displays individual messages with:

- Markdown rendering for bot messages
- Copy to clipboard functionality
- Sender-specific styling
- Timestamp formatting

### ChatInput

[`ChatInput.tsx`](src/components/ChatInput.tsx) provides:

- Auto-resizing textarea (up to 4 lines)
- Enter to send, Shift+Enter for new line
- Disabled state during bot response
- Scroll-to-bottom button

## Configuration

### Server URL

The frontend connects to the backend server at `http://localhost:3000`. To change this, modify the `SERVER_URL` constant in [`Chatbot.tsx`](src/components/Chatbot.tsx):

```tsx
const SERVER_URL = "http://localhost:3000";
```

### Styling

Custom CSS variables are defined in [`global.css`](src/global.css):

- `--primary: #4e008e` - Primary brand color
- `--primary-light: #9750fa` - Lighter variant
- `--open-sans` - Font family

## Session Storage Keys

- `opotin_chat_messages` - Chat message history
- `opotin_conversation` - Direct Line conversation details
- `opotin_watermark` - WebSocket message watermark for deduplication

## Available Scripts

- `npm run dev` - Start development server (default port: 5173)
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Browser Support

Modern browsers with ES2022 support:

- Chrome/Edge 90+
- Firefox 88+
- Safari 14.1+

## Troubleshooting

### Chat not connecting

- Ensure the [backend server](../server/README.md) is running on port 3000
- Check browser console for WebSocket errors
- Verify the Direct Line secret is configured in the backend

### Messages not appearing

- Check if WebSocket connection is established in Network tab
- Clear session storage and refresh the page
- Verify the conversation was initialized successfully

### Styling issues

- Clear browser cache
- Ensure Tailwind CSS is properly installed
- Check that custom CSS variables are defined in [`global.css`](src/global.css)

## Development Notes

- The chat uses session storage, so messages persist during the session but are cleared when the tab is closed
- WebSocket automatically reconnects after 3 seconds if disconnected
- Bot response timeout is set to 1 minute
- Messages are deduplicated using the Direct Line watermark system

## Contributing

When making changes:

1. Follow the existing code style
2. Update TypeScript types in [`types.ts`](src/types.ts) as needed
3. Test chat functionality thoroughly
4. Ensure responsive design works on mobile devices
5. Run `npm run lint` before committing

## License

This project is part of the OPOTIN (TAMK Student Guide) system.
