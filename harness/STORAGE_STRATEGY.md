# MediGuide Storage Strategy

## 결론

MediGuide는 초기 MVP에서 `localStorage`를 사용해 사용자 반응을 검증하고, 실제 사용성이 확인되면 Supabase로 확장한다.

이 전략은 1주일 MVP 일정에 적합하다. 로그인, DB, 권한, 결제 검증을 처음부터 넣으면 제품 가설 검증보다 인프라 구현 부담이 커진다. 초기에는 로그인 없이 바로 학습하게 만들고, 재방문과 유료 관심도가 확인된 뒤 서버 기반 동기화와 권한 관리를 도입한다.

## Phase 1: localStorage MVP

### 목적

- 로그인 없이 즉시 학습 시작
- 무료 사용자 반응 확인
- 오답 복습 사용 여부 확인
- 2D/3D 샘플 클릭 여부 확인
- 유료 잠금 콘텐츠 관심도 확인

### 저장할 데이터

`localStorage`에 저장해도 되는 데이터:

- 언어 설정
- 최근 카테고리
- 푼 문제 수
- 정답 수
- 정답률 계산용 통계
- 오답 `questionId` 목록
- 카테고리별 통계
- streak
- 마지막 학습일
- 2D/3D 샘플 사용 여부
- 유료 카테고리 클릭 수

예상 key:

```text
mediguide.settings
mediguide.progress
mediguide.events
```

### 데이터 예시

```json
{
  "schemaVersion": 1,
  "userMode": "local",
  "language": "ko",
  "progress": {
    "answeredCount": 42,
    "correctCount": 31,
    "wrongQuestionIds": ["cv-001", "abbr-004"],
    "categoryStats": {
      "cardiovascular": {
        "answered": 20,
        "correct": 14
      }
    },
    "streak": 3,
    "lastStudyDate": "2026-05-13"
  },
  "updatedAt": "2026-05-13T10:30:00Z"
}
```

## localStorage 사용 원칙

### 저장하면 안 되는 것

- 유료 권한
- 결제 상태
- 인증 토큰 장기 저장
- 비밀번호 원문
- 개인정보
- 민감한 의료 정보
- 유료 문제팩 원문

### 예외 처리

앱은 `localStorage`가 없어도 정상 동작해야 한다.

필수 Flow:

```text
앱 시작
-> localStorage 읽기 시도
-> 데이터 없음 또는 JSON 파싱 실패
-> 기본 상태 생성
-> 앱 정상 실행
```

사용자가 브라우저 storage를 삭제하면 아래 데이터는 사라질 수 있다.

- 오답 노트
- 정답률
- streak
- 최근 학습 카테고리
- 즐겨찾기
- 로컬 좋아요
- 개인 설정 언어

이 경우 앱은 초기 상태로 돌아가면 된다.

## Phase 2: Supabase 도입 조건

Supabase는 아래 조건 중 일부가 확인되면 도입한다.

- 재방문 사용자가 생김
- 오답 복습 사용률이 높음
- 여러 기기 동기화 요구가 생김
- 유료 콘텐츠 구매 의사가 확인됨
- 사용자 제출, 좋아요, 신고가 필요해짐
- 장기 학습 기록을 보존해야 함

## Phase 3: Supabase 마이그레이션

사용자가 로그인하면 localStorage 데이터를 Supabase로 옮긴다.

Flow:

```text
사용자 로그인
-> localStorage progress 확인
-> Supabase progress 확인
-> 서버 기록 없음: localStorage를 업로드
-> 서버 기록 있음: updatedAt 기준 merge
-> 이후 localStorage + Supabase 동시 저장
```

### Supabase 저장 대상

- 사용자 프로필
- 학습 진행률
- 오답 목록
- 카테고리별 통계
- 2D/3D 약점 라벨
- streak
- 좋아요
- 신고
- 사용자 제출 문제
- 유료 권한

예상 테이블:

```text
profiles
study_progress
question_likes
question_reports
submissions
entitlements
purchase_receipts
```

## Phase 4: 유료화

유료화는 Supabase 도입 이후 진행한다.

필요 구성:

```text
Supabase Auth
-> 결제 검증
-> entitlements 저장
-> premium content 접근 허용
```

유료 콘텐츠는 public GitHub Pages에 올리지 않는다.

유료 콘텐츠 저장 위치:

```text
Supabase Storage
private CDN
server-controlled API
```

## 전략 요약

```text
MVP:
  localStorage only

검증:
  사용 패턴, 오답 복습, 2D/3D 클릭, 유료 관심도 확인

성장:
  Supabase Auth + DB

유료화:
  Supabase entitlement + private storage + 결제 검증
```

## 최종 판단

초기에는 `localStorage`만 사용하는 것이 비용, 속도, 리스크 균형이 가장 좋다.

지금 바로 Supabase를 붙이는 것보다, localStorage 데이터 구조를 Supabase로 옮기기 쉽게 설계하는 것이 우선이다.

