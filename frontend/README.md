# Modern Chatbot Frontend

A sleek and responsive chatbot UI built with HTML, CSS, and vanilla JavaScript, styled with Tailwind CSS.

## Features

- Clean, modern design with Tailwind CSS
- Smooth animations and transitions
- Typing indicators
- Responsive layout
- No framework dependencies (vanilla JS)

## Getting Started

### Prerequisites

No build step required! This is a simple static frontend.

### Installation

1. Clone the repository
2. Make sure the backend server is running on port 5000 (see main README.md)
3. Open `index.html` in your browser or serve it with a simple HTTP server

For local development with live server:
```bash
# Using Python 3
python -m http.server

# Using Node.js
npx serve
```

## Structure

- `index.html` - Main HTML structure
- `style.css` - Custom styles beyond Tailwind
- `index.js` - JavaScript for chat functionality
- `tailwind.config.js` - Tailwind CSS configuration

## Customization

### Colors and Theme

To customize the colors and theme, edit the `tailwind.config.js` file:

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        primary: {
          // Change these values to update your color scheme
        }
      }
    }
  }
}
```

### Chat Behavior

To modify the chatbot's behavior, update the JavaScript in `index.js`. The main API endpoint is defined at the top of the file:

```js
const API_URL = 'http://localhost:5000/api/chat';
```

## Browser Support

This frontend supports all modern browsers:
- Chrome
- Firefox
- Safari
- Edge 