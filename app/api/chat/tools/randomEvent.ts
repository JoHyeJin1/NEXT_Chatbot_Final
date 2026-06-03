// app/api/chat/tools/randomEvent.ts

interface Event {
  id: string;
  title: string;
  description: string;
  effect: string;
}

const eventPool: Record<'LOW' | 'MEDIUM' | 'HIGH', Event[]> = {
  LOW: [
    { id: 'l1', title: '사소한 오타', description: '김동기님이 레포지토리에 오타가 가득한 커밋을 푸시했습니다.', effect: '빌런 화 수치 +5' },
    { id: 'l2', title: '회의 지각', description: '최잠수님이 회의 시작 5분 전에 배가 아프다며 30분 늦겠다고 합니다.', effect: '남은 턴 수 감소 없음' }
  ],
  MEDIUM: [
    { id: 'm1', title: '오버 엔지니어링', description: '박박사님이 로그인 기능에 갑자기 Kafka를 도입해야 한다며 아키텍처를 뒤엎자고 합니다.', effect: '개발 마감 기한 1일 감소' },
    { id: 'm2', title: '기획 리턴', description: '김동기님이 인스타 릴스에서 본 기능이 대박이라며 메인 페이지 디자인을 바꾸자고 징징댑니다.', effect: '사용자 멘탈 -10' }
  ],
  HIGH: [
    { id: 'h1', title: '코드 잠수', description: '최잠수님이 작성하던 API 파트 코드를 안 올린 채 연락이 두절되었습니다. 마감이 코앞입니다.', effect: '개발 마감 기한 2일 감소 & 연락두절 상태 진입' },
    { id: 'h2', title: '서버 폭파', description: '박박사님이 AWS 설정을 건드리다 프리티어 한도를 초과해 계정이 잠겼습니다.', effect: '인프라 비용 리스크 발생' }
  ]
};

export function triggerRandomEvent(severity: 'LOW' | 'MEDIUM' | 'HIGH'): Event {
  const list = eventPool[severity];
  const randomIndex = Math.floor(Math.random() * list.length);
  const selectedEvent = list[randomIndex];

  // TODO: 실제 프로젝트에서는 여기서 Prisma 등을 이용해 데이터베이스(DB)의 게임 세션 상태를 업데이트합니다.
  // 예: await db.gameSession.update({ data: { deadline: deadline - 1 } })

  return selectedEvent;
}