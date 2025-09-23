import React, { useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Environment, OrbitControls } from '@react-three/drei';
import { motion } from 'framer-motion';
import { personas, Persona, getRandomAnswer } from '../personas';
import * as THREE from 'three';

interface ChatMessage {
  id: string;
  persona: Persona;
  message: string;
  timestamp: Date;
  isModified?: boolean;
}

// 3D Character Component
const Character3D: React.FC<{
  persona: Persona;
  isSpeaking: boolean;
  isFocused: boolean;
  onSpeak: (text: string, persona: Persona) => void;
  onFocus: (personaId: string) => void;
}> = ({ persona, isSpeaking, isFocused, onFocus }) => {
  const meshRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      // Gentle floating animation
      meshRef.current.position.y = Math.sin(state.clock.elapsedTime + persona.position[0]) * 0.1;
      
      // Speaking animation - slight bobbing
      if (isSpeaking) {
        meshRef.current.position.y += Math.sin(state.clock.elapsedTime * 8) * 0.05;
        meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 4) * 0.1;
      }
      
      // Hover animation
      if (hovered) {
        meshRef.current.scale.setScalar(1.05);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  // Create a simple 3D character based on persona
  const createCharacterGeometry = () => {
    const group = new THREE.Group();
    
    // Body
    const bodyGeometry = new THREE.CylinderGeometry(0.3, 0.4, 1.2, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: persona.color });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.y = 0.2;
    group.add(body);
    
    // Head
    const headGeometry = new THREE.SphereGeometry(0.25, 16, 16);
    const headMaterial = new THREE.MeshStandardMaterial({ color: '#fdbcb4' });
    const head = new THREE.Mesh(headGeometry, headMaterial);
    head.position.y = 1.1;
    group.add(head);
    
    // Eyes
    const eyeGeometry = new THREE.SphereGeometry(0.05, 8, 8);
    const eyeMaterial = new THREE.MeshStandardMaterial({ color: '#000' });
    
    const leftEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    leftEye.position.set(-0.08, 1.15, 0.2);
    group.add(leftEye);
    
    const rightEye = new THREE.Mesh(eyeGeometry, eyeMaterial);
    rightEye.position.set(0.08, 1.15, 0.2);
    group.add(rightEye);
    
    // Mouth (animated when speaking)
    const mouthGeometry = new THREE.SphereGeometry(0.03, 8, 8);
    const mouthMaterial = new THREE.MeshStandardMaterial({ color: '#ff6b6b' });
    const mouth = new THREE.Mesh(mouthGeometry, mouthMaterial);
    mouth.position.set(0, 1.05, 0.2);
    mouth.scale.set(1, isSpeaking ? 1.5 : 1, 1);
    group.add(mouth);
    
    // Hair/Head accessories based on persona
    const hairGeometry = new THREE.SphereGeometry(0.3, 16, 16);
    const hairMaterial = new THREE.MeshStandardMaterial({ 
      color: persona.id === 'saver-sam' ? '#8B4513' : 
             persona.id === 'investor-ivy' ? '#000' :
             persona.id === 'planner-priya' ? '#4A4A4A' : '#2C2C2C'
    });
    const hair = new THREE.Mesh(hairGeometry, hairMaterial);
    hair.position.y = 1.35;
    hair.scale.set(1, 0.6, 1);
    group.add(hair);
    
    // Accessories based on persona
    if (persona.id === 'saver-sam') {
      // Glasses
      const glassesGeometry = new THREE.RingGeometry(0.12, 0.15, 8);
      const glassesMaterial = new THREE.MeshStandardMaterial({ color: '#000', side: THREE.DoubleSide });
      const glasses = new THREE.Mesh(glassesGeometry, glassesMaterial);
      glasses.position.set(0, 1.15, 0.25);
      glasses.rotation.x = Math.PI / 2;
      group.add(glasses);
    } else if (persona.id === 'investor-ivy') {
      // Professional blazer
      const blazerGeometry = new THREE.BoxGeometry(0.8, 0.6, 0.2);
      const blazerMaterial = new THREE.MeshStandardMaterial({ color: '#2C3E50' });
      const blazer = new THREE.Mesh(blazerGeometry, blazerMaterial);
      blazer.position.set(0, 0.8, 0);
      group.add(blazer);
    } else if (persona.id === 'planner-priya') {
      // Calculator/notebook
      const notebookGeometry = new THREE.BoxGeometry(0.15, 0.2, 0.05);
      const notebookMaterial = new THREE.MeshStandardMaterial({ color: '#fff' });
      const notebook = new THREE.Mesh(notebookGeometry, notebookMaterial);
      notebook.position.set(0.3, 0.9, 0);
      group.add(notebook);
    } else if (persona.id === 'over-analyzer-omar') {
      // Magnifying glass
      const magnifierGeometry = new THREE.SphereGeometry(0.1, 16, 16);
      const magnifierMaterial = new THREE.MeshStandardMaterial({ 
        color: '#000', 
        transparent: true, 
        opacity: 0.3 
      });
      const magnifier = new THREE.Mesh(magnifierGeometry, magnifierMaterial);
      magnifier.position.set(0.3, 1.0, 0);
      group.add(magnifier);
    }
    
    return group;
  };

  return (
    <group 
      ref={meshRef}
      position={persona.position}
      onClick={() => onFocus(persona.id)}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      {/* 3D Character */}
      <primitive object={createCharacterGeometry()} />
      
      {/* Name Label */}
      <Text
        position={[0, 2.2, 0]}
        fontSize={0.3}
        color="white"
        anchorX="center"
        anchorY="middle"
        font="/fonts/helvetiker_regular.typeface.json"
      >
        {persona.name}
      </Text>
      
      {/* Style Label */}
      <Text
        position={[0, 1.9, 0]}
        fontSize={0.2}
        color="#cccccc"
        anchorX="center"
        anchorY="middle"
        font="/fonts/helvetiker_regular.typeface.json"
      >
        {persona.style}
      </Text>
      
      {/* Speaking Indicator */}
      {isSpeaking && (
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#00ff00" />
        </mesh>
      )}
      
      {/* Focus Ring */}
      {isFocused && (
        <mesh position={[0, 0.5, 0]}>
          <ringGeometry args={[1.2, 1.4, 32]} />
          <meshBasicMaterial color="white" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
};

// Main 3D Arena Component
const ThreeDArena: React.FC = () => {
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
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative">
      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 2, 8], fov: 60 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        {/* Characters */}
        {personas.map((persona) => (
          <Character3D
            key={persona.id}
            persona={persona}
            isSpeaking={speakingPersonas.has(persona.id)}
            isFocused={focusedPersona === persona.id}
            onSpeak={speak}
            onFocus={handlePersonaFocus}
          />
        ))}

        {/* Ground Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
          <planeGeometry args={[20, 20]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>

        <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
        <Environment preset="sunset" />
      </Canvas>

      {/* UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Header */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-black/50 text-white p-4 rounded-lg text-center">
            <h1 className="text-2xl font-bold mb-2">🎮 3D Financial Arena</h1>
            <p className="text-sm opacity-80">
              {focusedPersona 
                ? `Focused on: ${personas.find(p => p.id === focusedPersona)?.name}`
                : 'Click on a character to focus on their advice'
              }
            </p>
          </div>
        </div>

        {/* Chat Panel */}
        {isChatVisible && (
          <motion.div
            className="absolute top-20 right-4 w-80 h-96 bg-white rounded-lg shadow-xl border z-40 flex flex-col pointer-events-auto"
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
        <button
          className="absolute top-4 right-4 z-50 bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg hover:bg-blue-700 transition-colors pointer-events-auto"
          onClick={() => setIsChatVisible(!isChatVisible)}
        >
          {isChatVisible ? 'Hide Chat' : 'Show Chat'}
        </button>
      </div>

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
              💡 Click on a 3D character to focus on their advice only. 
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

export default ThreeDArena;
