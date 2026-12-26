# MediGuide 배포 가이드

최종 정리일: 2026-05-18

## 현재 문서 확인 결과

`docs/`에는 광고, Android Studio, Apple App Store 제출 절차를 정리한 문서가 없다.

관련 내용은 `harness/DEPLOYMENT_STRATEGY.md`, `harness/MONETIZATION_PLAN.md`, `harness/MARKETING.md`, `harness/TESTING.md`에 흩어져 있다. 일부 문서는 한글 인코딩이 깨져 있어 운영용 배포 문서로 쓰기 어렵다.

이 문서는 현재 MediGuide 구조를 기준으로 배포 절차를 다시 정리한다.

## 현재 프로젝트 상태

MediGuide는 현재 정적 웹 앱이다.

```text
index.html
pages/
src/
styles/
content/
assets/
.github/workflows/pages.yml
```

현재 GitHub Pages 워크플로는 저장소 루트 전체를 배포한다.

```yaml
with:
  path: .
```

빠른 MVP 확인에는 동작하지만, 장기 운영에는 권장하지 않는다. `docs/`, `tests/`, `scripts/`, 내부 문서가 공개 배포물에 섞일 수 있기 때문이다.

## 권장 배포 단계

권장 순서는 다음과 같다.

```text
1. 웹 MVP 배포
2. 광고 slot 검증
3. PWA 품질 보강
4. Android 앱 패키징 및 Google Play 출시
5. iOS 앱 패키징 및 App Store 출시
6. 실제 광고 SDK 또는 인앱결제 도입
```

현재 단계에서는 웹 MVP와 광고 위치 검증을 먼저 끝내고, Android/iOS는 같은 웹 앱을 WebView 또는 Capacitor 기반 앱으로 감싸는 방식이 현실적이다.

## 배포 전 공통 점검

배포 전에는 아래 명령을 통과시킨다.

```powershell
npm install
npm run check
npm run validate:content
npm run test:unit
```

E2E 테스트는 환경에 따라 별도로 실행한다.

```powershell
npx.cmd playwright test --workers=1 --reporter=line
```

로컬 서버로 수동 확인한다.

```powershell
python -m http.server 5173 --bind 127.0.0.1
```

확인 URL:

```text
http://127.0.0.1:5173/index.html
http://127.0.0.1:5173/pages/dashboard.html
http://127.0.0.1:5173/pages/quiz.html?id=cardiovascular
http://127.0.0.1:5173/pages/anatomy-2d.html?id=cardiovascular
http://127.0.0.1:5173/pages/anatomy-3d.html?id=cardiovascular
```

모바일 실제 기기에서는 같은 Wi-Fi에 연결한 뒤 다음처럼 실행한다.

```powershell
python -m http.server 5173 --bind 0.0.0.0
ipconfig
```

휴대폰 브라우저에서 접속한다.

```text
http://PC_IP:5173/index.html
```

## GitHub Pages 웹 배포

현재 워크플로는 `.github/workflows/pages.yml`에 있다.

```yaml
name: Deploy GitHub Pages

on:
  push:
    branches:
      - master
  workflow_dispatch:
```

GitHub 저장소에서 다음 설정을 확인한다.

```text
Settings > Pages > Build and deployment > Source > GitHub Actions
```

배포 방법:

```powershell
git add .
git commit -m "docs: add deployment guide"
git push
```

`master` 브랜치에 push되면 GitHub Actions가 GitHub Pages로 배포한다.

## GitHub Pages 배포 범위 개선

장기적으로는 배포물과 개발 파일을 분리한다.

권장 구조:

```text
public/
  index.html
  pages/
  assets/
  content/
  styles/
  src/

docs/
tests/
scripts/
harness/
```

그 다음 `.github/workflows/pages.yml`을 다음처럼 바꾼다.

```yaml
- name: Upload static site
  uses: actions/upload-pages-artifact@v3
  with:
    path: public
```

현재 구조에서 바로 `path: public`으로 바꾸면 사이트가 비어 배포될 수 있다. 먼저 정적 배포 파일을 `public/`로 옮기거나 빌드 스크립트를 만든 뒤 변경해야 한다.

