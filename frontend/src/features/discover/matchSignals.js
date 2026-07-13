const normalize = (value) => String(value || "").trim().toLowerCase();

const sharedGoal = (viewerGoals = [], partnerGoals = []) => {
  const partnerGoalSet = new Set(partnerGoals.map(normalize));
  return viewerGoals.find((goal) => partnerGoalSet.has(normalize(goal)));
};

export const deriveMatchSignals = (viewer = {}, partner = {}) => {
  const signals = [];
  const viewerNative = normalize(viewer.nativeLanguage);
  const viewerLearning = normalize(viewer.learningLanguage);
  const partnerNative = normalize(partner.nativeLanguage);
  const partnerLearning = normalize(partner.learningLanguage);
  const twoWayExchange = viewerLearning && viewerNative && partnerNative === viewerLearning && partnerLearning === viewerNative;

  if (twoWayExchange) {
    signals.push({ id: "language-swap", label: "Two-way language swap", tone: "lime", icon: "languages" });
  } else {
    if (viewerLearning && partnerNative === viewerLearning) {
      signals.push({ id: "native-match", label: `Speaks ${partner.nativeLanguage}`, tone: "lime", icon: "languages" });
    }
    if (viewerNative && partnerLearning === viewerNative) {
      signals.push({ id: "learning-match", label: `Learning ${partner.learningLanguage}`, tone: "coral", icon: "arrow" });
    }
  }

  if (viewer.timezone && normalize(viewer.timezone) === normalize(partner.timezone)) {
    signals.push({ id: "timezone", label: "Same timezone", tone: "warning", icon: "clock" });
  }

  const goal = sharedGoal(viewer.learningGoals, partner.learningGoals);
  if (goal) signals.push({ id: "goal", label: `${goal} in common`, tone: "violet", icon: "target" });

  if (viewer.proficiencyLevel && normalize(viewer.proficiencyLevel) === normalize(partner.proficiencyLevel)) {
    signals.push({ id: "level", label: "Similar learning level", tone: "cobalt", icon: "signal" });
  }

  if (
    signals.length < 3 &&
    viewer.practicePreferences?.conversationStyle &&
    normalize(viewer.practicePreferences.conversationStyle) === normalize(partner.practicePreferences?.conversationStyle)
  ) {
    signals.push({ id: "practice-style", label: "Matching practice style", tone: "coral", icon: "messages" });
  }

  return signals.slice(0, 3);
};
