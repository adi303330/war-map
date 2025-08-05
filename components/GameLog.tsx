import React, { useRef, useEffect } from 'react';

interface GameLogProps {
  log: string[];
}

const GameLog: React.FC<GameLogProps> = ({ log }) => {
  const logContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [log]);

  return (
    <div className="absolute bottom-4 right-4 w-full max-w-md h-48 bg-black/60 backdrop-blur-sm border border-gray-700/50 rounded-lg p-2 text-sm font-mono text-gray-300 overflow-hidden shadow-lg pointer-events-auto">
      <h3 className="text-base font-bold text-gray-100 px-2 pb-1 border-b border-gray-600">Event Log</h3>
      <div ref={logContainerRef} className="h-full overflow-y-auto pt-1 pr-2 pb-6">
        {log.map((entry, index) => {
          let color = 'text-gray-300';
          if (entry.includes('defeated') || entry.includes('fallen')) color = 'text-red-400';
          if (entry.includes('respawned')) color = 'text-green-400';
          if (entry.includes('Wins!')) color = 'text-yellow-400 font-bold';
          
          return (
            <p key={index} className={`whitespace-nowrap ${color} text-xs`}>
              <span className="text-gray-500 mr-2">{'>'}</span>{entry}
            </p>
          );
        })}
      </div>
       <style>{`
        /* Custom scrollbar for webkit browsers */
        .overflow-y-auto::-webkit-scrollbar {
          width: 6px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: rgba(0,0,0,0.2);
          border-radius: 3px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.3);
          border-radius: 3px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.5);
        }
      `}</style>
    </div>
  );
};

export default GameLog;
