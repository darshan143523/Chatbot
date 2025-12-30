const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize Google Generative AI with your API key
// Note: You need to set your GEMINI_API_KEY in the .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'YOUR_API_KEY_HERE');

// Track API usage and errors
const apiStatus = {
  isQuotaExceeded: false,
  quotaResetTime: null,
  consecutiveErrors: 0,
  lastErrorTime: null
};

// Fallback responses when Gemini is not available
const fallbackResponses = {
  greetings: ['Hello!', 'Hi there!', 'Hey! How can I help you?', 'Greetings!'],
  farewells: ['Goodbye!', 'See you later!', 'Take care!', 'Bye!'],
  thanks: ['You\'re welcome!', 'No problem!', 'Glad I could help!', 'Anytime!'],
  fallback: ['I\'m not sure I understand.', 'Could you rephrase that?', 'I don\'t have an answer for that yet.', 'I\'m still learning about that.'],
  quotaExceeded: [
    'I\'m currently experiencing high demand. Please try again in a few minutes.',
    'My AI services are temporarily at capacity. I\'ll use my basic responses for now.',
    'I\'ve reached my API quota limit. I\'ll switch to simple mode for a while.'
  ]
};

// Helper function to get random response
function getRandomResponse(responseArray) {
  const randomIndex = Math.floor(Math.random() * responseArray.length);
  return responseArray[randomIndex];
}

// Fallback chatbot logic (used when Gemini API fails or is not configured)
function generateFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  if (apiStatus.isQuotaExceeded) {
    return getRandomResponse(fallbackResponses.quotaExceeded) + 
           " (Using fallback mode due to API quota limits)";
  } else if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
    return getRandomResponse(fallbackResponses.greetings);
  } else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye')) {
    return getRandomResponse(fallbackResponses.farewells);
  } else if (lowerMessage.includes('thank')) {
    return getRandomResponse(fallbackResponses.thanks);
  } else if (lowerMessage.includes('name')) {
    return "I'm ChatBot, your friendly AI assistant!";
  } else if (lowerMessage.includes('how are you')) {
    return "I'm doing well, thanks for asking! How can I help you today?";
  } else if (lowerMessage.includes('weather')) {
    return "I'm sorry, I don't have access to real-time weather data.";
  } else if (lowerMessage.includes('time')) {
    return `The current server time is ${new Date().toLocaleTimeString()}.`;
  } else {
    return getRandomResponse(fallbackResponses.fallback);
  }
}

// Handle API errors and detect quota limits
function handleApiError(error) {
  console.error('Error with Gemini API:', error);
  
  // Check if the error is a quota exceeded error (429)
  if (error.message && error.message.includes('429 Too Many Requests')) {
    console.log('\x1b[33m%s\x1b[0m', 'API quota exceeded. Switching to fallback mode.');
    
    // Extract retry delay if available
    let retryDelay = 60; // Default 60 seconds
    try {
      const retryDelayMatch = error.message.match(/retryDelay:"(\d+)s"/);
      if (retryDelayMatch && retryDelayMatch[1]) {
        retryDelay = parseInt(retryDelayMatch[1], 10);
      }
    } catch (e) {
      console.error('Error parsing retry delay:', e);
    }
    
    // Set quota exceeded status
    apiStatus.isQuotaExceeded = true;
    apiStatus.quotaResetTime = new Date(Date.now() + (retryDelay * 1000));
    
    // Log when we'll try again
    console.log(`Will try using API again after ${retryDelay} seconds (${apiStatus.quotaResetTime.toLocaleTimeString()})`);
    
    // Set a timer to reset the quota exceeded status
    setTimeout(() => {
      apiStatus.isQuotaExceeded = false;
      apiStatus.consecutiveErrors = 0;
      console.log('\x1b[32m%s\x1b[0m', 'Quota timer reset. Attempting to use API again.');
    }, retryDelay * 1000);
    
    return true; // This was a quota error
  }
  
  // Other errors
  apiStatus.consecutiveErrors++;
  apiStatus.lastErrorTime = new Date();
  
  // If we get too many consecutive errors, switch to fallback mode temporarily
  if (apiStatus.consecutiveErrors >= 3) {
    console.log('\x1b[33m%s\x1b[0m', 'Too many consecutive errors. Using fallback mode for 2 minutes.');
    apiStatus.isQuotaExceeded = true;
    
    // Reset after 2 minutes
    setTimeout(() => {
      apiStatus.isQuotaExceeded = false;
      apiStatus.consecutiveErrors = 0;
      console.log('\x1b[32m%s\x1b[0m', 'Error timer reset. Attempting to use API again.');
    }, 2 * 60 * 1000);
  }
  
  return false; // Not a quota error
}

