
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameState, PlayerState, WorldMap as WorldMapType, AnimonInstance, NPC } from './types';
import { WorldMap } from './components/WorldMap';
import { BattleScene } from './components/BattleScene';
import { GameMenu } from './components/GameMenu';
import { ShopUI } from './components/ShopUI';
import { createAnimon, calculateStatsForLevel } from './engine/utils';
import { SPECIES, ITEMS } from './constants';

const MAPS: Record<string, WorldMapType> = {
  'route-1': {
    id: 'route-1',
    name: 'Rota do Início',
    width: 20,
    height: 20,
    tiles: Array(20).fill(null).map((_, y) => 
      Array(20).fill(null).map((_, x) => {
        if (y === 19 || x === 0) return 'TREE';
        if (y === 0 && (x < 9 || x > 11)) return 'TREE';
        if (x === 19 && (y < 9 || y > 11)) return 'TREE';
        if (x >= 9 && x <= 11) return 'PATH';
        if (y >= 9 && y <= 11 && x >= 11) return 'PATH';
        if ((x < 8 || x > 12) && Math.random() > 0.8) return 'GRASS';
        return 'DIRT';
      })
    ),
    encounters: [
      { speciesId: 'pyro-pup', minLevel: 2, maxLevel: 4, rate: 0.3 },
      { speciesId: 'leafy-lynx', minLevel: 3, maxLevel: 5, rate: 0.7 }
    ],
    npcs: [
      { id: 'guide', name: 'Guia', position: { x: 13, y: 11 }, sprite: 'TRAINER', dialogue: ['Siga para o Norte para a cidade!', 'Para o Leste você chegará na Floresta.'], type: 'GREET' }
    ],
    connections: [
      { position: { x: 9, y: 0 }, targetMapId: 'city-1', targetPosition: { x: 10, y: 18 } },
      { position: { x: 10, y: 0 }, targetMapId: 'city-1', targetPosition: { x: 10, y: 18 } },
      { position: { x: 11, y: 0 }, targetMapId: 'city-1', targetPosition: { x: 10, y: 18 } },
      { position: { x: 19, y: 9 }, targetMapId: 'forest-1', targetPosition: { x: 1, y: 25 } },
      { position: { x: 19, y: 10 }, targetMapId: 'forest-1', targetPosition: { x: 1, y: 25 } },
      { position: { x: 19, y: 11 }, targetMapId: 'forest-1', targetPosition: { x: 1, y: 25 } }
    ]
  },
  'city-1': {
    id: 'city-1',
    name: 'Cidade Radiante',
    width: 21,
    height: 20,
    tiles: Array(20).fill(null).map((_, y) => 
      Array(21).fill(null).map((_, x) => {
        if (x === 0 || x === 20 || y === 0 || (y === 19 && (x < 9 || x > 11))) return 'TREE';
        if (x >= 9 && x <= 11) return 'PATH';
        if (y >= 12 && y <= 13) return 'PATH';
        if (x >= 3 && x <= 7 && y >= 8 && y <= 11) {
          if (x === 5 && y === 11) return 'DOOR';
          return 'CENTER_WALL';
        }
        if (x >= 13 && x <= 17 && y >= 8 && y <= 11) {
          if (x === 15 && y === 11) return 'DOOR';
          return 'SHOP_WALL';
        }
        return 'DIRT';
      })
    ),
    encounters: [],
    shopTier: 1,
    npcs: [
       { id: 'old-man', name: 'Ancião', position: { x: 12, y: 14 }, sprite: 'OLD', dialogue: ['Esta cidade é calma.', 'O vendedor aqui só tem itens básicos.'], type: 'GREET' }
    ],
    connections: [
      { position: { x: 9, y: 19 }, targetMapId: 'route-1', targetPosition: { x: 10, y: 1 } },
      { position: { x: 10, y: 19 }, targetMapId: 'route-1', targetPosition: { x: 10, y: 1 } },
      { position: { x: 11, y: 19 }, targetMapId: 'route-1', targetPosition: { x: 10, y: 1 } },
      { position: { x: 5, y: 11 }, targetMapId: 'center-1', targetPosition: { x: 5, y: 8 } },
      { position: { x: 15, y: 11 }, targetMapId: 'shop-1', targetPosition: { x: 5, y: 8 } }
    ]
  },
  'city-2': {
    id: 'city-2',
    name: 'Cidade de Prata',
    width: 25,
    height: 20,
    tiles: Array(20).fill(null).map((_, y) => 
      Array(25).fill(null).map((_, x) => {
        if ((x === 0 && (y < 9 || y > 11)) || x === 24 || y === 0 || y === 19) return 'TREE';
        if (y >= 9 && y <= 11 && x <= 19) return 'PATH';
        if (y >= 8 && y <= 12 && x >= 4 && x <= 19) return 'PATH';
        if (x >= 2 && x <= 8 && y >= 3 && y <= 7) {
          if (x === 5 && y === 7) return 'DOOR';
          return 'GYM_WALL';
        }
        if (x >= 10 && x <= 13 && y >= 4 && y <= 7) {
          if (x === 11 && y === 7) return 'DOOR';
          return 'CENTER_WALL';
        }
        if (x >= 15 && x <= 18 && y >= 4 && y <= 7) {
          if (x === 16 && y === 7) return 'DOOR';
          return 'SHOP_WALL';
        }
        return 'DIRT';
      })
    ),
    encounters: [],
    shopTier: 2,
    npcs: [
       { id: 'guard', name: 'Guarda', position: { x: 12, y: 13 }, sprite: 'TRAINER', dialogue: ['As estruturas aqui em Prata são padronizadas.', 'O caminho para o Oeste leva de volta à Floresta.'], type: 'GREET' }
    ],
    connections: [
      { position: { x: 0, y: 9 }, targetMapId: 'forest-1', targetPosition: { x: 48, y: 25 } },
      { position: { x: 0, y: 10 }, targetMapId: 'forest-1', targetPosition: { x: 48, y: 25 } },
      { position: { x: 0, y: 11 }, targetMapId: 'forest-1', targetPosition: { x: 48, y: 25 } },
      { position: { x: 5, y: 7 }, targetMapId: 'gym-1', targetPosition: { x: 5, y: 14 } },
      { position: { x: 11, y: 7 }, targetMapId: 'center-2', targetPosition: { x: 5, y: 8 } },
      { position: { x: 16, y: 7 }, targetMapId: 'shop-2', targetPosition: { x: 5, y: 8 } }
    ]
  },
  'center-1': {
    id: 'center-1',
    name: 'Centro Radiante',
    width: 11,
    height: 10,
    tiles: Array(10).fill(null).map((_, y) => 
      Array(11).fill(null).map((_, x) => {
        if (x === 0 || x === 10 || y === 0 || (y === 9 && x !== 5)) return 'WALL';
        return 'FLOOR';
      })
    ),
    encounters: [],
    npcs: [
      { id: 'nurse1', name: 'Joy', position: { x: 5, y: 2 }, sprite: 'HEALER', dialogue: ['Bem-vindo ao Centro Radiante.'], type: 'HEAL' }
    ],
    connections: [
      { position: { x: 5, y: 9 }, targetMapId: 'city-1', targetPosition: { x: 5, y: 12 } }
    ]
  },
  'center-2': {
    id: 'center-2',
    name: 'Centro de Prata',
    width: 11,
    height: 10,
    tiles: Array(10).fill(null).map((_, y) => 
      Array(11).fill(null).map((_, x) => {
        if (x === 0 || x === 10 || y === 0 || (y === 9 && x !== 5)) return 'WALL';
        return 'FLOOR';
      })
    ),
    encounters: [],
    npcs: [
      { id: 'nurse2', name: 'Joy', position: { x: 5, y: 2 }, sprite: 'HEALER', dialogue: ['Bem-vindo ao Centro de Prata.'], type: 'HEAL' }
    ],
    connections: [
      { position: { x: 5, y: 9 }, targetMapId: 'city-2', targetPosition: { x: 11, y: 8 } }
    ]
  },
  'shop-1': {
    id: 'shop-1',
    name: 'Mercado Básico',
    width: 11,
    height: 10,
    tiles: Array(10).fill(null).map((_, y) => 
      Array(11).fill(null).map((_, x) => {
        if (x === 0 || x === 10 || y === 0 || (y === 9 && x !== 5)) return 'WALL';
        return 'FLOOR';
      })
    ),
    encounters: [],
    shopTier: 1,
    npcs: [
      { id: 'clerk1', name: 'Vendedor', position: { x: 5, y: 2 }, sprite: 'CLERK', dialogue: ['Itens básicos para sua jornada.'], type: 'SHOP' }
    ],
    connections: [
      { position: { x: 5, y: 9 }, targetMapId: 'city-1', targetPosition: { x: 15, y: 12 } }
    ]
  },
  'shop-2': {
    id: 'shop-2',
    name: 'Super Loja',
    width: 11,
    height: 10,
    tiles: Array(10).fill(null).map((_, y) => 
      Array(11).fill(null).map((_, x) => {
        if (x === 0 || x === 10 || y === 0 || (y === 9 && x !== 5)) return 'WALL';
        return 'FLOOR';
      })
    ),
    encounters: [],
    shopTier: 2,
    npcs: [
      { id: 'clerk2', name: 'Elite', position: { x: 5, y: 2 }, sprite: 'CLERK', dialogue: ['Temos os melhores itens de Prata!'], type: 'SHOP' }
    ],
    connections: [
      { position: { x: 5, y: 9 }, targetMapId: 'city-2', targetPosition: { x: 16, y: 8 } }
    ]
  },
  'forest-1': {
    id: 'forest-1',
    name: 'Floresta dos Murmúrios',
    width: 50,
    height: 50,
    tiles: Array(50).fill(null).map((_, y) => 
      Array(50).fill(null).map((_, x) => {
        if (y === 0 || y === 49) return 'TREE';
        if (x === 0 && (y < 24 || y > 26)) return 'TREE';
        if (x === 49 && (y < 24 || y > 26)) return 'TREE';
        const mainPath = (y >= 24 && y <= 26) || (x >= 10 && x <= 12 && y >= 10 && y <= 40) || (x >= 38 && x <= 40 && y >= 10 && y <= 40) || (y >= 10 && y <= 12 && x >= 10 && x <= 40) || (y >= 38 && y <= 40 && x >= 10 && x <= 40);
        if (mainPath) return 'PATH';
        if (Math.random() > 0.4) return 'GRASS';
        if (Math.random() > 0.8) return 'TREE';
        return 'DIRT';
      })
    ),
    encounters: [
      { speciesId: 'leafy-lynx', minLevel: 6, maxLevel: 10, rate: 0.6 },
      { speciesId: 'gale-finch', minLevel: 5, maxLevel: 8, rate: 0.4 }
    ],
    npcs: [
      { id: 'forest-trainer-1', name: 'Lucas', position: { x: 15, y: 23 }, sprite: 'TRAINER', dialogue: ['Ei! Você parece forte!', 'Não passará por aqui sem lutar!'], type: 'TRAINER', direction: 'DOWN', sightRange: 4, team: [createAnimon('leafy-lynx', 8), createAnimon('gale-finch', 7)] },
      { id: 'forest-trainer-2', name: 'Marta', position: { x: 35, y: 27 }, sprite: 'TRAINER', dialogue: ['A floresta é meu domínio!', 'Mostre-me seu poder.'], type: 'TRAINER', direction: 'UP', sightRange: 4, team: [createAnimon('pyro-pup', 9)] },
      { id: 'forest-trainer-3', name: 'Vitor', position: { x: 42, y: 25 }, sprite: 'TRAINER', dialogue: ['Quase lá na cidade, né?', 'Só mais um obstáculo... eu!'], type: 'TRAINER', direction: 'LEFT', sightRange: 5, team: [createAnimon('gale-finch', 10), createAnimon('leafy-lynx', 10)] }
    ],
    connections: [
      { position: { x: 0, y: 24 }, targetMapId: 'route-1', targetPosition: { x: 18, y: 10 } },
      { position: { x: 0, y: 25 }, targetMapId: 'route-1', targetPosition: { x: 18, y: 10 } },
      { position: { x: 0, y: 26 }, targetMapId: 'route-1', targetPosition: { x: 18, y: 10 } },
      { position: { x: 49, y: 24 }, targetMapId: 'city-2', targetPosition: { x: 1, y: 10 } },
      { position: { x: 49, y: 25 }, targetMapId: 'city-2', targetPosition: { x: 1, y: 10 } },
      { position: { x: 49, y: 26 }, targetMapId: 'city-2', targetPosition: { x: 1, y: 10 } }
    ]
  },
  'gym-1': {
    id: 'gym-1',
    name: 'Ginásio de Prata',
    width: 11,
    height: 15,
    tiles: Array(15).fill(null).map((_, y) => 
      Array(11).fill(null).map((_, x) => {
        if (x === 0 || x === 10 || y === 0 || (y === 14 && x !== 5)) return 'WALL';
        if (y >= 4 && y <= 6 && x >= 3 && x <= 7) return 'ARENA';
        return 'FLOOR';
      })
    ),
    encounters: [],
    npcs: [
      { id: 'boreas', name: 'Boreas', position: { x: 5, y: 2 }, sprite: 'GYM_LEADER', dialogue: ['Sinta a fúria do vento!', 'Se me vencer, terá minha gratidão.'], type: 'GYM_LEADER', direction: 'DOWN' }
    ],
    connections: [
      { position: { x: 5, y: 14 }, targetMapId: 'city-2', targetPosition: { x: 5, y: 8 } }
    ]
  }
};

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.EXPLORING);
  const [currentMapId, setCurrentMapId] = useState('route-1');
  const [player, setPlayer] = useState<PlayerState>(() => ({
    position: { x: 10, y: 10 },
    direction: 'DOWN',
    party: [createAnimon('pyro-pup', 5)],
    inventory: { 'core-ball': 5, 'healing-leaf': 3 },
    badges: [],
    flags: {},
    money: 1000,
    lastCenterMapId: 'route-1',
    lastCenterPosition: { x: 10, y: 10 }
  }));

  const [activeEnemy, setActiveEnemy] = useState<AnimonInstance | null>(null);
  const [activeTrainer, setActiveTrainer] = useState<NPC | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [dialogue, setDialogue] = useState<string[]>([]);
  const keysPressed = useRef<Set<string>>(new Set());

  const currentMap = MAPS[currentMapId];

  const triggerBattle = useCallback((enemy?: AnimonInstance, trainer?: NPC) => {
    if (enemy) setActiveEnemy(enemy);
    else {
      const encounter = currentMap.encounters[Math.floor(Math.random() * currentMap.encounters.length)];
      if (!encounter) return;
      const level = Math.floor(Math.random() * (encounter.maxLevel - encounter.minLevel + 1)) + encounter.minLevel;
      setActiveEnemy(createAnimon(encounter.speciesId, level));
    }
    if (trainer) setActiveTrainer(trainer);
    setGameState(GameState.TRANSITION);
    setTimeout(() => setGameState(GameState.BATTLE), 1000);
  }, [currentMap.encounters]);

  const checkTrainerSight = useCallback((newX: number, newY: number) => {
    const trainers = currentMap.npcs.filter(n => n.type === 'TRAINER' && !player.flags[`defeated_${n.id}`]);
    
    for (const trainer of trainers) {
      const { x: tx, y: ty } = trainer.position;
      const range = trainer.sightRange || 3;
      let inSight = false;

      // Primeiro checa se o jogador está na mesma linha/coluna e dentro do range
      if (trainer.direction === 'DOWN' && newX === tx && newY > ty && newY <= ty + range) inSight = true;
      else if (trainer.direction === 'UP' && newX === tx && newY < ty && newY >= ty - range) inSight = true;
      else if (trainer.direction === 'LEFT' && newY === ty && newX < tx && newX >= tx - range) inSight = true;
      else if (trainer.direction === 'RIGHT' && newY === ty && newX > tx && newX <= tx + range) inSight = true;

      // Se estiver na linha de visão teórica, checar se há obstáculos no caminho
      if (inSight) {
        let blocked = false;
        const startX = Math.min(tx, newX);
        const endX = Math.max(tx, newX);
        const startY = Math.min(ty, newY);
        const endY = Math.max(ty, newY);

        if (tx === newX) { // Movimento vertical
          for (let y = startY + 1; y < endY; y++) {
            const tile = currentMap.tiles[y]?.[tx];
            if (tile && (tile === 'TREE' || tile.includes('WALL'))) { blocked = true; break; }
          }
        } else { // Movimento horizontal
          for (let x = startX + 1; x < endX; x++) {
            const tile = currentMap.tiles[ty]?.[x];
            if (tile && (tile === 'TREE' || tile.includes('WALL'))) { blocked = true; break; }
          }
        }

        if (!blocked) {
          setIsMoving(false);
          setDialogue(trainer.dialogue);
          setGameState(GameState.DIALOGUE);
          setTimeout(() => {
            if (trainer.team) triggerBattle(trainer.team[0], trainer);
          }, 1500);
          return true;
        }
      }
    }
    return false;
  }, [currentMap.npcs, currentMap.tiles, player.flags, triggerBattle]);

  const attemptMove = useCallback(() => {
    if (gameState !== GameState.EXPLORING || isMoving) return;

    let dx = 0; let dy = 0;
    let dir: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT' = player.direction;

    if (keysPressed.current.has('ArrowUp')) { dy = -1; dir = 'UP'; }
    else if (keysPressed.current.has('ArrowDown')) { dy = 1; dir = 'DOWN'; }
    else if (keysPressed.current.has('ArrowLeft')) { dx = -1; dir = 'LEFT'; }
    else if (keysPressed.current.has('ArrowRight')) { dx = 1; dir = 'RIGHT'; }

    if (dx === 0 && dy === 0) return;

    const newX = player.position.x + dx;
    const newY = player.position.y + dy;
    const tile = currentMap.tiles[newY]?.[newX];

    const connection = currentMap.connections?.find(c => c.position.x === newX && c.position.y === newY);
    if (connection) {
        setIsMoving(true);
        setGameState(GameState.TRANSITION);
        setTimeout(() => {
          setCurrentMapId(connection.targetMapId);
          setPlayer(prev => ({ ...prev, position: connection.targetPosition, direction: 'DOWN' }));
          setGameState(GameState.EXPLORING);
          setIsMoving(false);
        }, 500);
        return;
    }

    const isNpcThere = currentMap.npcs.some(n => n.position.x === newX && n.position.y === newY);
    const isSolid = !tile || tile.includes('WALL') || tile === 'TREE' || tile === 'WATER';
    if (isSolid || isNpcThere) {
      setPlayer(prev => ({ ...prev, direction: dir }));
      return;
    }

    setIsMoving(true);
    setPlayer(prev => ({ ...prev, position: { x: newX, y: newY }, direction: dir }));
    
    setTimeout(() => {
      setIsMoving(false);
      const challenged = checkTrainerSight(newX, newY);
      if (!challenged && tile === 'GRASS' && Math.random() < 0.12) {
        triggerBattle();
      }
    }, 200);
  }, [gameState, isMoving, player, currentMap, triggerBattle, checkTrainerSight]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (keysPressed.current.size > 0 && gameState === GameState.EXPLORING) attemptMove();
    }, 50);
    return () => clearInterval(interval);
  }, [attemptMove, gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'z') {
        if (gameState === GameState.EXPLORING) setGameState(GameState.MENU);
        else if (gameState === GameState.MENU) setGameState(GameState.EXPLORING);
        else if (gameState === GameState.DIALOGUE) setGameState(GameState.EXPLORING);
      }
      if (key === 'x') interact();
      keysPressed.current.add(e.key);
    };
    const handleKeyUp = (e: KeyboardEvent) => keysPressed.current.delete(e.key);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, attemptMove]);

  const interact = useCallback(() => {
    if (gameState !== GameState.EXPLORING) return;
    let targetX = player.position.x;
    let targetY = player.position.y;
    if (player.direction === 'UP') targetY--;
    else if (player.direction === 'DOWN') targetY++;
    else if (player.direction === 'LEFT') targetX--;
    else if (player.direction === 'RIGHT') targetX++;

    const npc = currentMap.npcs.find(n => n.position.x === targetX && n.position.y === targetY);
    if (npc) {
      setDialogue(npc.dialogue);
      setGameState(GameState.DIALOGUE);
      if (npc.type === 'HEAL') {
        setTimeout(() => {
          setPlayer(p => ({ 
            ...p, 
            party: p.party.map(a => ({ ...a, currentHp: a.maxHp })),
            lastCenterMapId: currentMapId,
            lastCenterPosition: { x: player.position.x, y: player.position.y + 1 }
          }));
          setDialogue(['Seus Animons estão totalmente recuperados!', 'Checkpoint salvo.']);
        }, 1500);
      } else if (npc.type === 'SHOP') {
        setTimeout(() => setGameState(GameState.SHOP), 1000);
      } else if (npc.type === 'TRAINER' || npc.type === 'GYM_LEADER') {
         if (!player.flags[`defeated_${npc.id}`]) {
           setTimeout(() => triggerBattle(npc.team ? npc.team[0] : undefined, npc), 1500);
         } else {
           setDialogue(['Você já me venceu!', 'Continue sua jornada.']);
         }
      }
    }
  }, [gameState, player, currentMapId, currentMap, triggerBattle]);

  const handleBattleEnd = (victory: boolean, finalActiveAnimonHp: number, expGained: number, updatedInventory?: { [key: string]: number }) => {
    setPlayer(prev => {
      const newParty = prev.party.map((animon, idx) => {
        if (idx === 0) {
          const updated = { ...animon, currentHp: finalActiveAnimonHp };
          if (victory) {
            updated.experience += expGained;
            while (updated.experience >= Math.pow(updated.level + 1, 3)) {
              updated.level++;
              const species = SPECIES[updated.speciesId];
              updated.stats = calculateStatsForLevel(species.baseStats, updated.level);
              updated.maxHp = updated.stats.hp;
            }
          }
          return updated;
        }
        return animon;
      });

      const allFainted = newParty.every(a => a.currentHp <= 0);
      if (allFainted) {
        setGameState(GameState.TRANSITION);
        setDialogue(['Você desmaiou e foi levado para o Centro Animon...']);
        setTimeout(() => {
          setCurrentMapId(prev.lastCenterMapId);
          setPlayer(p => ({
            ...p,
            position: p.lastCenterPosition,
            direction: 'DOWN',
            party: p.party.map(a => ({ ...a, currentHp: a.maxHp }))
          }));
          setGameState(GameState.DIALOGUE);
        }, 2000);
        return { ...prev, party: newParty, inventory: updatedInventory || prev.inventory };
      }

      let rewardMoney = victory ? 150 : 0;
      const newFlags = { ...prev.flags };

      if (victory && activeTrainer) {
        const teamLevelSum = activeTrainer.team ? activeTrainer.team.reduce((sum, a) => sum + a.level, 0) : 10;
        rewardMoney = teamLevelSum * 55;
        newFlags[`defeated_${activeTrainer.id}`] = true;
      }

      return { 
        ...prev, 
        party: newParty, 
        money: prev.money + rewardMoney, 
        inventory: updatedInventory || prev.inventory,
        flags: newFlags
      };
    });

    const allFaintedCheck = player.party.every((a, idx) => (idx === 0 ? finalActiveAnimonHp : a.currentHp) <= 0);
    if (!allFaintedCheck) setGameState(GameState.EXPLORING);
    setActiveEnemy(null);
    setActiveTrainer(null);
    setIsMoving(false);
  };

  const handleBuy = (itemId: string) => {
    const item = ITEMS[itemId];
    if (player.money >= item.price!) {
      setPlayer(p => ({
        ...p,
        money: p.money - item.price!,
        inventory: { ...p.inventory, [itemId]: (p.inventory[itemId] || 0) + 1 }
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="relative w-[720px] h-[528px] border-[12px] border-slate-900 shadow-2xl rounded-xl overflow-hidden bg-black">
        {(gameState === GameState.EXPLORING || gameState === GameState.MENU || gameState === GameState.DIALOGUE) && (
          <WorldMap map={currentMap} player={player} isMoving={isMoving} />
        )}

        {gameState === GameState.DIALOGUE && (
          <div className="absolute bottom-6 left-6 right-6 bg-white border-4 border-slate-900 p-4 shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] z-[100]">
            {dialogue.map((line, i) => <p key={i} className="text-slate-900 text-[12px] font-bold uppercase mb-1">{line}</p>)}
            <div className="absolute bottom-2 right-2 animate-bounce text-[8px] text-slate-400 font-bold uppercase">Z: Fechar</div>
          </div>
        )}

        {gameState === GameState.SHOP && (
          <ShopUI 
            playerMoney={player.money} 
            onBuy={handleBuy} 
            onClose={() => setGameState(GameState.EXPLORING)} 
            tier={currentMap.shopTier || 1}
          />
        )}

        {gameState === GameState.MENU && <GameMenu player={player} onClose={() => setGameState(GameState.EXPLORING)} />}
        
        {gameState === GameState.BATTLE && activeEnemy && (
          <BattleScene player={player} enemy={activeEnemy} onEnd={handleBattleEnd} />
        )}

        {gameState === GameState.TRANSITION && (
          <div className="absolute inset-0 z-[500] bg-black animate-pulse flex items-center justify-center">
             <span className="text-white text-2xl font-black italic uppercase tracking-widest">Aguarde...</span>
          </div>
        )}
      </div>
      <div className="fixed bottom-4 text-center w-full">
        <p className="text-white/40 text-[10px] uppercase font-bold">Setas: Mover • X: Interagir • Z: Menu</p>
      </div>
    </div>
  );
}
