
import React, { useRef, useEffect, useState } from 'react';
import { GameState, MapDef, Position, Appearance } from '../types';
import { MAPS, GATE_REQUIREMENTS } from '../data/maps';

interface Props {
  gameState: GameState;
  onMove: (newPos: Position) => void;
  onInteract: (targetId: string, type: 'npc' | 'transition') => void;
}

const TILE_SIZE = 48;
const VIEWPORT_W = 15;
const VIEWPORT_H = 11;

const GameCanvas: React.FC<Props> = ({ gameState, onMove, onInteract }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { position } = gameState.character;
  const currentMap = MAPS[position.mapId];
  const frameRef = useRef(0);
  // Store direction required to face the NPC
  const [nearbyNPC, setNearbyNPC] = useState<{name: string, id: string, dir: string} | null>(null);

  // Input Handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (gameState.isDialogueOpen || gameState.gameOver) return;

        let dx = 0;
        let dy = 0;

        switch (e.key) {
            case 'ArrowUp': case 'w': dy = -1; break;
            case 'ArrowDown': case 's': dy = 1; break;
            case 'ArrowLeft': case 'a': dx = -1; break;
            case 'ArrowRight': case 'd': dx = 1; break;
            case 'Enter': case ' ': 
                if (nearbyNPC) {
                    // Turn to face NPC if needed
                    if (position.direction !== nearbyNPC.dir) {
                        onMove({ ...position, direction: nearbyNPC.dir as any });
                    }
                    // Trigger interaction
                    onInteract(nearbyNPC.id, 'npc');
                }
                return;
            default: return;
        }

        if (dx !== 0 || dy !== 0) {
            tryMove(dx, dy);
        }
    };

    const tryMove = (dx: number, dy: number) => {
        const newX = position.x + dx;
        const newY = position.y + dy;

        // Bounds check
        if (newX < 0 || newX >= currentMap.width || newY < 0 || newY >= currentMap.height) return;

        // Collision check
        const tileType = currentMap.tiles[newY][newX];
        // Solid blocks
        if (tileType === 0 || tileType === 2 || tileType === 3 || tileType === 6 || tileType === 9 || tileType === 12 || tileType === 14 || tileType === 15 || tileType === 17) return; 

        // Gate Logic
        if (tileType === 4) {
             const reqFlag = GATE_REQUIREMENTS[newY];
             if (reqFlag && !gameState.character.flags[reqFlag]) return;
        }

        // NPC Collision Check
        // Account for Joren movement logic
        const targetJoren = currentMap.npcs.find(n => n.id.includes('joren') && n.y === newY); // Simplistic check for Joren row
        if (targetJoren) {
             const { x: jX } = getNPCLocation(targetJoren, gameState.character.flags);
             if (newX === jX) return;
        }
        
        // Standard NPC Check
        // Dead NPCs do NOT block movement? For now let's say they do to prevent clipping, or use isDead logic here
        const npc = currentMap.npcs.find(n => n.x === newX && n.y === newY && !n.id.includes('joren'));
        if (npc) return; 

        onMove({ ...position, x: newX, y: newY, direction: dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up' });
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.isDialogueOpen, gameState.gameOver, position, currentMap, nearbyNPC]);


  // Interaction Check Loop (Proximity)
  useEffect(() => {
    // Check all adjacent tiles
    const checks = [
        { dx: 0, dy: -1, dir: 'up' },    // NPC is above, so player must face UP
        { dx: 0, dy: 1, dir: 'down' },   // NPC is below, so player must face DOWN
        { dx: -1, dy: 0, dir: 'left' },  // NPC is left
        { dx: 1, dy: 0, dir: 'right' }   // NPC is right
    ];

    let found = null;
    
    // Helper to find NPC at coord considering dynamic position
    const findNPCAt = (x: number, y: number) => {
        for (const n of currentMap.npcs) {
            const loc = getNPCLocation(n, gameState.character.flags);
            if (loc.x === x && loc.y === y) return n;
        }
        return null;
    };

    // Priority 1: The tile we are currently facing
    const forward = checks.find(c => c.dir === position.direction);
    if (forward) {
         const tx = position.x + forward.dx;
         const ty = position.y + forward.dy;
         const npc = findNPCAt(tx, ty);
         if (npc) found = { name: npc.name, id: npc.id, dir: forward.dir };
    }

    // Priority 2: Any other adjacent tile (allows interaction without facing first)
    if (!found) {
        for (const c of checks) {
             const tx = position.x + c.dx;
             const ty = position.y + c.dy;
             const npc = findNPCAt(tx, ty);
             if (npc) {
                 found = { name: npc.name, id: npc.id, dir: c.dir };
                 break;
             }
        }
    }

    setNearbyNPC(found);
  }, [position, currentMap, gameState.character.flags]);


  // Rendering Logic
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Animation loop
    let animationId: number;
    const render = () => {
        frameRef.current += 0.05;

        // Clear
        ctx.fillStyle = '#0f0f12';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Camera Logic (Center on Player)
        // Clamp camera so it doesn't show void if near edge
        const camX = Math.max(0, Math.min(position.x - Math.floor(VIEWPORT_W / 2), currentMap.width - VIEWPORT_W));
        const camY = Math.max(0, Math.min(position.y - Math.floor(VIEWPORT_H / 2), currentMap.height - VIEWPORT_H));

        // Draw Map
        for (let y = 0; y < VIEWPORT_H; y++) {
            for (let x = 0; x < VIEWPORT_W; x++) {
                const mapX = camX + x;
                const mapY = camY + y;

                if (mapX >= 0 && mapX < currentMap.width && mapY >= 0 && mapY < currentMap.height) {
                    const tileId = currentMap.tiles[mapY][mapX];
                    drawTile(ctx, tileId, x * TILE_SIZE, y * TILE_SIZE, frameRef.current, mapX, mapY, gameState.character.flags);
                }
            }
        }

        // NPC Rendering with Depth Sorting (y-axis)
        // We collect all entities (Player + NPCs) and sort by Y
        const entities = currentMap.npcs.map(n => {
            const loc = getNPCLocation(n, gameState.character.flags);
            return { ...n, x: loc.x, y: loc.y, isPlayer: false };
        });

        entities.push({ 
            ...gameState.character, 
            isPlayer: true, 
            x: position.x, 
            y: position.y, 
            appearance: { type: 'player', skin: '#ffdbac', hair: '#3f3f46', top: '#4f46e5', bottom: '#1f2937' },
            id: 'player', name: 'Player', role: 'Hero', ring: gameState.character.currentRing, description: '', sceneId: '' 
        });

        entities.sort((a, b) => a.y - b.y);

        entities.forEach(ent => {
             // Culling
             if (ent.x >= camX - 1 && ent.x < camX + VIEWPORT_W + 1 && ent.y >= camY - 1 && ent.y < camY + VIEWPORT_H + 1) {
                 const screenX = (ent.x - camX) * TILE_SIZE;
                 const screenY = (ent.y - camY) * TILE_SIZE;
                 
                 const role = 'role' in ent ? (ent as any).role : undefined;
                 const isDead = gameState.character.flags['dead_' + ent.id];

                 // @ts-ignore
                 drawCharacter(ctx, screenX, screenY, ent.appearance, ent.isPlayer ? position.direction : 'down', frameRef.current, role, isDead);
                 
                 // Interaction Prompt Bubble (Only show if alive)
                 if (!ent.isPlayer && !isDead && nearbyNPC && nearbyNPC.id === ent.id && !gameState.isDialogueOpen) {
                     drawPrompt(ctx, screenX, screenY, ent.name, frameRef.current);
                 } else if (isDead && nearbyNPC && nearbyNPC.id === ent.id && !gameState.isDialogueOpen) {
                      // Loot prompt for dead
                      drawPrompt(ctx, screenX, screenY, "Loot", frameRef.current);
                 }
             }
        });
        
        // Weather Effects
        drawWeather(ctx, position.y, canvas.width, canvas.height, frameRef.current);

        animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [gameState, position, currentMap, nearbyNPC]);

  return (
    <div className="relative flex justify-center items-center h-full w-full bg-black">
        <canvas 
            ref={canvasRef} 
            width={VIEWPORT_W * TILE_SIZE} 
            height={VIEWPORT_H * TILE_SIZE}
            className="border-8 border-gray-800 shadow-2xl bg-black rounded-lg"
            style={{ imageRendering: 'pixelated' }}
        />
        <div className="absolute bottom-4 right-4 bg-black/70 p-3 rounded text-xs text-amber-500/80 font-mono hidden md:block border border-amber-900/30 pointer-events-none">
            [WASD] Move &nbsp; [SPACE] Interact
        </div>
    </div>
  );
};


