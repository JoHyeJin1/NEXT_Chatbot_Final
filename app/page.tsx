// app/page.tsx
'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { FormEvent, useEffect, useRef, useState } from 'react';

export default function VillainChatRoom() {
  const [input, setInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({
      api: '/api/chat',
    }),
    messages: [
      {
        id: 'welcome',
        role: 'system',
        parts: [
          {
            type: 'text',
            text: '💀 웰컴 투 헬 프로젝트! 올해 성공률 0%에 도전하는 악마의 팀플 시뮬레이터입니다. 지금 기획 중인 프로젝트 주제와 기술 스택을 입력해 빌런들을 깨워보세요.',
          },
        ],
      },
    ],
  });

  const isLoading = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!input.trim() || isLoading) return;

    sendMessage({
      text: input,
    });

    setInput('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900 text-gray-100 font-sans">
      <header className="bg-gray-800 border-b border-gray-700 p-4 shadow-md">
        <h1 className="text-xl font-bold text-red-400 flex items-center gap-2">
          😈 빌런 마스터 (Villain Master)
          <span className="text-xs bg-red-900 text-red-200 px-2 py-0.5 rounded-full font-mono">
            STG-1
          </span>
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          Next.js + Supabase RAG + Tool Calling으로 구동되는 지옥의 팀플 룸
        </p>
      </header>

      <main className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m) => {
          const text = m.parts
            ?.filter((part) => part.type === 'text')
            .map((part) => part.text)
            .join('');

          if (m.role === 'system') {
            return (
              <div
                key={m.id}
                className="bg-gray-800 border-l-4 border-red-500 p-3 rounded-r-lg max-w-3xl mx-auto my-2 text-sm text-gray-300"
              >
                {text}
              </div>
            );
          }

          const isUser = m.role === 'user';

          return (
            <div
              key={m.id}
              className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xl rounded-lg px-4 py-2.5 text-sm shadow-sm ${
                  isUser
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-gray-800 text-gray-200 rounded-bl-none border border-gray-700'
                }`}
              >
                <div className="text-xs font-bold mb-1 opacity-75">
                  {isUser ? '나 (PM)' : '👾 빌런 연합'}
                </div>

                <p className="whitespace-pre-wrap leading-relaxed">{text}</p>
              </div>
            </div>
          );
        })}

        {isLoading && (
          <div className="flex justify-start">
            <div className="max-w-xl rounded-lg px-4 py-2.5 text-sm bg-gray-800 text-gray-400 rounded-bl-none border border-gray-700">
              👾 빌런들이 타이핑 중입니다...
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-950 border border-red-700 text-red-200 p-3 rounded-lg max-w-3xl mx-auto text-sm">
            오류가 발생했습니다. API 라우트 또는 패키지 버전을 확인해주세요.
          </div>
        )}

        <div ref={chatEndRef} />
      </main>

      <footer className="bg-gray-800 p-4 border-t border-gray-700">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isLoading
                ? '빌런들이 타이핑 중입니다...'
                : '빌런들을 설득할 메시지를 입력하세요...'
            }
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