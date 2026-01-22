
export enum ElementType {
  NEUTRAL = 'NEUTRAL',
  FIRE = 'FIRE',
  WATER = 'WATER',
  NATURE = 'NATURE',
  SPARK = 'SPARK',
  EARTH = 'EARTH',
  AIR = 'AIR'
}

export enum GameState {
  EXPLORING = 'EXPLORING',
  BATTLE = 'BATTLE',
  MENU = 'MENU',
  DIALOGUE = 'DIALOGUE',
  TRANSITION = 'TRANSITION',
  SHOP = 'SHOP'
}

export enum BattlePhase {
  WAITING = 'WAITING',
  SELECTING_ACTION = 'SELECTING_ACTION',
  SELECTING_MOVE = 'SELECTING_MOVE',
  SELECTING_TARGET = 'SELECTING_TARGET',
  EXECUTING_TURN = 'EXECUTING_TURN',
  VICTORY = 'VICTORY',
  DEFEAT = 'DEFEAT',
  CAPTURE_SEQUENCE = 'CAPTURE_SEQUENCE'
}

export interface Move {
  id: string;
  name: string;
  type: ElementType;
  category: 'PHYSICAL' | 'SPECIAL' | 'STATUS';
  power: number;
  accuracy: number;
  pp: number;
  maxPp: number;
  priority: number;
  description: string;
}

export interface AnimonStats {
  hp: number;
  atk: number;
  def: number;
  spAtk: number;
  spDef: number;
  spd: number;
}

export interface AnimonInstance {
  id: string;
  speciesId: string;
  name: string;
  nickname?: string;
  level: number;
  experience: number;
  currentHp: number;
  maxHp: number;
  stats: AnimonStats;
  types: ElementType[];
  moves: string[]; 
  status?: string;
  frontSprite: string;
  backSprite: string;
}

export interface AnimonSpecies {
  id: string;
  name: string;
  types: ElementType[];
  baseStats: AnimonStats;
  catchRate: number;
  baseExp: number;
  movesByLevel: { level: number; moveId: string }[];
  evolution?: { level: number; to: string };
  description: string;
}

export interface Item {
  id: string;
  name: string;
  category: 'HEAL' | 'CAPTURE' | 'KEY' | 'BATTLE';
  description: string;
  price: number;
  tier: number; // 1: Básico, 2: Avançado
}

export interface PlayerState {
  position: { x: number; y: number };
  direction: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  party: AnimonInstance[];
  inventory: { [itemId: string]: number };
  badges: string[];
  flags: { [key: string]: boolean };
  money: number;
  lastCenterMapId: string; // ID do último mapa de cura
  lastCenterPosition: { x: number; y: number }; // Posição de respawn
}

export type TileType = 'GRASS' | 'DIRT' | 'WALL' | 'WATER' | 'TREE' | 'DOOR' | 'NPC' | 'FLOOR' | 'PATH' | 'CENTER_WALL' | 'SHOP_WALL' | 'GYM_WALL' | 'ARENA';

export interface WorldMap {
  id: string;
  name: string;
  width: number;
  height: number;
  tiles: TileType[][];
  encounters: { speciesId: string; minLevel: number; maxLevel: number; rate: number }[];
  npcs: NPC[];
  connections?: { position: { x: number; y: number }, targetMapId: string, targetPosition: { x: number, y: number } }[];
  shopTier?: number;
}

export interface NPC {
  id: string;
  name: string;
  position: { x: number; y: number };
  sprite: string;
  dialogue: string[];
  type: 'GREET' | 'HEAL' | 'SHOP' | 'TRAINER' | 'GYM_LEADER';
  team?: AnimonInstance[];
  sightRange?: number;
  direction?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
}
