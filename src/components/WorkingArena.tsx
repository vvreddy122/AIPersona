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

const WorkingArena: React.FC = () => {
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

  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative overflow-hidden">
      {/* Header */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
        <div className="bg-black/50 text-white p-4 rounded-lg text-center">
          <h1 className="text-2xl font-bold mb-2">🎮 Financial Arena</h1>
          <p className="text-sm opacity-80">
            {focusedPersona 
              ? `Focused on: ${personas.find(p => p.id === focusedPersona)?.name}`
              : 'Click on a persona to focus on their advice'
            }
          </p>
        </div>
      </div>

      {/* Personas Grid */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="grid grid-cols-2 gap-8 max-w-4xl">
          {personas.map((persona) => (
            <motion.div
              key={persona.id}
              className={`relative cursor-pointer transition-all duration-300 ${
                focusedPersona === persona.id ? 'scale-110' : 'hover:scale-105'
              }`}
              onClick={() => handlePersonaClick(persona.id)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <div
                className="w-64 h-64 rounded-lg shadow-2xl flex flex-col items-center justify-center text-white relative overflow-hidden"
                style={{ backgroundColor: persona.color }}
              >
                {/* Glow effect for focused persona */}
                {focusedPersona === persona.id && (
                  <div className="absolute inset-0 bg-white/20 rounded-lg animate-pulse"></div>
                )}
                
                {/* Persona Icon */}
                <div className="text-6xl mb-4">
                  {persona.id === 'saver-sam' && '💰'}
                  {persona.id === 'investor-ivy' && '📈'}
                  {persona.id === 'planner-priya' && '📊'}
                  {persona.id === 'over-analyzer-omar' && '🔍'}
                </div>
                
                {/* Persona Name */}
                <h3 className="text-xl font-bold mb-2 text-center">{persona.name}</h3>
                
                {/* Persona Style */}
                <p className="text-sm opacity-90 text-center mb-2">{persona.style}</p>
                
                {/* Reasoning */}
                <p className="text-xs opacity-75 text-center px-4">{persona.reasoning}</p>
                
                {/* Focus Indicator */}
                {focusedPersona === persona.id && (
                  <div className="absolute top-2 right-2 w-4 h-4 bg-yellow-400 rounded-full animate-pulse"></div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Chat Panel */}
      <motion.div
        className={`absolute top-20 right-4 w-80 h-96 bg-white rounded-lg shadow-xl border z-40 flex flex-col ${
          isChatVisible ? 'block' : 'hidden'
        }`}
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

      {/* Chat Toggle Button */}
      <button
        className="fixed top-4 right-4 z-50 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        onClick={() => setIsChatVisible(!isChatVisible)}
      >
        {isChatVisible ? 'Hide Chat' : 'Show Chat'}
      </button>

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
              💡 Click on a persona to focus on their advice only. 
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

export default WorkingArena;
