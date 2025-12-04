import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);

  // Initialize session ID
  useEffect(() => {
    const id = localStorage.getItem('langchainSessionId') || 
               `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(id);
    localStorage.setItem('langchainSessionId', id);
    
    // Load previous session if exists
    loadSessionHistory(id);
  }, []);

  const loadSessionHistory = async (id) => {
    try {
      const response = await axios.get(`http://localhost:3001/api/session/${id}`);
      if (response.data.conversationHistory.length > 0) {
        setMessages(response.data.conversationHistory);
      } else {
        setMessages([{
          role: 'assistant', 
          content: 'Hello! I am your multi-agent assistant. I can help with research, analysis, or general questions. How can I assist you today?'
        }]);
      }
    } catch (error) {
      console.error('Error loading session:', error);
      setMessages([{
        role: 'assistant', 
        content: 'Hello! I am your multi-agent assistant. I can help with research, analysis, or general questions. How can I assist you today?'
      }]);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:3001/api/process', {
        query: input,
        sessionId: sessionId
      });

      const assistantMessage = { 
        role: 'assistant', 
        content: response.data.response,
        agentType: response.data.agentType
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error processing query:', error);
      const errorMessage = { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error processing your request. Please try again.',
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant', 
      content: 'Hello! I am your multi-agent assistant. How can I help you today?'
    }]);
    
    // Create a new session
    const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    setSessionId(newSessionId);
    localStorage.setItem('langchainSessionId', newSessionId);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>Multi-Agent LangChain System</h1>
        <p>Powered by Gemini • Stateful Assistant with Research Capabilities</p>
      </header>

      <div className="chat-container">
        <div className="messages-container">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role} ${message.isError ? 'error' : ''}`}>
              <div className="message-content">
                <div className="message-sender">
                  {message.role === 'user' ? 'You' : 
                   message.agentType === 'research' ? 'Research Agent' :
                   message.agentType === 'analysis' ? 'Analysis Agent' : 'Assistant'}
                </div>
                <div className="message-text">{message.content}</div>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="message assistant">
              <div className="message-content">
                <div className="message-sender">Thinking...</div>
                <div className="message-text">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="input-form">
          <div className="input-container">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for research, analysis, or general assistance..."
              disabled={isLoading}
            />
            <button type="submit" disabled={isLoading || !input.trim()}>
              Send
            </button>
            <button type="button" onClick={clearChat} className="clear-btn">
              Clear
            </button>
          </div>
        </form>

        <div className="agent-info">
          <p>Session ID: {sessionId}</p>
          <div className="agent-tags">
            <span className="agent-tag research">Research Agent</span>
            <span className="agent-tag analysis">Analysis Agent</span>
            <span className="agent-tag assistant">Assistant Agent</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;