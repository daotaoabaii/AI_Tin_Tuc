
import React from 'react';
import { type Message } from '../types';
import { BotIcon } from './icons/BotIcon';
import { UserIcon } from './icons/UserIcon';

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isModel = message.role === 'model';
  
  const bubbleClasses = isModel
    ? 'bg-white/80'
    : 'bg-indigo-100/80';
  
  const containerClasses = isModel
    ? 'justify-start'
    : 'justify-end';

  const formatContent = (content: string) => {
    const formatted = content
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-indigo-600 hover:underline font-medium">$1</a>')
        .replace(/\n/g, '<br />');
    return { __html: formatted };
  };

  return (
    <div className={`flex items-start gap-3 ${containerClasses}`}>
       {isModel && <BotIcon className="w-8 h-8 flex-shrink-0 text-indigo-500 mt-1" />}
       <div className={`rounded-xl px-4 py-3 max-w-2xl shadow-sm ${bubbleClasses}`}>
        {message.content === '...' ? (
            <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0s'}}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
            </div>
        ) : (
            <div 
              className="text-gray-800 text-base leading-relaxed" 
              dangerouslySetInnerHTML={formatContent(message.content)} 
            />
        )}
      </div>
       {!isModel && <UserIcon className="w-8 h-8 flex-shrink-0 text-gray-500 mt-1" />}
    </div>
  );
};

export default MessageBubble;