// --- Drawing Helpers ---

function getNPCLocation(npc: any, flags: Record<string, boolean>) {
    // Dynamic Guard Position: Joren moves if gate is unlocked
    if (npc.id === 'joren_outer' && flags['passage_granted']) {
        return { x: npc.x + 2, y: npc.y };
    }
    if (npc.id === 'joren_middle' && flags['passage_granted_inner']) {
        return { x: npc.x + 2, y: npc.y };
    }
    return { x: npc.x, y: npc.y };
}


function drawWeather(ctx: CanvasRenderingContext2D, mapY: number, w: number, h: number, time: number) {
    if (mapY > 60) { // Outer Ring - Rain
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for(let i=0; i<50; i++) {
            const x = (Math.sin(i * 32.1) * w + time * 100) % w;
            const y = (Math.cos(i * 12.3) * h + time * 200) % h;
            ctx.moveTo(x, y);
            ctx.lineTo(x - 5, y + 10);
        }
        ctx.stroke();
    } else if (mapY < 30) { // Inner Ring - Golden Dust
        ctx.fillStyle = 'rgba(251, 191, 36, 0.3)';
        for(let i=0; i<30; i++) {
            const x = (Math.sin(i + time/2) * w/2 + w/2 + Math.cos(time + i)*50) % w;
            const y = (Math.cos(i * 1.5) * h + time * 20) % h;
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}

function drawPrompt(ctx: CanvasRenderingContext2D, x: number, y: number, text: string, time: number) {
    const bounce = Math.sin(time * 8) * 2;
    const bx = x + TILE_SIZE/2;
    const by = y - 12 + bounce;
    
    // Bubble body (Speech bubble style)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    
    const w = 24;
    const h = 18;
    
    ctx.beginPath();
    ctx.roundRect(bx - w/2, by - h, w, h, 4);
    ctx.fill();
    ctx.stroke();
    
    // Tail
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx - 3, by - 2);
    ctx.lineTo(bx + 3, by - 2);
    ctx.fill();
    
    // Dots ... (Interaction Icon)
    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.arc(bx - 5, by - h/2 - 2, 1.5, 0, Math.PI*2);
    ctx.arc(bx, by - h/2 - 2, 1.5, 0, Math.PI*2);
    ctx.arc(bx + 5, by - h/2 - 2, 1.5, 0, Math.PI*2);
    ctx.fill();

    // Name text above
    ctx.font = 'bold 10px sans-serif';
    const nameW = ctx.measureText(text).width;
    const padding = 6;
    
    ctx.fillStyle = 'rgba(17, 24, 39, 0.8)';
    ctx.roundRect(bx - nameW/2 - padding/2, by - h - 16, nameW + padding, 14, 3);
    ctx.fill();
    
    ctx.fillStyle = '#fbbf24';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, bx, by - h - 9);
}

