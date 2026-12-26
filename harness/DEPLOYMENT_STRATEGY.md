# MediGuide Deployment Strategy

## 결론

MediGuide는 초기에는 GitHub Pages로 무료 MVP를 배포하고, 사용성이 확인되면 Supabase를 붙이는 하이브리드 구조로 확장할 수 있다.

권장 방향:

```text
MVP:
  GitHub Pages only
  무료 콘텐츠
  localStorage

Growth:
  GitHub Pages + Supabase
  로그인
  학습 기록 동기화
  좋아요/신고/제출

Monetization:
  GitHub Pages + Supabase + private storage + 결제 검증
  유료 콘텐츠 접근 제한
```

## 현재 GitHub Pages 배포 범위

현재 `.github/workflows/pages.yml`은 저장소 루트 전체를 배포하는 구조다.

```yaml
- name: Upload static site
  uses: actions/upload-pages-artifact@v3
  with:
    path: .
```

즉, 현재 설정은 다음을 의미한다.

```text
배포 대상: 저장소 루트 전체
```

현재는 빠른 MVP 확인에는 가능하지만, 장기적으로는 권장하지 않는다.

## 현재 방식의 문제

`path: .`로 배포하면 아래 파일과 폴더까지 배포 artifact에 포함될 수 있다.

```text
README.md
PLAN.md
MARKETING.md
DEVLOG.md
docs/
scripts/
tests/
.github/
```

정적 파일이라 직접 실행되지는 않더라도, 공개 배포물에 개발 문서와 내부 구조가 섞이는 것은 좋지 않다.

특히 아래 항목은 절대 배포에 포함하면 안 된다.

```text
.env
.env.local
private keys
purchase secrets
Supabase service role key
Apple/Google 결제 검증 secret
content/premium/
assets/premium/
```

## 권장 배포 구조

장기적으로는 `public/` 폴더만 GitHub Pages에 배포한다.

```text
MediGuide/
  public/
    index.html
    pages/
      dashboard.html
      quiz.html
      category.html
      anatomy-2d.html
      anatomy-3d.html
      terms.html
      privacy.html
      licenses.html
      sources.html
    assets/
      anatomy/
      icons/
      thumbnails/
    content/
      catalog.json
      categories.json
      packs/
      anatomy/

  src/
  docs/
  scripts/
  tests/
  README.md
  PLAN.md
  MARKETING.md
  DEVLOG.md
  STORAGE_STRATEGY.md
  PROJECT_STRUCTURE.md
  ANATOMY_STRUCTURE.md
  DEPLOYMENT_STRATEGY.md
```

GitHub Actions는 아래처럼 바꾼다.

```yaml
with:
  path: public
```

## Git에 올리는 것과 배포하는 것의 차이

Git 저장소에는 전체 프로젝트를 올릴 수 있다.

Git에 포함 가능:

```text
src/
docs/
scripts/
tests/
public/
README.md
PLAN.md
MARKETING.md
```

하지만 GitHub Pages 배포 대상은 `public/`으로 제한한다.

배포에 포함할 것:

```text
public/index.html
public/pages/
public/assets/
public/content/catalog.json
public/content/categories.json
public/content/packs/free-*.json
public/content/anatomy/free-*/
```

배포에서 제외할 것:

```text
src/
docs/
scripts/
tests/
.github/
content/premium/
assets/premium/
private config
secret files
```

## GitHub Pages + Supabase 하이브리드 구조

가능하다. 오히려 이 프로젝트에 적합한 구조다.

역할 분리:

```text
GitHub Pages:
  정적 앱 UI
  무료 콘텐츠
  무료 SVG/3D 샘플
  Terms/Privacy/Licenses/Sources
  광고 영역

Supabase:
  로그인
  학습 기록 동기화
  좋아요
  신고
  사용자 제출
  유료 권한
  유료 콘텐츠 접근 제어
```

## Phase 1: GitHub Pages only

목표:

- 빠른 MVP 출시
- 무료 콘텐츠 검증
- localStorage 기반 학습 기록
- 사용자 반응 확인

구성:

```text
GitHub Pages
  public/index.html
  public/pages/dashboard.html
  public/content/free packs
  public/assets/free SVG/3D samples

Browser
  localStorage
```

이 단계에서는 유료 콘텐츠를 제공하지 않는다.

## Phase 2: GitHub Pages + Supabase Auth/DB

도입 조건:

- 재방문 사용자가 생김
- 여러 기기 동기화 요구가 생김
- 오답 복습 사용률이 높음
- 좋아요/신고/제출 기능이 필요해짐

