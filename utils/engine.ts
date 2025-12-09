
import { GameState, GameContent, Choice, CharacterState, Scene } from '../types';

export const INITIAL_STATE: GameState = {
    currentSceneId: 'start',
    isDialogueOpen: true,
    gameOver: false,
    history: [],
    actionLog: [],
    interactionTarget: null,
    character: {
        name: 'Bartholomew',
        stats: {
            wealth: 0,
            reputation: 0,
            moralityValue: 0
        },
        inventory: ['Rusted Shiv'],
        currentRing: 'The Fringe' as any,
        position: { x: 22, y: 73, mapId: 'world', direction: 'up' },
        flags: {}
    }
};

// Now accepts GameState to access interactionTarget
export function checkRequirements(state: GameState, choice: Choice): boolean {
    if (!choice.requirements) return true;
    const { character, interactionTarget } = state;
    const { money, item, flag, notFlag, statCheck, checkLooted } = choice.requirements;

    if (money && character.stats.wealth < money) return false;
    if (item && !character.inventory.includes(item)) return false;
    if (flag && !character.flags[flag]) return false;
    
    if (notFlag) {
        const flagsToCheck = Array.isArray(notFlag) ? notFlag : [notFlag];
        for (const f of flagsToCheck) {
            if (character.flags[f]) return false;
        }
    }

    if (statCheck) {
        const val = character.stats[statCheck.stat];
        switch (statCheck.operator) {
            case '>': return val > statCheck.value;
            case '<': return val < statCheck.value;
            case '>=': return val >= statCheck.value;
            case '<=': return val <= statCheck.value;
        }
    }

    if (checkLooted !== undefined && interactionTarget) {
        const isLooted = !!character.flags['looted_' + interactionTarget];
        if (checkLooted !== isLooted) return false;
    }

    return true;
}

export function processChoice(state: GameState, choice: Choice, content: GameContent): GameState {
    const newState = { 
        ...state, 
        character: { 
            ...state.character, 
            stats: { ...state.character.stats }, 
            inventory: [...state.character.inventory], 
            flags: { ...state.character.flags },
            position: { ...state.character.position }
        },
        actionLog: [] as string[]
    };
    
    const logs: string[] = [];

    // Apply effects
    if (choice.effects) {
        const { wealth, reputation, moralityValue, addItem, removeItem, setFlag, unsetFlag, gameEnd, teleport, closeDialogue, lootTarget } = choice.effects;
        
        if (wealth) {
            newState.character.stats.wealth += wealth;
            logs.push(wealth > 0 ? `+${wealth} Gold` : `${wealth} Gold`);
        }
        if (reputation) {
            newState.character.stats.reputation += reputation;
            logs.push(reputation > 0 ? `Reputation Increased (+${reputation})` : `Reputation Decreased (${reputation})`);
        }
        if (moralityValue) {
            newState.character.stats.moralityValue += moralityValue;
            logs.push(moralityValue > 0 ? `Morality Improved (+${moralityValue})` : `Morality Darkened (${moralityValue})`);
        }
        
        if (addItem) {
            const items = Array.isArray(addItem) ? addItem : [addItem];
            items.forEach(i => {
                if (!newState.character.inventory.includes(i)) {
                    newState.character.inventory.push(i);
                    logs.push(`Acquired: ${i}`);
                }
            });
        }
        
        if (removeItem) {
            const items = Array.isArray(removeItem) ? removeItem : [removeItem];
            newState.character.inventory = newState.character.inventory.filter(i => !items.includes(i));
            items.forEach(i => logs.push(`Lost: ${i}`));
        }
        
        if (setFlag) {
            const flags = Array.isArray(setFlag) ? setFlag : [setFlag];
            flags.forEach(f => newState.character.flags[f] = true);
        }

        if (unsetFlag) {
            const flags = Array.isArray(unsetFlag) ? unsetFlag : [unsetFlag];
            flags.forEach(f => delete newState.character.flags[f]);
        }

        if (teleport) {
            newState.character.position.mapId = teleport.mapId;
            newState.character.position.x = teleport.x;
            newState.character.position.y = teleport.y;
        }

        // New: Dynamic Looting
        if (lootTarget && state.interactionTarget) {
            const baseAmount = Math.floor(Math.random() * 15) + 5; // 5-20 Gold
            newState.character.stats.wealth += baseAmount;
            newState.character.flags['looted_' + state.interactionTarget] = true;
            logs.push(`Looted ${baseAmount} Gold from body`);
        }

        if (gameEnd) newState.gameOver = true;
        
        if (closeDialogue) {
            newState.isDialogueOpen = false;
            newState.currentSceneId = null;
        }
    }
    
    newState.actionLog = logs;

    const y = newState.character.position.y;
    if (y < 30) newState.character.currentRing = 'The Crown District' as any;
    else if (y < 60) newState.character.currentRing = 'The Crossing' as any;
    else newState.character.currentRing = 'The Fringe' as any;

    if (choice.nextSceneId && !choice.effects?.closeDialogue) {
        newState.currentSceneId = choice.nextSceneId;
        newState.history.push(state.currentSceneId as string);
        
        if (content.endings[choice.nextSceneId]) {
            newState.gameOver = true;
            newState.endingId = choice.nextSceneId;
        }
    } else if (!choice.nextSceneId && !choice.effects?.closeDialogue && !newState.gameOver) {
        newState.isDialogueOpen = false;
        newState.currentSceneId = null;
    }

    return newState;
}

export function getMoralityLabel(value: number): string {
    if (value >= 20) return "Benevolent";
    if (value >= 5) return "Good";
    if (value > -5) return "Neutral";
    if (value > -20) return "Ambitious";
    return "Ruthless";
}
