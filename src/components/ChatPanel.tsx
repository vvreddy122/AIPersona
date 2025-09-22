import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Persona } from '../personas';

interface ChatMessage {
  id: string;
  persona: Persona;
  message: string;
  timestamp: Date;
  isModified?: boolean;
}

interface ChatPanelProps {
  messages: ChatMessage[];
  isVisible: boolean;
  onToggle: () => void;
  onSpeak: (message: string) => void;
}

const ChatPanel: React.FC<ChatPanelProps> = ({ 
  messages, 
  isVisible, 
  onToggle, 
  onSpeak 
}) => {
  return (
    <>
      {/* Toggle Button */}
      <motion.button
        className="fixed top-4 right-4 z-50 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors"
        onClick={onToggle}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {isVisible ? 'Hide Chat' : 'Show Chat'}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            className="fixed top-16 right-4 w-80 h-96 bg-white rounded-lg shadow-xl border z-40 flex flex-col"
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            {/* Header */}
            <div className="bg-gray-100 px-4 py-3 rounded-t-lg border-b">
              <h3 className="font-semibold text-gray-800">Financial Advisor Chat</h3>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <AnimatePresence>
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
                    exit={{ opacity: 0, y: -20, scale: 0.9 }}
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
                      onClick={() => onSpeak(message.message)}
                      className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                    >
                      🔊 Speak
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <p>Ask a financial question to get started!</p>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatPanel;

