
import React, { useState, useEffect } from 'react';
import { AnimonInstance, BattlePhase, PlayerState, Move, ElementType } from '../types';
import { calculateDamage, getExpReward } from '../engine/battleEngine';
import { getMove } from '../engine/utils';
import { ITEMS } from '../constants';

interface BattleSceneProps {
  player: PlayerState;
  enemy: AnimonInstance;
  onEnd: (victory: boolean, playerHp: number, expGained: number, updatedInventory?: { [key: string]: number }) => void;
}

export const BattleScene: React.FC<BattleSceneProps> = ({ player, enemy: initialEnemy, onEnd }) => {
  const [playerAnimon, setPlayerAnimon] = useState({ ...player.party[0] });
  const [enemyAnimon, setEnemyAnimon] = useState({ ...initialEnemy });
  const [inventory, setInventory] = useState({ ...player.inventory });
  const [phase, setPhase] = useState<BattlePhase>(BattlePhase.WAITING);
  const [message, setMessage] = useState(`A wild ${initialEnemy.name.toUpperCase()} appeared!`);
  const [isAnimating, setIsAnimating] = useState(false);
  const [shaking, setShaking] = useState<null | 'player' | 'enemy'>(null);
  const [showBag, setShowBag] = useState(false);
  const [showParty, setShowParty] = useState(false);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const hasItems = Object.values(inventory).some(qty => qty > 0);
  const hasMultipleAnimons = player.party.length > 1;

  const calculateExpProgress = (animon: AnimonInstance) => {
    const currentLevelExp = Math.pow(animon.level, 3);
    const nextLevelExp = Math.pow(animon.level + 1, 3);
    const progress = (animon.experience - currentLevelExp) / (nextLevelExp - currentLevelExp);
    return Math.min(Math.max(progress * 100, 0), 100);
  };

  useEffect(() => {
    let mounted = true;
    const init = async () => {
      await sleep(800);
      if (!mounted) return;
      setMessage(`Go, ${playerAnimon.name.toUpperCase()}!`);
      await sleep(800);
      if (!mounted) return;
      setPhase(BattlePhase.SELECTING_ACTION);
      setMessage("What will you do?");
    };
    init();
    return () => { mounted = false; };
  }, []);

  const getTypeColor = (type: ElementType) => {
    switch(type) {
      case ElementType.FIRE: return 'bg-red-600';
      case ElementType.WATER: return 'bg-blue-600';
      case ElementType.NATURE: return 'bg-green-600';
      default: return 'bg-slate-500';
    }
  };

  const enemyTurn = async (currentPlayerHp: number) => {
    const enemyMoveId = enemyAnimon.moves[Math.floor(Math.random() * enemyAnimon.moves.length)];
    const enemyMove = getMove(enemyMoveId);
    
    setMessage(`The wild ${enemyAnimon.name.toUpperCase()} used ${enemyMove.name.toUpperCase()}!`);
    await sleep(500);
    setShaking('player');
    await sleep(200);
    setShaking(null);

    const enemyRes = calculateDamage(enemyAnimon, { ...playerAnimon, currentHp: currentPlayerHp }, enemyMove);
    const newPlayerHp = Math.max(0, currentPlayerHp - enemyRes.damage);
    setPlayerAnimon(prev => ({ ...prev, currentHp: newPlayerHp }));
    
    await sleep(1000);

    if (newPlayerHp <= 0) {
      setMessage(`${playerAnimon.name.toUpperCase()} fainted!`);
      await sleep(1500);
      onEnd(false, 0, 0, inventory);
      return;
    }

    setIsAnimating(false);
    setPhase(BattlePhase.SELECTING_ACTION);
    setMessage("What will you do?");
  };

  const handleUseItem = async (itemId: string) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setShowBag(false);
    setPhase(BattlePhase.EXECUTING_TURN);

    const item = ITEMS[itemId];
    if (!item || inventory[itemId] <= 0) return;

    // Consome item
    const newInventory = { ...inventory, [itemId]: inventory[itemId] - 1 };
    setInventory(newInventory);

    setMessage(`Used ${item.name?.toUpperCase()}!`);
    await sleep(800);

    let nextHp = playerAnimon.currentHp;
    if (itemId === 'healing-leaf') {
      nextHp = Math.min(playerAnimon.maxHp, playerAnimon.currentHp + 20);
      setPlayerAnimon(prev => ({ ...prev, currentHp: nextHp }));
      setMessage(`${playerAnimon.name.toUpperCase()} recovered HP!`);
      await sleep(1000);
    }

    await enemyTurn(nextHp);
  };

  const handleMoveSelect = async (moveId: string) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setPhase(BattlePhase.EXECUTING_TURN);
    
    const move = getMove(moveId);
    if (!move) {
      setIsAnimating(false);
      setPhase(BattlePhase.SELECTING_ACTION);
      return;
    }

    // --- PLAYER TURN ---
    setMessage(`${playerAnimon.name.toUpperCase()} used ${move.name.toUpperCase()}!`);
    await sleep(500);
    setShaking('enemy');
    await sleep(200);
    setShaking(null);

    const playerRes = calculateDamage(playerAnimon, enemyAnimon, move);
    const newEnemyHp = Math.max(0, enemyAnimon.currentHp - playerRes.damage);
    setEnemyAnimon(prev => ({ ...prev, currentHp: newEnemyHp }));
    
    if (playerRes.effectiveness > 1) setMessage("It's super effective!");
    else if (playerRes.effectiveness < 1 && playerRes.effectiveness > 0) setMessage("It's not very effective...");
    await sleep(1000);

    if (newEnemyHp <= 0) {
      const expReward = getExpReward(enemyAnimon);
      setMessage(`The wild ${enemyAnimon.name.toUpperCase()} fainted!`);
      await sleep(1000);
      setMessage(`${playerAnimon.name.toUpperCase()} gained ${expReward} EXP points!`);
      await sleep(1500);
      onEnd(true, playerAnimon.currentHp, expReward, inventory);
      return;
    }

    await enemyTurn(playerAnimon.currentHp);
  };

  return (
    <div className="w-full h-full bg-white relative overflow-hidden flex flex-col">
      {/* Menu da Bolsa (Overlay) */}
      {showBag && (
        <div className="absolute inset-0 z-[100] bg-black/80 p-6 flex flex-col items-center justify-center">
          <div className="bg-white w-full max-w-md border-4 border-black rounded-xl p-4 max-h-[80%] overflow-y-auto">
            <h3 className="text-black font-bold mb-4 border-b-2 border-black pb-2 text-[12px]">ITENS DISPONÍVEIS</h3>
            <div className="flex flex-col gap-2">
              {Object.entries(inventory).map(([id, qty]) => {
                if (qty <= 0) return null;
                const item = ITEMS[id];
                return (
                  <button 
                    key={id}
                    onClick={() => handleUseItem(id)}
                    className="flex justify-between items-center p-3 bg-slate-100 hover:bg-emerald-200 border-2 border-black transition-colors"
                  >
                    <div className="text-left">
                      <p className="text-[10px] font-bold text-black uppercase">{item.name}</p>
                      <p className="text-[8px] text-slate-500">{item.description}</p>
                    </div>
                    <span className="text-[12px] font-bold text-black">x{qty}</span>
                  </button>
                );
              })}
            </div>
            <button 
              onClick={() => setShowBag(false)}
              className="w-full mt-4 bg-red-600 text-white font-bold p-2 text-[10px] uppercase border-2 border-black"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Menu da Equipe (Overlay Simplificado) */}
      {showParty && (
        <div className="absolute inset-0 z-[100] bg-black/80 p-6 flex flex-col items-center justify-center">
          <div className="bg-white w-full max-w-md border-4 border-black rounded-xl p-4">
            <h3 className="text-black font-bold mb-4 border-b-2 border-black pb-2 text-[12px]">SUA EQUIPE</h3>
            <div className="flex flex-col gap-2">
              {player.party.map((animon, idx) => (
                <div key={animon.id} className={`flex items-center gap-4 p-2 border-2 ${idx === 0 ? 'border-emerald-500 bg-emerald-50' : 'border-black opacity-50'}`}>
                  <img src={animon.frontSprite} className="w-12 h-12" alt={animon.name} />
                  <div className="flex-grow">
                    <p className="text-[10px] font-bold text-black uppercase">{animon.name} (LV {animon.level})</p>
                    <div className="h-2 w-full bg-gray-200 rounded-full overflow-hidden border border-black">
                      <div className="h-full bg-emerald-500" style={{ width: `${(animon.currentHp/animon.maxHp)*100}%` }} />
                    </div>
                  </div>
                  {idx === 0 && <span className="text-[8px] font-bold text-emerald-600">EM CAMPO</span>}
                </div>
              ))}
            </div>
            <button 
              onClick={() => setShowParty(false)}
              className="w-full mt-4 bg-red-600 text-white font-bold p-2 text-[10px] uppercase border-2 border-black"
            >
              Voltar
            </button>
          </div>
        </div>
      )}

      <div className="relative flex-grow h-[368px] bg-gradient-to-b from-blue-300 to-green-100 overflow-hidden">
        <div className="absolute bottom-0 w-full h-[40%] bg-green-200 border-t-4 border-green-300"></div>
        
        <div className="absolute top-8 right-12 flex flex-col items-end">
          <div className="bg-white/90 p-2 border-4 border-black w-56 rounded-bl-2xl shadow-md">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-[10px] uppercase text-black">{enemyAnimon.name}</span>
              <span className="text-[10px] text-black font-bold">LV {enemyAnimon.level}</span>
            </div>
            <div className="h-3 w-full bg-gray-300 border-2 border-black rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${enemyAnimon.currentHp / enemyAnimon.maxHp < 0.2 ? 'bg-red-500' : 'bg-green-500'}`}
                style={{ width: `${(enemyAnimon.currentHp / enemyAnimon.maxHp) * 100}%` }}
              />
            </div>
          </div>
          <img 
            src={enemyAnimon.frontSprite} 
            className={`w-32 h-32 object-contain mt-2 drop-shadow-xl ${shaking === 'enemy' ? 'animate-shake' : 'animate-bounce-small'}`} 
            alt="enemy" 
          />
        </div>

        <div className="absolute bottom-4 left-12 flex flex-col items-start">
          <img 
            src={playerAnimon.backSprite} 
            className={`w-40 h-40 object-contain drop-shadow-xl ${shaking === 'player' ? 'animate-shake' : ''}`} 
            alt="player" 
          />
          <div className="bg-white/90 p-2 border-4 border-black w-64 rounded-tr-2xl shadow-md mt-[-10px]">
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-[10px] uppercase text-black">{playerAnimon.name}</span>
              <span className="text-[10px] text-black font-bold">LV {playerAnimon.level}</span>
            </div>
            
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-bold">HP</span>
              <div className="h-3 flex-grow bg-gray-300 border-2 border-black rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${playerAnimon.currentHp / playerAnimon.maxHp < 0.2 ? 'bg-red-500' : 'bg-green-500'}`}
                  style={{ width: `${(playerAnimon.currentHp / playerAnimon.maxHp) * 100}%` }}
                />
              </div>
            </div>
            <div className="text-right text-[8px] mt-0.5 font-bold text-black">HP: {playerAnimon.currentHp}/{playerAnimon.maxHp}</div>

            <div className="flex items-center gap-2 mt-1">
              <span className="text-[8px] font-bold">XP</span>
              <div className="h-2 flex-grow bg-gray-300 border-2 border-black rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 transition-all duration-1000"
                  style={{ width: `${calculateExpProgress(playerAnimon)}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="h-[160px] bg-slate-800 border-t-8 border-slate-600 flex p-2 gap-2 relative z-30">
        <div className="flex-grow bg-[#f0f0f0] border-4 border-black rounded-xl p-4 flex items-center shadow-inner overflow-hidden">
          <p className="text-[12px] text-black font-bold uppercase w-full">{message}</p>
        </div>
        
        <div className="w-[300px] flex flex-col bg-black p-1 rounded-xl shadow-lg">
          {phase === BattlePhase.SELECTING_ACTION && (
            <div className="grid grid-cols-2 gap-1 h-full">
              <button onClick={() => setPhase(BattlePhase.SELECTING_MOVE)} className="bg-red-600 border-4 border-white/20 text-white font-bold text-[14px] hover:bg-red-500 active:translate-y-1 transition-all">LUTAR</button>
              
              <button 
                onClick={() => setShowBag(true)} 
                disabled={!hasItems}
                className={`border-4 text-white font-bold text-[14px] transition-all ${hasItems ? 'bg-blue-600 border-white/20 hover:bg-blue-500 active:translate-y-1' : 'bg-blue-900 border-transparent opacity-40 cursor-not-allowed'}`}
              >
                BOLSA
              </button>
              
              <button 
                onClick={() => setShowParty(true)}
                disabled={!hasMultipleAnimons}
                className={`border-4 text-white font-bold text-[14px] transition-all ${hasMultipleAnimons ? 'bg-green-600 border-white/20 hover:bg-green-500 active:translate-y-1' : 'bg-green-900 border-transparent opacity-40 cursor-not-allowed'}`}
              >
                ANIMON
              </button>
              
              <button onClick={() => onEnd(false, playerAnimon.currentHp, 0, inventory)} className="bg-yellow-600 border-4 border-white/20 text-white font-bold text-[14px] hover:bg-yellow-500 active:translate-y-1">FUGIR</button>
            </div>
          )}

          {phase === BattlePhase.SELECTING_MOVE && (
            <div className="grid grid-cols-2 gap-1 h-full relative">
              {playerAnimon.moves.map((moveId) => {
                const m = getMove(moveId);
                if (!m) return null;
                return (
                  <button key={moveId} onClick={() => handleMoveSelect(moveId)} className={`${getTypeColor(m.type)} border-2 border-white/40 text-white p-1 flex flex-col items-center justify-center leading-none font-bold hover:brightness-125 active:scale-95 transition-all`}>
                    <span className="text-[10px] uppercase">{m.name}</span>
                    <span className="text-[8px] mt-1 opacity-70">PP {m.pp}/{m.maxPp}</span>
                  </button>
                );
              })}
              <button onClick={() => setPhase(BattlePhase.SELECTING_ACTION)} className="absolute -bottom-1 -right-1 bg-gray-700 border-2 border-white/50 text-white text-[9px] px-2 py-1 font-bold rounded shadow-lg">BACK</button>
            </div>
          )}

          {(phase === BattlePhase.WAITING || phase === BattlePhase.EXECUTING_TURN) && (
            <div className="h-full flex items-center justify-center bg-black/40 rounded-lg">
              <div className="w-8 h-8 border-4 border-white/50 border-t-white animate-spin rounded-full"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
