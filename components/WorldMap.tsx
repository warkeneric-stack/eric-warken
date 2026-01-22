
import React, { useMemo } from 'react';
import { PlayerState, WorldMap as WorldMapType, TileType, NPC } from '../types';

interface WorldMapProps {
  map: WorldMapType;
  player: PlayerState;
  isMoving: boolean;
}

const TILE_SIZE = 48;
const VIEWPORT_WIDTH = 720;
const VIEWPORT_HEIGHT = 528;

const PixelCharacter: React.FC<{ 
  type: string; 
  direction?: 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';
  isMoving?: boolean;
}> = ({ type, direction = 'DOWN', isMoving = false }) => {
  const skin = 'bg-[#ffdbac]';
  const outline = 'border-slate-900';

  const theme = useMemo(() => {
    switch (type) {
      case 'PLAYER': return { hat: 'bg-red-600', shirt: 'bg-blue-600', pants: 'bg-slate-700', acc: 'bg-yellow-500' };
      case 'HEAL': return { hat: 'bg-pink-100', shirt: 'bg-rose-400', pants: 'bg-white', acc: 'bg-rose-200' };
      case 'SHOP': return { hat: 'bg-blue-800', shirt: 'bg-blue-500', pants: 'bg-slate-800', acc: 'bg-yellow-400' };
      case 'TRAINER': return { hat: 'bg-slate-700', shirt: 'bg-emerald-600', pants: 'bg-amber-900', acc: 'bg-slate-300' };
      case 'GYM_LEADER': return { hat: 'bg-purple-900', shirt: 'bg-indigo-600', pants: 'bg-purple-400', acc: 'bg-yellow-400' };
      default: return { hat: 'bg-slate-500', shirt: 'bg-slate-400', pants: 'bg-slate-600', acc: 'bg-white' };
    }
  }, [type]);

  const renderCharacter = () => {
    const walkClass = isMoving ? 'animate-walk' : '';
    
    switch (direction) {
      case 'UP':
        return (
          <div className={`relative w-8 h-10 ${walkClass}`}>
            {/* Cabelo/Chapéu Costas */}
            <div className={`absolute top-0 left-1 w-6 h-5 ${theme.hat} border-2 ${outline} rounded-t-sm z-10`} />
            {/* Corpo Costas com Mochila */}
            <div className={`absolute top-4 left-0.5 w-7 h-5 ${theme.shirt} border-x-2 border-b-2 ${outline}`}>
              <div className={`absolute inset-1 ${theme.acc} opacity-80 border border-black/20`} />
            </div>
            {/* Pernas */}
            <div className="absolute top-9 left-1.5 w-2 h-2 bg-slate-800 border-x border-b border-black" />
            <div className="absolute top-9 right-1.5 w-2 h-2 bg-slate-800 border-x border-b border-black" />
          </div>
        );
      case 'LEFT':
      case 'RIGHT':
        const isLeft = direction === 'LEFT';
        return (
          <div className={`relative w-8 h-10 ${isLeft ? 'scale-x-[-1]' : ''} ${walkClass}`}>
            {/* Aba do Boné */}
            <div className={`absolute top-1 right-[-2px] w-3 h-1.5 ${theme.hat} border-2 ${outline} z-20 rounded-r-full`} />
            {/* Cabeça Perfil */}
            <div className={`absolute top-0 left-1 w-5 h-5 ${skin} border-2 ${outline} rounded-sm z-10`}>
              <div className={`absolute top-0 left-0 w-full h-2 ${theme.hat}`} />
              <div className="absolute top-2.5 right-1 w-1 h-1.5 bg-slate-900 rounded-full" />
            </div>
            {/* Corpo Perfil */}
            <div className={`absolute top-4 left-1.5 w-4 h-5 ${theme.shirt} border-x-2 border-b-2 ${outline} z-0`}>
               {type === 'PLAYER' && <div className={`absolute top-1 left-[-2px] w-1.5 h-3 ${theme.acc} border border-black/20`} />}
            </div>
            {/* Braço */}
            <div className="absolute top-5 left-3 w-2 h-3 bg-slate-200 border border-black rounded-full" />
            {/* Perna Única Visual */}
            <div className="absolute top-9 left-2.5 w-2.5 h-2 bg-slate-800 border border-black" />
          </div>
        );
      default: // DOWN
        return (
          <div className={`relative w-8 h-10 ${walkClass}`}>
            {/* Cabeça Frente */}
            <div className={`absolute top-0 left-1 w-6 h-5 ${skin} border-2 ${outline} rounded-t-sm z-20`}>
              {/* Chapéu Frente */}
              <div className={`absolute -top-1 left-0 w-full h-2 ${theme.hat} border-b-2 border-black/30`} />
              {/* Olhos */}
              <div className="absolute top-2.5 left-1 w-1 h-1 bg-slate-900 rounded-full" />
              <div className="absolute top-2.5 right-1 w-1 h-1 bg-slate-900 rounded-full" />
            </div>
            {/* Corpo Frente */}
            <div className={`absolute top-4 left-0.5 w-7 h-5 ${theme.shirt} border-x-2 border-b-2 ${outline} z-10`}>
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-2 h-1 bg-white/30" />
            </div>
            {/* Braços */}
            <div className="absolute top-5 -left-1 w-2 h-4 bg-slate-200 border-2 border-slate-900 rounded-sm" />
            <div className="absolute top-5 -right-1 w-2 h-4 bg-slate-200 border-2 border-slate-900 rounded-sm" />
            {/* Pernas */}
            <div className="absolute top-9 left-1 w-2.5 h-2 bg-slate-800 border-x border-b border-black" />
            <div className="absolute top-9 right-1 w-2.5 h-2 bg-slate-800 border-x border-b border-black" />
          </div>
        );
    }
  };

  return (
    <div className="relative group">
      {renderCharacter()}
      <style>{`
        @keyframes walk {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        .animate-walk { animation: walk 0.2s infinite; }
      `}</style>
    </div>
  );
};

