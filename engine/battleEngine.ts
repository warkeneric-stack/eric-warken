
import { AnimonInstance, Move, ElementType } from '../types';
import { TYPE_CHART, MOVES } from '../constants';

export const calculateDamage = (
  attacker: AnimonInstance,
  defender: AnimonInstance,
  move: Move
): { damage: number; effectiveness: number; isCritical: boolean } => {
  if (move.category === 'STATUS') return { damage: 0, effectiveness: 1, isCritical: false };

  const level = attacker.level;
  const power = move.power;
  const attack = move.category === 'PHYSICAL' ? attacker.stats.atk : attacker.stats.spAtk;
  const defense = move.category === 'PHYSICAL' ? defender.stats.def : defender.stats.spDef;

  let baseDamage = (((2 * level) / 5 + 2) * power * (attack / defense)) / 50 + 2;

  let effectiveness = 1;
  for (const defType of defender.types) {
    const mult = TYPE_CHART[move.type]?.[defType] ?? 1;
    effectiveness *= mult;
  }

  const stab = attacker.types.includes(move.type) ? 1.5 : 1;
  const critical = Math.random() < 0.0625 ? 2 : 1; 
  const random = 0.85 + Math.random() * 0.15; 

  const finalDamage = Math.floor(baseDamage * effectiveness * stab * critical * random);

  return {
    damage: finalDamage,
    effectiveness,
    isCritical: critical > 1
  };
};

export const getExpReward = (defeated: AnimonInstance): number => {
  // Fórmula de XP: (Nível do derrotado * 50) / 7. 
  // Um nível 5 derrotado dá cerca de 35-40 XP.
  return Math.floor((55 * defeated.level) / 2.5);
};

export const getNextLevelExp = (level: number): number => {
  return Math.pow(level + 1, 3);
};
