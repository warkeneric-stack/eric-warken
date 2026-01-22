
import React, { useState } from 'react';
import { PlayerState, AnimonInstance } from '../types';
import { ITEMS } from '../constants';

interface GameMenuProps {
  player: PlayerState;
  onClose: () => void;
}

type MenuTab = 'MAIN' | 'ANIMONS' | 'BAG' | 'PLAYER';

export const GameMenu: React.FC<GameMenuProps> = ({ player, onClose }) => {
  const [activeTab, setActiveTab] = useState<MenuTab>('MAIN');

  const calculateExpProgress = (animon: AnimonInstance) => {
    const currentLevelExp = Math.pow(animon.level, 3);
    const nextLevelExp = Math.pow(animon.level + 1, 3);
    const progress = (animon.experience - currentLevelExp) / (nextLevelExp - currentLevelExp);
    return Math.min(Math.max(progress * 100, 0), 100);
  };

  const renderAnimons = () => (
    <div className="flex flex-col gap-2 p-4 h-full text-slate-900">
      <h2 className="text-[14px] font-bold border-b-4 border-slate-900 pb-2 mb-2 uppercase italic">Sua Equipe</h2>
      <div className="flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
        {player.party.map((animon) => (
          <div key={animon.id} className="bg-white border-4 border-slate-900 p-3 flex items-start gap-4 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            {/* Sprite */}
            <div className="bg-slate-100 border-2 border-slate-200 rounded-lg p-1">
              <img src={animon.frontSprite} className="w-16 h-16 object-contain" alt={animon.name} />
            </div>

            {/* Info Container */}
            <div className="flex-grow space-y-2">
              <div className="flex justify-between items-start">
                <span className="text-[12px] font-bold uppercase tracking-tighter">{animon.name}</span>
                <span className="text-[10px] font-bold bg-slate-800 text-white px-2 py-0.5 rounded">LV {animon.level}</span>
              </div>
              
              {/* HP Section */}
              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[8px] font-bold">HP</span>
                  <span className="text-[9px] font-bold">{animon.currentHp} / {animon.maxHp}</span>
                </div>
                <div className="h-4 w-full bg-slate-200 border-2 border-slate-900 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 ${animon.currentHp / animon.maxHp < 0.2 ? 'bg-red-500' : 'bg-emerald-500'}`}
                    style={{ width: `${(animon.currentHp / animon.maxHp) * 100}%` }}
                  />
                </div>
              </div>

              {/* EXP Section */}
              <div className="space-y-1">
                <div className="flex justify-between items-center px-1">
                  <span className="text-[8px] font-bold">EXP</span>
                  <span className="text-[7px] text-slate-500">PRÓX. NÍVEL</span>
                </div>
                <div className="h-2 w-full bg-slate-200 border-2 border-slate-900 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-sky-500 transition-all duration-300"
                    style={{ width: `${calculateExpProgress(animon)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button 
        onClick={() => setActiveTab('MAIN')} 
        className="mt-auto bg-slate-900 text-white p-3 text-[10px] font-bold rounded-lg border-b-4 border-black hover:bg-slate-800 transition-colors uppercase"
      >
        Voltar ao Menu
      </button>
    </div>
  );

  const renderBag = () => (
    <div className="flex flex-col gap-2 p-4 h-full text-slate-900">
      <h2 className="text-[14px] font-bold border-b-4 border-slate-900 pb-2 mb-2 uppercase italic">Mochila</h2>
      <div className="flex flex-col gap-3 overflow-y-auto pr-2 custom-scrollbar">
        {Object.entries(player.inventory).map(([itemId, qty]) => {
          const itemInfo = ITEMS[itemId];
          return (
            <div key={itemId} className="bg-white border-4 border-slate-900 p-3 rounded-xl flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase">{itemInfo?.name || itemId}</span>
                <span className="text-[8px] text-slate-500 leading-tight pr-4">{itemInfo?.description}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-[8px] font-bold text-slate-400 uppercase mb-1">QTD</span>
                <span className="text-[12px] font-bold bg-slate-100 px-3 py-1 rounded-lg border-2 border-slate-200">{qty}</span>
              </div>
            </div>
          );
        })}
        {Object.keys(player.inventory).length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 opacity-30 italic text-[10px]">
            <span>Mochila vazia...</span>
          </div>
        )}
      </div>
      <button 
        onClick={() => setActiveTab('MAIN')} 
        className="mt-auto bg-slate-900 text-white p-3 text-[10px] font-bold rounded-lg border-b-4 border-black hover:bg-slate-800 transition-colors uppercase"
      >
        Voltar ao Menu
      </button>
    </div>
  );

  const renderPlayer = () => (
    <div className="flex flex-col gap-6 p-6 h-full items-center text-slate-900">
      <div className="relative">
        <div className="w-28 h-28 bg-white border-4 border-slate-900 rounded-full flex items-center justify-center text-5xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          🧢
        </div>
        <div className="absolute -bottom-2 -right-2 bg-red-600 text-white text-[8px] p-2 rounded-lg border-2 border-slate-900 font-bold uppercase">TREINADOR</div>
      </div>
      
      <div className="w-full space-y-4">
        <div className="bg-white border-4 border-slate-900 p-4 rounded-xl flex justify-between items-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <span className="text-[10px] font-bold uppercase">Carteira</span>
          <span className="text-[14px] font-bold text-emerald-600">A$ {player.money}</span>
        </div>
        
        <div className="bg-white border-4 border-slate-900 p-4 rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <span className="text-[10px] font-bold block mb-4 border-b-2 border-slate-100 pb-2 text-center uppercase tracking-widest">Insígnias Colecionadas</span>
          <div className="grid grid-cols-4 gap-4">
            {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
              <div key={i} className={`aspect-square border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center opacity-20 bg-slate-50`}>
                🏆
              </div>
            ))}
          </div>
          <p className="text-[8px] text-center mt-6 text-slate-400 uppercase italic font-bold">Nenhum líder derrotado ainda</p>
        </div>
      </div>
      
      <button 
        onClick={() => setActiveTab('MAIN')} 
        className="mt-auto bg-slate-900 text-white p-3 text-[10px] font-bold rounded-lg border-b-4 border-black hover:bg-slate-800 transition-colors uppercase w-full"
      >
        Voltar ao Menu
      </button>
    </div>
  );

  return (
    <div className="absolute inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-8">
      <div className="w-[520px] h-[440px] bg-[#f8f9fa] border-[12px] border-slate-900 rounded-[40px] shadow-[0_35px_60px_-15px_rgba(0,0,0,0.7)] flex overflow-hidden">
        
        {/* Sidebar navegação clássica */}
        {activeTab === 'MAIN' && (
          <div className="flex-grow flex flex-col p-10 gap-5 bg-gradient-to-br from-slate-50 to-slate-200">
            <h1 className="text-[18px] font-black text-slate-900 mb-4 tracking-tighter italic border-b-8 border-slate-900 pb-2">PAUSA</h1>
            
            <button 
              onClick={() => setActiveTab('ANIMONS')}
              className="bg-white border-4 border-slate-900 p-4 text-[12px] font-bold text-slate-900 hover:bg-emerald-500 hover:text-white transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase"
            >
              🐾 Meus Animons
            </button>
            <button 
              onClick={() => setActiveTab('BAG')}
              className="bg-white border-4 border-slate-900 p-4 text-[12px] font-bold text-slate-900 hover:bg-sky-500 hover:text-white transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase"
            >
              🎒 Ver Mochila
            </button>
            <button 
              onClick={() => setActiveTab('PLAYER')}
              className="bg-white border-4 border-slate-900 p-4 text-[12px] font-bold text-slate-900 hover:bg-rose-500 hover:text-white transition-all transform hover:-translate-y-1 active:translate-y-0 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase"
            >
              👤 Perfil
            </button>
            
            <button 
              onClick={onClose}
              className="mt-auto bg-slate-900 text-white border-4 border-black p-4 text-[12px] font-bold hover:bg-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] uppercase active:shadow-none active:translate-x-1 active:translate-y-1"
            >
              Fechar (Z)
            </button>
          </div>
        )}

        {/* Views de conteúdo */}
        {activeTab === 'ANIMONS' && <div className="flex-grow bg-[#f8f9fa] animate-in fade-in duration-300">{renderAnimons()}</div>}
        {activeTab === 'BAG' && <div className="flex-grow bg-[#f8f9fa] animate-in fade-in duration-300">{renderBag()}</div>}
        {activeTab === 'PLAYER' && <div className="flex-grow bg-[#f8f9fa] animate-in fade-in duration-300">{renderPlayer()}</div>}

      </div>
    </div>
  );
};
