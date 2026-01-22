
import { ElementType, Move, AnimonSpecies, Item } from './types';

export const TYPE_CHART: Record<ElementType, Partial<Record<ElementType, number>>> = {
  [ElementType.NEUTRAL]: {},
  [ElementType.FIRE]: {
    [ElementType.FIRE]: 0.5,
    [ElementType.WATER]: 0.5,
    [ElementType.NATURE]: 2.0,
    [ElementType.EARTH]: 0.5,
  },
  [ElementType.WATER]: {
    [ElementType.FIRE]: 2.0,
    [ElementType.WATER]: 0.5,
    [ElementType.NATURE]: 0.5,
    [ElementType.EARTH]: 2.0,
  },
  [ElementType.NATURE]: {
    [ElementType.FIRE]: 0.5,
    [ElementType.WATER]: 2.0,
    [ElementType.NATURE]: 0.5,
    [ElementType.EARTH]: 2.0,
    [ElementType.AIR]: 0.5,
  },
  [ElementType.SPARK]: {
    [ElementType.WATER]: 2.0,
    [ElementType.NATURE]: 0.5,
    [ElementType.SPARK]: 0.5,
    [ElementType.AIR]: 2.0,
  },
  [ElementType.EARTH]: {
    [ElementType.FIRE]: 2.0,
    [ElementType.SPARK]: 2.0,
    [ElementType.NATURE]: 0.5,
    [ElementType.AIR]: 0,
  },
  [ElementType.AIR]: {
    [ElementType.NATURE]: 2.0,
    [ElementType.SPARK]: 0.5,
    [ElementType.EARTH]: 1.0,
  },
};

export const ITEMS: Record<string, Item> = {
  'core-ball': {
    id: 'core-ball',
    name: 'Esfera Base',
    category: 'CAPTURE',
    description: 'Dispositivo para capturar Animons selvagens.',
    price: 200,
    tier: 1
  },
  'super-ball': {
    id: 'super-ball',
    name: 'Esfera Mestra',
    category: 'CAPTURE',
    description: 'Alta eficiência de captura.',
    price: 600,
    tier: 2
  },
  'healing-leaf': {
    id: 'healing-leaf',
    name: 'Folha Curativa',
    category: 'HEAL',
    description: 'Restaura 20 de HP.',
    price: 100,
    tier: 1
  },
  'mega-dew': {
    id: 'mega-dew',
    name: 'Orvalho Vital',
    category: 'HEAL',
    description: 'Restaura 50 de HP.',
    price: 350,
    tier: 2
  }
};

export const MOVES: Record<string, Move> = {
  'tackle': {
    id: 'tackle',
    name: 'Investida',
    type: ElementType.NEUTRAL,
    category: 'PHYSICAL',
    power: 40,
    accuracy: 100,
    pp: 35,
    maxPp: 35,
    priority: 0,
    description: 'Ataque físico padrão.'
  },
  'ember': {
    id: 'ember',
    name: 'Brasa',
    type: ElementType.FIRE,
    category: 'SPECIAL',
    power: 40,
    accuracy: 100,
    pp: 25,
    maxPp: 25,
    priority: 0,
    description: 'Pequeno ataque de fogo.'
  },
  'gust': {
    id: 'gust',
    name: 'Rajada',
    type: ElementType.AIR,
    category: 'SPECIAL',
    power: 40,
    accuracy: 100,
    pp: 25,
    maxPp: 25,
    priority: 0,
    description: 'Vento forte contra o inimigo.'
  },
  'vine-whip': {
    id: 'vine-whip',
    name: 'Chicote de Cipó',
    type: ElementType.NATURE,
    category: 'PHYSICAL',
    power: 45,
    accuracy: 100,
    pp: 25,
    maxPp: 25,
    priority: 0,
    description: 'Ataque com cipós resistentes.'
  }
};

export const SPECIES: Record<string, AnimonSpecies & { spriteIndex: number }> = {
  'pyro-pup': {
    id: 'pyro-pup',
    name: 'Pyropup',
    types: [ElementType.FIRE],
    baseStats: { hp: 45, atk: 60, def: 40, spAtk: 50, spDef: 40, spd: 65 },
    catchRate: 190,
    baseExp: 62,
    movesByLevel: [{ level: 1, moveId: 'tackle' }, { level: 5, moveId: 'ember' }],
    description: 'Um filhote de fogo.',
    spriteIndex: 4 // Charmander
  },
  'leafy-lynx': {
    id: 'leafy-lynx',
    name: 'Leafylynx',
    types: [ElementType.NATURE],
    baseStats: { hp: 45, atk: 49, def: 49, spAtk: 65, spDef: 65, spd: 45 },
    catchRate: 190,
    baseExp: 64,
    movesByLevel: [{ level: 1, moveId: 'tackle' }, { level: 5, moveId: 'vine-whip' }],
    description: 'Um lince com folhagens.',
    spriteIndex: 1 // Bulbasaur
  },
  'gale-finch': {
    id: 'gale-finch',
    name: 'Galefinch',
    types: [ElementType.AIR],
    baseStats: { hp: 40, atk: 45, def: 40, spAtk: 35, spDef: 35, spd: 56 },
    catchRate: 255,
    baseExp: 50,
    movesByLevel: [{ level: 1, moveId: 'tackle' }, { level: 5, moveId: 'gust' }],
    description: 'Pássaro que domina as correntes de ar.',
    spriteIndex: 16 // Pidgey
  }
};
