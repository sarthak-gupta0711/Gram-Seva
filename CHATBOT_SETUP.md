# GramSeva Chatbot Setup Guide

## Overview
The GramSeva chatbot (GramBot) is an intelligent assistant that helps users navigate the platform, file complaints, track issues, and get help with village services.

## Features
- 🤖 **Smart Responses**: Context-aware responses based on user queries
- 🔐 **Authentication Integration**: Personalized responses for logged-in users
- 🌐 **Multi-language Support**: Integrated with existing language system
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 💾 **Chat History**: Stores conversations in MongoDB
- 🎯 **Quick Suggestions**: Provides relevant action buttons
- 📊 **Role-based Responses**: Different responses for citizens vs authorities

## What's Been Added

### Frontend Components
1. **Chatbot.js** - Main chatbot UI component with floating widget
2. **Chatbot.css** - Modern, responsive styling with animations
3. **ChatbotContext.js** - State management for chat functionality

### Backend Components
1. **ChatMessage.js** - MongoDB model for storing chat messages
2. **chatbot.js** - API routes for handling chat requests
3. **Server integration** - Added chatbot routes to main server

### Integration
- Added to App.js with proper context providers
- Integrated with existing AuthContext and LanguageContext
- Floating widget appears on all pages

## Chatbot Capabilities

### For All Users
- General help and navigation guidance
- Information about GramSeva features
- Platform tutorials and support

### For Logged-in Citizens
- File new complaints with guidance
- Track complaint status
- View personal complaint history
- Dashboard navigation help

### For Authority Users
- All citizen features plus:
- Analytics and reporting guidance
- Complaint management assistance
- Administrative features help

## API Endpoints

### POST /api/chatbot/message
Send a message to the chatbot
```json
{
  "message": "How do I file a complaint?",
  "userId": "user_id_here",
  "context": {
    "currentPage": "/dashboard",
    "userRole": "citizen"
  }
}
```

### GET /api/chatbot/history/:userId
Get chat history for a user

### POST /api/chatbot/feedback/:messageId
Submit feedback for a chat response

## Usage Instructions

1. **Install Dependencies** (if not already done):
   ```bash
   # Frontend
   cd gram-frontend
   npm install

   # Backend
   cd gram-backend
   npm install
   ```

2. **Start the Application**:
   ```bash
   # Start backend (from gram-backend directory)
   npm start

   # Start frontend (from gram-frontend directory)
   npm start
   ```

3. **Using the Chatbot**:
   - Look for the floating chat icon in the bottom-right corner
   - Click to open/close the chatbot
   - Type messages or click suggested actions
   - Clear chat history with the trash icon
   - Unread message count shows when chatbot is closed

## Sample Interactions

### Filing a Complaint
- User: "I need to file a complaint"
- Bot: Provides guidance and quick actions for complaint filing

### Tracking Status
- User: "What's the status of my complaints?"
- Bot: Shows recent complaints with status updates

### General Help
- User: "How do I use this platform?"
- Bot: Provides navigation help and feature overview

## Customization

### Adding New Responses
Edit the `generateResponse` function in `/gram-backend/routes/chatbot.js` to add new response patterns.

### Styling Changes
Modify `/gram-frontend/src/components/Chatbot.css` for visual customizations.

### Language Support
Add new translation keys to your language files for chatbot messages.

## Technical Notes

- Uses fallback responses when backend is unavailable
- Implements typing indicators for better UX
- Stores chat history for analytics and improvement
- Supports message suggestions for quick actions
- Mobile-responsive design with proper touch interactions

## Troubleshooting

1. **Chatbot not appearing**: Check if Chatbot component is imported in App.js
2. **API errors**: Ensure backend server is running and chatbot routes are registered
3. **Styling issues**: Verify Chatbot.css is imported correctly
4. **Context errors**: Make sure ChatbotProvider wraps the app properly

The chatbot is now fully integrated and ready to use! 🚀
