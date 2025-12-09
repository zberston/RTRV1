
import React, { useEffect, useRef } from 'react';
import { Scene, Choice, GameState, NPC } from '../types';
import { checkRequirements } from '../utils/engine';
import { User, Lock, MessageSquare, Sword } from 'lucide-react';

interface Props {
  scene: Scene;
  gameState: GameState;
  onChoice: (choice: Choice) => void;
  npcDetails?: NPC;
  onAttack?: () => void;
}

const TextBox: React.FC<Props> = ({ scene, gameState, onChoice, npcDetails, onAttack }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const character = gameState.character;
  const actionLog = gameState.actionLog;

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [scene]);

  // Determine if attack is possible
  // 1. Must exist (npcDetails)
  // 2. Not an object (rat/mud/cart)
  // 3. Not already dead
  const isDead = npcDetails && character.flags['dead_' + npcDetails.id];
  const canAttack = npcDetails && onAttack && !isDead && 
    !['rat', 'mud', 'cart'].includes(npcDetails.appearance.type);

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-[95%] md:w-[800px] h-[40vh] bg-slate-900/95 border-2 border-amber-700/50 rounded-lg flex flex-col shadow-2xl z-20 animate-fade-in backdrop-blur-md">
      
      {/* Narrative Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 custom-scrollbar relative" ref={scrollRef}>
        {/* NPC Badge if present */}
        <div className="flex items-center mb-3 text-amber-500/90 uppercase text-xs tracking-widest font-bold">
            {npcDetails ? (
                <>
                    <User size={14} className="mr-2" />
                    <span>{npcDetails.name} — {npcDetails.role}</span>
                </>
            ) : (
                <>
                     <MessageSquare size={14} className="mr-2" />
                     <span>System</span>
                </>
            )}
        </div>
        
        {/* Action Log Feedback */}
        {actionLog && actionLog.length > 0 && (
            <div className="mb-4 p-2 bg-black/40 rounded border-l-2 border-amber-500/50 text-xs font-mono tracking-tight animate-fade-in">
                {actionLog.map((log, idx) => (
                    <div key={idx} className="text-amber-300/90 mb-0.5">
                        &gt; {log}
                    </div>
                ))}
            </div>
        )}
        
        {/* Title */}
        <h2 className="text-2xl text-amber-100 font-serif mb-4 tracking-wide border-b border-gray-700/50 pb-2">
          {scene.title}
        </h2>
        
        {/* Main Text */}
        <p key={scene.text} className="text-gray-300 text-base md:text-lg leading-relaxed font-light font-sans whitespace-pre-line tracking-wide animate-fade-in">
          {scene.text}
        </p>

        {/* Attack Button - Floating Bottom Right of Text Area */}
        {canAttack && (
             <button 
                onClick={onAttack}
                className="absolute bottom-4 right-4 flex items-center px-3 py-2 bg-red-900/80 hover:bg-red-700 text-red-100 rounded border border-red-700 transition-colors text-xs uppercase tracking-widest"
                title="Attack NPC"
             >
                <Sword size={14} className="mr-2" /> Attack
             </button>
        )}
      </div>

      {/* Choices Area */}
      <div className="bg-black/60 border-t border-white/5 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {scene.choices.map((choice) => {
            const isEnabled = checkRequirements(gameState, choice);
            return (
              <button
                key={choice.id}
                onClick={() => isEnabled && onChoice(choice)}
                disabled={!isEnabled}
                className={`
                  group relative text-left px-4 py-3 rounded border transition-all duration-200 text-sm md:text-base
                  ${isEnabled 
                    ? 'border-gray-700 bg-gray-800 hover:bg-amber-900/40 hover:border-amber-500/50 text-gray-200 hover:text-white cursor-pointer hover:shadow-lg' 
                    : 'border-gray-800 bg-gray-900/50 text-gray-600 cursor-not-allowed opacity-60'}
                `}
              >
                <div className="flex justify-between items-center">
                    <span className="font-serif font-medium">{choice.text}</span>
                    {!isEnabled && <Lock size={12} className="ml-2 text-gray-600"/>}
                </div>
                
                {/* Requirements Tooltip */}
                {!isEnabled && choice.requirements && (
                    <div className="text-[10px] uppercase tracking-wider text-red-400 mt-1 flex gap-2">
                        {choice.requirements.money && <span>Requires {choice.requirements.money} G</span>}
                        {choice.requirements.item && <span>Requires {choice.requirements.item}</span>}
                        {choice.requirements.statCheck && <span>Requires {choice.requirements.statCheck.stat} {choice.requirements.statCheck.operator} {choice.requirements.statCheck.value}</span>}
                        {choice.requirements.flag && <span>Requires Event</span>}
                    </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TextBox;
