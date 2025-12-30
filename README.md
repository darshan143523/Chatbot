# Node.js Chatbot with Google Gemini AI

A modern chatbot application with Node.js backend and vanilla JavaScript/Tailwind CSS frontend, powered by Google's Gemini 1.5 Pro AI model.

## Features

- Real-time chat interface with a smart AI chatbot
- Powered by Google's Gemini 1.5 Pro AI for advanced natural language responses
- Node.js/Express backend
- Modern UI with Tailwind CSS
- Connection status indicator
- Typing indicators
- Mobile-responsive design
- Fallback to pattern matching when Gemini API is unavailable

## Screenshots

![Chatbot UI](https://i.imgur.com/example.png)

## Prerequisites

- Node.js (v14 or later)
- npm or yarn
- Google Gemini API key (get one from https://ai.google.dev/)

## Quick Start

For the quickest way to get up and running:

```bash
# Clone the repository (if you haven't already)
git clone <your-repo-url>
cd chatbot-app

# Install dependencies and start the server
cd backend
npm install

# Set up your Gemini API key
# Create a .env file in the backend directory with:
# GEMINI_API_KEY=your_api_key_here

# Start the server
npm start
```

Then open your browser to http://localhost:5000

## Installation (Development)

### Setup Backend

1. Navigate to the backend folder:
   ```
   cd backend
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env` file in the backend directory with your Gemini API key:
   ```
   PORT=5000
   NODE_ENV=development
   GEMINI_API_KEY=your_api_key_here
   ```
   You can get a Gemini API key from the [Google AI Studio](https://ai.google.dev/).

4. Start the backend server in development mode:
   ```
   npm run dev
   ```
   The server will run on http://localhost:5000

### Frontend

The frontend is already integrated with the backend. When you run the backend server, it will automatically serve the frontend files.

For frontend development, you can directly edit the files in the `frontend` directory:
- `index.html` - Main HTML structure
- `style.css` - Custom styles beyond Tailwind
- `index.js` - JavaScript for chat functionality

## How to Use

1. Once the server is running, open your browser and navigate to http://localhost:5000
2. You'll see the chat interface with a welcome message from the bot
3. Type your message in the input field and press Enter or click the send button
4. The chatbot will respond using Google Gemini's AI capabilities

## About Google Gemini Integration

This chatbot uses Google's Gemini 1.5 Pro AI model to generate responses. The integration includes:

- Handling API calls to Google Gemini
- Proper error handling with fallback responses
- Chat history context for better conversations
- Response length limitations for better UX

If the Gemini API key is not configured or the API is temporarily unavailable, the chatbot will automatically fall back to simple pattern matching.

## Troubleshooting

Common issues:
- `[404 Not Found] models/gemini-pro`: This error occurs if you're using an outdated model name. The code has been updated to use `gemini-1.5-pro` which is the current version.
- API key errors: Ensure your API key is correctly set in the `.env` file and that you have proper access to the Gemini API.
- If responses are slow, this is normal as the model may take a moment to generate high-quality responses.

## Extending the Chatbot

To add more capabilities:
1. Edit the `backend/server.js` file
2. Modify the chat configuration or prompts in the `generateGeminiResponse` function
3. Restart the server

## Deployment

For production deployment:

```bash
cd backend
npm run deploy
```

This will build the frontend assets and start the server in production mode.

## License

MIT 