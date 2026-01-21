import React, { useState, useEffect } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';
import { usePrintSession } from '@/context/PrintSessionContext';

const SessionTimer: React.FC = () => {
  const { getTimeRemaining, terminateSession } = usePrintSession();
  const [timeRemaining, setTimeRemaining] = useState(getTimeRemaining());

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeRemaining();
      setTimeRemaining(remaining);
      
      if (remaining <= 0) {
        terminateSession();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [getTimeRemaining, terminateSession]);

  const minutes = Math.floor(timeRemaining / 60000);
  const seconds = Math.floor((timeRemaining % 60000) / 1000);
  const isLow = minutes < 2;
  const isCritical = minutes < 1;

  return (
    <div 
      className={`flex items-center gap-2 px-4 py-2 rounded-full transition-colors ${
        isCritical 
          ? 'bg-destructive/10 text-destructive animate-pulse' 
          : isLow 
            ? 'bg-warning/10 text-warning' 
            : 'bg-secondary text-foreground'
      }`}
    >
      {isCritical ? (
        <AlertTriangle className="w-4 h-4" />
      ) : (
        <Clock className="w-4 h-4" />
      )}
      <span className="font-mono font-semibold text-sm">
        {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
};

export default SessionTimer;
