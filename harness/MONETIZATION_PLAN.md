# MediGuide Monetization Development Plan

## 목적

이 문서는 MediGuide의 유료화 개발 계획을 정리한다. MVP는 무료로 출시하고 광고 기반으로 반응을 확인한 뒤, Supabase 기반 계정/권한/결제 검증 구조를 추가해 유료 콘텐츠를 제공한다.

## 기본 전략

```text
Phase 1:
  무료 MVP
  GitHub Pages
  localStorage
  광고 slot만 설계

Phase 2:
  광고 기반 무료 앱
  실제 광고 적용
  사용자 반응 측정

Phase 3:
  Supabase 로그인/동기화
  사용자 계정
  학습 기록 동기화

Phase 4:
  유료 콘텐츠
  결제 검증
  entitlement 기반 접근 제한

Phase 5:
  앱스토어 인앱결제
  Apple/Google 영수증 검증
```

## Phase 1: 무료 MVP

### 목표

- 사용자 진입 장벽 제거
- 학습 기능 검증
- 2D/3D 샘플 반응 확인
- 유료화 전 콘텐츠 가치 검증

### 포함 기능

- 무료 텍스트 퀴즈
- 무료 오답 복습
- 무료 localStorage 진행률
- 무료 2D SVG 심장 샘플
- 무료 3D 심장 샘플
- 하단 면책/AI 고지 footer
- Terms/Privacy/Licenses/Sources 페이지 계획

### 제외 기능

- 로그인
- 결제
- 유료 콘텐츠 원문
- Supabase
- 사용자 제출
- 좋아요/신고
- 서버 동기화

## Phase 2: 광고 기반 무료 앱

### 목표

무료 앱으로 유지하면서 최소 수익화 가능성을 확인한다.

### 광고 위치

권장:

- 대시보드 하단
- 퀴즈 결과 화면
- 카테고리 목록 하단
- 2D/3D 샘플 화면 하단

피해야 할 위치:

- 문제 보기 사이
- 정답 버튼 바로 근처
- 2D SVG 이미지 위
- 3D canvas 위
- 의료 면책 문구보다 눈에 띄는 위치

### 광고 적용 순서

1. 광고 slot UI만 먼저 만든다.
2. 트래픽과 재방문을 확인한다.
3. 광고 네트워크 정책을 검토한다.
4. 실제 광고 스크립트 또는 SDK를 적용한다.
5. 학습 경험을 방해하지 않는지 확인한다.

### 광고 관련 주의

- 의료/건강 콘텐츠와 충돌하는 광고 카테고리를 제한해야 한다.
- 민감한 건강 광고, 허위 치료 광고, 성인 광고는 차단한다.
- 어린 사용자 가능성을 고려해 광고 적합성을 관리한다.
- 개인정보/쿠키/동의 정책을 Privacy에 반영한다.

## Phase 3: Supabase 로그인/동기화

### 도입 조건

- 재방문 사용자가 생김
- 오답 복습 사용률이 높음
- 여러 기기 동기화 요구가 생김
- 유료 콘텐츠 구매 의사가 확인됨
- 좋아요/신고/사용자 제출 기능이 필요해짐

### 기능

- Supabase Auth
- 사용자 프로필
- 학습 기록 동기화
- 오답 목록 동기화
- 카테고리별 정답률
- 2D/3D 약점 라벨 동기화
- localStorage 데이터 마이그레이션

### 마이그레이션 Flow

```text
사용자 로그인
-> localStorage progress 확인
-> Supabase progress 확인
-> 서버 기록 없음: localStorage 업로드
-> 서버 기록 있음: updatedAt 기준 merge
-> 이후 localStorage + Supabase 동시 저장
```

### Supabase 테이블

```text
profiles
study_progress
question_likes
question_reports
submissions
```

## Phase 4: 유료 콘텐츠 접근 제한

### 유료화 원칙

- 유료 콘텐츠 원문은 public GitHub Pages에 올리지 않는다.
- GitHub Pages에는 유료 콘텐츠의 목록, 설명, 미리보기만 둔다.
- 실제 유료 JSON/SVG/3D 리소스는 private storage에 둔다.
- 접근 권한은 Supabase entitlement로 확인한다.

### 유료 콘텐츠 후보

