
export enum Ring {
    OUTER = 'The Fringe',
    MIDDLE = 'The Crossing',
    INNER = 'The Crown District'
}

export enum Morality {
    BENEVOLENT = 'Benevolent',
    AMBITIOUS = 'Ambitious',
    MANIPULATIVE = 'Manipulative',
    REVOLUTIONARY = 'Revolutionary',
    RUTHLESS = 'Ruthless',
    NEUTRAL = 'Neutral'
}

export interface StatCheck {
    stat: 'wealth' | 'reputation' | 'moralityValue';
    value: number;
    operator: '>' | '<' | '>=' | '<=';
}

export interface Choice {
    id: string;
    text: string;
    nextSceneId: string;
    requirements?: {
        money?: number;
        item?: string;
        flag?: string;
        notFlag?: string | string[];
        statCheck?: StatCheck;
        checkLooted?: boolean; // New: Checks if current interaction target is looted
    };
    effects?: {
        wealth?: number;
        reputation?: number;
        moralityValue?: number;
        addItem?: string | string[];
        removeItem?: string | string[];
        setFlag?: string | string[];
        unsetFlag?: string | string[];
        teleport?: { mapId: string; x: number; y: number };
        closeDialogue?: boolean;
        gameEnd?: boolean;
        lootTarget?: boolean; // New: Dynamically loot the current target
    };
}

export interface Scene {
    id: string;
    title: string;
    ring: Ring;
    text: string;
    choices: Choice[];
    imageUrl?: string;
    npc?: string;
}

export interface Position {
    x: number;
    y: number;
    mapId: string;
    direction: 'up' | 'down' | 'left' | 'right';
}

export interface CharacterState {
    name: string;
    stats: {
        wealth: number;
        reputation: number;
        moralityValue: number;
    };
    inventory: string[];
    currentRing: Ring;
    position: Position;
    flags: Record<string, boolean>;
}

export interface GameState {
    currentSceneId: string | null;
    isDialogueOpen: boolean;
    character: CharacterState;
    history: string[];
    gameOver: boolean;
    endingId?: string;
    actionLog?: string[];
    interactionTarget?: string | null;
}

export interface NPC {
    id: string;
    name: string;
    role: string;
    ring: Ring;
    description: string;
    x: number;
    y: number;
    sceneId: string;
    appearance: Appearance;
    roaming?: boolean;
}

export interface Lore {
    history: string;
    rings: Record<string, string>;
}

export interface Appearance {
    skin: string;
    hair: string;
    top: string;
    bottom: string;
    type: 'villager' | 'guard' | 'noble' | 'beggar' | 'royal' | 'player' | 'child' | 'merchant' | 'rat' | 'mud' | 'cart';
}

export interface MapDef {
    id: string;
    name: string;
    ring: Ring;
    width: number;
    height: number;
    tiles: number[][]; 
    npcs: NPC[];
    transitions: {
        x: number;
        y: number;
        targetMap: string;
        targetX: number;
        targetY: number;
        reqItem?: string;
        alert?: string;
    }[];
}

export interface GameContent {
    worldLore: Lore;
    protagonist: any;
    keyCharacters: Partial<NPC>[];
    scenes: Record<string, Scene>;
    endings: Record<string, { title: string; description: string; type: Morality }>;
}
