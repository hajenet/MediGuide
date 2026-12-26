import { describe, expect, it } from "vitest";
import { buildQuestionInsight, buildSessionInsights } from "../../src/quiz/insights.js";

const stats = {
  questions: {
    "q-ekg": {
      difficulty: "intermediate",
      globalWrongRate: 0.42,
      insight: "Many learners confuse EKG with ECHO."
    }
  },
  category: {
    cardiovascular: {
      globalAccuracy: 0.72,
      peerAccuracy: 0.7,
      mostMissed: ["q-ekg"],
      message: "Cardiovascular learners most often miss cardiac test terms."
    }
  }
};

describe("insights", () => {
  it("builds question-level aggregate insight", () => {
    const text = buildQuestionInsight({ id: "q-ekg" }, stats, false);
    expect(text).toContain("You missed it.");
    expect(text).toContain("42% of learners miss it");
  });

  it("builds session-level aggregate insight", () => {
    const session = {
      categoryId: "cardiovascular",
      wrongAnswers: [{ id: "q-ekg" }]
    };
    const insights = buildSessionInsights(session, stats);
    expect(insights[0]).toContain("Global average");
    expect(insights[1]).toContain("1 of your missed questions");
  });
});
