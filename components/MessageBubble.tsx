import React from 'react';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div className={`flex w-full mb-1 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`relative max-w-[85%] md:max-w-[65%] px-3 py-1.5 rounded-lg shadow-sm text-[14.2px] leading-[19px] break-words whitespace-pre-wrap ${
          isUser 
            ? 'bg-[#d9fdd3] rounded-tr-none' 
            : 'bg-white rounded-tl-none'
        }`}
      >
        {/* Tail SVG */}
        <span className={`absolute top-0 ${isUser ? '-right-[8px]' : '-left-[8px]'} w-[8px] h-[13px]`}>
          <svg viewBox="0 0 8 13" height="13" width="8" preserveAspectRatio="none" className={isUser ? "fill-[#d9fdd3]" : "fill-white"}>
            <path d={isUser ? "M5.188 1H0v11.193l6.467-8.625C7.526 2.156 6.958 1 5.188 1z" : "M2.188 1H8v11.193l-6.467-8.625C0.474 2.156 1.042 1 2.812 1z"}></path>
          </svg>
        </span>

        <div className="text-[#111b21]">
          {message.text}
        </div>

        <div className="flex items-center justify-end gap-1 mt-1 select-none">
          <span className="text-[11px] text-[#667781] min-w-fit">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
          </span>
          {isUser && (
            <span className="material-icons text-[15px] text-[#53bdeb]">
              done_all
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
