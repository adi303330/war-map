
import React, { useState, useMemo } from 'react';
import TileMap from './components/TileMap';
import SelectionPanel from './components/SelectionPanel';
import AllianceLegend from './components/AllianceLegend';
import GameControls from './components/GameControls';
import GameLog from './components/GameLog';
import { useGameLogic } from './hooks/useGameLogic';
import { Alliance, Castle } from './types';
import { ALLIANCE_DATA, CENTRAL_TOWER_ID } from './constants';

const App: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  
  // All game logic is now in the hook
  const { gameState, pauseToggle, restartGame } = useGameLogic();
  const { castles, gameTime, log } = gameState;

  // These can stay for the selection panel functionality
  const [briefing, setBriefing] = useState<string>('');
  const [isLoadingBriefing, setIsLoadingBriefing] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  const selectedCastle = useMemo(() => {
    if (!selectedId || selectedId === CENTRAL_TOWER_ID) return null;
    return castles.find(c => c.id === selectedId) || null;
  }, [selectedId, castles]);

  const selectedAllianceInfo = useMemo(() => {
    if (!selectedCastle) return null;
    return ALLIANCE_DATA[selectedCastle.alliance];
  }, [selectedCastle]);

  const handleSelect = (id: string | null) => {
    setSelectedId(id);
    setBriefing('');
    setError('');
  };

  const getStrategicBriefing = async () => {
    if (!selectedCastle && selectedId !== CENTRAL_TOWER_ID) return;
    
    setIsLoadingBriefing(true);
    setBriefing('');
    setError('');

    try {
      if (!process.env.API_KEY) {
        throw new Error("API key is missing.");
      }
      const { GoogleGenAI } = await import('@google/genai');
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

      const allThemes = Object.values(ALLIANCE_DATA).map(a => `${a.name} (${a.theme})`).join(', ');
      
      let subject, roleDescription;
      if (selectedCastle) {
        if (selectedCastle.isLeader) {
          subject = `the main fortress of the ${selectedCastle.alliance} alliance`;
          roleDescription = `This is the faction's Leader Fortress, commanding all other castles of its kind. Its fall would be a devastating blow to morale and strategy. Current health: ${selectedCastle.health}/${selectedCastle.maxHealth}.`;
        } else {
          subject = `castle ${selectedCastle.id} of the ${selectedCastle.alliance} alliance`;
          roleDescription = `This castle's designated role is "${selectedCastle.role}". Current health: ${selectedCastle.health}/${selectedCastle.maxHealth}.`;
        }
      } else {
        subject = "the Central Tower, known as the Shattered Nexus of Power";
        roleDescription = "This is the ultimate objective, a source of immense power that all alliances seek to control."
      }

      const prompt = `You are a master military strategist in a high-fantasy world. The central objective is the 'Shattered Nexus of Power', a volatile cosmic entity. Four alliances are at war: ${allThemes}.
      Analyze the strategic importance of ${subject}. 
      ${roleDescription}
      Provide a short, dramatic, and insightful strategic briefing (2-4 sentences) about this specific location's importance in the grander conflict. Your tone should be epic and serious.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      setBriefing(response.text);

    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Failed to get briefing. ${errorMessage} Ensure your API key is configured correctly.`);
    } finally {
      setIsLoadingBriefing(false);
    }
  };


  return (
    <main className="bg-gray-900 text-white h-screen flex flex-col items-center p-4 font-sans antialiased">
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center mb-4">
        <header className="text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-orange-400 to-red-500">
            Alliance War Map
          </h1>
          <p className="text-gray-400 mt-1">A 5 minute war for control of the Shattered Nexus.</p>
        </header>
        <GameControls gameState={gameState} onPauseToggle={pauseToggle} onRestart={restartGame} />
        <AllianceLegend />
      </div>

      <div className="w-full flex-1 relative rounded-lg overflow-hidden">
        <TileMap castles={castles} selectedId={selectedId} onSelect={handleSelect} gameTime={gameTime} />
        <SelectionPanel 
          selectedId={selectedId}
          castle={selectedCastle}
          allianceInfo={selectedAllianceInfo}
          briefing={briefing}
          isLoading={isLoadingBriefing}
          error={error}
          onGetBriefing={getStrategicBriefing}
          onClose={() => handleSelect(null)}
        />
         <GameLog log={log} />
      </div>
    </main>
  );
};

export default App;