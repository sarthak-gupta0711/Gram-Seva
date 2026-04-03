import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useLanguage } from './LanguageContext';

const ChatbotContext = createContext();

export const useChatbot = () => {
  const context = useContext(ChatbotContext);
  if (!context) {
    throw new Error('useChatbot must be used within a ChatbotProvider');
  }
  return context;
};

export const ChatbotProvider = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();
  const { t } = useLanguage();

  // Initialize with welcome message when user changes
  useEffect(() => {
    const welcomeMessage = {
      id: `welcome-${Date.now()}`,
      text: user 
        ? t('chatbotWelcomeUser', { name: user.name }) || `Hello ${user.name}! I'm GramBot, your village assistant. How can I help you today?`
        : t('chatbotWelcomeGuest') || 'Hello! I\'m GramBot, your village assistant. Please log in for personalized assistance, or ask me general questions about GramSeva.',
      sender: 'bot',
      timestamp: new Date(),
      isWelcome: true
    };

    setMessages([welcomeMessage]);
    setUnreadCount(0);
  }, [user, t]);

  const addMessage = (message) => {
    const newMessage = {
      ...message,
      id: message.id || Date.now(),
      timestamp: message.timestamp || new Date()
    };

    setMessages(prev => [...prev, newMessage]);

    // Increment unread count if chatbot is closed and message is from bot
    if (!isOpen && message.sender === 'bot') {
      setUnreadCount(prev => prev + 1);
    }
  };

  const clearMessages = () => {
    const welcomeMessage = {
      id: `welcome-${Date.now()}`,
      text: user 
        ? t('chatbotWelcomeUser', { name: user.name }) || `Hello ${user.name}! I'm GramBot, your village assistant. How can I help you today?`
        : t('chatbotWelcomeGuest') || 'Hello! I\'m GramBot, your village assistant. Please log in for personalized assistance, or ask me general questions about GramSeva.',
      sender: 'bot',
      timestamp: new Date(),
      isWelcome: true
    };

    setMessages([welcomeMessage]);
    setUnreadCount(0);
  };

  const openChatbot = () => {
    setIsOpen(true);
    setUnreadCount(0);
  };

  const closeChatbot = () => {
    setIsOpen(false);
  };

  const toggleChatbot = () => {
    if (isOpen) {
      closeChatbot();
    } else {
      openChatbot();
    }
  };

  // Predefined quick responses for common queries
  const getQuickResponse = (query) => {
    const lowerQuery = query.toLowerCase();
    
    const responses = {
      greeting: {
        keywords: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
        response: user 
          ? t('chatbotGreetingUser', { name: user.name }) || `Hello ${user.name}! How can I assist you today?`
          : t('chatbotGreetingGuest') || 'Hello! I\'m GramBot. How can I help you with GramSeva today?',
        suggestions: [
          t('chatbotSuggestionComplaint') || 'File a complaint',
          t('chatbotSuggestionTrack') || 'Track my complaints',
          t('chatbotSuggestionHelp') || 'Get help'
        ]
      },
      complaint: {
        keywords: ['complaint', 'issue', 'problem', 'report', 'file'],
        response: user 
          ? t('chatbotComplaintHelp') || 'I can help you file a complaint! You can go to the Complaint Form page or tell me about your issue and I\'ll guide you through the process.'
          : t('chatbotComplaintLogin') || 'To file a complaint, please log in first. Once logged in, I can help you navigate the complaint process.',
        suggestions: user ? [
          t('chatbotSuggestionNewComplaint') || 'File new complaint',
          t('chatbotSuggestionViewComplaints') || 'View my complaints',
          t('chatbotSuggestionComplaintTypes') || 'What can I complain about?'
        ] : [
          t('chatbotSuggestionLogin') || 'Login to file complaint'
        ]
      },
      track: {
        keywords: ['track', 'status', 'progress', 'update'],
        response: user
          ? t('chatbotTrackHelp') || 'You can track your complaints on the Track Complaint page. Would you like me to guide you there?'
          : t('chatbotTrackLogin') || 'Please log in to track your complaints. I\'ll be happy to help once you\'re authenticated.',
        suggestions: user ? [
          t('chatbotSuggestionTrackPage') || 'Go to Track page',
          t('chatbotSuggestionRecentComplaints') || 'Show recent complaints'
        ] : [
          t('chatbotSuggestionLogin') || 'Login to track complaints'
        ]
      },
      help: {
        keywords: ['help', 'how', 'guide', 'tutorial', 'support'],
        response: t('chatbotGeneralHelp') || 'I\'m here to help! I can assist with filing complaints, tracking issues, navigating the platform, and answering questions about village services. What would you like to know?',
        suggestions: [
          t('chatbotSuggestionNavigation') || 'How to navigate',
          t('chatbotSuggestionFeatures') || 'Platform features',
          t('chatbotSuggestionContact') || 'Contact support'
        ]
      },
      dashboard: {
        keywords: ['dashboard', 'analytics', 'statistics', 'reports'],
        response: user && user.role === 'authority'
          ? t('chatbotDashboardHelp') || 'As an authority user, you can access the Dashboard and Analytics pages to view complaint statistics and manage village issues.'
          : user
          ? t('chatbotDashboardCitizen') || 'You can view the dashboard to see community updates and your complaint history.'
          : t('chatbotDashboardLogin') || 'Please log in to access dashboard features.',
        suggestions: user ? [
          t('chatbotSuggestionViewDashboard') || 'View Dashboard',
          user.role === 'authority' ? (t('chatbotSuggestionAnalytics') || 'View Analytics') : (t('chatbotSuggestionMyActivity') || 'My Activity')
        ].filter(Boolean) : [
          t('chatbotSuggestionLogin') || 'Login for dashboard access'
        ]
      }
    };

    // Find matching response
    for (const [key, responseData] of Object.entries(responses)) {
      if (responseData.keywords.some(keyword => lowerQuery.includes(keyword))) {
        return {
          text: responseData.response,
          suggestions: responseData.suggestions || []
        };
      }
    }

    // Default response
    return {
      text: t('chatbotDefaultResponse') || 'I\'m still learning! Could you rephrase your question? I can help with complaints, tracking issues, navigation, and general GramSeva questions.',
      suggestions: [
        t('chatbotSuggestionComplaint') || 'File a complaint',
        t('chatbotSuggestionTrack') || 'Track complaints',
        t('chatbotSuggestionHelp') || 'Get help',
        t('chatbotSuggestionContact') || 'Contact support'
      ]
    };
  };

  const value = {
    isOpen,
    messages,
    unreadCount,
    addMessage,
    clearMessages,
    openChatbot,
    closeChatbot,
    toggleChatbot,
    getQuickResponse
  };

  return (
    <ChatbotContext.Provider value={value}>
      {children}
    </ChatbotContext.Provider>
  );
};

export default ChatbotContext;
