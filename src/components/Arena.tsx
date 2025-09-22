import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text, Box, Environment } from '@react-three/drei';
import { motion } from 'framer-motion';
import { personas, Persona, getRandomAnswer } from '../personas';
import ChatPanel from './ChatPanel';
import VirtualJoystick from './VirtualJoystick';
import AnalyticsTracker from './AnalyticsTracker';
import * as THREE from 'three';

interface ChatMessage {
  id: string;
  persona: Persona;
  message: string;
  timestamp: Date;
  isModified?: boolean;
}

// First Person Camera Controller
const FirstPersonCamera: React.FC<{ 
  onPersonaNearby: (persona: Persona | null) => void;
  onPersonaInteract: (persona: Persona) => void;
  joystickDirection: { x: number; y: number };
}> = ({ onPersonaNearby, onPersonaInteract, joystickDirection }) => {
  const { camera } = useThree();
  const keys = useRef({ w: false, a: false, s: false, d: false, space: false, shift: false });
  const velocity = useRef(new THREE.Vector3());
  const direction = useRef(new THREE.Vector3());
  const moveSpeed = 0.1;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW': keys.current.w = true; break;
        case 'KeyA': keys.current.a = true; break;
        case 'KeyS': keys.current.s = true; break;
        case 'KeyD': keys.current.d = true; break;
        case 'Space': keys.current.space = true; break;
        case 'ShiftLeft': keys.current.shift = true; break;
        case 'KeyE': 
          // Check for nearby persona interaction
          const nearbyPersona = findNearbyPersona();
          if (nearbyPersona) onPersonaInteract(nearbyPersona);
          break;
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      switch (event.code) {
        case 'KeyW': keys.current.w = false; break;
        case 'KeyA': keys.current.a = false; break;
        case 'KeyS': keys.current.s = false; break;
        case 'KeyD': keys.current.d = false; break;
        case 'Space': keys.current.space = false; break;
        case 'ShiftLeft': keys.current.shift = false; break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [onPersonaInteract]);

  const findNearbyPersona = (): Persona | null => {
    const cameraPosition = camera.position;
    for (const persona of personas) {
      const distance = cameraPosition.distanceTo(new THREE.Vector3(...persona.position));
      if (distance < 4) {
        return persona;
      }
    }
    return null;
  };

  useFrame(() => {
    const currentVelocity = velocity.current;
    const currentDirection = direction.current;

    // Reset direction
    currentDirection.set(0, 0, 0);

    // Movement (keyboard + joystick)
    const forward = keys.current.w ? 1 : 0;
    const backward = keys.current.s ? 1 : 0;
    const left = keys.current.a ? 1 : 0;
    const right = keys.current.d ? 1 : 0;
    
    // Add joystick input
    const joystickForward = -joystickDirection.y;
    const joystickSide = joystickDirection.x;
    
    currentDirection.z -= (forward + joystickForward);
    currentDirection.z += (backward - joystickForward);
    currentDirection.x -= (left + joystickSide);
    currentDirection.x += (right - joystickSide);

    // Apply movement
    if (currentDirection.length() > 0) {
      currentDirection.normalize();
      currentDirection.multiplyScalar(moveSpeed);
      currentVelocity.copy(currentDirection);
    } else {
      currentVelocity.multiplyScalar(0.9); // Friction
    }

    // Apply velocity to camera
    camera.position.add(currentVelocity);

    // Check for nearby persona
    const nearbyPersona = findNearbyPersona();
    onPersonaNearby(nearbyPersona);
  });

  return null;
};

