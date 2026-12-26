const LOCALE_KEY = "mediguide.locale.v1";

export const SUPPORTED_LOCALES = [
  { code: "en", label: "English" },
  { code: "ko", label: "Korean" },
  { code: "ja", label: "Japanese" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" }
];

const TEXT = {
  en: {
    language: "Language",
    sources: "Sources",
    openApp: "Open App",
    startToday: "Start Today",
    tryQuiz: "Try Quiz",
    landingTag: "Free MVP - Medical English - Anatomy basics",
    landingIntro:
      "A mobile-first study app for global nursing and healthcare students. Start with short quizzes, track progress locally, and preview 2D/3D anatomy learning.",
    installLanding: "App install landing",
    installLandingBody: "PC visitors are guided to the mobile/tablet app flow.",
    reelsPlan: "Reels plan",
    reelsPlanBody: "Short anatomy terms, pronunciation, and rapid quiz clips for global learners.",
    shortsPlan: "Shorts plan",
    shortsPlanBody: "Image-based English word guessing and label recall snippets.",
    previewToday: "5 questions - Cardiovascular",
    progressPreview: "Accuracy 0% - Wrong answers 0 - Streak 0",
    structurePreview: "Heart labeling and 3D structure practice",
    warning:
      "Caution: MediGuide includes AI-assisted educational content. It does not provide medical advice, diagnosis, treatment, or clinical judgment.",
    questionProgress: "Question",
    back: "Back",
    next: "Next",
    sessionComplete: "Session complete",
    dashboard: "Dashboard",
    again: "Again",
    correct: "correct",
    wrong: "wrong",
    streak: "streak",
    youGotIt: "You got it right.",
    youMissedIt: "You missed it.",
    difficulty: "Difficulty",
    learnersMiss: "of learners miss it.",
    globalAverage: "Global average for this category is",
    peerAverage: "Similar-language learners average",
    overlapMissed: "of your missed questions overlap with commonly missed questions.",
    chooseLabel: "Choose a label",
    selected: "Selected",
    labelPractice: "Label practice",
    matchTerms: "Match English terms to the diagram",
    practice: "Practice",
    termTip: "Tip",
    anatomy2dSubtitle: "Choose a label and connect the English term to the diagram.",
    anatomy3dSubtitle: "Rotate the structure and connect each term to its position.",
    rotateSelect: "Rotate and select a label",
    startStudy: "Start a short study session",
    chooseBodySystem: "Choose a body system",
    studyMode: "Study Mode",
    category: "Category"
  },
  ko: {
    language: "언어",
    sources: "출처",
    openApp: "앱 열기",
    startToday: "오늘 학습 시작",
    tryQuiz: "퀴즈 체험",
    landingTag: "무료 MVP - 의학 영어 - 해부학 기초",
    landingIntro:
      "글로벌 간호 학생과 예비 의료인을 위한 모바일 우선 학습 앱입니다. 짧은 퀴즈로 시작하고, 진행률을 로컬에 저장하며, 2D/3D 해부학 학습을 미리 볼 수 있습니다.",
    installLanding: "앱 설치 안내",
    installLandingBody: "PC 방문자는 모바일/태블릿 앱 흐름으로 안내됩니다.",
    reelsPlan: "릴스 계획",
    reelsPlanBody: "짧은 해부학 용어, 발음, 빠른 퀴즈 클립으로 글로벌 학습자를 유입합니다.",
    shortsPlan: "쇼츠 계획",
    shortsPlanBody: "이미지 기반 영어 단어 맞히기와 라벨 복습 콘텐츠를 제공합니다.",
    previewToday: "5문제 - 순환기계",
    progressPreview: "정확도 0% - 오답 0 - 연속 학습 0",
    structurePreview: "심장 라벨링과 3D 구조 학습",
    warning:
      "주의: MediGuide는 AI가 작업한 교육용 콘텐츠를 포함합니다. 의학적 조언, 진단, 치료 또는 임상 판단을 제공하지 않습니다.",
    questionProgress: "문제",
    back: "이전",
    next: "다음",
    sessionComplete: "학습 완료",
    dashboard: "대시보드",
    again: "다시 풀기",
    correct: "정답",
    wrong: "오답",
    streak: "연속 학습",
    youGotIt: "정답입니다.",
    youMissedIt: "틀렸습니다.",
    difficulty: "난이도",
    learnersMiss: "의 학습자가 틀립니다.",
    globalAverage: "이 카테고리의 전체 평균은",
    peerAverage: "비슷한 언어권 학습자 평균은",
    overlapMissed: "개의 오답이 자주 틀리는 문제와 겹칩니다.",
    chooseLabel: "라벨을 선택하세요",
    selected: "선택",
    labelPractice: "라벨 연습",
    matchTerms: "그림과 영어 용어를 연결하세요",
    practice: "연습",
    termTip: "팁",
    anatomy2dSubtitle: "라벨을 선택하고 영어 용어를 그림의 위치와 연결하세요.",
    anatomy3dSubtitle: "구조를 돌려 보며 각 용어와 위치를 연결하세요.",
    rotateSelect: "구조를 돌려 보고 라벨을 선택하세요",
    startStudy: "짧은 학습 세션 시작",
    chooseBodySystem: "인체 기능계를 선택하세요",
    studyMode: "학습 모드",
    category: "카테고리"
  },
  ja: {},
  es: {},
  de: {}
};

export function getLocale() {
  const saved = localStorage.getItem(LOCALE_KEY);
  if (TEXT[saved]) return saved;
  return detectLocale();
}

export function setLocale(locale) {
  if (TEXT[locale]) localStorage.setItem(LOCALE_KEY, locale);
}

export function t(key) {
  const locale = getLocale();
  return TEXT[locale][key] || TEXT.en[key] || key;
}

function detectLocale() {
  const browserLocales = navigator.languages && navigator.languages.length
    ? navigator.languages
    : [navigator.language];

  for (const locale of browserLocales) {
    const language = String(locale || "").toLowerCase().split("-")[0];
    if (TEXT[language]) return language;
  }

  return "en";
}
