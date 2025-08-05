
import { Alliance, AllianceInfo } from './types';

// GAME CONSTANTS
export const GAME_DURATION_SECONDS = 300; // 5 minutes
export const LEADER_HEALTH = 10;
export const LEADER_ATTACK = 3;
export const CASTLE_HEALTH = 3;
export const CASTLE_ATTACK = 1;
export const LEADER_RESPAWN_SECONDS = 60; // 1 minute
export const AI_DECISION_INTERVAL = 2500; // 2.5 seconds - faster decisions
export const GAME_TICK_INTERVAL = 10000; // 10 seconds - slower actions

export const MAP_WIDTH = 120;
export const MAP_HEIGHT = 120;
export const TILE_SIZE_PX = 16;

export const CENTRAL_TOWER_ID = 'central-tower';
export const CENTRAL_TOWER_POS = { x: 50, y: 50 };
export const CENTRAL_TOWER_SIZE = { width: 20, height: 20 };

export const CASTLE_SIZE = { width: 4, height: 4 };
export const CASTLE_SPACING = 1;

export const ALLIANCE_DATA: Record<Alliance, AllianceInfo> = {
  [Alliance.FFS]: {
    name: 'FFS',
    color: 'bg-blue-800/60',
    borderColor: 'border-blue-400',
    iconColor: 'text-blue-300',
    hexColor: '#93c5fd', // text-blue-300
    theme: 'Aquatic and mystical, controlling water and tides.',
    panelBorderColor: 'border-blue-500/50',
    buttonBgColor: 'bg-blue-600',
    buttonHoverBgColor: 'hover:bg-blue-500',
    titleGradientFrom: 'from-blue-400',
    titleGradientTo: 'to-blue-200',
  },
  [Alliance.DK]: {
    name: 'DK',
    color: 'bg-red-800/60',
    borderColor: 'border-red-400',
    iconColor: 'text-red-300',
    hexColor: '#fca5a5', // text-red-300
    theme: 'Volcanic and fierce, wielding fire and magma.',
    panelBorderColor: 'border-red-500/50',
    buttonBgColor: 'bg-red-600',
    buttonHoverBgColor: 'hover:bg-red-500',
    titleGradientFrom: 'from-red-400',
    titleGradientTo: 'to-red-200',
  },
  [Alliance.SUN]: {
    name: 'SUN',
    color: 'bg-yellow-600/60',
    borderColor: 'border-yellow-300',
    iconColor: 'text-yellow-200',
    hexColor: '#fef08a', // text-yellow-200
    theme: 'Celestial and radiant, commanding light and divine power.',
    panelBorderColor: 'border-yellow-400/50',
    buttonBgColor: 'bg-yellow-600',
    buttonHoverBgColor: 'hover:bg-yellow-500',
    titleGradientFrom: 'from-yellow-400',
    titleGradientTo: 'to-yellow-200',
  },
  [Alliance.VEX]: {
    name: 'VEX',
    color: 'bg-purple-900/70',
    borderColor: 'border-purple-500',
    iconColor: 'text-purple-400',
    hexColor: '#c084fc', // text-purple-400
    theme: 'Shadowy and cursed, manipulating darkness and arcane magic.',
    panelBorderColor: 'border-purple-500/50',
    buttonBgColor: 'bg-purple-600',
    buttonHoverBgColor: 'hover:bg-purple-500',
    titleGradientFrom: 'from-purple-400',
    titleGradientTo: 'to-purple-200',
  },
};

const generateCastlePositions = (): Record<Alliance, {x: number, y: number}[]> => {
    const positions: Record<Alliance, {x: number, y: number}[]> = {
        [Alliance.DK]: [],
        [Alliance.FFS]: [],
        [Alliance.VEX]: [],
        [Alliance.SUN]: [],
    };

    const GRID_SIZE = 5;
    const CASTLE_TOTAL_SIZE = CASTLE_SIZE.width + CASTLE_SPACING;
    const ALLIANCE_BLOCK_SIZE = GRID_SIZE * CASTLE_TOTAL_SIZE;

    // DK (Top)
    const dk_startX = CENTRAL_TOWER_POS.x + (CENTRAL_TOWER_SIZE.width / 2) - (ALLIANCE_BLOCK_SIZE / 2);
    const dk_startY = CENTRAL_TOWER_POS.y - ALLIANCE_BLOCK_SIZE;
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            positions[Alliance.DK].push({ 
                x: dk_startX + col * CASTLE_TOTAL_SIZE, 
                y: dk_startY + row * CASTLE_TOTAL_SIZE 
            });
        }
    }

    // FFS (Left)
    const ffs_startX = CENTRAL_TOWER_POS.x - ALLIANCE_BLOCK_SIZE;
    const ffs_startY = CENTRAL_TOWER_POS.y + (CENTRAL_TOWER_SIZE.height / 2) - (ALLIANCE_BLOCK_SIZE / 2);
     for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            positions[Alliance.FFS].push({ 
                x: ffs_startX + col * CASTLE_TOTAL_SIZE, 
                y: ffs_startY + row * CASTLE_TOTAL_SIZE 
            });
        }
    }

    // VEX (Bottom)
    const vex_startX = CENTRAL_TOWER_POS.x + (CENTRAL_TOWER_SIZE.width / 2) - (ALLIANCE_BLOCK_SIZE / 2);
    const vex_startY = CENTRAL_TOWER_POS.y + CENTRAL_TOWER_SIZE.height;
     for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            positions[Alliance.VEX].push({ 
                x: vex_startX + col * CASTLE_TOTAL_SIZE, 
                y: vex_startY + row * CASTLE_TOTAL_SIZE 
            });
        }
    }

    // SUN (Right)
    const sun_startX = CENTRAL_TOWER_POS.x + CENTRAL_TOWER_SIZE.width;
    const sun_startY = CENTRAL_TOWER_POS.y + (CENTRAL_TOWER_SIZE.height / 2) - (ALLIANCE_BLOCK_SIZE / 2);
    for (let row = 0; row < GRID_SIZE; row++) {
        for (let col = 0; col < GRID_SIZE; col++) {
            positions[Alliance.SUN].push({ 
                x: sun_startX + col * CASTLE_TOTAL_SIZE, 
                y: sun_startY + row * CASTLE_TOTAL_SIZE 
            });
        }
    }

    return positions;
};


export const CASTLE_POSITIONS: Record<Alliance, {x: number, y: number}[]> = generateCastlePositions();