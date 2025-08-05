import React, { useState, useEffect } from 'react';
import { GameState, Alliance } from '../types';
import { ALLIANCE_DATA } from '../constants';

interface GameControlsProps {
  gameState: GameState;
  onPauseToggle: () => void;
  onRestart: () => void;
}

const formatTime = (seconds: number) => {
  const flooredSeconds = Math.floor(seconds);
  const minutes = Math.floor(flooredSeconds / 60);
  const remainingSeconds = flooredSeconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

const GameControls: React.FC<GameControlsProps> = ({ gameState, onPauseToggle, onRestart }) => {
  const { gameTime, isPaused, winner, centerController, allianceStates } = gameState;

  // Local state for live timer
  const [displayTime, setDisplayTime] = useState(gameTime);

  // Sync display time with master game time when it updates (on game tick or restart)
  useEffect(() => {
    setDisplayTime(gameTime);
  }, [gameTime]);

  // Effect to tick down the display time every second
  useEffect(() => {
    if (isPaused || winner) {
      return;
    }
    const timerId = setInterval(() => {
      setDisplayTime(prev => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(timerId);
  }, [isPaused, winner]);

  return (
    <div className="w-full max-w-4xl mt-4 px-4 py-3 bg-black/40 backdrop-blur-md border border-gray-700/60 rounded-lg flex justify-between items-center gap-6 text-white shadow-lg">
      <div className="flex items-center gap-4">
        <button
          onClick={onPauseToggle}
          className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-4 rounded transition-colors"
          aria-label={isPaused ? 'Resume Game' : 'Pause Game'}
        >
          {isPaused ? 'Resume' : 'Pause'}
        </button>
        <button
          onClick={onRestart}
          className="bg-gray-600 hover:bg-gray-500 text-white font-bold py-2 px-4 rounded transition-colors"
          aria-label="Restart Game"
        >
          Restart
        </button>
      </div>

      <div className="text-center">
        {winner ? (
          <div className="text-2xl font-bold text-yellow-400">
            {ALLIANCE_DATA[winner].name} Wins!
          </div>
        ) : (
          <>
            {/* Use displayTime for rendering */}
            <div className="text-3xl font-mono font-bold tracking-wider">{formatTime(displayTime)}</div>
            <div className="text-sm text-gray-400 -mt-1">
              Center Control: <span className={centerController ? `${ALLIANCE_DATA[centerController].iconColor} font-semibold` : 'text-gray-500'}>{centerController ? ALLIANCE_DATA[centerController].name : 'Neutral'}</span>
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-4 text-sm">
        {(Object.keys(ALLIANCE_DATA) as Alliance[]).map(alliance => {
          const info = ALLIANCE_DATA[alliance];
          const state = allianceStates[alliance];
          return (
            <div key={alliance} className="flex flex-col items-center">
              <span className={`font-bold ${info.iconColor}`}>{info.name}</span>
              <span className="font-mono">{formatTime(state.centerControlTime)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GameControls;