document.addEventListener('DOMContentLoaded', () => {
  // DOM elements
  const chatMessages = document.getElementById('chat-messages');
  const messageForm = document.getElementById('message-form');
  const messageInput = document.getElementById('message-input');
  const sendButton = document.getElementById('send-button');
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');

  // API endpoint - works for both development and production
  const API_URL = window.location.origin + '/api/chat';
  
  // State
  let isWaitingForResponse = false;
  
  // Check connection to backend
  checkConnection();

  // Add welcome message
  addBotMessage("Hello! I'm your friendly chatbot. How can I help you today?");

  // Event listeners
  messageForm.addEventListener('submit', handleSubmit);
  messageInput.addEventListener('input', handleInput);
  
  // Focus input on page load
  messageInput.focus();

  // Functions
  function handleSubmit(e) {
    e.preventDefault();
    const message = messageInput.value.trim();
    
    if (message === '' || isWaitingForResponse) return;
    
    // Add user message to chat
    addUserMessage(message);
    messageInput.value = '';
    updateSendButton();
    
    // Show typing indicator
    showTypingIndicator();
    
    // Send message to backend
    sendMessage(message);
  }

  function handleInput() {
    updateSendButton();
  }

  function updateSendButton() {
    const isEmpty = messageInput.value.trim() === '';
    sendButton.disabled = isEmpty || isWaitingForResponse;
    sendButton.classList.toggle('opacity-50', isEmpty || isWaitingForResponse);
    sendButton.classList.toggle('cursor-not-allowed', isEmpty || isWaitingForResponse);
  }

  function addUserMessage(text) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message user-message p-3';
    messageElement.textContent = text;
    chatMessages.appendChild(messageElement);
    scrollToBottom();
  }

  function addBotMessage(text) {
    const messageElement = document.createElement('div');
    messageElement.className = 'message bot-message p-3';
    messageElement.textContent = text;
    chatMessages.appendChild(messageElement);
    scrollToBottom();
  }

  function showTypingIndicator() {
    isWaitingForResponse = true;
    
    const indicator = document.createElement('div');
    indicator.className = 'message bot-message typing-indicator';
    indicator.id = 'typing-indicator';
    
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('div');
      dot.className = 'dot';
      indicator.appendChild(dot);
    }
    
    chatMessages.appendChild(indicator);
    scrollToBottom();
  }

  function hideTypingIndicator() {
    const indicator = document.getElementById('typing-indicator');
    if (indicator) {
      indicator.remove();
    }
    isWaitingForResponse = false;
  }

  function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
  }
  
  // Check connection to backend server
  async function checkConnection() {
    try {
      updateConnectionStatus('connecting');
      
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message: 'ping' }),
      });
      
      if (response.ok) {
        const data = await response.json();
        
        if (data.status && data.status.quotaExceeded) {
          updateConnectionStatus('quota-exceeded');
        } else if (data.status && !data.status.apiAvailable) {
          updateConnectionStatus('fallback');
        } else {
          updateConnectionStatus('connected');
        }
      } else {
        updateConnectionStatus('error');
      }
    } catch (error) {
      console.error('Connection error:', error);
      updateConnectionStatus('error');
    }
  }
  
  // Update connection status UI
  function updateConnectionStatus(status) {
    switch(status) {
      case 'connecting':
        statusDot.className = 'inline-block w-2 h-2 rounded-full bg-yellow-400 mr-2';
        statusText.textContent = 'Connecting...';
        break;
      case 'connected':
        statusDot.className = 'inline-block w-2 h-2 rounded-full bg-green-500 mr-2';
        statusText.textContent = 'Connected';
        setTimeout(() => {
          statusText.textContent = 'Online';
        }, 2000);
        break;
      case 'quota-exceeded':
        statusDot.className = 'inline-block w-2 h-2 rounded-full bg-orange-500 mr-2';
        statusText.textContent = 'API Quota Exceeded';
        addBotMessage('⚠️ API quota exceeded. I\'ll use my basic responses for now. Please try again later.');
        break;
      case 'fallback':
        statusDot.className = 'inline-block w-2 h-2 rounded-full bg-blue-500 mr-2';
        statusText.textContent = 'Basic Mode';
        break;
      case 'error':
        statusDot.className = 'inline-block w-2 h-2 rounded-full bg-red-500 mr-2';
        statusText.textContent = 'Connection Error';
        addBotMessage('⚠️ Cannot connect to server. Please check your connection or try again later.');
        break;
    }
  }

  async function sendMessage(message) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ message }),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();
      
      // Check for API status
      if (data.status) {
        if (data.status.quotaExceeded) {
          updateConnectionStatus('quota-exceeded');
        } else if (!data.status.apiAvailable) {
          updateConnectionStatus('fallback');
        } else {
          updateConnectionStatus('connected');
        }
      } else {
        updateConnectionStatus('connected');
      }
      
      // Remove typing indicator and add bot response
      setTimeout(() => {
        hideTypingIndicator();
        addBotMessage(data.response);
        updateSendButton();
        // Focus back on input after response
        messageInput.focus();
      }, 500); // Add a small delay to make it feel more natural
    } catch (error) {
      console.error('Error:', error);
      hideTypingIndicator();
      addBotMessage('Sorry, I encountered an error. Please try again.');
      isWaitingForResponse = false;
      updateSendButton();
      updateConnectionStatus('error');
    }
  }
  
  // Handle Enter key for sending and Shift+Enter for new line
  messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const submitEvent = new Event('submit', { cancelable: true });
      messageForm.dispatchEvent(submitEvent);
    }
  });
});

