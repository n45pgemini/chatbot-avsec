import React from 'react';
import { UserProfile } from '../types';

interface HeaderProps {
  user?: UserProfile;
}

export const Header: React.FC<HeaderProps> = ({ user }) => {
  return (
    <div className="bg-[#008069] text-white flex items-center justify-between px-2 py-2 shadow-md z-20 sticky top-0 md:px-4 md:py-3">
      <div className="flex items-center gap-2 md:gap-3 overflow-hidden">
        {/* Back Button (Mobile) */}
        <button className="md:hidden p-1 rounded-full active:bg-white/10">
          <span className="material-icons text-2xl">arrow_back</span>
        </button>
        
        {/* Profile Pic - Using a logo or bot avatar */}
        <div className="relative flex-shrink-0 cursor-pointer">
          <img 
            src="https://cdn-icons-png.flaticon.com/512/924/924915.png" 
            alt="Bot" 
            className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-white/20 bg-white p-0.5"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-center overflow-hidden cursor-pointer">
          <h1 className="font-semibold text-[16px] md:text-base leading-tight truncate">AVSEC BWX Support</h1>
          <span className="text-[11px] md:text-xs text-white/90 truncate flex items-center gap-1">
             <span className="w-2 h-2 rounded-full bg-green-300 inline-block animate-pulse"></span>
             System Online
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 md:gap-5 text-white pr-1">
        <button className="p-1 rounded-full active:bg-white/10 md:hover:bg-white/10 transition">
          <span className="material-icons text-[22px] md:text-xl">search</span>
        </button>
        <button className="p-1 rounded-full active:bg-white/10 md:hover:bg-white/10 transition">
          <span className="material-icons text-[22px] md:text-xl">more_vert</span>
        </button>
      </div>
    </div>
  );
};
