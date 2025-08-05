
import React from 'react';
import { Castle, AllianceInfo } from '../types';
import { ALLIANCE_DATA, CENTRAL_TOWER_ID } from '../constants';

interface SelectionPanelProps {
  selectedId: string | null;
  castle: Castle | null;
  allianceInfo: AllianceInfo | null;
  briefing: string;
  isLoading: boolean;
  error: string;
  onGetBriefing: () => void;
  onClose: () => void;
}

const SelectionPanel: React.FC<SelectionPanelProps> = ({ selectedId, castle, allianceInfo, briefing, isLoading, error, onGetBriefing, onClose }) => {
  if (!selectedId) {
    return null;
  }

  const towerTheme = {
    panelBorderColor: 'border-red-500/50',
    buttonBgColor: 'bg-red-600',
    buttonHoverBgColor: 'hover:bg-red-500',
    titleGradientFrom: 'from-red-400',
    titleGradientTo: 'to-red-200',
  };

  const theme = allianceInfo ?? towerTheme;
  const title = castle ? `Castle ${castle.id}` : "Shattered Nexus";
  const subtitle = castle ? `${castle.role} - ${allianceInfo?.name} Alliance` : "Central Objective";
  
  const panelClasses = `absolute top-4 left-4 w-full max-w-sm bg-gray-900/80 backdrop-blur-md border ${theme.panelBorderColor} rounded-lg shadow-2xl text-white p-4 transition-all duration-300 ease-in-out animate-fade-in`;
  const titleClasses = `text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r ${theme.titleGradientFrom} ${theme.titleGradientTo}`;
  const buttonClasses = `w-full ${theme.buttonBgColor} ${theme.buttonHoverBgColor} disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-lg transition-all duration-200 flex items-center justify-center space-x-2`;

  return (
    <div className={panelClasses}>
      <div className="flex justify-between items-start">
        <div>
          <h2 className={titleClasses}>{title}</h2>
          <p className="text-sm text-gray-400">{subtitle}</p>
        </div>
        <button onClick={onClose} className="text-gray-500 hover:text-white transition-colors">&times;</button>
      </div>

      <div className="mt-4">
        <button 
          onClick={onGetBriefing}
          disabled={isLoading}
          className={buttonClasses}
        >
          {isLoading && (
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          )}
          <span>{isLoading ? 'Analyzing...' : 'Get Strategic Briefing'}</span>
        </button>
      </div>
      
      {(briefing || error) && (
        <div className="mt-4 p-3 bg-black/30 rounded-md border border-gray-800 min-h-[80px]">
          <h3 className="font-semibold text-gray-300 mb-1">Briefing:</h3>
          {briefing && <p className="text-sm text-gray-300 italic animate-fade-in">{briefing}</p>}
          {error && <p className="text-sm text-red-400 animate-fade-in">{error}</p>}
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default SelectionPanel;