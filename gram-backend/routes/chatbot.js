const express = require('express');
const router = express.Router();
const ChatMessage = require('../models/ChatMessage');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const OpenAI = require('openai');
const jwt = require('jsonwebtoken');

// Initialize OpenAI client
let openai = null;
if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

// JWT setup (keep in sync with auth.js)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-here';

// Middleware: attach req.user if Authorization header is present and valid
async function attachUserIfPresent(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return next();

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (user) {
      req.user = user;
    }
  } catch (e) {
    // ignore token errors for optional auth; user stays undefined
  }
  next();
}

// Middleware: require valid token (strict)
async function authenticateTokenStrict(req, res, next) {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, error: 'Authentication required' });
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) return res.status(401).json({ success: false, error: 'Invalid token' });
    req.user = user;
    next();
  } catch (e) {
    return res.status(403).json({ success: false, error: 'Invalid token' });
  }
}

// POST /api/chatbot/message - Send message to chatbot
router.post('/message', attachUserIfPresent, async (req, res) => {
  try {
    const { message, context } = req.body;
    const userId = req.user ? req.user.id : null;


    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Message is required'
      });
    }

    // Generate response
    const response = await generateResponse(message, userId, context);

    // Save chat message to database
    const chatMessage = new ChatMessage({
      userId: userId,
      message: message.trim(),
      response: response.message,
      context: context || {},
      suggestions: response.suggestions || [],
      metadata: {
        source: response.source || 'unknown',
        timestamp: new Date(),
        userAgent: req.get('User-Agent')
      }
    });

    await chatMessage.save();

    res.json({
      success: true,
      data: {
        message: response.message,
        suggestions: response.suggestions || [],
        messageId: chatMessage._id,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Chatbot message error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process message',
      message: 'I\'m experiencing some technical difficulties. Please try again later or contact support if the issue persists.'
    });
  }
});

// GET /api/chatbot/history - Get chat history for user
router.get('/history', authenticateTokenStrict, async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    
    if (!userId) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required'
      });
    }

    const limit = parseInt(req.query.limit) || 50;
    const page = parseInt(req.query.page) || 1;
    const skip = (page - 1) * limit;

    const messages = await ChatMessage.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .select('message response suggestions createdAt metadata.source');

    const totalMessages = await ChatMessage.countDocuments({ userId });

    res.json({
      success: true,
      data: {
        messages: messages.reverse(), // Reverse to show oldest first
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(totalMessages / limit),
          totalMessages,
          hasMore: skip + messages.length < totalMessages
        }
      }
    });

  } catch (error) {
    console.error('Chat history error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve chat history'
    });
  }
});

// POST /api/chatbot/feedback - Submit feedback for a chat message
router.post('/feedback', attachUserIfPresent, async (req, res) => {
  try {
    const { messageId, helpful, rating, comment } = req.body;
    const userId = req.user ? req.user._id : null;

    if (!messageId) {
      return res.status(400).json({
        success: false,
        error: 'Message ID is required'
      });
    }

    const chatMessage = await ChatMessage.findById(messageId);
    if (!chatMessage) {
      return res.status(404).json({
        success: false,
        error: 'Message not found'
      });
    }

    // Update feedback
    chatMessage.feedback = {
      helpful: helpful,
      rating: rating || null,
      comment: comment || '',
      submittedAt: new Date(),
      userId: userId
    };

    await chatMessage.save();

    res.json({
      success: true,
      message: 'Feedback submitted successfully',
      data: {
        messageId: chatMessage._id,
        feedback: chatMessage.feedback
      }
    });

  } catch (error) {
    console.error('Feedback submission error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to submit feedback'
    });
  }
});

// Generate response using OpenAI or fallback
async function generateResponse(message, userId, context) {
  // Get user information if available
  let user = null;
  let userHistory = null;
  
  if (userId) {
    try {
      user = await User.findById(userId);
      userHistory = await getEnhancedUserContext(userId);
    } catch (error) {
      console.error('Error fetching user:', error);
    }
  }

  // Try OpenAI first if available
  try {
    if (process.env.OPENAI_API_KEY && openai) {
      return await generateOpenAIResponse(message, user, context, userHistory);
    }
  } catch (error) {
    console.error('OpenAI API error:', error);
  }

  // Fallback to predefined responses
  return generateFallbackResponse(message, user, context, userHistory);
}

