export function createSession(categoryId, questions) {
  return {
    categoryId,
    questions,
    total: questions.length,
    currentIndex: 0,
    correct: 0,
    wrongAnswers: [],
    answers: {}
  };
}

export function answerQuestion(session, question, selectedIndex) {
  const isCorrect = selectedIndex === question.answerIndex;
  const answers = {
    ...session.answers,
    [question.id]: { selectedIndex, isCorrect }
  };
  const wrongAnswers = buildWrongAnswers(answers, session.questions || [], question);
  const nextSession = {
    ...session,
    answers,
    correct: Object.values(answers).filter((answer) => answer.isCorrect).length,
    wrongAnswers
  };

  return {
    isCorrect,
    nextSession
  };
}

export function getSessionScore(session) {
  if (!session.total) return 0;
  return Math.round((session.correct / session.total) * 100);
}

function buildWrongAnswers(answers, questions, fallbackQuestion) {
  const source = questions.length ? questions : [fallbackQuestion];
  return source
    .filter((question) => answers[question.id] && !answers[question.id].isCorrect)
    .map((question) => ({
      id: question.id,
      prompt: question.prompt,
      correct: question.options[question.answerIndex],
      rationale: question.rationale
    }));
}
