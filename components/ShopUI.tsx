
import React from 'react';
import { ITEMS } from '../constants';

interface ShopUIProps {
  playerMoney: number;
  onBuy: (itemId: string) => void;
  onClose: () => void;
  tier: number;
}

export const ShopUI: React.FC<ShopUIProps> = ({ playerMoney, onBuy, onClose, tier }) => {
  // Filtra itens cujo tier seja menor ou igual ao tier da loja atual
  const availableItems = Object.values(ITEMS).filter(item => item.tier <= tier);

  return (
    <div className="absolute inset-0 z-[200] bg-black/80 flex items-center justify-center p-8 backdrop-blur-sm">
      <div className="w-[500px] bg-slate-100 border-[8px] border-slate-900 rounded-3xl overflow-hidden flex flex-col">
        {/* Header Loja */}
        <div className="bg-sky-600 p-4 border-b-4 border-slate-900 flex justify-between items-center">
          <div className="flex flex-col">
            <h2 className="text-white font-black italic text-[14px] uppercase tracking-tighter">LOJA ANIMON</h2>
            <span className="text-white/60 text-[8px] font-bold uppercase">Nível da Loja: {tier}</span>
          </div>
          <div className="bg-slate-900 text-emerald-400 px-4 py-1 rounded-lg border-2 border-white/20 font-bold text-[12px]">
            A$ {playerMoney}
          </div>
        </div>

        {/* Itens */}
        <div className="flex-grow p-4 flex flex-col gap-3 overflow-y-auto max-h-[250px] custom-scrollbar">
          {availableItems.map(item => (
            <div key={item.id} className="bg-white border-4 border-slate-900 p-3 flex justify-between items-center rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              <div className="flex-grow">
                <p className="text-[10px] font-bold text-slate-900 uppercase">{item.name}</p>
                <p className="text-[8px] text-slate-500 max-w-[200px] leading-tight">{item.description}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[12px] font-black text-slate-900">A$ {item.price}</span>
                <button 
                  onClick={() => onBuy(item.id!)}
                  disabled={playerMoney < item.price!}
                  className={`px-4 py-2 text-[10px] font-bold border-2 border-black rounded-lg transition-all ${
                    playerMoney >= item.price! 
                    ? 'bg-emerald-500 text-white hover:scale-105 active:scale-95' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed opacity-50'
                  }`}
                >
                  COMPRAR
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-200 border-t-4 border-slate-900">
          <button 
            onClick={onClose}
            className="w-full bg-rose-600 text-white p-3 text-[12px] font-bold border-4 border-black rounded-xl hover:bg-rose-500 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-1"
          >
            SAIR DA LOJA
          </button>
        </div>
      </div>
    </div>
  );
};
