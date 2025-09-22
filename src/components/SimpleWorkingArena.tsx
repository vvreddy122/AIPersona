import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { personas, Persona, getRandomAnswer } from '../personas';

interface ChatMessage {
  id: string;
  persona: Persona;
  message: string;
  timestamp: Date;
  isModified?: boolean;
}

const SimpleWorkingArena: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatVisible, setIsChatVisible] = useState(true);
  const [focusedPersona, setFocusedPersona] = useState<string | null>(null);
  const [isWhatIfMode, setIsWhatIfMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSynthesis = useRef<SpeechSynthesis | null>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      speechSynthesis.current = window.speechSynthesis;
    }
  }, []);

  const speak = (text: string, persona: Persona) => {
    if (speechSynthesis.current && !isSpeaking) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      
      // Different voice characteristics for each persona
      const voices = speechSynthesis.current.getVoices();
      let selectedVoice = voices[0];
      
      switch (persona.id) {
        case 'saver-sam':
          selectedVoice = voices.find(v => v.name.includes('Male')) || voices[0];
          utterance.rate = 0.8;
          utterance.pitch = 0.9;
          break;
        case 'investor-ivy':
          selectedVoice = voices.find(v => v.name.includes('Female')) || voices[0];
          utterance.rate = 1.0;
          utterance.pitch = 1.1;
          break;
        case 'planner-priya':
          selectedVoice = voices.find(v => v.name.includes('Female')) || voices[0];
          utterance.rate = 0.9;
          utterance.pitch = 1.0;
          break;
        case 'over-analyzer-omar':
          selectedVoice = voices.find(v => v.name.includes('Male')) || voices[0];
          utterance.rate = 1.1;
          utterance.pitch = 0.8;
          break;
      }
      
      utterance.voice = selectedVoice;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      speechSynthesis.current.speak(utterance);
    }
  };

  const handleQuestionSubmit = () => {
    if (!question.trim()) return;

    const newMessages: ChatMessage[] = [];
    
    // Get responses from all personas (or just focused one)
    const respondingPersonas = focusedPersona 
      ? personas.filter(p => p.id === focusedPersona)
      : personas;

    respondingPersonas.forEach((persona) => {
      const answer = getRandomAnswer(persona);
      const modifiedAnswer = isWhatIfMode 
        ? `${answer} But if the market conditions change or your situation shifts, I would reconsider this approach...`
        : answer;

      newMessages.push({
        id: `${persona.id}-${Date.now()}`,
        persona,
        message: modifiedAnswer,
        timestamp: new Date(),
        isModified: isWhatIfMode
      });
    });

    setMessages(prev => [...prev, ...newMessages]);
    setQuestion('');
    setIsWhatIfMode(false);
  };

  const handleWhatIf = () => {
    setIsWhatIfMode(true);
    handleQuestionSubmit();
  };

  const handlePersonaClick = (personaId: string) => {
    setFocusedPersona(focusedPersona === personaId ? null : personaId);
  };

  const arenaStyles = {
    container: {
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)',
      position: 'relative' as const,
      overflow: 'hidden',
      fontFamily: 'Arial, sans-serif'
    },
    header: {
      position: 'absolute' as const,
      top: '20px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 50,
      background: 'rgba(0, 0, 0, 0.5)',
      color: 'white',
      padding: '16px',
      borderRadius: '8px',
      textAlign: 'center' as const
    },
    personasGrid: {
      position: 'absolute' as const,
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      display: 'grid',
      gridTemplateColumns: 'repeat(2, 1fr)',
      gap: '32px',
      maxWidth: '800px'
    },
    personaCard: {
      width: '300px',
      height: '300px',
      borderRadius: '12px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      display: 'flex',
      flexDirection: 'column' as const,
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      position: 'relative' as const,
      overflow: 'hidden',
      cursor: 'pointer',
      transition: 'all 0.3s ease'
    },
    chatPanel: {
      position: 'absolute' as const,
      top: '80px',
      right: '16px',
      width: '320px',
      height: '400px',
      background: 'white',
      borderRadius: '8px',
      boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
      zIndex: 40,
      display: 'flex',
      flexDirection: 'column' as const
    },
    chatHeader: {
      background: '#f5f5f5',
      padding: '12px 16px',
      borderRadius: '8px 8px 0 0',
      borderBottom: '1px solid #e0e0e0',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    },
    messagesContainer: {
      flex: 1,
      overflowY: 'auto' as const,
      padding: '16px'
    },
    message: {
      padding: '12px',
      borderRadius: '8px',
      marginBottom: '12px',
      background: '#f9f9f9'
    },
    inputPanel: {
      position: 'absolute' as const,
      bottom: 0,
      left: 0,
      right: 0,
      background: 'rgba(255, 255, 255, 0.9)',
      padding: '24px',
      backdropFilter: 'blur(10px)'
    },
    inputContainer: {
      maxWidth: '1200px',
      margin: '0 auto',
      display: 'flex',
      gap: '16px'
    },
    input: {
      flex: 1,
      padding: '12px 16px',
      border: '1px solid #ccc',
      borderRadius: '8px',
      fontSize: '16px',
      outline: 'none'
    },
    button: {
      padding: '12px 24px',
      borderRadius: '8px',
      border: 'none',
      color: 'white',
      fontSize: '16px',
      cursor: 'pointer',
      transition: 'all 0.2s ease'
    },
    chatToggle: {
      position: 'fixed' as const,
      top: '20px',
      right: '20px',
      zIndex: 50,
      background: '#3b82f6',
      color: 'white',
      padding: '8px 16px',
      borderRadius: '8px',
      border: 'none',
      cursor: 'pointer'
    }
  };

  return (
    <div style={arenaStyles.container}>
      {/* Header */}
      <div style={arenaStyles.header}>
        <h1 style={{ fontSize: '24px', marginBottom: '8px', margin: 0 }}>🎮 Financial Arena</h1>
        <p style={{ fontSize: '14px', margin: 0, opacity: 0.8 }}>
          {focusedPersona 
            ? `Focused on: ${personas.find(p => p.id === focusedPersona)?.name}`
            : 'Click on a persona to focus on their advice'
          }
        </p>
      </div>

      {/* Personas Grid */}
      <div style={arenaStyles.personasGrid}>
        {personas.map((persona) => (
          <motion.div
            key={persona.id}
            style={{
              ...arenaStyles.personaCard,
              backgroundColor: persona.color,
              transform: focusedPersona === persona.id ? 'scale(1.1)' : 'scale(1)',
              boxShadow: focusedPersona === persona.id 
                ? '0 12px 40px rgba(0, 0, 0, 0.4)' 
                : '0 8px 32px rgba(0, 0, 0, 0.3)'
            }}
            onClick={() => handlePersonaClick(persona.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {/* Glow effect for focused persona */}
            {focusedPersona === persona.id && (
              <div style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(255, 255, 255, 0.2)',
                borderRadius: '12px',
                animation: 'pulse 2s infinite'
              }}></div>
            )}
            
            {/* Persona Icon */}
            <div style={{ fontSize: '48px', marginBottom: '16px' }}>
              {persona.id === 'saver-sam' && '💰'}
              {persona.id === 'investor-ivy' && '📈'}
              {persona.id === 'planner-priya' && '📊'}
              {persona.id === 'over-analyzer-omar' && '🔍'}
            </div>
            
            {/* Persona Name */}
            <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '8px', textAlign: 'center' }}>
              {persona.name}
            </h3>
            
            {/* Persona Style */}
            <p style={{ fontSize: '14px', opacity: 0.9, textAlign: 'center', marginBottom: '8px' }}>
              {persona.style}
            </p>
            
            {/* Reasoning */}
            <p style={{ fontSize: '12px', opacity: 0.75, textAlign: 'center', padding: '0 16px' }}>
              {persona.reasoning}
            </p>
            
            {/* Focus Indicator */}
            {focusedPersona === persona.id && (
              <div style={{
                position: 'absolute',
                top: '8px',
                right: '8px',
                width: '16px',
                height: '16px',
                background: '#ffd700',
                borderRadius: '50%',
                animation: 'pulse 1s infinite'
              }}></div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Chat Panel */}
      {isChatVisible && (
        <motion.div
          style={arenaStyles.chatPanel}
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          {/* Header */}
          <div style={arenaStyles.chatHeader}>
            <h3 style={{ fontWeight: 'bold', color: '#333', margin: 0 }}>Financial Advisor Chat</h3>
            <button
              onClick={() => setIsChatVisible(false)}
              style={{ background: 'none', border: 'none', color: '#666', cursor: 'pointer', fontSize: '18px' }}
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div style={arenaStyles.messagesContainer}>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                style={{
                  ...arenaStyles.message,
                  background: message.isModified ? '#fef3cd' : '#f9f9f9',
                  borderLeft: message.isModified ? '4px solid #ffc107' : 'none'
                }}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div 
                      style={{ 
                        width: '12px', 
                        height: '12px', 
                        borderRadius: '50%',
                        backgroundColor: message.persona.color 
                      }}
                    />
                    <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>
                      {message.persona.name}
                    </span>
                    {message.isModified && (
                      <span style={{ 
                        fontSize: '12px', 
                        background: '#ffc107', 
                        color: '#856404', 
                        padding: '2px 6px', 
                        borderRadius: '4px' 
                      }}>
                        Modified
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '12px', color: '#666' }}>
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: '#333', marginBottom: '8px', margin: 0 }}>
                  {message.message}
                </p>
                <button
                  onClick={() => speak(message.message, message.persona)}
                  style={{
                    fontSize: '12px',
                    background: '#e3f2fd',
                    color: '#1976d2',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    border: 'none',
                    cursor: 'pointer'
                  }}
                >
                  🔊 Speak
                </button>
              </motion.div>
            ))}
            
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', color: '#666', padding: '32px 0' }}>
                <p>Ask a financial question to get started!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Chat Toggle Button */}
      <button
        style={arenaStyles.chatToggle}
        onClick={() => setIsChatVisible(!isChatVisible)}
      >
        {isChatVisible ? 'Hide Chat' : 'Show Chat'}
      </button>

      {/* Question Input Panel */}
      <motion.div
        style={arenaStyles.inputPanel}
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div style={arenaStyles.inputContainer}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a financial question (e.g., 'Is it better to rent or own a house?')"
            style={arenaStyles.input}
            onKeyPress={(e) => e.key === 'Enter' && handleQuestionSubmit()}
          />
          <motion.button
            onClick={handleQuestionSubmit}
            style={{ ...arenaStyles.button, background: '#3b82f6' }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Ask
          </motion.button>
          {messages.length > 0 && (
            <motion.button
              onClick={handleWhatIf}
              style={{ ...arenaStyles.button, background: '#f59e0b' }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              What if?
            </motion.button>
          )}
        </div>
        
        {/* Instructions */}
        <div style={{ marginTop: '16px', fontSize: '14px', color: '#666', textAlign: 'center' }}>
          <p>
            💡 Click on a persona to focus on their advice only. 
            {focusedPersona && (
              <span style={{ marginLeft: '8px', color: '#3b82f6', fontWeight: 'bold' }}>
                Currently focused on: {personas.find(p => p.id === focusedPersona)?.name}
              </span>
            )}
          </p>
        </div>
      </motion.div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default SimpleWorkingArena;

