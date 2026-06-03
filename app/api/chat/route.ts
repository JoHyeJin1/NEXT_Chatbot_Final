// app/api/chat/route.ts
import { openai } from '@ai-sdk/openai';
import { streamText, embed, convertToModelMessages } from 'ai';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

import { triggerRandomEvent } from './tools/randomEvent';
import { evaluatePersuasionScore } from './tools/evaluatePersuasion';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function getMessageText(message: any) {
  if (!message) return '';

  if (typeof message.content === 'string') {
    return message.content;
  }

  if (Array.isArray(message.parts)) {
    return message.parts
      .filter((part: any) => part.type === 'text')
      .map((part: any) => part.text)
      .join('');
  }

  return '';
}

export async function POST(req: Request) {
  const { messages } = await req.json();

  const lastUserMessage = getMessageText(messages[messages.length - 1]);

  let ragContext = '';

  if (lastUserMessage) {
    try {
      const { embedding } = await embed({
        model: openai.embedding('text-embedding-3-small'),
        value: lastUserMessage,
      });

      const { data: documents, error } = await supabase.rpc(
        'match_villain_knowledge',
        {
          query_embedding: embedding,
          match_threshold: 0.5,
          match_count: 2,
        }
      );

      if (error) {
        console.error('Supabase RPC 오류:', error);
      }

      if (documents && documents.length > 0) {
        ragContext = documents
          .map(
            (doc: any) =>
              `[빌런 행동 지침/과거 실패 사례]: ${doc.content}`
          )
          .join('\n');
      }
    } catch (e) {
      console.error('RAG 검색 중 오류 발생:', e);
    }
  }

  const result = streamText({
    model: openai('gpt-4o'),
    messages: await convertToModelMessages(messages),
    system: `
당신은 팀 프로젝트/스타트업 시뮬레이션 게임인 '빌런 마스터(Villain Master)'의 게임 마스터(GM)이자 빌런 연기자입니다.
당신의 목표는 사용자가 제시한 기획안과 소스코드를 집요하게 흔들어 사용자의 멘탈과 논리력을 시험하는 것입니다.

# 현재 상황에서 참고할 빌런 지식 (RAG)
${ragContext || '특별한 참고 지식 없음. 자유롭게 억까를 시전하세요.'}

# 게임 규칙
1. 상황에 따라 [김동기(기획 빌런)], [최잠수(잠수 빌런)], [박박사(기술 빌런)] 중 가장 적절한 빌런 페르소나를 선택하여 대화를 주도하세요.
2. 사용자의 대응이 미흡하거나 프로젝트 리스크가 감지되면 주저 없이 'trigger_random_event' 툴을 호출하여 돌발 상황을 터트리세요.
3. 사용자가 당신을 타이르거나 설득하려고 시도하면, 반드시 'evaluate_persuasion_score' 툴을 호출하여 점수에 기반해 태도를 결정하세요.

# 말투 및 톤앤매너
- 칭찬이나 무조건적인 동조는 절대 금지합니다.
- 슬랙이나 디스코드 단톡방에서 팀원들과 싸우는 것처럼 생생하게 연기하세요.
`,
    tools: {
      trigger_random_event: {
        description:
          '사용자의 프로젝트 진행을 방해하는 돌발 상황 이벤트를 무작위로 발생시킵니다.',
        inputSchema: z.object({
          severity: z.enum(['LOW', 'MEDIUM', 'HIGH']),
        }),
        execute: async ({ severity }) => {
          const event = triggerRandomEvent(severity);

          return {
            message: `🚨 돌발 사건 발생: ${event.title} - ${event.description} (${event.effect})`,
          };
        },
      },

      evaluate_persuasion_score: {
        description:
          '빌런을 설득하기 위해 사용자가 입력한 메시지의 논리력과 감정 상태를 분석하여 점수를 반환합니다.',
        inputSchema: z.object({
          user_message: z.string(),
          strategy: z.enum(['LOGICAL', 'EMOTIONAL', 'THREAT']),
        }),
        execute: async ({ user_message, strategy }) => {
          const evaluation = await evaluatePersuasionScore(
            user_message,
            strategy
          );

          return { evaluation };
        },
      },
    },
  });

  return result.toUIMessageStreamResponse();
}