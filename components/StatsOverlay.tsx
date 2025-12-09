import React from 'react';
import { CharacterState } from '../types';
import { Coins, MapPin, Scale, Scroll, Shield } from 'lucide-react';
import { getMoralityLabel } from '../utils/engine';

interface Props {
  character: CharacterState;
}

const StatsOverlay: React.FC<Props> = ({ character }) => {
  return (
    <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/90 to-transparent pointer-events-none z-10 text-xs md:text-sm font-serif tracking-wider">
      <div className="flex flex-wrap justify-between items-start max-w-5xl mx-auto gap-4">
        
        {/* Location & Name */}
        <div className="flex flex-col">
          <h2 className="text-xl text-amber-500 font-bold uppercase">{character.name}</h2>
          <div className="flex items-center text-gray-300 mt-1">
            <MapPin size={14} className="mr-1 text-amber-700" />
            <span>{character.currentRing}</span>
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex gap-6 bg-black/40 backdrop-blur-sm p-2 rounded-lg border border-white/10">
          <div className="flex items-center text-amber-300" title="Wealth">
            <Coins size={16} className="mr-2" />
            <span>{character.stats.wealth} G</span>
          </div>
          <div className="flex items-center text-blue-300" title="Reputation">
            <Shield size={16} className="mr-2" />
            <span>{character.stats.reputation}</span>
          </div>
          <div className="flex items-center text-purple-300" title="Morality">
            <Scale size={16} className="mr-2" />
            <span>{getMoralityLabel(character.stats.moralityValue)}</span>
          </div>
        </div>

        {/* Inventory Summary */}
        <div className="hidden md:flex flex-col items-end">
            <div className="flex items-center text-gray-400 mb-1">
                <Scroll size={14} className="mr-1" />
                <span className="uppercase text-xs">Inventory</span>
            </div>
            <div className="text-right text-gray-300 text-xs max-w-[150px]">
                {character.inventory.join(', ')}
            </div>
        </div>
      </div>
    </div>
  );
};

export default StatsOverlay;