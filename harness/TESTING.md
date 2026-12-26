# MediGuide Test Guide

## 목적

이 문서는 MediGuide MVP의 테스트 환경 설치, 자동 테스트 실행, 수동 테스트 절차를 정리한다.

## 설치

Node.js와 Python이 필요하다.

```powershell
npm install
npx playwright install chromium
```

## 자동 테스트 명령

```powershell
npm run check
npm run validate:content
npm run test:unit
npm run test:all
```

Windows 개발 환경에서는 `npm run test:e2e` 또는 `npm run test:all` 안에서 Playwright 프로세스가 종료되지 않는 경우가 있다. E2E는 아래 직접 명령을 권장한다.

```powershell
npx.cmd playwright test --workers=1 --reporter=line
```

`npm run test:all`은 정적 검증, 콘텐츠 검증, 단위 테스트까지만 실행한다.

## 테스트 구성

```text
scripts/check-project.js
- UTF-8 BOM 없음 확인
- .html, .css, .js, .json 소스 파일 500줄 이하 확인

scripts/validate-content.js
- category 존재 확인
- 카테고리별 quiz JSON 확인
- 문제 스키마 확인
- 문제별 통계 JSON 확인
- 카테고리별 2D/3D anatomy JSON 확인

tests/unit
- scoring 로직
- aggregate insight 로직

tests/e2e
- landing
- dashboard
- quiz
- 2D anatomy
- 3D anatomy
- accessibility smoke test
```

## 수동 테스트 필수 가이드

자동 테스트를 통과해도 아래는 반드시 사람이 확인해야 한다.

### 1. 랜딩 반응형

확인 URL:

```text
http://127.0.0.1:5173/index.html
```

확인 항목:

- PC 상단 메뉴가 깨지지 않는지
- 모바일 폭에서 브랜드, 언어 선택, 버튼이 겹치지 않는지
- `Mobile Dashboard` 링크가 앱 화면으로 이동하는지
- 언어를 Korean/Japanese/Spanish/German으로 바꿨을 때 긴 문구가 버튼 밖으로 넘치지 않는지

### 2. 앱 dashboard

확인 URL:

```text
http://127.0.0.1:5173/pages/dashboard.html
```

확인 항목:

- 모바일에서는 상단 navigation처럼 보이는지
- 태블릿/PC에서는 좌측 sidebar가 자연스러운지
- 카테고리 카드가 모두 보이는지
- 하단 광고 샘플이 콘텐츠를 가리지 않는지

### 3. 퀴즈

확인 URL:

```text
http://127.0.0.1:5173/pages/quiz.html?id=cardiovascular
http://127.0.0.1:5173/pages/quiz.html?id=respiratory
http://127.0.0.1:5173/pages/quiz.html?id=urinary
```

확인 항목:

- 카테고리별 다른 문제가 로드되는지
- 정답/오답 색상이 명확한지
- rationale과 aggregate insight가 이해 가능한지
- 2문제 후 전면 광고 샘플이 너무 방해되지 않는지
- 결과 화면에서 통계 문구가 어색하지 않은지

### 4. 2D anatomy

확인 URL:

```text
http://127.0.0.1:5173/pages/anatomy-2d.html?id=cardiovascular
http://127.0.0.1:5173/pages/anatomy-2d.html?id=respiratory
http://127.0.0.1:5173/pages/anatomy-2d.html?id=urinary
```

확인 항목:

- SVG 도식이 모바일에서 잘 보이는지
- 라벨 버튼을 누르면 marker가 바뀌는지
- hint가 학습에 도움이 되는지
- 마커 터치 영역이 너무 작지 않은지

### 5. 3D prototype

확인 URL:

```text
http://127.0.0.1:5173/pages/anatomy-3d.html?id=cardiovascular
http://127.0.0.1:5173/pages/anatomy-3d.html?id=respiratory
http://127.0.0.1:5173/pages/anatomy-3d.html?id=urinary
```

확인 항목:

- 3D-style object가 화면에서 잘 보이는지
- 자동 회전이 과하지 않은지
- 라벨 선택 시 설명이 잘 바뀌는지
- 저사양 모바일에서 움직임이 버벅이지 않는지

### 6. localStorage

확인 항목:

- 브라우저 storage를 초기화한 뒤 앱이 깨지지 않는지
- 퀴즈 완료 후 dashboard progress가 갱신되는지
- 언어 선택이 새로고침 후 유지되는지

## 실제 안드로이드 테스트

PC와 폰이 같은 Wi-Fi에 있어야 한다.

```powershell
python -m http.server 5173 --bind 0.0.0.0
```

PC의 IPv4 주소를 확인한다.

```powershell
ipconfig
```

폰에서 접속한다.

```text
http://PC_IP:5173/index.html
http://PC_IP:5173/pages/dashboard.html
```

Windows 방화벽에서 Python 허용이 필요할 수 있다.
