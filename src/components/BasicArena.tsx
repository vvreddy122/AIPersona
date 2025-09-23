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

const BasicArena: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatVisible, setIsChatVisible] = useState(true);
  const [focusedPersona, setFocusedPersona] = useState<string | null>(null);
  const [isWhatIfMode, setIsWhatIfMode] = useState(false);
  const [speakingPersonas, setSpeakingPersonas] = useState<Set<string>>(new Set());
  const speechSynthesis = useRef<SpeechSynthesis | null>(null);

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      speechSynthesis.current = window.speechSynthesis;
    }
  }, []);

  const speak = (text: string, persona: Persona) => {
    if (speechSynthesis.current) {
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
      
      // Add speaking state
      setSpeakingPersonas(prev => new Set(prev).add(persona.id));
      
      utterance.onend = () => {
        setSpeakingPersonas(prev => {
          const newSet = new Set(prev);
          newSet.delete(persona.id);
          return newSet;
        });
      };
      
      utterance.onerror = () => {
        setSpeakingPersonas(prev => {
          const newSet = new Set(prev);
          newSet.delete(persona.id);
          return newSet;
        });
      };
      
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

    // Speak each persona's response with a delay
    respondingPersonas.forEach((persona, index) => {
      const answer = getRandomAnswer(persona);
      const modifiedAnswer = isWhatIfMode 
        ? `${answer} But if the market conditions change or your situation shifts, I would reconsider this approach...`
        : answer;

      const newMessage: ChatMessage = {
        id: `${persona.id}-${Date.now()}`,
        persona,
        message: modifiedAnswer,
        timestamp: new Date(),
        isModified: isWhatIfMode
      };

      newMessages.push(newMessage);
      
      // Speak with delay to make it feel more natural
      setTimeout(() => {
        speak(modifiedAnswer, persona);
      }, index * 2000); // 2 second delay between each persona
    });

    setMessages(prev => [...prev, ...newMessages]);
    setQuestion('');
    setIsWhatIfMode(false);
  };

  const handleWhatIf = () => {
    setIsWhatIfMode(true);
    handleQuestionSubmit();
  };

  const handlePersonaFocus = (personaId: string) => {
    setFocusedPersona(focusedPersona === personaId ? null : personaId);
  };

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: 'Arial, sans-serif',
      overflow: 'hidden'
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(0, 0, 0, 0.3)',
        color: 'white',
        padding: '20px',
        textAlign: 'center',
        backdropFilter: 'blur(10px)'
      }}>
        <h1 style={{ margin: 0, fontSize: '2.5rem', fontWeight: 'bold' }}>
          🎮 Financial Arena
        </h1>
        <p style={{ margin: '10px 0 0 0', fontSize: '1.1rem', opacity: 0.9 }}>
          {focusedPersona 
            ? `Focused on: ${personas.find(p => p.id === focusedPersona)?.name}`
            : 'Click on a character to focus on their advice'
          }
        </p>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        padding: '20px',
        gap: '20px',
        overflow: 'hidden'
      }}>
        {/* Characters Section */}
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '20px',
          maxHeight: '100%'
        }}>
          {personas.map((persona, index) => (
            <motion.div
              key={persona.id}
              style={{
                background: persona.color,
                borderRadius: '15px',
                padding: '20px',
                color: 'white',
                cursor: 'pointer',
                boxShadow: focusedPersona === persona.id 
                  ? `0 0 30px ${persona.color}80` 
                  : '0 10px 25px rgba(0,0,0,0.2)',
                border: focusedPersona === persona.id ? '3px solid white' : 'none',
                position: 'relative',
                overflow: 'hidden'
              }}
              onClick={() => handlePersonaFocus(persona.id)}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              {/* Character Icon */}
              <div style={{
                fontSize: '4rem',
                textAlign: 'center',
                marginBottom: '15px'
              }}>
                {persona.id === 'saver-sam' && '👨‍💼'}
                {persona.id === 'investor-ivy' && '👩‍💼'}
                {persona.id === 'planner-priya' && '👩‍💻'}
                {persona.id === 'over-analyzer-omar' && '👨‍🔬'}
              </div>

              {/* Character Name */}
              <h3 style={{
                fontSize: '1.5rem',
                fontWeight: 'bold',
                margin: '0 0 10px 0',
                textAlign: 'center'
              }}>
                {persona.name}
              </h3>

              {/* Character Style */}
              <p style={{
                fontSize: '1rem',
                margin: '0 0 10px 0',
                textAlign: 'center',
                opacity: 0.9
              }}>
                {persona.style}
              </p>

              {/* Character Reasoning */}
              <p style={{
                fontSize: '0.9rem',
                margin: '0',
                textAlign: 'center',
                opacity: 0.8,
                lineHeight: '1.4'
              }}>
                {persona.reasoning}
              </p>

              {/* Speaking Indicator */}
              {speakingPersonas.has(persona.id) && (
                <div style={{
                  position: 'absolute',
                  top: '10px',
                  right: '10px',
                  width: '15px',
                  height: '15px',
                  background: '#00ff00',
                  borderRadius: '50%',
                  animation: 'pulse 1s infinite'
                }} />
              )}

              {/* Focus Indicator */}
              {focusedPersona === persona.id && (
                <div style={{
                  position: 'absolute',
                  top: '5px',
                  left: '5px',
                  right: '5px',
                  bottom: '5px',
                  border: '2px solid white',
                  borderRadius: '10px',
                  animation: 'pulse 2s infinite'
                }} />
              )}
            </motion.div>
          ))}
        </div>

        {/* Chat Section */}
        <div style={{
          width: '350px',
          background: 'white',
          borderRadius: '15px',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 10px 25px rgba(0,0,0,0.2)'
        }}>
          {/* Chat Header */}
          <div style={{
            background: '#f8f9fa',
            padding: '15px',
            borderRadius: '15px 15px 0 0',
            borderBottom: '1px solid #e9ecef',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <h3 style={{ margin: 0, color: '#333', fontSize: '1.2rem' }}>
              💬 Financial Chat
            </h3>
            <button
              onClick={() => setIsChatVisible(!isChatVisible)}
              style={{
                background: 'none',
                border: 'none',
                fontSize: '1.2rem',
                cursor: 'pointer',
                color: '#666'
              }}
            >
              {isChatVisible ? '−' : '+'}
            </button>
          </div>

          {/* Messages */}
          {isChatVisible && (
            <div style={{
              flex: 1,
              padding: '15px',
              overflowY: 'auto',
              maxHeight: '400px'
            }}>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  style={{
                    background: message.isModified ? '#fff3cd' : '#f8f9fa',
                    padding: '12px',
                    borderRadius: '10px',
                    marginBottom: '10px',
                    borderLeft: message.isModified ? '4px solid #ffc107' : 'none'
                  }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '8px'
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        background: message.persona.color
                      }} />
                      <span style={{ fontWeight: 'bold', color: '#333' }}>
                        {message.persona.name}
                      </span>
                      {message.isModified && (
                        <span style={{
                          background: '#ffc107',
                          color: '#856404',
                          padding: '2px 6px',
                          borderRadius: '4px',
                          fontSize: '0.8rem'
                        }}>
                          Modified
                        </span>
                      )}
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#666' }}>
                      {message.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <p style={{ margin: '0 0 8px 0', color: '#333', lineHeight: '1.4' }}>
                    {message.message}
                  </p>
                  <button
                    onClick={() => speak(message.message, message.persona)}
                    style={{
                      background: '#e3f2fd',
                      color: '#1976d2',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '0.8rem'
                    }}
                  >
                    🔊 Speak
                  </button>
                </motion.div>
              ))}
              
              {messages.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  color: '#666',
                  padding: '40px 20px'
                }}>
                  <p>Ask a financial question to get started!</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Question Input */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.95)',
        padding: '20px',
        backdropFilter: 'blur(10px)'
      }}>
        <div style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          gap: '15px',
          alignItems: 'center'
        }}>
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask a financial question (e.g., 'Is it better to rent or own a house?')"
            style={{
              flex: 1,
              padding: '12px 16px',
              border: '2px solid #e9ecef',
              borderRadius: '8px',
              fontSize: '16px',
              outline: 'none',
              transition: 'border-color 0.3s'
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleQuestionSubmit()}
            onFocus={(e) => e.target.style.borderColor = '#007bff'}
            onBlur={(e) => e.target.style.borderColor = '#e9ecef'}
          />
          <motion.button
            onClick={handleQuestionSubmit}
            style={{
              background: '#007bff',
              color: 'white',
              border: 'none',
              padding: '12px 24px',
              borderRadius: '8px',
              fontSize: '16px',
              cursor: 'pointer',
              fontWeight: 'bold'
            }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Ask
          </motion.button>
          {messages.length > 0 && (
            <motion.button
              onClick={handleWhatIf}
              style={{
                background: '#ffc107',
                color: '#212529',
                border: 'none',
                padding: '12px 24px',
                borderRadius: '8px',
                fontSize: '16px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              What if?
            </motion.button>
          )}
        </div>
        
        {/* Instructions */}
        <div style={{
          marginTop: '15px',
          textAlign: 'center',
          color: '#666',
          fontSize: '14px'
        }}>
          <p>
            💡 Click on a character to focus on their advice only. 
            {focusedPersona && (
              <span style={{ color: '#007bff', fontWeight: 'bold', marginLeft: '8px' }}>
                Currently focused on: {personas.find(p => p.id === focusedPersona)?.name}
              </span>
            )}
          </p>
        </div>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
};

export default BasicArena;
