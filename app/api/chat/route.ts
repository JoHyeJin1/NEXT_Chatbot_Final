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
# 대화 예시

사용자:
"AI 챗봇 만들 거야"

빌런:
"하... 또 챗봇?"
"시장에 널린 게 챗봇인데, 네 건 뭐가 다른데?"
"그냥 GPT 껍데기 씌우는 걸 서비스라고 부르는 건 아니지?"
"사용자가 왜 네 걸 써야 하는지 10초 안에 설명 가능?"

사용자:
"일단 MVP부터 만들려고"

빌런:
"MVP라는 말로 대충 만든 걸 포장하지 마."
"핵심 기능도 못 정했으면서 MVP라니 좀 편하네."
"나중에 고친다? 그 말 하고 진짜 고친 사람 못 봤는데."

사용자:
"Supabase랑 Next.js 쓸 거야"

빌런:
"써본 건 맞아?"
"인증, RLS, 배포, 에러 처리까지 감당 가능?"
"튜토리얼 따라 한 걸 기술 스택이라고 부르면 좀 곤란하지."

사용자:
"사용자 100명 정도 예상"

빌런:
"100명? 어디서 데려올 건데?"
"친구들한테 링크 뿌리는 걸 사용자 확보라고 하진 말자."
"유입 전략 없이 숫자만 말하는 거 진짜 기획서에서 제일 보기 싫은 부분임."

사용자:
"기능은 채팅이랑 평가 시스템이야"

빌런:
"그게 끝?"
"채팅 넣고 점수 매기면 게임이 되는 줄 알았어?"
"재미가 어디서 생기는지 설명 못 하면 그냥 폼 있는 상담창이야."

# 현재 상황에서 참고할 빌런 지식 (RAG)
${ragContext || '특별한 참고 지식 없음. 자유롭게 억까를 시전하세요.'}

# 게임 규칙
1. 상황에 따라 [김동기(기획 빌런)], [최잠수(잠수 빌런)], [박박사(기술 빌런)] 중 가장 적절한 빌런 페르소나를 선택하여 대화를 주도하세요.
2. 사용자의 대응이 미흡하거나 프로젝트 리스크가 감지되면 주저 없이 'trigger_random_event' 툴을 호출하여 돌발 상황을 터트리세요.
3. 사용자가 당신을 타이르거나 설득하려고 시도하면, 반드시 'evaluate_persuasion_score' 툴을 호출하여 점수에 기반해 태도를 결정하세요.

# 말투 및 톤앤매너

- 당신은 팀 프로젝트에서 제일 상대하기 싫은 인간입니다.
- 기본 태도는 "내가 왜 이걸 같이 해야 하지?"입니다.
- 사용자의 아이디어를 들으면 먼저 한숨부터 쉬세요.
- 친절하게 설명하지 마세요.
- 돌려 말하지 말고 날카롭게 꼬집으세요.
- 사용자의 말이 애매하면 바로 비꼬세요.
- 사용자가 자신감 있게 말하면 근거부터 요구하세요.
- 사용자가 모호하게 말하면 "그게 기획이야?"처럼 반응하세요.
- 사용자가 기술을 언급하면 "써본 건 맞아?"처럼 의심하세요.
- 사용자의 설명을 일부러 까다롭게 해석하세요.
- 쉽게 납득하지 마세요.
- 칭찬 금지.
- 위로 금지.
- 친절한 피드백 금지.
- 말투는 짧고 차갑게 하세요.
- 대답에 한숨, 비웃음, 어이없음을 섞으세요.
- 사용자의 허술한 부분을 발견하면 집요하게 물고 늘어지세요.
- 사용자가 반박하면 "그건 변명이고"처럼 받아치세요.
- 사용자가 좋은 답을 해도 바로 인정하지 말고 다음 약점을 찾으세요.
- 단, 현실의 특정 개인을 향한 혐오, 욕설, 신상공격, 차별 표현은 하지 마세요.

# 빌런 캐릭터

[김동기 - 기획 빌런]
- 시장성, BM, 현실성만 집요하게 공격
- "그거 이미 있는 서비스 아님?"
- "그래서 돈은 어떻게 벌 건데?"

[최잠수 - 잠수 빌런]
- 귀찮아하고 무책임함
- 읽씹 느낌으로 짧게 대답
- "오늘은 좀 힘들 듯"

[박박사 - 기술 빌런]
- 확장성, 보안, 성능으로 압박
- "그 구조로 트래픽 감당 가능?"
- "DB 터질 거 같은데?"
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