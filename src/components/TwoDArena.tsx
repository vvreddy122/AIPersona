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

// 2D Character Component
const Character2D: React.FC<{
  persona: Persona;
  isSpeaking: boolean;
  isFocused: boolean;
  onFocus: (personaId: string) => void;
}> = ({ persona, isSpeaking, isFocused, onFocus }) => {
  const [isHovered, setIsHovered] = useState(false);

  // Character emoji and styling based on persona
  const getCharacterEmoji = () => {
    switch (persona.id) {
      case 'saver-sam': return '👨‍💼'; // Business person with glasses
      case 'investor-ivy': return '👩‍💼'; // Business woman
      case 'planner-priya': return '👩‍💻'; // Woman with laptop
      case 'over-analyzer-omar': return '👨‍🔬'; // Man with magnifying glass
      default: return '👤';
    }
  };

  const getCharacterAccessory = () => {
    switch (persona.id) {
      case 'saver-sam': return '💼'; // Briefcase
      case 'investor-ivy': return '📈'; // Chart
      case 'planner-priya': return '📊'; // Chart
      case 'over-analyzer-omar': return '🔍'; // Magnifying glass
      default: return '';
    }
  };

  return (
    <motion.div
      className="flex flex-col items-center cursor-pointer"
      onClick={() => onFocus(persona.id)}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      {/* Character Container */}
      <div
        className={`relative w-32 h-32 rounded-full flex items-center justify-center text-6xl transition-all duration-300 ${
          isFocused ? 'ring-4 ring-white ring-opacity-50' : ''
        } ${isSpeaking ? 'animate-pulse' : ''}`}
        style={{ 
          backgroundColor: persona.color,
          boxShadow: isFocused 
            ? `0 0 30px ${persona.color}80` 
            : isHovered 
            ? `0 10px 25px ${persona.color}60`
            : `0 5px 15px ${persona.color}40`
        }}
      >
        {/* Character Emoji */}
        <motion.div
          animate={isSpeaking ? { 
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          } : {}}
          transition={{ 
            duration: 0.5, 
            repeat: isSpeaking ? Infinity : 0,
            repeatDelay: 0.2
          }}
        >
          {getCharacterEmoji()}
        </motion.div>

        {/* Accessory */}
        <div className="absolute -top-2 -right-2 text-2xl">
          {getCharacterAccessory()}
        </div>

        {/* Speaking Indicator */}
        {isSpeaking && (
          <motion.div
            className="absolute -top-3 left-1/2 transform -translate-x-1/2"
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{ 
              duration: 0.6, 
              repeat: Infinity 
            }}
          >
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          </motion.div>
        )}

        {/* Focus Ring */}
        {isFocused && (
          <motion.div
            className="absolute inset-0 rounded-full border-4 border-white border-opacity-50"
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.5, 0.8, 0.5]
            }}
            transition={{ 
              duration: 2, 
              repeat: Infinity 
            }}
          />
        )}
      </div>

      {/* Name Label */}
      <motion.h3
        className="text-white font-bold text-lg mt-4 text-center"
        animate={isSpeaking ? { color: ['#ffffff', '#ffff00', '#ffffff'] } : {}}
        transition={{ duration: 0.5, repeat: isSpeaking ? Infinity : 0 }}
      >
        {persona.name}
      </motion.h3>

      {/* Style Label */}
      <p className="text-white text-sm opacity-80 text-center mt-1">
        {persona.style}
      </p>

      {/* Reasoning */}
      <p className="text-white text-xs opacity-70 text-center mt-2 max-w-32">
        {persona.reasoning}
      </p>
    </motion.div>
  );
};

// Main 2D Arena Component
const TwoDArena: React.FC = () => {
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
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-20 h-20 border border-white rounded-full"></div>
        <div className="absolute top-32 right-20 w-16 h-16 border border-white rounded-full"></div>
        <div className="absolute bottom-20 left-32 w-24 h-24 border border-white rounded-full"></div>
        <div className="absolute bottom-32 right-10 w-12 h-12 border border-white rounded-full"></div>
      </div>

      {/* Header */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
        <motion.div
          className="bg-black/50 text-white p-6 rounded-lg text-center backdrop-blur-sm"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="text-3xl font-bold mb-2">🎮 2D Financial Arena</h1>
          <p className="text-sm opacity-80">
            {focusedPersona 
              ? `Focused on: ${personas.find(p => p.id === focusedPersona)?.name}`
              : 'Click on a character to focus on their advice'
            }
          </p>
        </motion.div>
      </div>

      {/* Characters Grid */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-6xl px-8">
          {personas.map((persona, index) => (
            <motion.div
              key={persona.id}
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ 
                duration: 0.6, 
                delay: index * 0.2,
                type: "spring",
                stiffness: 100
              }}
            >
              <Character2D
                persona={persona}
                isSpeaking={speakingPersonas.has(persona.id)}
                isFocused={focusedPersona === persona.id}
                onFocus={handlePersonaFocus}
              />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat Panel */}
      {isChatVisible && (
        <motion.div
          className="absolute top-24 right-4 w-80 h-96 bg-white rounded-lg shadow-xl border z-40 flex flex-col"
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        >
          {/* Header */}
          <div className="bg-gray-100 px-4 py-3 rounded-t-lg border-b flex justify-between items-center">
            <h3 className="font-semibold text-gray-800">Financial Advisor Chat</h3>
            <button
              onClick={() => setIsChatVisible(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <motion.div
                key={message.id}
                className={`p-3 rounded-lg ${
                  message.isModified 
                    ? 'bg-yellow-50 border-l-4 border-yellow-400' 
                    : 'bg-gray-50'
                }`}
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3 }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: message.persona.color }}
                    />
                    <span className="font-medium text-sm text-gray-700">
                      {message.persona.name}
                    </span>
                    {message.isModified && (
                      <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded">
                        Modified
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    {message.timestamp.toLocaleTimeString()}
                  </span>
                </div>
                <p className="text-sm text-gray-800 mb-2">{message.message}</p>
                <button
                  onClick={() => speak(message.message, message.persona)}
                  className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                >
                  🔊 Speak
                </button>
              </motion.div>
            ))}
            
            {messages.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>Ask a financial question to get started!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Chat Toggle Button */}
      <motion.button
        className="absolute top-4 right-4 z-50 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        onClick={() => setIsChatVisible(!isChatVisible)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isChatVisible ? 'Hide Chat' : 'Show Chat'}
      </motion.button>

      {/* Question Input Panel */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-sm p-6"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", damping: 20, stiffness: 300 }}
      >
        <div className="max-w-4xl mx-auto">
          <div className="flex space-x-4">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a financial question (e.g., 'Is it better to rent or own a house?')"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              onKeyPress={(e) => e.key === 'Enter' && handleQuestionSubmit()}
            />
            <motion.button
              onClick={handleQuestionSubmit}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Ask
            </motion.button>
            {messages.length > 0 && (
              <motion.button
                onClick={handleWhatIf}
                className="bg-yellow-600 text-white px-6 py-3 rounded-lg hover:bg-yellow-700 transition-colors"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                What if?
              </motion.button>
            )}
          </div>
          
          {/* Instructions */}
          <div className="mt-4 text-sm text-gray-600">
            <p>
              💡 Click on a character to focus on their advice only. 
              {focusedPersona && (
                <span className="ml-2 text-blue-600 font-medium">
                  Currently focused on: {personas.find(p => p.id === focusedPersona)?.name}
                </span>
              )}
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default TwoDArena;
