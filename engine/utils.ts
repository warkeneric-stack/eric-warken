
import { AnimonInstance, AnimonSpecies, AnimonStats } from '../types';
import { SPECIES, MOVES } from '../constants';

export const calculateStatsForLevel = (baseStats: AnimonStats, level: number): AnimonStats => {
  const stats = { ...baseStats };
  Object.keys(stats).forEach((k) => {
    const key = k as keyof typeof stats;
    // Fórmula clássica: (Base * 2 * Lvl) / 100 + 5. HP ganha bônus extra por nível.
    stats[key] = Math.floor((stats[key] * 2 * level) / 100 + 5 + (key === 'hp' ? level + 10 : 0));
  });
  return stats;
};

export const createAnimon = (speciesId: string, level: number): AnimonInstance => {
  const species = (SPECIES as any)[speciesId];
  if (!species) throw new Error(`Species ${speciesId} not found`);

  const stats = calculateStatsForLevel(species.baseStats, level);

  const moves = species.movesByLevel
    .filter((m: any) => m.level <= level)
    .slice(-4)
    .map((m: any) => m.moveId);

  const spriteIdx = species.spriteIndex || 1;

  return {
    id: Math.random().toString(36).substring(2, 11),
    speciesId,
    name: species.name,
    level,
    experience: Math.pow(level, 3), // Experiência acumulada inicial
    currentHp: stats.hp,
    maxHp: stats.hp,
    stats,
    types: species.types,
    moves,
    frontSprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${spriteIdx}.png`,
    backSprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/back/${spriteIdx}.png`,
  };
};

export const getMove = (moveId: string) => (MOVES as any)[moveId];
