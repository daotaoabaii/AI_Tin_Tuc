import React, { useState, useRef, useEffect } from 'react';
import { type Message } from '../types';
import MessageBubble from './MessageBubble';
import SuggestionCard from './SuggestionCard';
import { SendIcon } from './icons/SendIcon';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  suggestedPrompts: string[];
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onSendMessage, suggestedPrompts }) => {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages]);

  const handleSend = () => {
    if (inputValue.trim()) {
      onSendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleSuggestionClick = (prompt: string) => {
    onSendMessage(prompt);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <main className="flex-1 flex flex-col bg-white/60 backdrop-blur-sm rounded-r-2xl shadow-lg">
      <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="bg-white/80 rounded-2xl p-6 shadow-md mb-8 max-w-xl">
              <h2 className="text-2xl font-bold text-gray-800 mb-2">TÔI LÀ TRỢ LÝ AI TÌM KIẾM THÔNG TIN TRÊN CÁC TRANG WEBSITE BÁO CHÍ TẠI VIỆT NAM</h2>
              <p className="text-gray-600">Tôi có thể giúp được gì cho bạn?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
              {suggestedPrompts.map((prompt, index) => (
                <SuggestionCard key={index} text={prompt} onClick={() => handleSuggestionClick(prompt)} />
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, index) => <MessageBubble key={index} message={msg} />)
        )}
        <div ref={messagesEndRef} />
      </div>
      <div className="p-4 border-t border-gray-200/50">
        <div className="relative bg-white rounded-xl shadow-sm">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Đặt câu hỏi tại đây..."
            rows={1}
            className="w-full bg-transparent p-4 pr-16 text-gray-700 focus:outline-none resize-none"
          />
          <button
            onClick={handleSend}
            disabled={isLoading || !inputValue.trim()}
            aria-label="Gửi"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed rounded-full flex items-center justify-center transition-colors"
          >
            <SendIcon className="w-5 h-5 text-gray-600" />
          </button>
        </div>
      </div>
    </main>
  );
};

export default ChatWindow;