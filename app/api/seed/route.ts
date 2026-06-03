// app/api/seed/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { openai } from '@ai-sdk/openai';
import { embed } from 'ai';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY! // 쓰기 권한을 위해 Service Role Key 사용
);

// 빌런 챗봇이 참고할 매운맛 데이터셋
const DUMMY_KNOWLEDGE = [
  {
    content: "김동기 페르소나: 개발 진척도가 80% 이상 완료되었을 때, 최신 트렌드 기능(예: AI 추천 챗봇, 숏폼 피드)을 추가하자고 강력히 주장하며 일정을 파괴함. '이거 요즘 핫한데 금방 짜잖아요'가 주특기 기획 양식.",
    metadata: { persona: "김동기", type: "기획억까" }
  },
  {
    content: "박박사 페르소나: 간단한 로그인 기능을 구현할 때도 '확장성과 트래픽 분산'을 핑계로 마이크로서비스 아키텍처(MSA)나 무거운 오픈소스 인프라 도입을 고집하며 팀원들의 사기를 꺾고 개발 속도를 지연시킴.",
    metadata: { persona: "박박사", type: "기술부채" }
  },
  {
    content: "최잠수 페르소나: 중요한 마감 직전(GitHub PR 마감 1시간 전)에 꼭 카톡으로 '과제/집안일 때문에 오늘 참여가 어렵다'는 메시지만 남기고 슬랙과 전화를 모두 차단한 채 증발함.",
    metadata: { persona: "최잠수", type: "탈주" }
  }
];

export async function GET() {
  try {
    for (const item of DUMMY_KNOWLEDGE) {
      // 1. OpenAI 모델을 사용해 텍스트를 1536차원 벡터로 임베딩
      const { embedding } = await embed({
        model: openai.embedding('text-embedding-3-small'),
        value: item.content,
      });

      // 2. Supabase pgvector 테이블에 삽입
      const { error } = await supabase.from('villain_knowledge').insert({
        content: item.content,
        metadata: item.metadata,
        embedding: embedding
      });

      if (error) throw error;
    }

    return NextResponse.json({ success: true, message: "빌런 지식 베이스 충전 완료! 😈" });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}