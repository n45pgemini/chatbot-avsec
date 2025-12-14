import React, { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { ChatInput } from './components/ChatInput';
import { MessageBubble } from './components/MessageBubble';
import { Message, UserProfile } from './types';
import { sendMessageStream, initializeChat } from './services/geminiService';
import { db } from './services/firebaseMock';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialization
  useEffect(() => {
    initializeChat();
    
    // Subscribe to "Firebase" data
    const unsubscribe = db.subscribeToUser((user) => {
      setUserProfile(user);
    });

    // Welcome message tailored for AVSEC App
    setTimeout(() => {
      setMessages([
        {
          id: 'welcome',
          role: 'model',
          text: 'Selamat datang di AVSEC BWX App Assistant. ✈️\n\nSaya terhubung dengan database operasional. Silakan tanya:\n\n🔍 *Cari Barang Bawaan*\n"Apakah gunting boleh masuk kabin?"\n\n📄 *Cari SOP*\n"SOP penanganan senjata api"\n\n🌦️ *Info Lain*\n"Cuaca BWX" atau "Cek saldo saya"',
          timestamp: new Date(),
        }
      ]);
    }, 500);

    return () => unsubscribe();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      timestamp: new Date(),
      status: 'sent'
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const aiMessageId = (Date.now() + 1).toString();
      const initialAiMessage: Message = {
        id: aiMessageId,
        role: 'model',
        text: '',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, initialAiMessage]);

      let fullText = '';
      const stream = sendMessageStream(text);

      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => {
          const newMessages = [...prev];
          const lastIndex = newMessages.findIndex(m => m.id === aiMessageId);
          if (lastIndex !== -1) {
            newMessages[lastIndex] = {
              ...newMessages[lastIndex],
              text: fullText
            };
          }
          return newMessages;
        });
      }
    } catch (error) {
      console.error("Failed to generate response", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex justify-center bg-[#d1d7db] overflow-hidden font-sans">
      {/* Container: Responsive Handling */}
      <div className="w-full h-full md:max-w-[1600px] md:h-[95vh] md:my-auto md:bg-white md:shadow-lg md:flex overflow-hidden">
        
        {/* Sidebar: Shows User Profile & Chats (Hidden on Mobile) */}
        <div className="hidden md:flex flex-col w-[35%] lg:w-[420px] border-r border-[#e9edef] bg-white">
          {/* Sidebar Header: User's Own Profile */}
          <div className="bg-[#f0f2f5] h-16 flex items-center justify-between px-4 border-b border-[#e9edef]">
            <div className="flex items-center gap-3 cursor-pointer" title="My Profile">
               <img src={userProfile?.avatar || "https://picsum.photos/100/100"} alt="Me" className="w-10 h-10 rounded-full" />
               <div className="flex flex-col">
                  <span className="font-semibold text-sm text-[#111b21]">{userProfile?.name || 'Loading...'}</span>
                  <span className="text-xs text-[#54656f] truncate max-w-[120px]">{userProfile?.status}</span>
               </div>
            </div>
             <div className="flex gap-5 text-[#54656f]">
                <span className="material-icons cursor-pointer text-xl">donut_large</span>
                <span className="material-icons cursor-pointer text-xl">chat</span>
                <span className="material-icons cursor-pointer text-xl">more_vert</span>
             </div>
          </div>
          
          {/* Search Bar */}
          <div className="p-2 border-b border-[#e9edef] bg-white">
             <div className="bg-[#f0f2f5] rounded-lg h-9 flex items-center px-3 gap-3">
               <span className="material-icons text-[#54656f] text-sm">search</span>
               <input placeholder="Cari personel atau chat" className="bg-transparent text-sm w-full outline-none placeholder:text-[#54656f]" />
             </div>
          </div>

          {/* Chat List */}
          <div className="overflow-y-auto flex-1 bg-white">
             {/* The Bot Chat */}
             <div className="flex items-center gap-3 p-3 bg-[#f0f2f5] border-l-4 border-[#008069] cursor-pointer hover:bg-[#f5f6f6] transition group">
                <div className="relative">
                    <img src="https://cdn-icons-png.flaticon.com/512/924/924915.png" alt="Gemini" className="w-12 h-12 rounded-full p-1 bg-gray-200" />
                </div>
                <div className="flex-1 border-b border-[#e9edef] pb-3 justify-center flex flex-col group-hover:border-b-0">
                   <div className="flex justify-between items-baseline">
                      <h3 className="text-[#111b21] font-normal text-[17px]">AVSEC BWX Support</h3>
                      <span className="text-xs text-[#111b21]">Now</span>
                   </div>
                   <p className="text-[#54656f] text-sm truncate pr-2">
                     {messages.length > 0 ? messages[messages.length - 1].text : 'Ready for duty...'}
                   </p>
                </div>
             </div>
             
             {/* Info Section about features */}
             <div className="p-4 bg-blue-50 m-2 rounded text-sm text-blue-900 border border-blue-100">
                <p className="font-bold mb-1">🛫 Info Personel</p>
                <ul className="list-disc ml-4 mt-1 space-y-1 text-xs">
                   <li>Officer: <b>{userProfile?.name}</b></li>
                   <li>Status: <b>{userProfile?.status}</b></li>
                   <li>Tunjangan: <b>IDR {userProfile?.balance.toLocaleString()}</b></li>
                </ul>
                <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="font-bold mb-1 text-xs">📚 Database Link</p>
                    <p className="text-xs">✅ Prohibited Items (Loaded)</p>
                    <p className="text-xs">✅ SOP Documents (Loaded)</p>
                </div>
             </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col relative bg-[#efeae2]">
          <Header user={userProfile || undefined} />
          
          <div className="absolute inset-0 z-0 wa-bg pointer-events-none"></div>

          <div className="flex-1 overflow-y-auto p-4 md:px-16 md:py-8 z-10 relative custom-scrollbar flex flex-col">
             <div className="flex justify-center mb-6">
               <div className="bg-[#ffecd1] text-[#54656f] text-[12.5px] px-3 py-1.5 rounded-lg shadow-sm text-center max-w-[90%]">
                 <span className="material-icons text-[10px] align-middle mr-1">lock</span>
                 Komunikasi ini terenkripsi dan terhubung ke server AVSEC BWX.
               </div>
             </div>

             {messages.map((msg) => (
               <MessageBubble key={msg.id} message={msg} />
             ))}
             
             <div ref={messagesEndRef} />
          </div>

          <ChatInput onSend={handleSendMessage} disabled={isLoading && !messages.length} />
        </div>
      </div>
    </div>
  );
};

export default App;