## 광고 배포 전략

현재 코드에는 실제 광고 SDK가 아니라 샘플 광고 UI가 있다.

```text
src/ads/ad-controller.js
```

현재 제공되는 광고 형태:

```text
renderBottomAd()
- 하단 배너 샘플 광고

showInterstitialAd()
- 퀴즈 중간 전면 샘플 광고
```

MVP에서는 실제 광고 SDK를 바로 붙이지 말고 다음 순서로 진행한다.

1. 샘플 광고 위치가 학습 흐름을 방해하지 않는지 확인한다.
2. 광고 노출 위치별 이탈률을 확인한다.
3. 개인정보처리방침에 광고, 쿠키, 추적 가능성을 반영한다.
4. 앱 출시 전 AdMob 계정을 만들고 앱을 등록한다.
5. 테스트 광고 단위로 Android/iOS에서 먼저 검증한다.
6. 심사 승인 후 실제 광고 단위로 교체한다.

권장 광고 위치:

```text
대시보드 하단
퀴즈 결과 화면
카테고리 목록 하단
2D/3D 학습 화면 하단
세션 종료 후 전면 광고
```

피해야 할 위치:

```text
문제 보기 사이
정답 버튼 바로 근처
2D 해부 이미지 위
3D canvas 위
의료 면책 문구보다 먼저 보이는 위치
```

의료/교육 앱이므로 광고 카테고리 제한이 중요하다.

차단 또는 제한 검토 대상:

```text
검증되지 않은 치료 광고
민감한 건강 주장 광고
성인 콘텐츠
도박
과도한 다이어트/보충제 광고
사용자를 오인시키는 다운로드 버튼형 광고
```

AdMob을 붙일 때는 Android와 iOS 앱 각각에 앱 ID와 광고 단위를 만든다. Android는 `AndroidManifest.xml`에 AdMob app ID를 넣고 Google Mobile Ads SDK 의존성을 추가한다. iOS는 Xcode 프로젝트에 Google Mobile Ads SDK를 추가하고 `Info.plist`에 필요한 설정을 반영한다.

공식 참고:

```text
https://support.google.com/admob/answer/15948559
https://developers.google.com/admob/android/quick-start
```

## 후원 또는 donation 받는 방법

MediGuide에서 후원을 받을 때는 `donation`, `tip`, `sponsor`, `membership`, `in-app purchase`를 구분해야 한다. 이름은 후원이어도 사용자가 디지털 콘텐츠, 문제팩, 배지, 광고 제거, 추가 기능을 받으면 앱스토어 정책상 결제 또는 인앱결제로 취급될 수 있다.

가장 안전한 MVP 방식:

```text
웹사이트:
  후원 링크 제공 가능
  Ko-fi, GitHub Sponsors, Open Collective, PayPal Donate 등 사용

Android 앱:
  보상 없는 선택적 tip/contribution만 검토
  후원 대가로 디지털 콘텐츠나 기능을 제공하지 않음

iOS 앱:
  보상 없는 선택적 monetary gift만 검토
  후원 대가로 디지털 콘텐츠나 기능을 제공하지 않음
  charity/fundraiser 문구는 비영리 승인 없이는 피함
```

권장하지 않는 방식:

```text
후원하면 premium 문제팩 제공
후원하면 광고 제거
후원하면 특별 배지 제공
후원자 전용 해부학 콘텐츠 제공
앱 안에서 외부 결제 링크로 디지털 콘텐츠 판매
비영리 단체가 아닌데 charity donation처럼 표현
```

이런 방식은 Android에서는 Google Play 결제 정책, iOS에서는 Apple 인앱결제 또는 fundraising 정책 리스크가 생긴다.

## 후원 플랫폼 후보

### GitHub Sponsors

오픈소스 프로젝트로 운영할 계획이면 가장 깔끔하다.

장점:

```text
개발 프로젝트 후원 맥락과 잘 맞음
개인 또는 조직으로 후원 받을 수 있음
후원 tier와 목표 설정 가능
GitHub 저장소와 연결하기 쉬움
```