- 고급 장기 구조
- 생식기계
- 심화 3D 라벨링
- 시험 모드
- 카테고리별 약점 분석
- 고급 문제팩
- 장기 학습 리포트

### 무료/유료 구분 예시

```json
{
  "id": "reproductive-basic",
  "title": {
    "en": "Reproductive System",
    "ko": "생식기계"
  },
  "tier": "premium",
  "preview": true,
  "sampleItems": 3,
  "requiresAuth": true
}
```

### Entitlement 테이블

```text
entitlements
- user_id
- pack_id
- source
- status
- starts_at
- expires_at
- created_at
- updated_at
```

### Content Pack 테이블

```text
content_packs
- id
- tier
- title
- category
- storage_path
- active
- created_at
- updated_at
```

### 접근 Flow

```text
사용자가 premium 콘텐츠 클릭
-> 로그인 여부 확인
-> entitlement 확인
-> 권한 없음: 잠금 UI와 결제 안내 표시
-> 권한 있음: signed URL 또는 API로 콘텐츠 제공
-> 콘텐츠 로드 후 학습 시작
```

## Phase 5: 앱스토어 인앱결제

### 필요 이유

Android/iOS 앱에서 디지털 콘텐츠를 판매하는 경우 Apple/Google 인앱결제 정책을 따라야 할 가능성이 높다.

### 결제 검증 Flow

```text
사용자 결제
-> Apple/Google purchase token 발급
-> 앱이 token을 backend function으로 전송
-> backend가 Apple/Google 서버에 검증
-> 검증 성공 시 entitlements 저장
-> 앱이 premium content 접근
```

### 서버리스 함수

```text
validateAppleReceipt
validateGooglePurchase
grantEntitlement
revokeEntitlement
restorePurchases
```

### Purchase Receipt 테이블

```text
purchase_receipts
- user_id
- platform
- product_id
- transaction_id
- purchase_token
- original_transaction_id
- verified_at
- expires_at
- status
```

### 주의사항

- 결제 secret은 클라이언트에 넣지 않는다.
- 결제 검증은 반드시 서버에서 한다.
- 구매 복원 기능이 필요하다.
- 구독이면 만료/갱신/환불 상태를 반영해야 한다.
- 외부 결제 링크는 앱스토어 정책 위반이 될 수 있다.

## GitHub Pages와 유료화의 경계

### GitHub Pages에 둘 수 있는 것

```text
무료 앱 UI
무료 문제팩
무료 SVG/3D 샘플
프리미엄 목록
프리미엄 미리보기
잠금 UI
광고 영역
Terms/Privacy/Licenses/Sources
```

### GitHub Pages에 두면 안 되는 것

```text
유료 문제팩 원문
유료 SVG 리소스
유료 3D 모델
결제 secret
Supabase service role key
Apple/Google 결제 검증 secret
사용자별 권한 데이터
```

## 생식기계 유료 카테고리 정책

생식기계는 MVP 무료 범위에서 제외하고 유료 고급 카테고리로 둔다.

정책:

- 단순 교육용 도식만 사용
- 성적 콘텐츠 제외
- 사실적 누드 제외
- 노골적인 이미지 제외
- 의학/해부학 학습 목적 명시
- AI-assisted 여부와 검수 상태 표시
- 앱스토어 콘텐츠 등급 검토 필요

## 성공 지표

무료 MVP에서 확인할 지표:

- 방문자 수
- 퀴즈 시작률
- 퀴즈 완료율
- 오답 복습 클릭률
- 2D 샘플 클릭률
- 3D 샘플 클릭률
- premium 잠금 카드 클릭률
- 재방문율

광고 적용 후 확인할 지표:

- 광고 노출 수
- 광고 클릭률
- 광고 후 이탈률
- 퀴즈 완료율 변화
- 재방문율 변화

유료화 전환 전 확인할 지표:

- premium 관심 클릭률
- 이메일 대기자 등록률
- 특정 카테고리 요청 빈도
- 생식기계/고급 3D 콘텐츠 수요

## 최종 결론

MediGuide는 MVP에서 유료화를 넣지 않는다.

초기에는 무료 앱으로 출시하고 광고 slot만 설계한다. 사용자가 실제로 학습하고 재방문하는지 확인한 뒤 Supabase를 도입한다. 유료 콘텐츠는 Supabase Auth, private storage, entitlement, 결제 검증 구조가 준비된 뒤 제공한다.

