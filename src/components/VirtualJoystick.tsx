import React, { useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';

interface VirtualJoystickProps {
  onMove: (direction: { x: number; y: number }) => void;
  onStop: () => void;
}

const VirtualJoystick: React.FC<VirtualJoystickProps> = ({ onMove, onStop }) => {
  const joystickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [center, setCenter] = useState({ x: 0, y: 0 });

  const handleStart = (_clientX: number, _clientY: number) => {
    if (joystickRef.current) {
      const rect = joystickRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      setCenter({ x: centerX, y: centerY });
      setIsActive(true);
    }
  };

  const handleMove = (clientX: number, clientY: number) => {
    if (!isActive) return;

    const deltaX = clientX - center.x;
    const deltaY = clientY - center.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const maxDistance = 50;

    if (distance > maxDistance) {
      const angle = Math.atan2(deltaY, deltaX);
      const newX = Math.cos(angle) * maxDistance;
      const newY = Math.sin(angle) * maxDistance;
      setPosition({ x: newX, y: newY });
    } else {
      setPosition({ x: deltaX, y: deltaY });
    }

    // Normalize to -1 to 1 range
    const normalizedX = position.x / maxDistance;
    const normalizedY = position.y / maxDistance;
    onMove({ x: normalizedX, y: normalizedY });
  };

  const handleEnd = () => {
    setIsActive(false);
    setPosition({ x: 0, y: 0 });
    onStop();
  };

  useEffect(() => {
    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      handleStart(e.clientX, e.clientY);
    };

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      handleMove(e.clientX, e.clientY);
    };

    const handleMouseUp = (e: MouseEvent) => {
      e.preventDefault();
      handleEnd();
    };

    const handleTouchStart = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleStart(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      handleMove(touch.clientX, touch.clientY);
    };

    const handleTouchEnd = (e: TouchEvent) => {
      e.preventDefault();
      handleEnd();
    };

    if (joystickRef.current) {
      const joystick = joystickRef.current;
      
      joystick.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      
      joystick.addEventListener('touchstart', handleTouchStart);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleTouchEnd);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isActive, center, position]);

  return (
    <div className="fixed bottom-4 left-4 z-50">
      <div
        ref={joystickRef}
        className="w-24 h-24 bg-black/30 rounded-full border-2 border-white/50 flex items-center justify-center"
        style={{ touchAction: 'none' }}
      >
        <motion.div
          ref={knobRef}
          className="w-8 h-8 bg-white/80 rounded-full"
          animate={{
            x: position.x,
            y: position.y,
          }}
          transition={{ type: "spring", damping: 20, stiffness: 300 }}
        />
      </div>
    </div>
  );
};

export default VirtualJoystick;
