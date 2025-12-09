
import { MapDef, Ring, NPC } from '../types';

// Palette mapping
export const TILE_VOID = 0;
export const TILE_DIRT = 1;
export const TILE_SCRAP_WALL = 2;
export const TILE_WATER = 3;
export const TILE_GATE = 4;
export const TILE_TRASH = 5;
export const TILE_CRATE = 6;
export const TILE_RUG = 7;
export const TILE_COBBLE = 8;
export const TILE_BRICK_WALL = 9;
export const TILE_PLANT = 10;
export const TILE_MARBLE = 11;
export const TILE_STONE_WALL = 12;
export const TILE_GOLD = 13;
export const TILE_WINDOW_LIT = 14;
export const TILE_LAMP = 15;
export const TILE_FLOWER_RED = 16;
export const TILE_MARKET_STALL = 17;

// Gate Logic Configuration
// Key = Y coordinate of the gate
// Value = Flag required to pass
export const GATE_REQUIREMENTS: Record<number, string> = {
    59: 'passage_granted',       // Gate from Outer to Middle
    29: 'passage_granted_inner'  // Gate from Middle to Inner
};

const WIDTH = 40;
const HEIGHT = 90; // Tall map: 30 Outer, 30 Middle, 30 Inner

// Procedural generation helper
function generateWorld(): MapDef {
    const tiles: number[][] = [];

    // Initialize with void
    for (let y = 0; y < HEIGHT; y++) {
        const row = new Array(WIDTH).fill(TILE_VOID);
        tiles.push(row);
    }

    const setRect = (x: number, y: number, w: number, h: number, tile: number) => {
        for(let iy = y; iy < y+h; iy++) {
            for(let ix = x; ix < x+w; ix++) {
                if(iy >= 0 && iy < HEIGHT && ix >= 0 && ix < WIDTH) {
                    tiles[iy][ix] = tile;
                }
            }
        }
    };

    const drawBuilding = (x: number, y: number, w: number, h: number, wallType: number, floorType: number) => {
        setRect(x, y, w, h, wallType); // Shell
        setRect(x+1, y+2, w-2, h-3, floorType); // Floor
        tiles[y+h-1][x+Math.floor(w/2)] = floorType; // Door
        // Window
        if (w > 3) tiles[y+1][x+1] = TILE_WINDOW_LIT;
        if (w > 5) tiles[y+1][x+w-2] = TILE_WINDOW_LIT;
    };

    const drawRoad = (x: number, y: number, w: number, h: number, type: number) => {
         setRect(x, y, w, h, type);
    };

    // --- ZONE 1: OUTER RING (Bottom: y 60-89) ---
    // Base
    setRect(0, 60, WIDTH, 30, TILE_DIRT);
    // Boundaries
    setRect(0, 60, 2, 30, TILE_SCRAP_WALL); // Left
    setRect(WIDTH-2, 60, 2, 30, TILE_SCRAP_WALL); // Right
    setRect(0, 89, WIDTH, 1, TILE_SCRAP_WALL); // Bottom

    // Slums Layout - Dense, messy
    // Central Mud Road
    drawRoad(18, 60, 4, 30, TILE_DIRT);
    
    // Clusters of Huts
    drawBuilding(3, 62, 5, 5, TILE_SCRAP_WALL, TILE_RUG);
    drawBuilding(10, 65, 6, 4, TILE_SCRAP_WALL, TILE_DIRT);
    drawBuilding(2, 75, 5, 5, TILE_SCRAP_WALL, TILE_DIRT);
    drawBuilding(25, 63, 6, 5, TILE_SCRAP_WALL, TILE_RUG);
    drawBuilding(30, 72, 5, 5, TILE_SCRAP_WALL, TILE_DIRT);
    drawBuilding(24, 80, 7, 5, TILE_SCRAP_WALL, TILE_RUG);

    // Decor
    setRect(12, 82, 4, 3, TILE_WATER); // Puddle
    setRect(19, 75, 2, 2, TILE_TRASH); // Pile in road
    setRect(5, 85, 1, 1, TILE_LAMP);
    setRect(35, 65, 1, 1, TILE_LAMP);
    
    // Gate to Middle Ring
    setRect(18, 59, 4, 1, TILE_SCRAP_WALL); // Wall
    setRect(19, 59, 1, 1, TILE_GATE);       // Narrow 1-tile Gate

    // --- ZONE 2: MIDDLE RING (Center: y 30-59) ---
    // Base
    setRect(0, 30, WIDTH, 30, TILE_COBBLE);
    // Boundaries
    setRect(0, 30, 2, 30, TILE_BRICK_WALL); 
    setRect(WIDTH-2, 30, 2, 30, TILE_BRICK_WALL);
    setRect(0, 59, WIDTH, 1, TILE_BRICK_WALL); // Separator

    // Gate to Inner Ring
    setRect(18, 29, 4, 1, TILE_STONE_WALL); // Wall
    setRect(19, 29, 1, 1, TILE_GATE);       // Narrow 1-tile Gate

    // Layout - Grid
    // Central Ave
    drawRoad(17, 30, 6, 30, TILE_COBBLE);
    // Cross St
    drawRoad(2, 45, WIDTH-4, 4, TILE_COBBLE);

    // Shops
    drawBuilding(4, 32, 8, 8, TILE_BRICK_WALL, TILE_RUG); // Tavern/Guild
    drawBuilding(28, 32, 8, 8, TILE_BRICK_WALL, TILE_COBBLE); // Library
    drawBuilding(4, 50, 8, 6, TILE_BRICK_WALL, TILE_COBBLE); // Guardhouse
    drawBuilding(28, 50, 8, 6, TILE_BRICK_WALL, TILE_COBBLE); // Market

    // Market Stalls in center
    setRect(15, 42, 3, 2, TILE_MARKET_STALL);
    setRect(22, 42, 3, 2, TILE_MARKET_STALL);

    // Fountain
    setRect(18, 38, 4, 4, TILE_WATER);

    // Decor
    setRect(16, 38, 1, 1, TILE_FLOWER_RED);
    setRect(23, 38, 1, 1, TILE_FLOWER_RED);
    setRect(16, 48, 1, 2, TILE_LAMP);
    setRect(23, 48, 1, 2, TILE_LAMP);


    // --- ZONE 3: INNER RING (Top: y 0-29) ---
    // Base
    setRect(0, 0, WIDTH, 30, TILE_MARBLE);
    // Boundaries
    setRect(0, 0, 2, 30, TILE_STONE_WALL);
    setRect(WIDTH-2, 0, 2, 30, TILE_STONE_WALL);
    setRect(0, 0, WIDTH, 2, TILE_STONE_WALL);
    setRect(0, 29, WIDTH, 1, TILE_STONE_WALL); // Separator

    // Palace Layout
    // Red Carpet outside
    setRect(18, 10, 4, 20, TILE_RUG);
    
    // Palace Entry (Throne Room) - Walkable Interior
    setRect(14, 2, 12, 8, TILE_STONE_WALL); // Outer Shell
    setRect(15, 3, 10, 6, TILE_MARBLE); // Inner Floor
    
    // Carpet Runner Inside
    setRect(19, 3, 2, 7, TILE_RUG); 
    
    // Doorway
    setRect(18, 9, 4, 1, TILE_RUG); // Door connects to outside

    // Gardens
    setRect(4, 15, 8, 8, TILE_WATER); // Pond
    setRect(28, 15, 8, 8, TILE_PLANT); // Hedge maze base
    setRect(30, 17, 4, 4, TILE_GOLD); // Statue

    // Decor
    setRect(16, 25, 1, 1, TILE_LAMP);
    setRect(23, 25, 1, 1, TILE_LAMP);
    setRect(5, 5, 1, 1, TILE_FLOWER_RED);
    setRect(35, 5, 1, 1, TILE_FLOWER_RED);


    const npcs: NPC[] = [
        // --- ACT I: OUTER RING ---
        { 
            id: 'mira', name: 'Old Mira', x: 22, y: 72, sceneId: 'mira_intro', role: 'Scavenger', ring: Ring.OUTER, description: 'Elderly woman',
            appearance: { type: 'beggar', skin: '#8d5524', hair: '#e5e7eb', top: '#4b5563', bottom: '#1f2937' }
        }, 
        { 
            id: 'tovin', name: 'Tovin', x: 6, y: 65, sceneId: 'tovin_quest', role: 'Scrap-Dealer', ring: Ring.OUTER, description: 'Grumpy merchant',
            appearance: { type: 'villager', skin: '#c68642', hair: '#7f1d1d', top: '#7f1d1d', bottom: '#000000' }
        },
        { 
            id: 'grask', name: 'Grask', x: 32, y: 75, sceneId: 'grask_talk', role: 'Gang Leader', ring: Ring.OUTER, description: 'Thug',
            appearance: { type: 'villager', skin: '#5c4033', hair: '#000000', top: '#374151', bottom: '#111827' }
        },
        { 
            id: 'lira', name: 'Lira', x: 27, y: 83, sceneId: 'lira_quest', role: 'Street-Medic', ring: Ring.OUTER, description: 'Caring soul',
            appearance: { type: 'villager', skin: '#f1c27d', hair: '#fcd34d', top: '#f3f4f6', bottom: '#9ca3af' }
        },
        { 
            id: 'joren_outer', name: 'Cpt. Joren', x: 19, y: 60, sceneId: 'gate_outer', role: 'Captain', ring: Ring.MIDDLE, description: 'Gatekeeper',
            appearance: { type: 'guard', skin: '#e0ac69', hair: '#000000', top: '#1e3a8a', bottom: '#1e40af' }
        },
        // NEW OUTER RING NPCs
        { id: 'gorm', name: 'Gorm', x: 4, y: 86, sceneId: 'gorm_quest', role: 'Rat Catcher', ring: Ring.OUTER, description: 'Filthy man', appearance: { type: 'beggar', skin: '#5c4033', hair: '#000000', top: '#57534e', bottom: '#44403c' } },
        { id: 'pip', name: 'Pip', x: 12, y: 63, sceneId: 'pip_quest', role: 'Orphan', ring: Ring.OUTER, description: 'Starving child', appearance: { type: 'child', skin: '#ffdbac', hair: '#fcd34d', top: '#d1d5db', bottom: '#9ca3af' } },
        { id: 'elara', name: 'Elara', x: 35, y: 68, sceneId: 'elara_quest', role: 'Bard', ring: Ring.OUTER, description: 'Holding broken lute', appearance: { type: 'villager', skin: '#e0ac69', hair: '#b91c1c', top: '#0ea5e9', bottom: '#0369a1' } },
        { id: 'vane', name: 'Vane', x: 37, y: 88, sceneId: 'vane_quest', role: 'Smuggler', ring: Ring.OUTER, description: 'Shady', appearance: { type: 'villager', skin: '#8d5524', hair: '#000000', top: '#171717', bottom: '#000000' } },
        { id: 'hollis', name: 'Hollis', x: 14, y: 82, sceneId: 'hollis_quest', role: 'Fisherman', ring: Ring.OUTER, description: 'Smells of fish', appearance: { type: 'villager', skin: '#c68642', hair: '#9ca3af', top: '#0d9488', bottom: '#115e59' } },
        // Outer Objects - UPDATED TYPES
        { id: 'rat_swarm', name: 'Rat Swarm', x: 2, y: 87, sceneId: 'obj_rat', role: 'Pest', ring: Ring.OUTER, description: 'Squeaking pile', appearance: { type: 'rat', skin: '#44403c', hair: '#000000', top: '#000000', bottom: '#000000' } },
        { id: 'mud_pile', name: 'Mud Pile', x: 12, y: 83, sceneId: 'obj_mud', role: 'Dirt', ring: Ring.OUTER, description: 'Squishy', appearance: { type: 'mud', skin: '#3f2e22', hair: '#3f2e22', top: '#3f2e22', bottom: '#3f2e22' } },

        // --- ACT II: MIDDLE RING ---
        { 
            id: 'martha', name: 'Martha Elen', x: 8, y: 35, sceneId: 'martha_quest', role: 'Guild Master', ring: Ring.MIDDLE, description: 'Wealthy Merchant',
            appearance: { type: 'merchant', skin: '#ffdbac', hair: '#92400e', top: '#b45309', bottom: '#78350f' }
        },
        { 
            id: 'brell', name: 'Archivist Brell', x: 32, y: 35, sceneId: 'brell_quest', role: 'Scholar', ring: Ring.MIDDLE, description: 'Bookish',
            appearance: { type: 'villager', skin: '#f1c27d', hair: '#e5e7eb', top: '#4c1d95', bottom: '#312e81' }
        },
        { 
            id: 'caldus', name: 'Sgt. Caldus', x: 8, y: 53, sceneId: 'caldus_quest', role: 'Guard', ring: Ring.MIDDLE, description: 'Stern',
            appearance: { type: 'guard', skin: '#8d5524', hair: '#000000', top: '#1e3a8a', bottom: '#1e40af' }
        },
        { 
            id: 'ledger_spy', name: 'Shady Figure', x: 23, y: 43, sceneId: 'ledger_start', role: 'Informant', ring: Ring.MIDDLE, description: 'Hidden in shadows',
            appearance: { type: 'villager', skin: '#5c4033', hair: '#000000', top: '#1f2937', bottom: '#000000' }
        },
        { 
            id: 'joren_middle', name: 'Cpt. Joren', x: 19, y: 30, sceneId: 'gate_middle', role: 'Captain', ring: Ring.MIDDLE, description: 'Gatekeeper',
            appearance: { type: 'guard', skin: '#e0ac69', hair: '#000000', top: '#1e3a8a', bottom: '#1e40af' }
        },
        // NEW MIDDLE NPCs
        { id: 'kaelen', name: 'Kaelen', x: 5, y: 36, sceneId: 'kaelen_quest', role: 'Blacksmith', ring: Ring.MIDDLE, description: 'Muscular', appearance: { type: 'villager', skin: '#5c4033', hair: '#000000', top: '#4b5563', bottom: '#1f2937' } },
        { id: 'bruna', name: 'Bruna', x: 30, y: 52, sceneId: 'bruna_quest', role: 'Baker', ring: Ring.MIDDLE, description: 'Flour covered', appearance: { type: 'merchant', skin: '#f1c27d', hair: '#fcd34d', top: '#fef3c7', bottom: '#d97706' } },
        { id: 'orin', name: 'Orin', x: 33, y: 33, sceneId: 'orin_quest', role: 'Scribe', ring: Ring.MIDDLE, description: 'Squinting', appearance: { type: 'villager', skin: '#ffdbac', hair: '#9ca3af', top: '#1e3a8a', bottom: '#1e40af' } },
        { id: 'zyla', name: 'Zyla', x: 10, y: 45, sceneId: 'zyla_quest', role: 'Apprentice Mage', ring: Ring.MIDDLE, description: 'Eccentric', appearance: { type: 'noble', skin: '#e0ac69', hair: '#db2777', top: '#7c3aed', bottom: '#5b21b6' } },
        { id: 'rolan', name: 'Sir Rolan', x: 15, y: 42, sceneId: 'rolan_quest', role: 'Disgraced Knight', ring: Ring.MIDDLE, description: 'Drunk', appearance: { type: 'guard', skin: '#c68642', hair: '#92400e', top: '#78350f', bottom: '#451a03' } },
        // Middle Objects - UPDATED TYPE
        { id: 'guild_cart', name: 'Guild Cart', x: 34, y: 48, sceneId: 'obj_cart', role: 'Cargo', ring: Ring.MIDDLE, description: 'Full of spices', appearance: { type: 'cart', skin: '#78350f', hair: '#78350f', top: '#78350f', bottom: '#78350f' } },

        // --- ACT III: INNER RING ---
        { 
            id: 'selthis', name: 'Advisor Selthis', x: 20, y: 26, sceneId: 'selthis_intro', role: 'Royal Advisor', ring: Ring.INNER, description: 'Calculated',
            appearance: { type: 'noble', skin: '#e0ac69', hair: '#1f2937', top: '#1f2937', bottom: '#000000' }
        },
        { 
            id: 'virelle', name: 'Countess Virelle', x: 26, y: 19, sceneId: 'virelle_quest', role: 'Countess', ring: Ring.INNER, description: 'Charming',
            appearance: { type: 'noble', skin: '#ffdbac', hair: '#fcd34d', top: '#db2777', bottom: '#fce7f3' }
        },
        { 
            id: 'dorian', name: 'Priest Dorian', x: 32, y: 19, sceneId: 'dorian_quest', role: 'High Priest', ring: Ring.INNER, description: 'Holy man',
            appearance: { type: 'noble', skin: '#f1c27d', hair: '#e5e7eb', top: '#f3f4f6', bottom: '#d1d5db' }
        },
        { 
            id: 'elion', name: 'Prince Elion', x: 12, y: 12, sceneId: 'elion_quest', role: 'Prince', ring: Ring.INNER, description: 'Idealist',
            appearance: { type: 'royal', skin: '#ffdbac', hair: '#92400e', top: '#3b82f6', bottom: '#bfdbfe' }
        },
        { 
            id: 'king_throne', name: 'King Aurelius', x: 20, y: 5, sceneId: 'king_intro', role: 'The King', ring: Ring.INNER, description: 'The End',
            appearance: { type: 'royal', skin: '#ffdbac', hair: '#e5e7eb', top: '#b91c1c', bottom: '#fef3c7' }
        },
        // NEW INNER NPCs
        { id: 'ivy', name: 'Ivy', x: 13, y: 16, sceneId: 'ivy_quest', role: 'Gardener', ring: Ring.INNER, description: 'Pruning roses', appearance: { type: 'villager', skin: '#8d5524', hair: '#000000', top: '#166534', bottom: '#14532d' } },
        { id: 'pogo', name: 'Pogo', x: 30, y: 8, sceneId: 'pogo_quest', role: 'Jester', ring: Ring.INNER, description: 'Sad clown', appearance: { type: 'noble', skin: '#f5f5f4', hair: '#dc2626', top: '#facc15', bottom: '#2563eb' } },
        { id: 'valerius', name: 'Lord Valerius', x: 25, y: 22, sceneId: 'valerius_quest', role: 'Noble', ring: Ring.INNER, description: 'Snooty', appearance: { type: 'noble', skin: '#ffdbac', hair: '#e5e7eb', top: '#4c1d95', bottom: '#4c1d95' } },
        { id: 'celeste', name: 'Celeste', x: 34, y: 25, sceneId: 'celeste_quest', role: 'Artist', ring: Ring.INNER, description: 'Painting', appearance: { type: 'noble', skin: '#e0ac69', hair: '#000000', top: '#be123c', bottom: '#881337' } },
        { id: 'shadow', name: 'The Shadow', x: 35, y: 5, sceneId: 'shadow_quest', role: 'Spy', ring: Ring.INNER, description: 'Hidden', appearance: { type: 'villager', skin: '#171717', hair: '#171717', top: '#171717', bottom: '#171717' } },
    ];

    return {
        id: 'world',
        name: 'Aurelia',
        ring: Ring.OUTER, // Dynamic based on Y
        width: WIDTH,
        height: HEIGHT,
        tiles: tiles,
        npcs: npcs,
        transitions: []
    };
}

export const WORLD_MAP = generateWorld();

export const MAPS: Record<string, MapDef> = {
    'world': WORLD_MAP
};