// Generate response using OpenAI API
async function generateOpenAIResponse(message, user, context, userHistory = null) {
  const systemPrompt = `You are GramBot, a helpful AI assistant for GramSeva, a village governance platform in India. You help citizens with:

1. Filing and tracking complaints about village issues
2. Understanding government services and processes
3. Connecting with local authorities
4. Navigating the platform features
5. General guidance on village governance

User Context:
- User Role: ${user ? user.role : 'guest'}
- User Name: ${user ? user.name : 'Guest'}
- Village: ${user ? user.village : 'Unknown'}

Platform Features:
- Complaint Form: File new complaints about village issues
- Dashboard: View activity, updates, and statistics
- Track Complaints: Monitor status of submitted complaints
- Analytics: View village statistics (for authorities)
- Community: Village discussions and announcements

Guidelines:
- Be helpful, respectful, and culturally aware
- Provide specific guidance for GramSeva features
- Suggest relevant actions the user can take
- Keep responses concise but informative
- Use simple, clear language
- If asked about technical issues, guide users to appropriate help

Respond in a conversational, helpful tone. Focus on practical solutions and guidance.`;

  const completion = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: message }
    ],
    max_tokens: 300,
    temperature: 0.7,
  });

  const response = completion.choices[0].message.content;
  const suggestions = generateContextualSuggestions(message, user, context, userHistory);

  return {
    message: response,
    suggestions: suggestions,
    source: 'openai'
  };
}

// Get enhanced user context for better suggestions
async function getEnhancedUserContext(userId) {
  if (!userId) return null;
  
  try {
    // Get recent complaints
    const recentComplaints = await Complaint.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('category status createdAt');
    
    // Get recent chat topics
    const recentChats = await ChatMessage.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10)
      .select('message createdAt');
    
    return {
      recentComplaints,
      recentChats,
      hasActiveComplaints: recentComplaints.some(c => c.status !== 'Resolved'),
      commonCategories: [...new Set(recentComplaints.map(c => c.category))],
      lastChatDate: recentChats.length > 0 ? recentChats[0].createdAt : null
    };
  } catch (error) {
    console.error('Error getting user context:', error);
    return null;
  }
}

// Generate contextual suggestions based on message and user context
function generateContextualSuggestions(message, user, context, userHistory = null) {
  const m = (message || '').toLowerCase();
  const suggestions = [];
  const ctxRole = context && (context.userRole || context.role);
  const isLoggedIn = !!user || !!ctxRole;
  const effectiveRole = (user && user.role) || ctxRole || 'guest';
  const isAuthority = effectiveRole === 'authority' || effectiveRole === 'admin';

  if (m.match(/\b(complaint|complain|issue|problem|file|submit)\b/)) {
    if (!isLoggedIn) return ['How to login?', 'Create account', 'What can I complain about?'];
    
    const baseSuggestions = ['Go to Complaint Form', 'What can I complain about?', 'How does it work?'];
    
    // Add personalized suggestions based on history
    if (userHistory?.commonCategories?.length > 0) {
      const mostCommonCategory = userHistory.commonCategories[0];
      baseSuggestions.unshift(`File ${mostCommonCategory} complaint`);
    }
    
    return baseSuggestions.slice(0, 4); // Limit to 4 suggestions
  }

  if (m.match(/\b(track|status|progress|update)\b/)) {
    if (!isLoggedIn) return ['How to login?', 'Create account', 'Get help'];
    
    const baseSuggestions = ['Go to Track page', 'Explain complaint statuses', 'Contact authority'];
    
    // Add specific tracking suggestions if user has active complaints
    if (userHistory?.hasActiveComplaints) {
      baseSuggestions.unshift('Check my active complaints');
    }
    
    return baseSuggestions.slice(0, 4);
  }

  if (m.match(/\b(dashboard|analytics|statistics|reports)\b/)) {
    if (!isLoggedIn) return ['Login to access dashboard', 'Learn about features', 'Get help'];
    if (isAuthority) return ['View Dashboard', 'Check Analytics', 'Manage complaints', 'View reports'];
    return ['View Dashboard', 'My complaint history', 'Community updates'];
  }

  if (m.match(/\b(help|how|guide|tutorial|support)\b/)) {
    const baseSuggestions = ['How to file complaint', 'Platform navigation', 'Contact authorities', 'Account management'];
    
    // Personalize help based on user's common activities
    if (userHistory?.commonCategories?.length > 0) {
      baseSuggestions.push(`Help with ${userHistory.commonCategories[0]} issues`);
    }
    
    return baseSuggestions.slice(0, 4);
  }

  if (m.match(/\b(navigate|navigation|menu|page)\b/)) {
    return ['Go to Dashboard', 'File complaint', 'Track complaints', 'View help section'];
  }

  if (m.match(/\b(contact|support|authority|admin)\b/)) {
    return ['Contact village authority', 'View help section', 'Submit feedback', 'Technical support'];
  }

  // Default suggestions based on user type and history
  if (isAuthority) {
    suggestions.push('Manage complaints', 'Check Analytics', 'View Dashboard');
  } else if (isLoggedIn) {
    if (userHistory?.hasActiveComplaints) {
      suggestions.push('Check complaint status');
    }
    suggestions.push('File a complaint', 'Track complaints', 'View Dashboard');
  } else {
    suggestions.push('How to login?', 'Create account', 'Get help');
  }

  return suggestions;
}

