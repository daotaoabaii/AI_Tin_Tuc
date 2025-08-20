import React from 'react';
import { EmptyChatIcon } from './icons/EmptyChatIcon';
import { HideSidebarIcon } from './icons/HideSidebarIcon';
import { ShowSidebarIcon } from './icons/ShowSidebarIcon';
import { NewChatIcon } from './icons/NewChatIcon';
import { TrashIcon } from './icons/TrashIcon';
import { type Conversation } from '../types';

interface SidebarProps {
  isVisible: boolean;
  onToggle: () => void;
  conversations: Conversation[];
  currentConversationId: string | null;
  onNewChat: () => void;
  onSelectConversation: (id: string) => void;
  onDeleteConversation: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isVisible, onToggle, conversations, currentConversationId, onNewChat, onSelectConversation, onDeleteConversation }) => {
  return (
    <aside className={`bg-white/90 backdrop-blur-sm rounded-l-2xl shadow-lg flex flex-col transition-all duration-300 ease-in-out ${isVisible ? 'w-1/4 max-w-xs p-6' : 'w-20 p-4 items-center'}`}>
      <div className={`w-full flex items-center mb-6 ${isVisible ? 'justify-between' : 'justify-center'}`}>
        {isVisible && <h1 className="text-xl font-bold text-gray-700">Lịch sử Chat</h1>}
        <div className="flex items-center gap-2">
          {isVisible && (
            <button
              onClick={onNewChat}
              className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-lg hover:bg-gray-100"
              aria-label="Trò chuyện mới"
            >
              <NewChatIcon className="w-6 h-6" />
            </button>
          )}
          <button
            onClick={onToggle}
            className="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-lg hover:bg-gray-100"
            aria-label={isVisible ? 'Ẩn thanh bên' : 'Hiện thanh bên'}
          >
            {isVisible ? <HideSidebarIcon className="w-6 h-6" /> : <ShowSidebarIcon className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {isVisible && (
        <div className="flex-grow flex flex-col -mr-4 pr-2 overflow-y-auto scrollbar-thin">
          {conversations.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center text-gray-500">
              <EmptyChatIcon className="w-24 h-24 mb-4 text-gray-300" />
              <h2 className="text-lg font-bold text-gray-700">Chưa có lịch sử chat</h2>
              <p className="text-sm">Bắt đầu trò chuyện để xem ở đây.</p>
            </div>
          ) : (
             <nav className="flex flex-col gap-2">
                {conversations.map((convo) => (
                    <div key={convo.id} className="group relative">
                      <button 
                          onClick={() => onSelectConversation(convo.id)}
                          className={`w-full text-left text-sm font-medium p-3 pr-8 rounded-lg truncate transition-colors ${
                              currentConversationId === convo.id 
                              ? 'bg-indigo-100 text-indigo-800'
                              : 'text-gray-600 hover:bg-gray-100'
                          }`}
                      >
                          {convo.title}
                      </button>
                      <button
                          onClick={(e) => {
                              e.stopPropagation();
                              onDeleteConversation(convo.id);
                          }}
                          className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                          aria-label={`Xóa cuộc trò chuyện "${convo.title}"`}
                      >
                          <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                ))}
             </nav>
          )}
        </div>
      )}
      
      {!isVisible && <div className="flex-grow"></div>}

      <div className="mt-auto text-center text-xs text-gray-400 pt-4">
        <p>{isVisible ? 'Powered by Gemini' : 'Gemini'}</p>
      </div>
    </aside>
  );
};

export default Sidebar;