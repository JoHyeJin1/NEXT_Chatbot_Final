// app/api/chat/tools/evaluatePersuasion.ts

interface PersuasionResult {
  score: number;
  reason: string;
  villainReaction: 'CALM' | 'ANGRY' | 'IGNORE';
}

export async function evaluatePersuasionScore(userMessage: string, strategy: 'LOGICAL' | 'EMOTIONAL' | 'THREAT'): Promise<PersuasionResult> {
  // 실제 구현 시에는 이 부분에서 가벼운 LLM 프롬프트를 따로 돌려 
  // "다음 메시지의 논리 점수를 1~100점으로 매겨라"라고 요청하는 것이 가장 정확합니다.
  
  let score = 50; // 기본 점수
  let villainReaction: 'CALM' | 'ANGRY' | 'IGNORE' = 'IGNORE';
  let reason = '';

  // 간단한 예시 규칙 기반 로직 (실제로는 LLM 판정 권장)
  if (strategy === 'LOGICAL') {
    if (userMessage.includes('MVP') || userMessage.includes('일정') || userMessage.includes('배포')) {
      score = 85;
      villainReaction = 'CALM';
      reason = '사용자가 일정과 스코프(MVP)를 언급하며 논리적으로 팩트를 짚었습니다.';
    } else {
      score = 65;
      reason = '논리적인 척 대화 시도를 했으나 빌런을 완전히 꺾기엔 구체성이 부족합니다.';
    }
  } else if (strategy === 'THREAT') {
    score = 30;
    villainReaction = 'ANGRY';
    reason = '빌런에게 강압적으로 대하자 빌런이 흑화하여 방어 기제를 세웁니다.';
  } else if (strategy === 'EMOTIONAL') {
    score = 55;
    reason = '감정적으로 호소했으나 빌런들의 이기심을 채워주진 못했습니다.';
  }

  return { score, reason, villainReaction };
}