구성:

```text
GitHub Pages
  정적 앱 UI

Supabase Auth
  사용자 로그인

Supabase DB
  profiles
  study_progress
  likes
  reports
  submissions
```

Flow:

```text
사용자 로그인
-> localStorage progress 확인
-> Supabase progress 확인
-> 최신 데이터 기준 merge
-> 이후 localStorage와 Supabase에 동시 저장
```

## Phase 3: 유료 콘텐츠 접근 제한

유료 콘텐츠 원문은 GitHub Pages에 올리지 않는다.

구성:

```text
Supabase Storage 또는 private CDN
  premium-packs/
  premium-assets/

Supabase DB
  entitlements
  purchase_receipts
  content_packs

Serverless Functions
  Apple receipt validation
  Google purchase token validation
  premium content access check
```

유료 콘텐츠 요청 Flow:

```text
앱에서 premium pack 요청
-> 사용자 로그인 확인
-> Supabase entitlement 확인
-> 권한 있으면 signed URL 또는 API response 제공
-> 권한 없으면 잠금 UI와 결제 안내 표시
```

## Phase 4: 앱스토어 결제

네이티브 앱이나 WebView 앱에서 디지털 콘텐츠를 판매하면 Apple/Google 인앱결제 정책을 따라야 한다.

Flow:

```text
사용자 결제
-> Apple/Google purchase token 발급
-> 앱이 token을 backend function으로 전송
-> backend가 Apple/Google 서버에 검증
-> 검증 성공 시 entitlements 저장
-> 앱이 premium content 접근
```

주의:

- 결제 secret은 클라이언트에 넣지 않는다.
- 결제 검증은 반드시 서버에서 한다.
- public GitHub Pages에는 유료 원문을 올리지 않는다.
- 구매 복원 기능이 필요하다.
- 구독이면 만료/갱신 상태를 반영해야 한다.

## 무료/유료 콘텐츠 배치

### Free

GitHub Pages에 배포 가능:

```text
public/content/packs/abbreviations-basic.json
public/content/packs/basic-nursing-basic.json
public/content/packs/cardiovascular-basic.json
public/assets/anatomy/cardiovascular/2d/heart-basic.svg
public/assets/anatomy/cardiovascular/3d/heart-basic-procedural.json
```

### Premium Preview

GitHub Pages에 배포 가능:

```text
public/content/premium-preview/reproductive-preview.json
public/assets/anatomy/reproductive/preview/reproductive-locked.svg
```

### Premium Original

GitHub Pages에 배포 금지:

```text
content/premium/reproductive-basic.json
assets/premium/reproductive/*.svg
assets/premium/3d/*.glb
```

Premium original은 Supabase Storage 또는 private CDN으로 이동한다.

## 광고 배포 전략

MVP는 무료로 제공하고 광고만 붙이는 방향이 적합하다.

초기에는 실제 광고 SDK를 바로 넣기보다 광고 slot 위치만 설계한다.

광고 후보 위치:

- 대시보드 하단
- 퀴즈 결과 화면
- 카테고리 목록 하단
- 2D/3D 샘플 하단

피해야 할 위치:

- 문제 보기 사이
- 정답 버튼 바로 근처
- 학습 중인 이미지 위
- 의료 면책 문구보다 눈에 띄는 위치

## 보안 원칙

- GitHub Pages에는 secret을 절대 배포하지 않는다.
- Supabase anon key는 공개 가능하지만 RLS 정책이 반드시 필요하다.
- Supabase service role key는 절대 클라이언트에 넣지 않는다.
- 유료 콘텐츠 URL은 고정 public URL로 노출하지 않는다.
- signed URL은 만료 시간을 짧게 둔다.
- 사용자 제출 콘텐츠는 자동 배포하지 않는다.
- SVG는 sanitize 후 public assets에 반영한다.

## 최종 권장 전략

```text
1. MVP:
   GitHub Pages + public/free content + localStorage

2. 사용성 검증:
   광고 slot + 이벤트 기록 + 피드백 수집

3. 성장:
   Supabase Auth/DB로 학습 기록 동기화

4. 수익화:
   Supabase entitlement + private storage + 결제 검증

5. 앱스토어:
   Apple/Google IAP + backend validation
```

이 구조는 GitHub Pages의 빠른 배포 장점과 Supabase의 사용자/권한/데이터 관리 장점을 함께 활용하는 하이브리드 방식이다.

