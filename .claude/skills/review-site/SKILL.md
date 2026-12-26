---
name: review-site
description: 웹 화면을 캡처해 항목별로 승인·수정·보류를 답할 수 있는 리뷰 사이트를 만들고, 저장된 답변을 읽어 반영한다. "리뷰 사이트", "화면 보여줘", "수정사항 정리", "리뷰 답변 반영"을 요청할 때 사용.
---

# 리뷰 사이트

## 만들기
1. `review/items.json`에 사용자가 결정할 항목을 쓴다. 한 항목은 한 가지 결정만 묻는다.
   - `id`(바꾸지 않음), `title`, `question`, `recommend`(권장안과 이유)
   - `route`(예: `#/process`), 선택: `mobile: true`, `highlight`(강조할 CSS 선택자), `actions`(캡처 전 조작: `["click", 선택자]`, `["fill", 선택자, 값]`, `["press", 키]`)
   - 이미 정해졌거나 스스로 고칠 수 있는 결함은 넣지 않고 먼저 고친다.
2. `npm run build` 후 `npm run review`를 백그라운드로 실행한다. 캡처가 끝나면 http://localhost:4187 가 열린다. 다시 찍지 않고 서버만 열려면 `npm run review -- --serve`, 찍기만 하려면 `-- --capture`.
3. 만든 캡처 이미지를 직접 열어 보고, 질문과 그림이 맞는지 확인한 뒤 주소를 알려 준다.

## 답변 반영
1. `review/answers.json`을 읽는다. 값은 `approve`, `change`, `hold`이고 `comment`에 의견이 있다. 파일이 없으면 사용자가 붙여 넣은 답변을 쓴다.
2. `change`만 구현한다. 기능이 바뀌면 `docs/02_기능정의서_테스트케이스.md`와 테스트를 먼저 고친다. `hold`와 무응답은 건드리지 않고 남은 항목으로 알린다.
3. `npm run check`를 통과시키고 다시 캡처한 뒤, 항목 번호별로 무엇을 바꿨는지 보고한다. 답변이 끝난 항목은 `items.json`에서 뺀다.