// Check if we should use the API
function shouldUseGeminiApi() {
  // Don't use API if quota is exceeded
  if (apiStatus.isQuotaExceeded) {
    return false;
  }
  
  // Don't use API if it's not configured
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY') {
    return false;
  }
  
  return true;
}

// Use Google Gemini to generate a response
async function generateGeminiResponse(message) {
  // Check if we should use the API
  if (!shouldUseGeminiApi()) {
    console.log('Using fallback response (API unavailable or quota exceeded)');
    return generateFallbackResponse(message);
  }

  try {
    // Get the generative model (Gemini)
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

    // Start a chat session
    const chat = model.startChat({
      history: [
        {
          role: 'user',
          parts: 'You are a helpful and friendly chatbot assistant named ChatBot. Keep your responses concise and friendly. Limit responses to 2-3 sentences unless the question requires more detail.',
        },
        {
          role: 'model',
          parts: 'I understand! I am ChatBot, a helpful and friendly assistant. I will keep my responses concise and friendly, usually limiting them to 2-3 sentences unless more detail is needed.',
        },
      ],
      generationConfig: {
        maxOutputTokens: 150,
      },
    });

    // Send the message to Gemini and get a response
    const result = await chat.sendMessage(message);
    const response = result.response.text();
    
    // Reset consecutive errors counter on success
    apiStatus.consecutiveErrors = 0;
    
    return response;
  } catch (error) {
    // Handle API errors (this will set apiStatus if needed)
    handleApiError(error);
    
    // Fallback to basic response generation
    return generateFallbackResponse(message);
  }
}

// API Routes
app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }
  
  try {
    // Special case for ping message used by frontend to check connection
    if (message === 'ping') {
      return res.json({ 
        response: 'Connected to server!',
        status: {
          apiAvailable: shouldUseGeminiApi(),
          quotaExceeded: apiStatus.isQuotaExceeded,
          usingFallback: !shouldUseGeminiApi()
        }
      });
    }
    
    // Get response from Gemini
    const botResponse = await generateGeminiResponse(message);
    
    // Simulate a delay to make it feel more natural
    setTimeout(() => {
      res.json({ 
        response: botResponse,
        status: {
          apiAvailable: shouldUseGeminiApi(),
          quotaExceeded: apiStatus.isQuotaExceeded,
          usingFallback: !shouldUseGeminiApi()
        }
      });
    }, 500);
  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({ 
      error: 'Server error processing your message', 
      response: 'Sorry, I encountered an error. Please try again.' 
    });
  }
});

// Serve static files from the frontend
app.use(express.static(path.join(__dirname, '../frontend')));
  
// Fallback route for SPA
app.get('*', (req, res) => {
  res.sendFile(path.resolve(__dirname, '../frontend', 'index.html'));
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Visit http://localhost:${PORT} to use the chatbot`);
  
  // Log Gemini API status
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'YOUR_GEMINI_API_KEY') {
    console.log('\x1b[33m%s\x1b[0m', 'Warning: Gemini API key not configured. Using fallback responses.');
    console.log('Set your API key in the .env file to use Google Gemini AI.');
  } else {
    console.log('\x1b[32m%s\x1b[0m', 'Google Gemini AI is configured and ready to use!');
  }
}); 
