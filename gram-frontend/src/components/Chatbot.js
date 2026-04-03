import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useChatbot } from '../contexts/ChatbotContext';
import axios from 'axios';
import './Chatbot.css';

const Chatbot = () => {
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const { user } = useAuth();
  const { t } = useLanguage();
  const { 
    isOpen, 
    messages, 
    unreadCount, 
    addMessage, 
    clearMessages, 
    toggleChatbot, 
    getQuickResponse 
  } = useChatbot();


  // Auto-scroll to bottom
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };


  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    addMessage(userMessage);
    setInputMessage('');
    setIsTyping(true);
    setIsLoading(true);

    try {
      // Send message to backend
      const token = localStorage.getItem('authToken');
      const response = await axios.post(
        '/api/chatbot/message',
        {
          message: inputMessage,
          userId: user?._id || user?.id,
          context: {
            currentPage: window.location.pathname,
            userRole: user?.role,
            language: localStorage.getItem('selectedLanguage') || 'en'
          }
        },
        token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : undefined
      );

      // Simulate typing delay
      setTimeout(() => {
        const backend = response && response.data ? response.data : {};
        const payload = backend && backend.data ? backend.data : {};
        const botMessage = {
          id: Date.now() + 1,
          text: payload.message || '',
          sender: 'bot',
          timestamp: new Date(payload.timestamp || Date.now()),
          suggestions: payload.suggestions || []
        };

        addMessage(botMessage);
        setIsTyping(false);
        setIsLoading(false);
      }, 1000);

    } catch (error) {
      console.error('Chatbot error:', error);
      
      // Fallback response with predefined answers
      const fallbackResponse = generateFallbackResponse(inputMessage);
      
      setTimeout(() => {
        const botMessage = {
          id: Date.now() + 1,
          text: fallbackResponse,
          sender: 'bot',
          timestamp: new Date()
        };

        addMessage(botMessage);
        setIsTyping(false);
        setIsLoading(false);
      }, 1000);
    }
  };

  const generateFallbackResponse = (message) => {
    // Use the context's quick response system for fallback
    const response = getQuickResponse(message);
    return response.text;
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
  };

  const handleFeedback = async (messageId, helpful) => {
    try {
      const token = localStorage.getItem('authToken');
      await axios.post(
        '/api/chatbot/feedback',
        {
          messageId,
          helpful
        },
        token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : undefined
      );
      
      // Feedback submitted successfully - could add visual confirmation here
      console.log('Feedback submitted successfully');
      
    } catch (error) {
      console.error('Failed to submit feedback:', error);
    }
  };

  const handleClearChat = () => {
    clearMessages();
  };

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div className={`chatbot-toggle ${isOpen ? 'active' : ''}`} onClick={toggleChatbot}>
        {isOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        )}
        {!isOpen && unreadCount > 0 && (
          <div className="chatbot-notification">
            <span>{unreadCount}</span>
          </div>
        )}
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="chatbot-container">
          <div className="chatbot-header">
            <div className="chatbot-avatar">
              <span>🤖</span>
            </div>
            <div className="chatbot-title">
              <h4>GramBot</h4>
              <span className="chatbot-status">
                {t('chatbotOnline') || 'Online'}
              </span>
            </div>
            <div className="chatbot-actions">
              <button onClick={handleClearChat} className="chatbot-clear" title={t('clearChat') || 'Clear Chat'}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3,6 5,6 21,6"></polyline>
                  <path d="M19,6V20a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6M8,6V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
                </svg>
              </button>
              <button onClick={toggleChatbot} className="chatbot-close">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((message) => (
              <div key={message.id} className={`message ${message.sender}`}>
                <div className="message-content">
                  <p>{message.text}</p>
                  {message.suggestions && message.suggestions.length > 0 && (
                    <div className="message-suggestions">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          className="suggestion-btn"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="message-time">
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="message bot">
                <div className="message-content typing">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="chatbot-input-form">
            <div className="chatbot-input-container">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                placeholder={t('chatbotInputPlaceholder') || 'Type your message...'}
                disabled={isLoading}
                className="chatbot-input"
              />
              <button 
                type="submit" 
                disabled={isLoading || !inputMessage.trim()}
                className="chatbot-send-btn"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22,2 15,22 11,13 2,9 22,2"></polygon>
                </svg>
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
