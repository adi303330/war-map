export enum Alliance {
  FFS = 'FFS', // Blue
  DK = 'DK',   // Red
  SUN = 'SUN', // Golden
  VEX = 'VEX', // Shadow/Purple
}

export enum CastleRole {
  LEADER = 'Faction Leader',
  FRONT_LINE = 'Front Line',
  SUPPORT = 'Support',
  FLANK = 'Flank',
  RESERVE = 'Reserve',
}

export enum GameAction {
  IDLE = 'IDLE',
  ATTACKING_CASTLE = 'ATTACKING_CASTLE',
  ATTACKING_CENTER = 'ATTACKING_CENTER',
  DEFENDING = 'DEFENDING',
  DEFENDING_LEADER = 'DEFENDING_LEADER',
}

export interface AllianceInfo {
  name: string;
  color: string; // Tailwind bg color class
  borderColor: string; // Tailwind border color class
  iconColor: string; // Tailwind text/fill color for SVG
  hexColor: string; // Hex color for direct styling (e.g., SVG fills)
  theme: string; // Thematic description for AI prompts
  panelBorderColor: string;
  buttonBgColor: string;
  buttonHoverBgColor: string;
  titleGradientFrom: string;
  titleGradientTo: string;
}

export interface Castle {
  id: string;
  alliance: Alliance;
  position: { x: number; y: number };
  role: CastleRole;
  isLeader?: boolean;
  // Game State
  health: number;
  maxHealth: number;
  attack: number;
  isAlive: boolean;
  action: GameAction;
  targetId: string | null;
  decisionCooldown: number; // Time in seconds until the next decision
  lastActionTime: number; // Timestamp of the last action decision
}

export interface AllianceState {
    centerControlTime: number;
    leaderIsAlive: boolean;
    leaderRespawnTime: number; // in seconds
    canAttackCenter: boolean;
}

export interface GameState {
    gameTime: number; // in seconds
    isPaused: boolean;
    castles: Castle[];
    allianceStates: Record<Alliance, AllianceState>;
    centerController: Alliance | null;
    winner: Alliance | null;
    log: string[];
}