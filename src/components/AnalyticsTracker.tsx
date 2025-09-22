import React, { useEffect, useRef } from 'react';
import { Persona, personas } from '../personas';

interface DecisionEvent {
  timestamp: Date;
  question: string;
  personaId: string;
  personaName: string;
  response: string;
  round: number;
  isWhatIf: boolean;
  isFocused: boolean;
}

interface AnalyticsTrackerProps {
  messages: Array<{
    id: string;
    persona: Persona;
    message: string;
    timestamp: Date;
    isModified?: boolean;
  }>;
  question: string;
  round: number;
  isWhatIfMode: boolean;
  focusedPersona: string | null;
}

const AnalyticsTracker: React.FC<AnalyticsTrackerProps> = ({
  messages,
  question,
  round,
  isWhatIfMode,
  focusedPersona
}) => {
  const eventsRef = useRef<DecisionEvent[]>([]);
  const lastMessageCountRef = useRef(0);

  useEffect(() => {
    // Track new messages as decision events
    if (messages.length > lastMessageCountRef.current) {
      const newMessages = messages.slice(lastMessageCountRef.current);
      
      newMessages.forEach(message => {
        const event: DecisionEvent = {
          timestamp: message.timestamp,
          question,
          personaId: message.persona.id,
          personaName: message.persona.name,
          response: message.message,
          round,
          isWhatIf: isWhatIfMode,
          isFocused: focusedPersona === message.persona.id
        };
        
        eventsRef.current.push(event);
        
        // Log to console for debugging
        console.log('Decision Event:', {
          persona: message.persona.name,
          question: question.substring(0, 50) + '...',
          round,
          isWhatIf: isWhatIfMode,
          isFocused: focusedPersona === message.persona.id
        });
      });
      
      lastMessageCountRef.current = messages.length;
    }
  }, [messages, question, round, isWhatIfMode, focusedPersona]);

  // Track persona selection patterns
  useEffect(() => {
    if (focusedPersona) {
      console.log('Persona Focused:', {
        persona: personas.find((p: Persona) => p.id === focusedPersona)?.name,
        round,
        totalEvents: eventsRef.current.length
      });
    }
  }, [focusedPersona, round]);

  // Export analytics data (in a real app, this would be sent to a server)
  const exportAnalytics = () => {
    const analytics = {
      totalEvents: eventsRef.current.length,
      personaSelections: eventsRef.current.reduce((acc, event) => {
        acc[event.personaName] = (acc[event.personaName] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      whatIfUsage: eventsRef.current.filter(e => e.isWhatIf).length,
      averageRoundLength: eventsRef.current.length / Math.max(round, 1),
      events: eventsRef.current
    };
    
    console.log('Analytics Summary:', analytics);
    
    // Create downloadable file
    const dataStr = JSON.stringify(analytics, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-game-analytics-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <button
        onClick={exportAnalytics}
        className="bg-purple-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
        title="Export Analytics Data"
      >
        📊 Analytics
      </button>
    </div>
  );
};

export default AnalyticsTracker;