const Tile: React.FC<{ type: TileType }> = ({ type }) => {
  switch (type) {
    case 'TREE':
      return (
        <div className="w-full h-full relative bg-emerald-800/10 flex items-center justify-center">
          <div className="absolute bottom-1 w-8 h-4 bg-black/10 rounded-full blur-[2px]"></div>
          <div className="relative flex flex-col items-center scale-110">
            <div className="w-7 h-7 bg-emerald-900 rounded-full border-2 border-slate-900 -mb-4 z-30 shadow-inner"></div>
            <div className="w-9 h-9 bg-emerald-800 rounded-full border-2 border-slate-900 -mb-5 z-20 shadow-md"></div>
            <div className="w-11 h-11 bg-emerald-700 rounded-full border-2 border-slate-900 z-10"></div>
            <div className="w-4 h-6 bg-amber-900 border-x-2 border-slate-900 -mt-2"></div>
          </div>
        </div>
      );
    case 'GYM_WALL':
      return <div className="w-full h-full bg-indigo-600 border-x-2 border-slate-900 relative"><div className="absolute -top-1 left-[-2px] right-[-2px] h-3 bg-yellow-500 border-2 border-slate-900 z-10 rounded-t-sm"></div></div>;
    case 'ARENA':
      return <div className="w-full h-full bg-slate-600 border border-slate-700 relative"><div className="absolute inset-2 border-2 border-dashed border-white/20"></div></div>;
    case 'GRASS':
      return (
        <div className="w-full h-full bg-[#5da050] relative overflow-hidden">
          <div className="absolute inset-0 grid grid-cols-2 gap-2 p-1 opacity-40">
            <div className="text-[10px] text-emerald-900 font-black">v</div>
            <div className="text-[10px] text-emerald-900 font-black mt-2">v</div>
          </div>
        </div>
      );
    case 'DIRT':
      return <div className="w-full h-full bg-[#d2b48c] border border-[#c2a47c]/30"></div>;
    case 'PATH':
      return <div className="w-full h-full bg-[#94a3b8] border border-slate-500/10 relative shadow-inner"><div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/asfalt-dark.png')]"></div></div>;
    case 'WATER':
      return <div className="w-full h-full bg-[#38bdf8] animate-pulse border border-sky-600/20"></div>;
    case 'DOOR':
      return <div className="w-full h-full bg-slate-300 border-x-4 border-slate-900 flex items-center justify-center"><div className="w-8 h-10 bg-amber-900 border-4 border-slate-900 rounded-t-lg shadow-inner"></div></div>;
    case 'CENTER_WALL':
      return <div className="w-full h-full bg-rose-500 border-x-2 border-slate-900"></div>;
    case 'SHOP_WALL':
      return <div className="w-full h-full bg-blue-500 border-x-2 border-slate-900"></div>;
    case 'FLOOR':
      return <div className="w-full h-full bg-slate-200 border border-slate-300"></div>;
    case 'WALL':
      return <div className="w-full h-full bg-slate-800 border-2 border-slate-900"></div>;
    default:
      return <div className="w-full h-full bg-gray-300"></div>;
  }
};

