import React, { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled }) => {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [text]);

  return (
    <div className="bg-[#f0f2f5] px-4 py-2 flex items-end gap-2 sticky bottom-0 z-20">
      {/* Attach Button (Visual Only) */}
      <button className="mb-2 p-1 text-[#54656f] hover:text-gray-600 transition">
        <span className="material-icons text-2xl transform rotate-45">attach_file</span>
      </button>

      {/* Input Area */}
      <div className="flex-1 bg-white rounded-2xl px-4 py-2 shadow-sm flex items-center mb-1">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message"
          disabled={disabled}
          rows={1}
          className="w-full resize-none outline-none text-[#111b21] max-h-[120px] bg-transparent py-1"
          style={{ height: 'auto' }}
        />
      </div>

      {/* Send / Mic Button */}
      <button 
        onClick={() => handleSubmit()}
        disabled={disabled || !text.trim()}
        className={`mb-1 p-3 rounded-full flex items-center justify-center transition ${
          text.trim() 
            ? 'bg-[#008069] text-white hover:bg-[#006d59] shadow-md' 
            : 'text-[#54656f] hover:bg-black/5'
        }`}
      >
        <span className="material-icons">
          {text.trim() ? 'send' : 'mic'}
        </span>
      </button>
    </div>
  );
};
