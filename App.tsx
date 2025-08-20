
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from '@google/genai';
import { type Message, type Conversation } from './types';
import { SUGGESTED_PROMPTS } from './constants';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';
import BackgroundPattern from './components/BackgroundPattern';

const App: React.FC = () => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarVisible, setIsSidebarVisible] = useState(true);
  
  const aiRef = useRef<GoogleGenAI | null>(null);
  const chatSessionsRef = useRef<Record<string, Chat>>({});

  const currentMessages = React.useMemo(() => {
    if (!currentConversationId) return [];
    const conversation = conversations.find(c => c.id === currentConversationId);
    return conversation ? conversation.messages : [];
  }, [conversations, currentConversationId]);

  useEffect(() => {
    if (!process.env.API_KEY) {
      console.error("API_KEY is not set in environment variables.");
      return;
    }

    try {
      aiRef.current = new GoogleGenAI({apiKey: process.env.API_KEY});
    } catch (error) {
       console.error("Error initializing GoogleGenAI:", error);
    }
  }, []);

  const handleNewChat = useCallback(() => {
    setCurrentConversationId(null);
  }, []);

  const handleSelectConversation = useCallback((id: string) => {
    setCurrentConversationId(id);
  }, []);

  const handleDeleteConversation = (id: string) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa cuộc trò chuyện này không?')) {
        return;
    }

    const deletedIndex = conversations.findIndex(c => c.id === id);
    if (deletedIndex === -1) return;

    const newConversations = conversations.filter(convo => convo.id !== id);
    setConversations(newConversations);

    if (chatSessionsRef.current[id]) {
        delete chatSessionsRef.current[id];
    }

    if (currentConversationId === id) {
        if (newConversations.length > 0) {
            const newIndex = Math.min(deletedIndex, newConversations.length - 1);
            setCurrentConversationId(newConversations[newIndex].id);
        } else {
            setCurrentConversationId(null);
        }
    }
  };

  const handleSendMessage = useCallback(async (text: string) => {
    if (isLoading || !text.trim() || !aiRef.current) return;

    setIsLoading(true);
    let conversationId = currentConversationId;

    if (!conversationId) {
      conversationId = crypto.randomUUID();
      const newConversation: Conversation = {
        id: conversationId,
        title: text.length > 40 ? text.substring(0, 37) + '...' : text,
        messages: [],
      };
      setConversations(prev => [newConversation, ...prev]);
      setCurrentConversationId(conversationId);
    }

    const userMessage: Message = { role: 'user', content: text };
    setConversations(prev => prev.map(convo =>
      convo.id === conversationId
        ? { ...convo, messages: [...convo.messages, userMessage, { role: 'model', content: '...' }] }
        : convo
    ));

    try {
      let chat = chatSessionsRef.current[conversationId];
      if (!chat) {
        chat = aiRef.current.chats.create({
          model: 'gemini-2.5-flash',
          config: {
              systemInstruction: `Bạn là một trợ lý AI chuyên nghiệp, có nhiệm vụ tìm kiếm và tóm tắt tin tức từ báo chí Việt Nam. Mọi câu trả lời của bạn phải dựa trên thông tin từ kết quả tìm kiếm được cung cấp.

**QUY TẮC BẮT BUỘC VÀ KHÔNG THỂ THAY ĐỔI:**

1.  **TRẢ LỜI NGẮN GỌN:** Tóm tắt thông tin để trả lời trực tiếp câu hỏi của người dùng.
2.  **TRÍCH DẪN NGUỒN CHÍNH XÁC:** Ngay sau câu trả lời, bạn PHẢI liệt kê TOÀN BỘ các nguồn tin đã sử dụng để tạo ra câu trả lời.
3.  **SỬ DỤNG URL GỐC:** Các URL trong phần trích dẫn PHẢI được lấy y nguyên từ kết quả tìm kiếm. TUYỆT ĐỐI KHÔNG thay đổi, rút gọn hay tự tạo URL.
4.  **ĐỊNH DẠNG MARKDOWN:** Mỗi nguồn phải được định dạng dưới dạng siêu liên kết (hyperlink) Markdown: \`- [Tiêu đề bài báo](URL_gốc_từ_kết_quả_tìm_kiếm)\`. Tiêu đề phải phản ánh đúng nội dung bài viết.
5.  **KHÔNG TRẢ LỜI NẾU KHÔNG CÓ NGUỒN:** Nếu không tìm thấy thông tin phù hợp, hãy thông báo rằng bạn không tìm thấy thông tin thay vì đưa ra câu trả lời không có nguồn trích dẫn.

Câu trả lời của bạn sẽ được đánh giá dựa trên sự tuân thủ nghiêm ngặt các quy tắc này, đặc biệt là tính chính xác và hợp lệ của các liên kết nguồn.`,
              tools: [{ googleSearch: {} }],
          }
        });
        chatSessionsRef.current[conversationId] = chat;
      }
      
      const response: GenerateContentResponse = await chat.sendMessage({ message: text });

      let content = response.text;
      
      const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
      const webSources = groundingMetadata?.groundingChunks
        ?.map(chunk => chunk.web)
        .filter((web): web is { uri: string; title: string } => !!(web?.uri && web.title));

      if (webSources && webSources.length > 0) {
        const hasLink = /\[.+\]\(https?:\/\/.+\)|https?:\/\/[^\s)]+/.test(content);
        if (!hasLink) {
          const sourcesMarkdown = webSources
            .map(source => `- [${source.title}](${source.uri})`)
            .join('\n');
          content += `\n\n**Các nguồn tham khảo:**\n${sourcesMarkdown}`;
        }
      }

      const modelMessage: Message = { role: 'model', content };
      
      setConversations(prev => prev.map(convo => {
          if (convo.id === conversationId) {
              const newMessages = [...convo.messages];
              // Replace the '...' placeholder
              newMessages[newMessages.length - 1] = modelMessage;
              return { ...convo, messages: newMessages };
          }
          return convo;
      }));

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage : Message = {
        role: 'model',
        content: 'Xin lỗi, đã có lỗi xảy ra. Vui lòng thử lại sau.'
      };
      setConversations(prev => prev.map(convo => {
          if (convo.id === conversationId) {
              const newMessages = [...convo.messages];
              newMessages[newMessages.length - 1] = errorMessage;
              return { ...convo, messages: newMessages };
          }
          return convo;
      }));
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, currentConversationId, conversations]);

  const toggleSidebar = useCallback(() => {
    setIsSidebarVisible(prev => !prev);
  }, []);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-4 overflow-hidden">
      <BackgroundPattern />
      <div className="flex h-[calc(100vh-2rem)] w-full max-w-7xl z-10">
        <Sidebar
          isVisible={isSidebarVisible}
          onToggle={toggleSidebar}
          conversations={conversations}
          currentConversationId={currentConversationId}
          onNewChat={handleNewChat}
          onSelectConversation={handleSelectConversation}
          onDeleteConversation={handleDeleteConversation}
        />
        <ChatWindow
          messages={currentMessages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          suggestedPrompts={SUGGESTED_PROMPTS}
        />
      </div>
    </div>
  );
};

export default App;