단점:

```text
오픈소스/개발자 후원 성격이 강함
일반 학습자에게는 익숙하지 않을 수 있음
승인, payout, 세금 정보 설정이 필요함
```

설정 순서:

```text
1. GitHub Sponsors 신청
2. 개인 또는 조직 sponsor profile 설정
3. Stripe Connect 또는 지원되는 payout 방식 설정
4. 후원 tier 작성
5. FUNDING.yml 추가
6. 웹 footer 또는 About 페이지에 sponsor 링크 추가
```

공식 참고:

```text
https://docs.github.com/en/sponsors/receiving-sponsorships-through-github-sponsors
```

### Ko-fi

일회성 후원과 멤버십을 빠르게 열기 좋다.

장점:

```text
설정이 빠름
PayPal 또는 Stripe 연결 가능
일회성 tip, 목표 금액, 멤버십 운영 가능
웹 링크 공유가 쉬움
```

단점:

```text
앱 안에서 멤버십 보상으로 디지털 콘텐츠를 제공하면 스토어 정책 리스크가 생김
국가별 결제/정산 가능 여부를 확인해야 함
```

설정 순서:

```text
1. Ko-fi 계정 생성
2. Payment settings에서 PayPal 또는 Stripe 연결
3. 페이지 설명에 MediGuide 교육 목적과 후원금 사용처 작성
4. Goal을 만들 경우 콘텐츠 제작/서버비/검수비처럼 구체적으로 작성
5. 웹사이트에 "Support MediGuide" 링크 추가
```

공식 참고:

```text
https://help.ko-fi.com/hc/en-us/articles/360014098514-Getting-started-on-Ko-fi
```

### Open Collective

투명한 예산 공개와 공동 프로젝트 운영이 필요하면 적합하다.

장점:

```text
수입과 지출을 공개적으로 관리 가능
커뮤니티/오픈소스 프로젝트에 적합
법인이나 별도 은행 계좌 없이 fiscal host를 통해 시작 가능
```

단점:

```text
개인 앱의 간단한 후원에는 다소 무거울 수 있음
fiscal host 조건과 수수료를 확인해야 함
```

공식 참고:

```text
https://documentation.opencollective.com/collectives/collectives
```

### PayPal Donate

웹사이트에 직접 후원 버튼을 넣고 싶을 때 쓸 수 있다.

장점:

```text
웹 페이지에 donation button 삽입 가능
PayPal 결제 흐름으로 이동
버튼 테스트와 sandbox 검증 가능
```

단점:

```text
국가별 PayPal 사용 가능 여부와 계정 유형 확인 필요
앱 내부 결제처럼 보이면 스토어 심사 리스크가 있음
비영리 donation으로 표현하려면 법적 자격 확인 필요
```

공식 참고:

```text
https://developer.paypal.com/sdk/donate/
```

## 웹 MVP에 후원 링크 넣는 방법

MVP에서는 앱 기능과 분리된 단순 후원 링크가 가장 안전하다.

추천 문구:

```text
Support MediGuide
Help fund content review, illustrations, and hosting.
No app features or content are unlocked by donating.
```

한국어 문구:

```text
MediGuide 후원하기
후원금은 콘텐츠 검수, 학습 자료 제작, 호스팅 비용에 사용됩니다.
후원 여부와 관계없이 앱 기능이나 콘텐츠 접근 권한은 달라지지 않습니다.
```

웹 footer 또는 About/Support 페이지에 링크를 둔다.

```html
<a href="https://ko-fi.com/YOUR_PAGE" rel="noopener noreferrer">
  Support MediGuide
</a>
```

새 탭을 쓰는 경우:

```html
<a href="https://ko-fi.com/YOUR_PAGE" target="_blank" rel="noopener noreferrer">
  Support MediGuide
</a>
```

후원 링크 근처에 아래 문구를 함께 둔다.

```text
Donations are optional and do not unlock digital content, app features, badges, or ad removal.
```

## Android 앱에서 후원 받기