export const WorldMap: React.FC<WorldMapProps> = ({ map, player, isMoving }) => {
  const scrollX = (player.position.x * TILE_SIZE) - (VIEWPORT_WIDTH / 2) + (TILE_SIZE / 2);
  const scrollY = (player.position.y * TILE_SIZE) - (VIEWPORT_HEIGHT / 2) + (TILE_SIZE / 2);

  return (
    <div className="relative w-full h-full bg-[#111] overflow-hidden">
      <div 
        className="absolute flex flex-col transition-transform duration-200 ease-linear"
        style={{ 
          transform: `translate(${-scrollX}px, ${-scrollY}px)`,
          width: map.width * TILE_SIZE,
          height: map.height * TILE_SIZE
        }}
      >
        {map.tiles.map((row, y) => (
          <div key={y} className="flex">
            {row.map((type, x) => (
              <div key={x} style={{ width: TILE_SIZE, height: TILE_SIZE }}>
                <Tile type={type} />
              </div>
            ))}
          </div>
        ))}

        {map.npcs.map(npc => (
          <div 
            key={npc.id}
            className="absolute flex items-center justify-center pointer-events-none"
            style={{ 
              left: npc.position.x * TILE_SIZE, 
              top: npc.position.y * TILE_SIZE, 
              width: TILE_SIZE, 
              height: TILE_SIZE 
            }}
          >
            <div className="absolute bottom-1 w-6 h-2 bg-black/30 rounded-full blur-[2px]"></div>
            <div className="z-20">
              <PixelCharacter 
                type={npc.type} 
                direction={npc.direction}
              />
            </div>
            <div className="absolute -top-8 bg-white border-2 border-slate-900 px-2 py-0.5 rounded shadow-[2px_2px_0px_rgba(0,0,0,1)] z-30">
              <span className="text-[6px] font-black uppercase text-slate-900 tracking-tighter leading-none block whitespace-nowrap">{npc.name}</span>
            </div>
          </div>
        ))}

        <div 
          className="absolute transition-all duration-200 ease-linear z-30 flex items-center justify-center"
          style={{
            left: player.position.x * TILE_SIZE,
            top: player.position.y * TILE_SIZE,
            width: TILE_SIZE,
            height: TILE_SIZE,
          }}
        >
          <div className="absolute bottom-1 w-6 h-2 bg-black/40 rounded-full blur-[2px]"></div>
          <PixelCharacter type="PLAYER" direction={player.direction} isMoving={isMoving} />
        </div>
      </div>

      {/* Mini HUD de Localização */}
      <div className="absolute top-6 left-6 bg-slate-900 border-4 border-white px-4 py-2 shadow-[8px_8px_0px_rgba(0,0,0,0.5)] z-50 rounded-sm">
        <p className="text-[10px] font-black uppercase text-white tracking-widest italic">{map.name}</p>
      </div>

      <div className="absolute bottom-6 left-6 bg-slate-900/80 border-2 border-white/20 p-2 rounded-lg backdrop-blur-sm z-50">
        <div className="flex gap-2 items-center">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <p className="text-[8px] font-bold text-white uppercase tracking-tighter">Explorando • x{player.position.x} y{player.position.y}</p>
        </div>
      </div>
    </div>
  );
};
