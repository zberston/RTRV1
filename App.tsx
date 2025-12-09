
import React, { useState } from 'react';
import { GAME_CONTENT } from './data/content';
import { MAPS } from './data/maps';
import { INITIAL_STATE, processChoice } from './utils/engine';
import { GameState, Choice, Position } from './types';
import TextBox from './components/TextBox';
import StatsOverlay from './components/StatsOverlay';
import GameCanvas from './components/GameCanvas';
import { Crown, RotateCcw } from 'lucide-react';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [isStarted, setIsStarted] = useState(false);

  const currentScene = gameState.currentSceneId ? GAME_CONTENT.scenes[gameState.currentSceneId] : null;
  
  // Find ending data if game is over
  const endingData = gameState.gameOver && gameState.endingId 
    ? GAME_CONTENT.endings[gameState.endingId] 
    : null;

  const handleChoice = (choice: Choice) => {
    const nextState = processChoice(gameState, choice, GAME_CONTENT);
    setGameState(nextState);
  };

  const handleRestart = () => {
    setGameState(INITIAL_STATE);
    setIsStarted(false);
  };

  const handleMove = (newPos: Position) => {
    setGameState(prev => ({
        ...prev,
        character: {
            ...prev.character,
            position: newPos
        }
    }));
  };

  const handleInteract = (targetId: string, type: 'npc' | 'transition') => {
      let sceneId = '';
      
      // Check if this specific NPC is dead
      if (type === 'npc' && gameState.character.flags['dead_' + targetId]) {
         sceneId = 'loot_body';
      } else if (type === 'npc') {
          const map = MAPS[gameState.character.position.mapId];
          const npcDef = map.npcs.find(n => n.id === targetId);
          if (npcDef) {
              sceneId = npcDef.sceneId;
          }
      }

      if (sceneId) {
          setGameState(prev => ({
              ...prev,
              currentSceneId: sceneId,
              interactionTarget: targetId, // Track who we are talking to
              isDialogueOpen: true,
              actionLog: [] // Clear old logs on new interaction
          }));
      }
  };

  const getNPCDetails = () => {
      if (gameState.interactionTarget) {
           const map = MAPS[gameState.character.position.mapId];
           return map.npcs.find(n => n.id === gameState.interactionTarget);
      }
      return undefined;
  };

  const handleAttack = () => {
     if (!gameState.interactionTarget) return;
     const targetId = gameState.interactionTarget;
     const npc = getNPCDetails();

     // 1. Regicide Check
     if (targetId === 'king_throne') {
         setGameState(prev => ({
             ...prev,
             gameOver: true,
             endingId: 'ending_regicide',
             actionLog: ['Attacked the King!']
         }));
         return;
     }

     // 2. Guard Check (50% Chance to Fail)
     if (npc && npc.appearance.type === 'guard') {
         if (Math.random() > 0.5) {
             setGameState(prev => ({
                 ...prev,
                 gameOver: true,
                 endingId: 'ending_guard_death',
                 actionLog: ['Overpowered by Guard!']
             }));
             return;
         }
     }
     
     // 3. Standard Murder Success
     setGameState(prev => {
         const newFlags = { ...prev.character.flags, ['dead_' + targetId]: true };
         
         return {
             ...prev,
             character: {
                 ...prev.character,
                 flags: newFlags,
                 stats: {
                     ...prev.character.stats,
                     moralityValue: prev.character.stats.moralityValue - 10,
                     reputation: prev.character.stats.reputation - 5
                 }
             },
             currentSceneId: 'scene_murder',
             actionLog: ['Attacked Innocent (-10 Morality)']
         };
     });
  };

  if (!isStarted) {
    return (
      <div className="h-screen w-full bg-black flex flex-col items-center justify-center p-8 text-center bg-[url('https://images.unsplash.com/photo-1605806616949-1e87b487bc2a?q=80&w=1920&auto=format&fit=crop')] bg-cover bg-center">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"></div>
        <div className="relative z-10 bg-black/80 p-12 rounded-lg border border-amber-900/30 backdrop-blur-sm max-w-2xl shadow-2xl">
          <Crown size={64} className="text-amber-600 mx-auto mb-6" />
          <h1 className="text-5xl md:text-7xl font-serif text-gray-100 mb-4 tracking-widest">RAGS TO RICHES</h1>
          <p className="text-gray-400 text-lg mb-8 font-light italic max-w-lg mx-auto leading-relaxed">
            "In Aurelia, gold is the only god. Rise from the filth of the Fringe to the marble halls of the Crown... or die trying."
          </p>
          <button 
            onClick={() => setIsStarted(true)}
            className="px-10 py-4 bg-amber-900 hover:bg-amber-800 text-amber-100 font-serif text-xl rounded border border-amber-700 transition-all duration-300 shadow-[0_0_20px_rgba(180,83,9,0.3)] hover:shadow-[0_0_30px_rgba(180,83,9,0.5)]"
          >
            ENTER THE CITY
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-full overflow-hidden bg-gray-950 text-gray-100 flex flex-col">
      
      {/* Game Over Screen */}
      {gameState.gameOver && endingData ? (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black p-8 animate-fade-in">
           <div className="max-w-3xl text-center border-y-2 border-amber-900/30 py-12">
              <h2 className="text-amber-600 text-sm tracking-[0.5em] uppercase mb-4">Ending Reached</h2>
              <h1 className="text-4xl md:text-6xl font-serif text-white mb-6">{endingData.title}</h1>
              <p className="text-xl md:text-2xl text-gray-300 font-light mb-8 italic">{endingData.description}</p>
              
              <div className="flex justify-center gap-4 text-sm text-gray-500 mb-10">
                 <span className="border border-gray-800 px-3 py-1 rounded">{endingData.type}</span>
                 <span className="border border-gray-800 px-3 py-1 rounded">Final Wealth: {gameState.character.stats.wealth}</span>
              </div>

              <button 
                onClick={handleRestart}
                className="flex items-center mx-auto px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white rounded transition-colors"
              >
                <RotateCcw size={18} className="mr-2" /> Play Again
              </button>
           </div>
        </div>
      ) : (
        <>
          <StatsOverlay character={gameState.character} />
          
          <div className="flex-1 relative">
             <GameCanvas 
                gameState={gameState} 
                onMove={handleMove}
                onInteract={handleInteract}
             />
             
             {/* Dialogue Overlay */}
             {gameState.isDialogueOpen && currentScene && (
                <TextBox 
                    scene={currentScene} 
                    gameState={gameState}
                    onChoice={handleChoice} 
                    npcDetails={getNPCDetails()}
                    onAttack={handleAttack}
                />
             )}
          </div>
        </>
      )}
    </div>
  );
}