Google Play 정책 기준으로, 사용자에서 creator에게 가는 tip/contribution이 100% creator에게 전달되고 디지털 콘텐츠나 서비스 접근 권한을 주지 않으면 Google Play 결제 시스템이 필요하지 않은 peer-to-peer payment로 볼 수 있다.

Android에서 안전하게 운영하려면:

```text
후원은 완전히 선택 사항이어야 함
후원하지 않아도 모든 무료 기능이 동일하게 동작해야 함
후원 대가로 문제팩, 배지, 광고 제거, 힌트, 통계, 다운로드를 제공하지 않음
후원금 사용처를 명확히 표시
Google Play Console의 결제/광고/데이터 보안 항목과 충돌하지 않게 작성
```

앱 내부에 넣을 수 있는 보수적인 문구:

```text
Optional support
Your support helps us maintain educational content. It does not unlock app features, digital content, badges, or ad removal.
```

주의:

```text
후원 버튼이 외부 결제 링크로 연결되는 경우 지역별 Google Play 정책 예외와 최신 결제 정책을 다시 확인해야 함
한국/인도/EEA/미국 등은 결제 선택권 관련 예외가 지역별로 다를 수 있음
디지털 콘텐츠를 판매하려면 Google Play Billing 또는 허용된 대체 결제 프로그램을 검토해야 함
```

공식 참고:

```text
https://support.google.com/googleplay/android-developer/answer/10281818
```

## iOS 앱에서 후원 받기

Apple 정책 기준으로 개인에게 주는 monetary gift는 인앱결제를 쓰지 않을 수 있지만, 반드시 완전히 선택적이어야 하고 100%가 받는 사람에게 가야 하며 디지털 콘텐츠나 서비스와 연결되면 인앱결제를 써야 한다.

iOS에서 안전하게 운영하려면:

```text
후원은 완전히 선택 사항이어야 함
후원 대가로 기능, 콘텐츠, 배지, 광고 제거를 제공하지 않음
fundraiser, charity, donation to nonprofit 같은 표현은 비영리 승인 없이는 피함
개인 개발자 후원은 tip/support/gift 표현을 우선 검토
App Review Notes에 후원이 앱 기능과 무관하다고 설명
```

비영리 단체 모금의 경우:

```text
Apple이 승인한 nonprofit이어야 앱 안에서 직접 fundraising 가능
Apple Pay 지원이 필요함
후원금 사용처 공개가 필요함
세금 영수증 등 법적 요구사항을 충족해야 함
승인된 nonprofit이 아니면 앱 안에서 charity/fundraiser 수금을 하면 심사 리스크가 큼
```

앱 내부에 넣을 수 있는 보수적인 문구:

```text
Optional support
Supporting MediGuide is voluntary and does not unlock digital content, app features, badges, or ad removal.
```

공식 참고:

```text
https://developer.apple.com/app-store/review/guidelines/
```

## 후원 도입 체크리스트

웹:

```text
[ ] 후원 플랫폼 선택
[ ] 후원금 사용처 작성
[ ] 후원으로 기능이 해제되지 않는다는 문구 추가
[ ] Privacy/Terms에 결제 플랫폼 링크와 외부 서비스 사용 사실 반영
[ ] 후원 링크가 새 탭 또는 외부 브라우저에서 열리는지 확인
```

Android:

```text
[ ] 후원 대가로 디지털 콘텐츠를 제공하지 않음
[ ] Google Play 결제 정책 재확인
[ ] Play Console 결제/데이터 보안 답변과 일치
[ ] App review 계정 없이도 후원 화면 확인 가능
[ ] 후원 링크가 학습 흐름을 방해하지 않음
```

iOS:

```text
[ ] 후원 대가로 디지털 콘텐츠를 제공하지 않음
[ ] charity/fundraiser 표현 사용 여부 검토
[ ] App Review Notes에 후원 구조 설명
[ ] 개인정보 라벨에 결제 플랫폼 관련 데이터 흐름 반영
[ ] 인앱결제 상품과 혼동되지 않게 문구 정리
```

권장 결론:

```text
초기에는 웹사이트에 Ko-fi 또는 GitHub Sponsors 링크만 둔다.
Android/iOS 앱 안에는 "Support" 안내를 아주 보수적으로 넣거나, 첫 심사 전에는 빼는 편이 안전하다.
후원으로 premium 콘텐츠를 제공하고 싶다면 donation이 아니라 인앱결제/구독 상품으로 설계한다.
```

## Android Studio 배포 준비

현재 저장소에는 Android Studio 프로젝트가 없다. Google Play에 올리려면 먼저 Android 앱 프로젝트를 만들어야 한다.

권장 방식은 Capacitor로 현재 웹 앱을 Android WebView 앱으로 감싸는 것이다.

대안:

```text
Capacitor
- 현재 HTML/CSS/JS 구조를 최대한 유지
- Android Studio, Xcode 프로젝트 생성 가능
- MVP 앱 패키징에 적합

Trusted Web Activity
- 웹사이트를 앱처럼 배포
- PWA 품질과 HTTPS 운영이 중요

네이티브 재작성
- 장기적으로 품질은 높일 수 있으나 초기 비용이 큼
```

현재 단계에서는 Capacitor를 권장한다.

## Android 프로젝트 생성 절차

1. 앱 ID를 정한다.

```text
예: com.mediguide.app
```

2. Capacitor를 추가한다.

```powershell
npm install @capacitor/core @capacitor/cli
npx cap init MediGuide com.mediguide.app --web-dir .
npm install @capacitor/android
npx cap add android
```

현재 프로젝트는 빌드 산출물 폴더가 따로 없으므로 `--web-dir .`를 사용한다. 나중에 `public/` 또는 `dist/` 구조로 바꾸면 Capacitor 설정의 `webDir`도 함께 변경한다.

3. Android 프로젝트를 연다.

```powershell
npx cap open android
```

4. Android Studio에서 기본 설정을 확인한다.

```text
package name: com.mediguide.app
minSdk
targetSdk
versionCode
versionName
app label
launcher icon
adaptive icon
permissions
```

5. 앱 아이콘과 스플래시 이미지를 준비한다.

```text
512 x 512 앱 아이콘
adaptive icon foreground/background
feature graphic
phone screenshots
tablet screenshots
```

6. Android 기기 또는 에뮬레이터에서 테스트한다.

```powershell
npx cap sync android
```

Android Studio에서 Run을 실행한다.

## Android App Bundle 생성

Google Play 신규 앱은 Android App Bundle, 즉 `.aab` 형식으로 배포하는 것이 표준이다.

Android Studio에서:

```text
Build > Generate Signed Bundle / APK
Android App Bundle 선택
keystore 생성 또는 기존 keystore 선택
release 빌드 생성
```

주의:

```text
keystore 파일은 절대 Git에 올리지 않는다.
keystore 비밀번호도 Git에 올리지 않는다.
versionCode는 업데이트마다 반드시 증가시킨다.
release 빌드에서 테스트 광고 단위가 남아 있지 않은지 확인한다.
```

공식 참고:

```text
https://developer.android.com/studio/publish
https://developer.android.com/studio/publish/app-signing
https://support.google.com/googleplay/android-developer/answer/9859152
https://support.google.com/googleplay/android-developer/answer/9842756
```

## Google Play Console 제출 절차

1. Google Play Console 개발자 계정을 만든다.
2. 새 앱을 만든다.
3. 앱 이름, 기본 언어, 앱/게임 여부, 무료/유료 여부를 선택한다.
4. 앱 액세스 권한을 작성한다.
5. 광고 포함 여부를 작성한다.
6. 콘텐츠 등급 설문을 작성한다.
7. 타겟 연령층과 가족 정책 항목을 작성한다.
8. 데이터 보안 섹션을 작성한다.
9. 개인정보처리방침 URL을 입력한다.
10. 스토어 등록정보를 작성한다.
11. 내부 테스트 트랙에 `.aab`를 먼저 업로드한다.
12. 실제 기기에서 설치와 학습 흐름을 확인한다.
13. 폐쇄 테스트 또는 공개 테스트를 거친다.
14. 프로덕션 출시를 요청한다.

