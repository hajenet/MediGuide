import { describe, expect, it } from "vitest";
import { answerQuestion, createSession, getSessionScore } from "../../src/quiz/scoring.js";

const question = {
  id: "q-ekg",
  prompt: "Which abbreviation refers to an electrocardiogram?",
  options: ["EEG", "EMG", "EKG", "ECHO"],
  answerIndex: 2,
  rationale: "EKG or ECG records the electrical activity of the heart."
};

describe("quiz scoring", () => {
  it("records correct answers", () => {
    const session = createSession("cardiovascular", [question]);
    const result = answerQuestion(session, question, 2);

    expect(result.isCorrect).toBe(true);
    expect(result.nextSession.correct).toBe(1);
    expect(result.nextSession.wrongAnswers).toHaveLength(0);
    expect(getSessionScore(result.nextSession)).toBe(100);
  });

  it("records wrong answers with rationale", () => {
    const session = createSession("cardiovascular", [question]);
    const result = answerQuestion(session, question, 1);

    expect(result.isCorrect).toBe(false);
    expect(result.nextSession.correct).toBe(0);
    expect(result.nextSession.wrongAnswers[0].correct).toBe("EKG");
    expect(getSessionScore(result.nextSession)).toBe(0);
  });
});