function drawTile(ctx: CanvasRenderingContext2D, type: number, x: number, y: number, time: number, mapX: number, mapY: number, flags: Record<string, boolean>) {
    const noise = (Math.sin(mapX * 12.9898 + mapY * 78.233) * 43758.5453) % 1;
    
    // 0: Void
    if (type === 0) {
        ctx.fillStyle = '#050505';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        return;
    }
    
    // 1: Dirt (Outer)
    if (type === 1) {
        ctx.fillStyle = noise > 0.5 ? '#3f2e22' : '#4a372a';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        // Specks
        ctx.fillStyle = '#2b1d14';
        if (noise > 0.8) ctx.fillRect(x + 10, y + 10, 4, 4);
        return;
    }

    // Walls
    if (type === 2 || type === 9 || type === 12 || type === 14) {
        let mainColor = '#292524'; // Scrap
        let topColor = '#44403c';
        
        if (type === 9) { // Brick
            mainColor = '#7f1d1d';
            topColor = '#991b1b';
        }
        if (type === 12 || type === 14) { // Marble
            mainColor = '#e5e7eb';
            topColor = '#f3f4f6';
        }

        // Top Face
        ctx.fillStyle = topColor;
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE); 
        
        // Front Face
        ctx.fillStyle = mainColor;
        ctx.fillRect(x, y + 12, TILE_SIZE, TILE_SIZE - 12);
        
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x, y+12, TILE_SIZE, 4);

        // Brick Details
        if (type === 9) {
             ctx.fillStyle = 'rgba(0,0,0,0.2)';
             ctx.fillRect(x + 10, y + 20, 4, 8);
             ctx.fillRect(x + 30, y + 35, 4, 8);
        }
        // Window
        if (type === 14) {
            ctx.fillStyle = '#fef08a'; // Yellow light
            ctx.fillRect(x + 12, y + 20, 24, 20);
            ctx.strokeStyle = '#9ca3af';
            ctx.lineWidth = 2;
            ctx.strokeRect(x+12, y+20, 24, 20);
            ctx.beginPath(); ctx.moveTo(x+24, y+20); ctx.lineTo(x+24, y+40); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(x+12, y+30); ctx.lineTo(x+36, y+30); ctx.stroke();
        }

        return;
    }

    // 3: Water
    if (type === 3) {
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#60a5fa';
        const offset = Math.sin(time + mapX) * 5;
        ctx.fillRect(x + 5 + offset, y + 10, 10, 2);
        ctx.fillRect(x + 20 - offset, y + 25, 15, 2);
        return;
    }

    // 4: Gate
    if (type === 4) {
        // Check if open from configuration
        const reqFlag = GATE_REQUIREMENTS[mapY];
        const isOpen = reqFlag ? flags[reqFlag] : false;

        ctx.fillStyle = '#44403c'; 
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        
        if (!isOpen) {
            ctx.fillStyle = '#fcd34d'; 
            for(let i=0; i<4; i++) {
                ctx.fillRect(x + 8 + (i * 10), y, 4, TILE_SIZE);
            }
            ctx.fillRect(x, y + 10, TILE_SIZE, 6);
        }
        return;
    }

    // 8: Cobble
    if (type === 8) {
        ctx.fillStyle = noise > 0.5 ? '#57534e' : '#525252'; 
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#404040';
        ctx.strokeRect(x+2, y+2, TILE_SIZE-4, TILE_SIZE-4);
        return;
    }

    // 11: Marble Floor
    if (type === 11) {
        ctx.fillStyle = '#f5f5f4';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = '#e7e5e4';
        ctx.strokeRect(x+1, y+1, TILE_SIZE-2, TILE_SIZE-2);
        return;
    }

    // 7: Rug
    if (type === 7) {
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(x+4, y+4, TILE_SIZE-8, TILE_SIZE-8);
        return;
    }
    
    // 15: Lamp
    if (type === 15) {
        ctx.fillStyle = '#3f3f46'; // Floor base
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        
        ctx.fillStyle = '#18181b'; // Pole
        ctx.fillRect(x + 22, y + 15, 4, 33);
        
        // Light
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(x+24, y+15, 6 + Math.sin(time*10), 0, Math.PI*2);
        ctx.fill();
        return;
    }

    // 16: Flower
    if (type === 16) {
        ctx.fillStyle = '#166534'; // Grass
        ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
        ctx.fillStyle = '#ef4444'; // Flower
        ctx.beginPath(); ctx.arc(x+15, y+15, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x+30, y+35, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x+35, y+10, 4, 0, Math.PI*2); ctx.fill();
        return;
    }

    // 17: Market Stall
    if (type === 17) {
        ctx.fillStyle = '#a8a29e'; // Floor
        ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
        // Table
        ctx.fillStyle = '#78350f';
        ctx.fillRect(x+5, y+20, 38, 20);
        // Canopy
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.moveTo(x+5, y+5);
        ctx.lineTo(x+43, y+5);
        ctx.lineTo(x+43, y+20);
        ctx.lineTo(x+5, y+20);
        ctx.fill();
        ctx.fillStyle = '#fef2f2';
        ctx.fillRect(x+15, y+5, 5, 15);
        ctx.fillRect(x+30, y+5, 5, 15);
        return;
    }

    // Default Decor
    if (type === 5) { // Trash
         ctx.fillStyle = '#3f2e22'; ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
         ctx.fillStyle = '#525252'; ctx.beginPath(); ctx.arc(x+20, y+20, 8, 0, Math.PI*2); ctx.fill();
    }
    if (type === 6) { // Crate
         ctx.fillStyle = mapY > 60 ? '#3f2e22' : '#57534e'; ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
         ctx.fillStyle = '#78350f'; ctx.fillRect(x+8, y+8, 32, 32);
         ctx.strokeStyle='#451a03'; ctx.lineWidth=2; ctx.strokeRect(x+8,y+8,32,32);
         ctx.beginPath(); ctx.moveTo(x+8,y+8); ctx.lineTo(x+40,y+40); ctx.stroke();
    }
    if (type === 10) { // Plant
         ctx.fillStyle = '#57534e'; ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
         ctx.fillStyle = '#166534'; 
         ctx.beginPath(); ctx.arc(x+24, y+24, 12, 0, Math.PI*2); ctx.fill();
         ctx.strokeStyle = '#14532d'; ctx.lineWidth = 2; ctx.stroke();
    }
    if (type === 13) { // Gold Statue
         ctx.fillStyle = '#f5f5f4'; ctx.fillRect(x,y,TILE_SIZE,TILE_SIZE);
         ctx.fillStyle = '#fbbf24'; ctx.fillRect(x+16, y+10, 16, 28);
         ctx.fillStyle = '#f59e0b'; ctx.fillRect(x+16, y+20, 16, 5);
    }
}