const Arena: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isChatVisible, setIsChatVisible] = useState(true);
  const [focusedPersona, setFocusedPersona] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [isWhatIfMode, setIsWhatIfMode] = useState(false);
  const [nearbyPersona, setNearbyPersona] = useState<Persona | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [joystickDirection, setJoystickDirection] = useState({ x: 0, y: 0 });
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

  const handlePersonaInteract = (persona: Persona) => {
    if (question.trim()) {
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

      setMessages(prev => [...prev, newMessage]);
      speak(modifiedAnswer, persona);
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
    setRound(prev => prev + 1);
    setIsWhatIfMode(false);
  };

  const handleWhatIf = () => {
    setIsWhatIfMode(true);
    handleQuestionSubmit();
  };

  const handlePersonaClick = (personaId: string) => {
    setFocusedPersona(focusedPersona === personaId ? null : personaId);
  };

  const PersonaBox: React.FC<{ 
    persona: Persona; 
    isFocused: boolean; 
    isNearby: boolean;
    isSpeaking: boolean;
  }> = ({ persona, isFocused, isNearby, isSpeaking }) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const [hovered, setHovered] = useState(false);

    useFrame((state) => {
      if (meshRef.current) {
        // Gentle floating animation
        meshRef.current.position.y = persona.position[1] + Math.sin(state.clock.elapsedTime + persona.position[0]) * 0.1;
        
        // Speaking animation
        if (isSpeaking) {
          meshRef.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 10) * 0.1);
        } else {
          meshRef.current.scale.setScalar(hovered ? 1.1 : 1);
        }
      }
    });

    return (
      <group position={persona.position}>
        {/* 3D Box */}
        <Box
          ref={meshRef}
          args={[2, 2, 2]}
          onClick={() => handlePersonaClick(persona.id)}
          onPointerOver={() => {
            setHovered(true);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            setHovered(false);
            document.body.style.cursor = 'auto';
          }}
        >
          <meshStandardMaterial 
            color={persona.color} 
            emissive={isFocused ? persona.color : isNearby ? persona.color : '#000000'}
            emissiveIntensity={isFocused ? 0.4 : isNearby ? 0.2 : 0}
          />
        </Box>

        {/* Floating Label */}
        <Text
          position={[0, 3, 0]}
          fontSize={0.5}
          color="white"
          anchorX="center"
          anchorY="middle"
        >
          {persona.name}
        </Text>

        {/* Style Label */}
        <Text
          position={[0, 2.5, 0]}
          fontSize={0.3}
          color="#cccccc"
          anchorX="center"
          anchorY="middle"
        >
          {persona.style}
        </Text>

        {/* Interaction Prompt */}
        {isNearby && (
          <Text
            position={[0, 1.5, 0]}
            fontSize={0.25}
            color="#ffff00"
            anchorX="center"
            anchorY="middle"
          >
            Press E to interact
          </Text>
        )}

        {/* Focus Indicator */}
        {isFocused && (
          <mesh position={[0, 0, 0]}>
            <ringGeometry args={[1.5, 1.7, 32]} />
            <meshBasicMaterial color="white" transparent opacity={0.5} />
          </mesh>
        )}

        {/* Speaking Indicator */}
        {isSpeaking && (
          <mesh position={[0, 3.5, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshBasicMaterial color="#00ff00" />
          </mesh>
        )}
      </group>
    );
  };

  return (
    <div className="w-full h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 relative">
      {/* 3D Scene */}
      <Canvas camera={{ position: [0, 1.6, 5], fov: 75 }}>
        <ambientLight intensity={0.4} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} />
        
        {/* First Person Camera Controller */}
        <FirstPersonCamera 
          onPersonaNearby={setNearbyPersona}
          onPersonaInteract={handlePersonaInteract}
          joystickDirection={joystickDirection}
        />
        
        {/* Personas */}
        {personas.map((persona) => (
          <PersonaBox
            key={persona.id}
            persona={persona}
            isFocused={focusedPersona === persona.id}
            isNearby={nearbyPersona?.id === persona.id}
            isSpeaking={isSpeaking && messages[messages.length - 1]?.persona.id === persona.id}
          />
        ))}

        {/* Ground Plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial color="#2a2a2a" />
        </mesh>

        {/* Walls for boundaries */}
        <mesh position={[0, 2, -15]}>
          <boxGeometry args={[30, 8, 1]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[0, 2, 15]}>
          <boxGeometry args={[30, 8, 1]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[-15, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[30, 8, 1]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>
        <mesh position={[15, 2, 0]} rotation={[0, Math.PI / 2, 0]}>
          <boxGeometry args={[30, 8, 1]} />
          <meshStandardMaterial color="#1a1a1a" />
        </mesh>

        <Environment preset="sunset" />
      </Canvas>

      {/* Immersive UI Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Crosshair */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none">
          <div className="w-full h-0.5 bg-white opacity-80"></div>
          <div className="w-0.5 h-full bg-white opacity-80 absolute top-0 left-1/2 transform -translate-x-1/2"></div>
        </div>

        {/* Controls Help */}
        <div className="absolute top-4 left-4 bg-black/50 text-white p-4 rounded-lg pointer-events-auto">
          <h3 className="text-lg font-bold mb-2">Controls</h3>
          <div className="space-y-1 text-sm">
            <div>WASD - Move around</div>
            <div>Mouse - Look around</div>
            <div>E - Interact with nearby persona</div>
            <div>Click - Focus on persona</div>
          </div>
        </div>

        {/* Status Panel */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/50 text-white p-4 rounded-lg pointer-events-auto">
          <div className="text-center">
            <div className="text-lg font-bold">Financial Arena</div>
            <div className="text-sm opacity-80">
              {nearbyPersona ? `Near: ${nearbyPersona.name}` : 'Walk around to find personas'}
            </div>
            {focusedPersona && (
              <div className="text-sm text-yellow-400 mt-1">
                Focused on: {personas.find(p => p.id === focusedPersona)?.name}
              </div>
            )}
          </div>
        </div>

        {/* Question Status */}
        {question && (
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 bg-black/50 text-white p-3 rounded-lg pointer-events-auto">
            <div className="text-center">
              <div className="text-sm">Current Question:</div>
              <div className="font-medium">"{question}"</div>
            </div>
          </div>
        )}
      </div>

      {/* Virtual Joystick */}
      <VirtualJoystick
        onMove={setJoystickDirection}
        onStop={() => setJoystickDirection({ x: 0, y: 0 })}
      />

      {/* Analytics Tracker */}
      <AnalyticsTracker
        messages={messages}
        question={question}
        round={round}
        isWhatIfMode={isWhatIfMode}
        focusedPersona={focusedPersona}
      />

      {/* Chat Panel */}
      <ChatPanel
        messages={messages}
        isVisible={isChatVisible}
        onToggle={() => setIsChatVisible(!isChatVisible)}
        onSpeak={(text) => {
          const lastMessage = messages[messages.length - 1];
          if (lastMessage) speak(text, lastMessage.persona);
        }}
      />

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

export default Arena;
