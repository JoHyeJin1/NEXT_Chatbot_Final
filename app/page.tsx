// app/page.tsx
'use client';

import { useChat } from 'ai/react';
import { useRef, useEffect } from 'react';

export default function VillainChatRoom() {
  // useChat 훅이 /api/chat 라우트와 자동으로 통신하며 메시지 상태를 관리합니다.
  const { messages, input, handleInputChange, handleSubmit, isLoading } = useChat({
    api: '/api/chat',
    initialMessages: [
      {
        id: 'welcome',
        role: 'system',
        content: '💀 웰컴 투 헬 프로젝트! 올해 성공률 0%에 도전하는 악마의 팀플 시뮬레이터입니다. 지금 기획 중인 프로젝트 주제와 기술 스택을 입력해 빌런들을 깨워보세요.',
      },
    ],
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // 새 메시지가 오면 자동으로 스크롤을 맨 아래로 내립니다.
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      {/* 상단 헤더 */}
      <header className="bg-gray-800 border-b border-gray-700 p-4 shadow-md">
        <h1 className="text-xl font-bold text-red-400 flex items-center gap-2">
          😈 빌런 마스터 (Villain Master) <span className="text-xs bg-red-900 text-red-200 px-2 py-0.5 rounded-full font-mono">STG-1</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">Next.js + Supabase RAG + Tool Calling으로 구동되는 지옥의 팀플 룸</p>
      </header>

      {/* 채팅 메시지 영역 */}
      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          // 시스템/게임마스터 메시지 스타일
          if (m.role === 'system') {
            return (
              <div key={m.id} className="bg-gray-800 border-l-4 border-red-500 p-3 rounded-r-lg max-w-3xl mx-auto my-2 text-sm text-gray-300">
                {m.content}
              </div>
            );
          }

          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-xl rounded-lg px-4 py-2.5 text-sm shadow-sm ${
                isUser 
                  ? 'bg-blue-600 text-white rounded-br-none' 
                  : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'
              }`}>
                {/* 유저명 표시 */}
                <div className="text-xs font-bold mb-1 opacity-75">
                  {isUser ? '나 (PM)' : '👾 빌런 연합'}
                </div>
                {/* 대사 출력 */}
                <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              </div>
            </div>
          );
        })}
        <div ref={chatEndRef} />
      </main>

      {/* 하단 입력 폼 */}
      <footer className="bg-gray-800 p-4 border-t border-gray-700">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={handleInputChange}
            placeholder={isLoading ? "빌런들이 타이핑 중입니다..." : "빌런들을 설득할 메시지를 입력하세요..."}
            disabled={isLoading}
            className="flex-1 bg-gray-700 text-white placeholder-gray-400 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
          >
            전송
          </button>
        </form>
      </footer>
    </div>
  );
}