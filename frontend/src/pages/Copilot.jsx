import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import { Bot, Send, Plus, MessageSquare, Terminal, RefreshCw } from 'lucide-react';

const Copilot = () => {
  const { getAuthHeaders, API_BASE, user } = useAuth();
  
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typingMessage, setTypingMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const messagesEndRef = useRef(null);

  const presets = [
    "How do I validate my startup idea?",
    "What grants am I eligible for?",
    "What should I do next?"
  ];

  const fetchConversations = async () => {
    try {
      const res = await fetch(`${API_BASE}/copilot/conversations`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setConversations(data);
        if (data.length > 0 && !activeConvId) {
          // Default to latest
          handleSelectConversation(data[0].conversationId);
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    // Scroll to bottom
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingMessage]);

  const handleSelectConversation = async (convId) => {
    setActiveConvId(convId);
    setLoading(true);
    setMessages([]);
    try {
      const res = await fetch(`${API_BASE}/copilot/conversations/${convId}`, {
        headers: getAuthHeaders()
      });
      const data = await res.json();
      if (res.ok) {
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('Error loading chat detail:', err);
    } finally {
      setLoading(false);
    }
  };

  const startNewConversation = () => {
    setActiveConvId(null);
    setMessages([]);
    setTypingMessage('');
    setIsTyping(false);
  };

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    if (!textToSend) setInput('');

    // Optimistically push user message
    const userMsg = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);

    setLoading(true);
    setIsTyping(true);
    setTypingMessage('');

    try {
      const res = await fetch(`${API_BASE}/copilot/chat`, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          message: text,
          conversationId: activeConvId
        })
      });
      const data = await res.json();
      if (res.ok) {
        // Update active conv ID if it was a new chat
        if (!activeConvId) {
          setActiveConvId(data.conversationId);
        }
        
        // Retrieve backend assistant response content
        const botMsgs = data.messages;
        const lastBotMsg = botMsgs[botMsgs.length - 1];

        // Simulate Streaming Effect in UI
        simulateStreamingText(lastBotMsg.content, () => {
          setMessages(botMsgs);
          setIsTyping(false);
          fetchConversations();
        });
      } else {
        setIsTyping(false);
        setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I failed to generate a reply.', timestamp: new Date() }]);
      }
    } catch (err) {
      console.error('Error sending chat:', err);
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection failure. Please retry.', timestamp: new Date() }]);
    } finally {
      setLoading(false);
    }
  };

  // Typing streaming logic
  const simulateStreamingText = (fullText, callback) => {
    let index = 0;
    const intervalTime = Math.min(20, Math.floor(1000 / fullText.length)); // speed up for long text
    
    const timer = setInterval(() => {
      setTypingMessage(prev => prev + fullText[index]);
      index++;
      if (index >= fullText.length) {
        clearInterval(timer);
        setTypingMessage('');
        callback();
      }
    }, intervalTime);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  // Convert markdown-like headers/lists in mock AI responses to HTML helper
  const renderMessageContent = (content) => {
    if (!content) return '';
    
    // Quick parse for bold, bullet points, headers for rendering beautiful layout
    return content.split('\n').map((line, i) => {
      let trimmed = line.trim();
      
      // Header check
      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        return <h4 key={i} style={{ margin: '0.75rem 0 0.25rem 0', color: 'var(--primary)' }}>{trimmed.replace(/\*\*/g, '')}</h4>;
      }
      
      // Inline bold replacements
      let lineNode = line;
      if (line.includes('**')) {
        const parts = line.split('**');
        lineNode = parts.map((part, pidx) => pidx % 2 === 1 ? <strong key={pidx} style={{ color: 'var(--secondary)' }}>{part}</strong> : part);
      }

      // Bullets check
      if (trimmed.startsWith('1.') || trimmed.startsWith('2.') || trimmed.startsWith('3.') || trimmed.startsWith('4.')) {
        return <li key={i} style={{ marginLeft: '1.25rem', marginBottom: '0.4rem', listStyleType: 'decimal' }}>{lineNode}</li>;
      }
      if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        return <li key={i} style={{ marginLeft: '1.25rem', marginBottom: '0.4rem', listStyleType: 'disc' }}>{lineNode}</li>;
      }

      return <p key={i} style={{ margin: '0.35rem 0' }}>{lineNode}</p>;
    });
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-title">
          <h2>AI Copilot Advisor</h2>
          <p>Instant consultation on Indian legal incorporation, pitch audits, customer Discovery, and grant applications.</p>
        </div>
      </div>

      <div className="chat-layout">
        
        {/* Chat sidebar history */}
        <GlassCard className="chat-sidebar-col" style={{ display: 'flex', flexDirection: 'column' }}>
          <button 
            onClick={startNewConversation}
            className="btn btn-primary"
            style={{ width: '100%', display: 'flex', gap: '0.5rem', justifyContent: 'center', fontSize: '0.85rem' }}
          >
            <Plus size={16} />
            <span>New Session</span>
          </button>

          <div style={{ margin: '1rem 0 0.5rem 0', fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.05em' }}>
            CHAT HISTORY
          </div>

          <div className="chat-history-list" style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.map((conv) => (
              <button
                key={conv.conversationId}
                onClick={() => handleSelectConversation(conv.conversationId)}
                className={`chat-history-item ${activeConvId === conv.conversationId ? 'active' : ''}`}
                style={{ border: 'none', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <MessageSquare size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {conv.title}
                  </span>
                </div>
              </button>
            ))}
            {conversations.length === 0 && (
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginTop: '1rem' }}>No conversations yet.</p>
            )}
          </div>
        </GlassCard>

        {/* Chat window */}
        <div className="chat-main">
          
          {/* Chat bubbles */}
          <div className="chat-messages">
            {messages.length === 0 && !isTyping ? (
              <div style={{ margin: 'auto', textAlign: 'center', maxWidth: '450px', padding: '2rem' }}>
                <div style={{ width: '64px', height: '64px', borderRadius: '99px', background: 'rgba(99, 102, 241, 0.1)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: '1.5rem' }}>
                  <Bot size={32} />
                </div>
                <h3>Ask StartupOS Copilot</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: '0.5rem', marginBottom: '2rem' }}>
                  Ask questions about customer discovery, SISFS grants, state policies, founders agreements, or DPIIT fast-track applications.
                </p>

                {/* Preset pills */}
                <div className="preset-prompts-container" style={{ justifyContent: 'center' }}>
                  {presets.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSendMessage(p)}
                      className="preset-prompt-pill"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              /* Conversation Messages */
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {messages.map((msg, idx) => (
                  <div 
                    key={idx} 
                    className={`chat-msg-bubble ${msg.role === 'user' ? 'chat-msg-user' : 'chat-msg-bot'}`}
                  >
                    {msg.role === 'assistant' ? (
                      <div>
                        {renderMessageContent(msg.content)}
                      </div>
                    ) : (
                      <p>{msg.content}</p>
                    )}
                  </div>
                ))}

                {/* Typing Streaming Bubble */}
                {isTyping && typingMessage && (
                  <div className="chat-msg-bubble chat-msg-bot">
                    {renderMessageContent(typingMessage)}
                  </div>
                )}

                {/* Loading spinner */}
                {isTyping && !typingMessage && (
                  <div className="chat-msg-bubble chat-msg-bot" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <RefreshCw size={14} className="spin-animation" />
                    <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Copilot is auditing...</span>
                  </div>
                )}
                
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Prompt input field */}
          <div>
            {/* Show presets if chat has messages */}
            {messages.length > 0 && (
              <div className="preset-prompts-container">
                {presets.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(p)}
                    className="preset-prompt-pill"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}

            <div className="chat-input-bar">
              <input
                type="text"
                placeholder="Ask anything about Indian startup setups or compliance..."
                className="input-control"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                disabled={isTyping}
              />
              <button 
                onClick={() => handleSendMessage()} 
                className="btn btn-primary"
                style={{ padding: '0.75rem 1.25rem' }}
                disabled={isTyping || !input.trim()}
              >
                <Send size={16} />
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.5rem', color: 'var(--text-muted)', fontSize: '0.7rem' }}>
              <Terminal size={10} />
              <span>Extensible endpoint layout. Supports direct connection to Gemini, Claude, or OpenAI APIs.</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Copilot;