MediGuide에서 특히 주의할 항목:

```text
의료 조언이 아니라 교육용 앱임을 명시
AI 보조 콘텐츠는 검수 상태를 명시
출처 페이지 제공
개인정보 수집 항목과 광고 추적 여부 명시
민감 건강정보를 수집하지 않는 구조 유지
```

## Apple App Store 배포 준비

현재 저장소에는 iOS/Xcode 프로젝트가 없다. App Store에 올리려면 iOS 앱 프로젝트를 만들어야 한다.

Android와 동일하게 Capacitor를 사용할 수 있다.

```powershell
npm install @capacitor/ios
npx cap add ios
npx cap sync ios
npx cap open ios
```

iOS 앱을 빌드하고 App Store에 제출하려면 macOS와 Xcode가 필요하다. Windows 환경에서는 최종 iOS 빌드와 업로드를 직접 수행할 수 없다.

필수 준비물:

```text
Apple Developer Program 계정
macOS
Xcode
App Store Connect 접근 권한
Bundle ID
서명 인증서와 provisioning profile
앱 아이콘
스크린샷
개인정보처리방침 URL
지원 URL
```

## Xcode 설정

Xcode에서 확인할 항목:

```text
Bundle Identifier: com.mediguide.app
Display Name: MediGuide
Version
Build
Signing & Capabilities
Deployment target
App icons
Launch screen
Supported orientations
Privacy manifest 또는 privacy 설정
```

Archive 생성:

```text
Xcode > Product > Archive
Organizer > Distribute App
App Store Connect 선택
Upload
```

공식 참고:

```text
https://help.apple.com/xcode/mac/current/en.lproj/devf37a1db04.html
https://help.apple.com/xcode/mac/current/en.lproj/dev442d7f2ca.html
https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds/
```

## App Store Connect 제출 절차

1. Apple Developer 계정에서 Bundle ID를 만든다.
2. App Store Connect에서 새 앱을 만든다.
3. 플랫폼을 iOS로 선택한다.
4. 앱 이름, 기본 언어, Bundle ID, SKU를 입력한다.
5. Xcode에서 archive를 업로드한다.
6. App Store Connect에서 빌드 처리가 끝날 때까지 기다린다.
7. 앱 정보, 카테고리, 연령 등급을 입력한다.
8. 개인정보 세부사항을 작성한다.
9. 가격 및 제공 지역을 설정한다.
10. 스크린샷과 설명을 입력한다.
11. 심사용 연락처와 데모 계정이 필요하면 입력한다.
12. 빌드를 선택하고 심사 제출한다.

Apple 제출 시 MediGuide에서 특히 주의할 항목:

```text
의료 진단, 치료, 처방 앱처럼 보이면 안 됨
교육 목적 면책 문구 필요
콘텐츠 출처와 라이선스 표기 필요
광고 또는 추적 SDK 사용 시 개인정보 라벨 반영 필요
인앱결제 상품이 있으면 복원 기능 필요
외부 결제로 디지털 콘텐츠를 판매하는 구조는 심사 리스크가 큼
```

공식 참고:

```text
https://developer.apple.com/app-store/review/
https://developer.apple.com/ios/submit/
https://developer.apple.com/help/app-store-connect/manage-submissions-to-app-review/submit-an-app
https://developer.apple.com/app-store/app-privacy-details/
https://developer.apple.com/in-app-purchase/
```

## 개인정보처리방침과 약관

웹, Android, iOS 모두 제출 전에 공개 URL로 접근 가능한 문서가 필요하다.

최소 필요 페이지:

```text
Privacy Policy
Terms of Use
Medical Disclaimer
Sources / Licenses
Support Contact
```

개인정보처리방침에 포함할 항목:

```text
수집하는 데이터
수집하지 않는 데이터
localStorage 사용 여부
광고 SDK 사용 여부
광고 ID 사용 여부
분석 도구 사용 여부
문의 이메일
데이터 삭제 요청 방법
아동 대상 여부
```