function drawCharacter(ctx: CanvasRenderingContext2D, x: number, y: number, app: Appearance, dir: string, time: number, role?: string, isDead?: boolean) {
    const w = TILE_SIZE;
    const h = TILE_SIZE;
    
    // --- SPECIAL OBJECT RENDERING ---
    
    // 1. Rat Swarm
    if (app.type === 'rat') {
        ctx.fillStyle = '#262626'; // Dark Grey
        for(let i=0; i<3; i++) {
             const ox = Math.sin(time*2 + i)*5;
             const oy = Math.cos(time*3 + i)*5;
             ctx.beginPath();
             ctx.ellipse(x + w/2 + ox, y + h/2 + oy + 10, 4, 3, 0, 0, Math.PI*2);
             ctx.fill();
             // Tail
             ctx.strokeStyle = 'pink'; ctx.lineWidth = 1;
             ctx.beginPath(); ctx.moveTo(x+w/2+ox, y+h/2+oy+10); ctx.lineTo(x+w/2+ox+5, y+h/2+oy+12); ctx.stroke();
        }
        return;
    }

    // 2. Mud Pile
    if (app.type === 'mud') {
        ctx.fillStyle = '#3f2e22';
        ctx.beginPath();
        ctx.ellipse(x + w/2, y + h/2 + 10, 14, 8, 0, 0, Math.PI*2);
        ctx.fill();
        // Bubbles
        if (Math.sin(time * 5) > 0.5) {
            ctx.fillStyle = '#5d4037';
            ctx.fillRect(x + w/2 - 2, y + h/2 + 6, 4, 4);
        }
        return;
    }

    // 3. Cart
    if (app.type === 'cart') {
        // Wheels
        ctx.fillStyle = '#451a03';
        ctx.beginPath(); ctx.arc(x + 10, y + h - 5, 6, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + w - 10, y + h - 5, 6, 0, Math.PI*2); ctx.fill();
        
        // Body
        ctx.fillStyle = '#78350f'; // Wood
        ctx.fillRect(x + 5, y + h - 20, w - 10, 12);
        
        // Canopy / Contents
        ctx.fillStyle = '#b45309'; // Sacks
        ctx.beginPath(); ctx.arc(x + 15, y + h - 20, 6, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 25, y + h - 22, 7, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + 35, y + h - 20, 6, 0, Math.PI*2); ctx.fill();
        
        return;
    }
    
    
    // --- HUMANOID RENDERING ---
    // Handle Death Rotation
    if (isDead) {
        ctx.save();
        ctx.translate(x + w/2, y + h/2 + 10);
        ctx.rotate(Math.PI / 2);
        ctx.translate(-(x + w/2), -(y + h/2));
    }

    const bodyW = 20;
    const bodyH = 22;
    const headSize = 16;
    
    // Bobbing (Disable if dead)
    const bob = isDead ? 0 : Math.sin(time * 3) * 1.5;
    const dy = y + bob;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(x + w/2, y + h - 5, w/3, 4, 0, 0, Math.PI*2);
    ctx.fill();

    // 1. LEGS/BOTTOMS
    ctx.fillStyle = app.bottom;
    ctx.fillRect(x + w/2 - 8, dy + h/2 + 10, 6, 12); // Left Leg
    ctx.fillRect(x + w/2 + 2, dy + h/2 + 10, 6, 12); // Right Leg

    // 2. CAPE (Back layer)
    if (app.type === 'noble' || app.type === 'royal') {
        ctx.fillStyle = app.type === 'royal' ? '#be123c' : '#312e81';
        ctx.fillRect(x + w/2 - bodyW/2 - 4, dy + h/2 - 6, bodyW + 8, 30);
    }

    // 3. TORSO/TOP
    ctx.fillStyle = app.top;
    ctx.fillRect(x + w/2 - bodyW/2, dy + h/2 - 10, bodyW, bodyH);

    // Detail: Belt
    ctx.fillStyle = '#262626';
    ctx.fillRect(x + w/2 - bodyW/2, dy + h/2 + 8, bodyW, 4);
    ctx.fillStyle = '#fcd34d'; // Buckle
    ctx.fillRect(x + w/2 - 2, dy + h/2 + 8, 4, 4);

    // Detail: Buttons
    if (app.type === 'merchant' || app.type === 'guard') {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(x + w/2 - 1, dy + h/2 - 6, 2, 2);
        ctx.fillRect(x + w/2 - 1, dy + h/2, 2, 2);
    }

    // 4. ARMS / HANDS
    ctx.fillStyle = app.top;
    ctx.fillRect(x + w/2 - bodyW/2 - 4, dy + h/2 - 8, 4, 18); // Left Arm
    ctx.fillRect(x + w/2 + bodyW/2, dy + h/2 - 8, 4, 18); // Right Arm
    ctx.fillStyle = app.skin;
    ctx.fillRect(x + w/2 - bodyW/2 - 4, dy + h/2 + 10, 4, 4); // Left Hand
    ctx.fillRect(x + w/2 + bodyW/2, dy + h/2 + 10, 4, 4); // Right Hand


    // 5. ACCESSORIES (Held Items)
    if (app.type === 'guard') {
        // Spear
        ctx.fillStyle = '#9ca3af';
        ctx.fillRect(x + w/2 + bodyW/2 + 2, dy - 5, 2, 40);
        ctx.fillStyle = '#ef4444'; // Tip
        ctx.beginPath(); ctx.moveTo(x+w/2+bodyW/2+1, dy-5); ctx.lineTo(x+w/2+bodyW/2+5, dy-5); ctx.lineTo(x+w/2+bodyW/2+3, dy-10); ctx.fill();
    }
    if (role === 'Bard') {
        // Lute body
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.arc(x+w/2, dy+h/2+5, 6, 0, Math.PI*2); ctx.fill();
        ctx.fillRect(x+w/2-2, dy+h/2-5, 4, 10);
    }

    // 6. HEAD
    ctx.fillStyle = app.skin;
    ctx.fillRect(x + w/2 - headSize/2, dy + 6, headSize, headSize);
    
    // Face Details
    if (dir === 'down' || dir === 'left' || dir === 'right' || isDead) {
        // Eyes
        if (isDead) {
             ctx.fillStyle = 'black'; // Black dead eyes
        } else {
             ctx.fillStyle = 'white'; // White Sclera
        }
        
        let lx = x + w/2 - 5;
        let rx = x + w/2 + 2;
        if (!isDead) { // Adjust for direction if alive
             if (dir === 'left') { lx -= 2; rx -= 2; }
             if (dir === 'right') { lx += 2; rx += 2; }
        }

        ctx.fillRect(lx, dy + 10, 3, 3);
        ctx.fillRect(rx, dy + 10, 3, 3);

        // Pupils (Only if alive)
        if (!isDead) {
            ctx.fillStyle = 'black';
            ctx.fillRect(lx + 1, dy + 11, 1, 1);
            ctx.fillRect(rx + 1, dy + 11, 1, 1);
        }
        
        // Mouth
        if (app.type !== 'guard') {
            ctx.fillStyle = 'rgba(0,0,0,0.5)';
            ctx.fillRect(x + w/2 - 2, dy + 15, 4, 1);
        }
    }

    // 7. HAIR / HAT
    if (app.type === 'guard') {
        ctx.fillStyle = '#64748b'; // Helmet
        ctx.fillRect(x + w/2 - 9, dy + 4, 18, 6); // Top
        ctx.fillRect(x + w/2 - 9, dy + 4, 4, 14); // Side
        ctx.fillRect(x + w/2 + 5, dy + 4, 4, 14); // Side
        ctx.fillStyle = '#cbd5e1'; // Shine
        ctx.fillRect(x + w/2 - 6, dy + 5, 2, 2);
    } else {
        ctx.fillStyle = app.hair;
        ctx.fillRect(x + w/2 - headSize/2 - 1, dy + 4, headSize + 2, 5); // Top
        ctx.fillRect(x + w/2 - headSize/2 - 1, dy + 4, 3, headSize + 2); // Side L
        ctx.fillRect(x + w/2 + headSize/2 - 2, dy + 4, 3, headSize + 2); // Side R
        
        // Texture
        ctx.fillStyle = 'rgba(255,255,255,0.1)';
        ctx.fillRect(x + w/2 - 4, dy + 4, 2, 4);
    }

    // Crown
    if (app.type === 'royal') {
        ctx.fillStyle = '#fbbf24'; 
        ctx.fillRect(x + w/2 - 8, dy + 2, 16, 4);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(x + w/2 - 6, dy + 3, 2, 2);
        ctx.fillRect(x + w/2, dy + 3, 2, 2);
        ctx.fillRect(x + w/2 + 4, dy + 3, 2, 2);
        // Spikes
        ctx.fillStyle = '#fbbf24'; 
        ctx.beginPath(); ctx.moveTo(x+w/2-8, dy+2); ctx.lineTo(x+w/2-8, dy-2); ctx.lineTo(x+w/2-4, dy+2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x+w/2, dy+2); ctx.lineTo(x+w/2, dy-3); ctx.lineTo(x+w/2+4, dy+2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x+w/2+8, dy+2); ctx.lineTo(x+w/2+8, dy-2); ctx.lineTo(x+w/2+4, dy+2); ctx.fill();
    }
    
    if (isDead) {
        ctx.restore();
    }
}

export default GameCanvas;