// Generate fallback response using predefined patterns
function generateFallbackResponse(message, user, context, userHistory = null) {
  const lowerMessage = message.toLowerCase();
  const ctxRole = context && (context.userRole || context.role);
  const isLoggedIn = !!user || !!ctxRole;
  const effectiveRole = (user && user.role) || ctxRole || 'guest';
  const isAuthority = effectiveRole === 'authority' || effectiveRole === 'admin';

  // Greeting responses with multilingual support
  if (lowerMessage.match(/\b(hi|hello|hey|namaste|namaskar|good morning|good afternoon|good evening|सुप्रभात|नमस्ते|नमस्कार)\b/)) {
    let greeting;
    const userName = user ? user.name : null;
    const language = context?.language || 'en';
    
    // Detect Hindi greeting patterns
    const isHindiGreeting = lowerMessage.match(/\b(namaste|namaskar|नमस्ते|नमस्कार|सुप्रभात)\b/);
    
    if (isHindiGreeting || language === 'hi') {
      greeting = userName ? `नमस्ते ${userName} जी!` : 'नमस्ते!';
      return {
        message: `${greeting} मैं ग्रामबॉट हूं, ग्रामसेवा का आपका सहायक। मैं शिकायत दर्ज करने, समस्याओं को ट्रैक करने, प्लेटफॉर्म नेविगेशन और ग्राम अधिकारियों से जुड़ने में आपकी सहायता कर सकता हूं। आज मैं आपकी कैसे सहायता कर सकता हूं?`,
        suggestions: generateContextualSuggestions(message, user, context, userHistory),
        source: 'predefined'
      };
    } else {
      greeting = userName ? `Hello ${userName}!` : 'Hello!';
      return {
        message: `${greeting} I'm GramBot, your assistant for GramSeva. I can help you with filing complaints, tracking issues, navigating the platform, and connecting with village authorities. How can I assist you today?`,
        suggestions: generateContextualSuggestions(message, user, context, userHistory),
        source: 'predefined'
      };
    }
  }

  // Complaint filing queries
  if (lowerMessage.match(/\b(complaint|complain|issue|problem|file|submit)\b/)) {
    if (!isLoggedIn) {
      return {
        message: 'To file a complaint, you\'ll need to log in first. Once logged in, you can use the Complaint Form to report village issues like water problems, road conditions, electricity issues, and more.',
        suggestions: [
          'How to login?',
          'Create account',
          'What can I complain about?'
        ],
        source: 'predefined'
      };
    }

    return {
      message: 'I can help you file a complaint! You can report issues like water supply problems, road conditions, electricity outages, waste management, or any other village-related concerns. Would you like me to guide you to the complaint form?',
      suggestions: [
        'Go to Complaint Form',
        'What can I complain about?',
        'How does it work?'
      ],
      source: 'predefined'
    };
  }

  // Tracking queries
  if (lowerMessage.match(/\b(track|status|progress|update)\b/)) {
    if (!isLoggedIn) {
      return {
        message: 'Please log in to track your complaints. I\'ll be happy to help you check the status of your submissions once you\'re authenticated.',
        suggestions: [
          'How to login?',
          'Create account',
          'Get help'
        ],
        source: 'predefined'
      };
    }

    return {
      message: 'You can track your complaint status on the Track Complaints page. I can also help you understand what each status means and what to expect next in the process.',
      suggestions: [
        'Go to Track page',
        'Explain complaint statuses',
        'Contact authority'
      ],
      source: 'predefined'
    };
  }

  // Dashboard and analytics
  if (lowerMessage.match(/\b(dashboard|analytics|statistics|reports)\b/)) {
    if (!isLoggedIn) {
      return {
        message: 'Please log in to access dashboard features. The dashboard shows your activity and community updates.',
        suggestions: [
          'Login to access dashboard',
          'Learn about features',
          'Get help'
        ],
        source: 'predefined'
      };
    }

    if (isAuthority) {
      return {
        message: 'As an authority user, you can access the Dashboard and Analytics pages to view complaint statistics, manage village issues, and monitor community activity.',
        suggestions: [
          'View Dashboard',
          'Check Analytics',
          'Manage complaints',
          'View reports'
        ],
        source: 'predefined'
      };
    } else {
      return {
        message: 'You can view the dashboard to see community updates, your complaint history, and village announcements.',
        suggestions: [
          'View Dashboard',
          'My complaint history',
          'Community updates'
        ],
        source: 'predefined'
      };
    }
  }

  // Help and guidance
  if (lowerMessage.match(/\b(help|how|guide|tutorial|support)\b/)) {
    return {
      message: 'I\'m here to help! I can assist with:\n\n• Filing and tracking complaints\n• Navigating the platform\n• Understanding village services\n• Connecting with authorities\n• General GramSeva questions\n\nWhat would you like to know more about?',
      suggestions: [
        'How to file complaint',
        'Platform navigation',
        'Contact authorities',
        'Account management'
      ],
      source: 'predefined'
    };
  }

  // Navigation help
  if (lowerMessage.match(/\b(navigate|navigation|menu|page)\b/)) {
    return {
      message: 'Here are the main sections of GramSeva:\n\n• Home - Overview and quick actions\n• Complaint Form - File new complaints\n• Dashboard - View activity and updates\n• Track - Check complaint status\n• Analytics - View statistics (for authorities)\n• Help - Get assistance\n• Community - Village discussions\n\nWhich section would you like to visit?',
      suggestions: [
        'Go to Dashboard',
        'File complaint',
        'Track complaints',
        'View help section'
      ],
      source: 'predefined'
    };
  }

  // Contact and support
  if (lowerMessage.match(/\b(contact|support|authority|admin)\b/)) {
    return {
      message: 'For additional support:\n\n• Contact your village authority through the platform\n• Use the Help section for detailed guides\n• Submit feedback through your complaints\n• Reach out to technical support if needed\n\nHow would you like to get in touch?',
      suggestions: [
        'Contact village authority',
        'View help section',
        'Submit feedback',
        'Technical support'
      ],
      source: 'predefined'
    };
  }

  // Default response for unmatched queries
  return {
    message: 'I\'m still learning! Could you rephrase your question? I can help with:\n\n• Filing and tracking complaints\n• Platform navigation\n• Village services information\n• Connecting with authorities\n\nWhat would you like assistance with?',
    suggestions: [
      'File a complaint',
      'Track complaints',
      'Get help',
      'Contact support'
    ],
    source: 'fallback'
  };
}

module.exports = router;