MVP에서 민감 건강정보를 수집하지 않는 방향을 유지한다. 퀴즈 결과와 학습 기록은 의료정보가 아니라 학습 진행 데이터로 취급하되, 계정 동기화를 도입하면 서버 저장 사실을 명확히 알려야 한다.

## 스토어 등록정보 초안

앱 이름:

```text
MediGuide
```

짧은 설명:

```text
Medical terminology and anatomy quiz app for healthcare learners.
```

한국어 설명:

```text
MediGuide는 예비 의료인과 간호 학습자를 위한 의학용어, 기초 해부학, 퀴즈 학습 앱입니다. 학습용 콘텐츠만 제공하며 의학적 진단, 치료, 처방을 제공하지 않습니다.
```

영문 면책 문구:

```text
MediGuide is for educational purposes only and does not provide medical advice, diagnosis, or treatment.
```

한국어 면책 문구:

```text
MediGuide는 학습 목적의 교육용 앱이며 의학적 조언, 진단, 치료 또는 처방을 제공하지 않습니다.
```

권장 카테고리:

```text
Education
Medical
```

키워드 후보:

```text
medical terminology
anatomy quiz
nursing terms
healthcare English
medical English
basic anatomy
```

## 출시 전 체크리스트

웹:

```text
[ ] GitHub Pages 배포 성공
[ ] 모바일 브라우저에서 주요 화면 확인
[ ] Privacy/Terms/Sources 페이지 접근 가능
[ ] 의료 면책 문구 노출
[ ] 무료 콘텐츠만 공개 배포
[ ] premium 원본 콘텐츠나 secret이 공개 배포물에 없음
```

광고:

```text
[ ] 샘플 광고 위치 확인
[ ] 학습 흐름 방해 여부 확인
[ ] 광고 포함 여부를 스토어에 표시
[ ] 개인정보처리방침에 광고 SDK 반영
[ ] 테스트 광고 단위로 검증
[ ] 민감 광고 카테고리 제한 검토
```

Android:

```text
[ ] Android Studio 프로젝트 생성
[ ] package name 확정
[ ] app icon 설정
[ ] versionCode 증가 규칙 확정
[ ] release signing keystore 안전 보관
[ ] signed AAB 생성
[ ] 내부 테스트 업로드
[ ] 데이터 보안 섹션 작성
[ ] 콘텐츠 등급 작성
[ ] 프로덕션 심사 제출
```

iOS:

```text
[ ] macOS/Xcode 준비
[ ] Apple Developer Program 가입
[ ] Bundle ID 생성
[ ] signing 설정
[ ] archive 생성
[ ] App Store Connect 업로드
[ ] App Privacy 작성
[ ] 연령 등급 작성
[ ] 스크린샷 업로드
[ ] 심사 제출
```

## 출시 후 운영

출시 후 확인할 지표:

```text
방문 수
퀴즈 시작률
퀴즈 완료율
카테고리별 완료율
2D/3D 화면 진입률
광고 노출 수
광고 후 이탈률
스토어 설치 수
삭제율
리뷰 내용
```

출시 후 우선순위:

```text
1. 심사 거절 사유 수정
2. 모바일 레이아웃 문제 수정
3. 콘텐츠 오류 수정
4. 광고 위치 조정
5. 학습 기록 동기화 검토
6. 유료 콘텐츠와 인앱결제 검토
```

## 결론

현재 MediGuide는 웹 MVP 배포가 가능한 상태이며, 앱스토어 출시를 위해서는 Android/iOS 네이티브 래퍼 프로젝트가 추가로 필요하다.

가장 현실적인 진행 순서는 다음과 같다.

```text
1. GitHub Pages로 웹 MVP 공개
2. 광고 slot과 학습 흐름 검증
3. Privacy/Terms/Sources 정비
4. Capacitor로 Android 앱 생성
5. Google Play 내부 테스트 출시
6. macOS/Xcode 환경에서 iOS 앱 생성
7. App Store TestFlight 및 심사 제출
8. 실제 AdMob SDK와 인앱결제는 심사/정책 준비 후 도입
```
