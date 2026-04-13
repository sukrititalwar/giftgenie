export interface GiftResult {
  category: string;
  score: number;
  explanation: string;
  confidence: number;
  personalisation: string;
  warning?: string;
  icon: string;
}

export interface UserProfile {
  occasion?: string;
  relationship?: string;
  budget?: number;
  answers?: string[];
  textInput?: string;
  constraints?: string;
}

const GIFT_CATEGORIES = [
  {
    category: "Experience Gift",
    icon: "✨",
    explanations: [
      "This person thrives on novelty and shared moments. A curated experience — a pottery class, a sunset hike, a concert — will resonate far deeper than any object.",
      "They value memories over things. An experience gift creates a story they'll retell for years.",
    ],
    personalisations: [
      "Include a handwritten note saying: 'This is just the beginning of our next adventure.'",
      "Pair it with a photo album of past shared experiences.",
    ],
    warnings: [
      "⚠️ Avoid generic vouchers. They'll feel impersonal to someone who craves intentionality.",
    ],
  },
  {
    category: "Sentimental Keepsake",
    icon: "💝",
    explanations: [
      "Their emotional landscape is rich and deep. A gift that carries history — a restored photo, a custom piece of art, a letter — will move them profoundly.",
      "They hold onto meaning. Something that connects to a shared memory will become their most treasured possession.",
    ],
    personalisations: [
      "Reference a specific moment only you two share. That's what makes it irreplaceable.",
      "Add a personal engraving or a date that only they would understand.",
    ],
    warnings: [
      "⚠️ Don't overthink the monetary value. For this person, a ₹500 gift with deep meaning beats a ₹50,000 generic one.",
    ],
  },
  {
    category: "Luxury Indulgence",
    icon: "🌟",
    explanations: [
      "They have refined taste and appreciate quality craftsmanship. A premium, well-chosen luxury item signals that you see and respect their standards.",
      "This person notices details others miss. A carefully selected luxury gift shows you pay attention to what they admire.",
    ],
    personalisations: [
      "Choose something from a brand or artisan they've mentioned in passing — it proves you listen.",
      "Present it beautifully. For this person, the unboxing IS part of the gift.",
    ],
    warnings: [
      "⚠️ Avoid trends. They prefer timeless over trendy. Choose classic over flashy.",
    ],
  },
  {
    category: "Practical Innovation",
    icon: "🔧",
    explanations: [
      "They're a problem-solver at heart. A gift that makes their daily life smoother, smarter, or more efficient will earn genuine appreciation.",
      "This person respects utility. Something that solves a real problem they have will be used every single day.",
    ],
    personalisations: [
      "Include a note: 'I noticed you always struggle with X. This should help.'",
      "Set it up for them if possible — show you've thought about the full experience.",
    ],
    warnings: [
      "⚠️ Don't gift something 'useful' that implies criticism. Frame it as empowerment, not fixing.",
    ],
  },
  {
    category: "Creative Expression",
    icon: "🎨",
    explanations: [
      "Their soul speaks through creation. A gift that feeds their creative fire — supplies, tools, inspiration — tells them you see who they really are.",
      "They express themselves through art, music, or craft. Supporting that expression is the most intimate gift you can give.",
    ],
    personalisations: [
      "Commission something inspired by their style — a custom illustration, a piece of music.",
      "Include materials from a maker or brand they admire but haven't tried yet.",
    ],
    warnings: [
      "⚠️ Never gift finished art that doesn't match their aesthetic. They'd rather create their own.",
    ],
  },
];

export function generateResonanceProfile(profile: UserProfile): GiftResult[] {
  const seed = (profile.textInput?.length || 0) + (profile.answers?.join("").length || 0) + (profile.budget || 50);

  const shuffled = [...GIFT_CATEGORIES].sort(() => {
    const hash = Math.sin(seed * 9301 + 49297) % 233280;
    return hash / 233280 - 0.5;
  });

  const top5 = shuffled.slice(0, 5);

  return top5.map((cat, i) => {
    const baseScore = 95 - i * 12 - Math.floor(Math.random() * 8);
    const score = Math.max(65, Math.min(98, baseScore));
    const confidence = Math.max(70, Math.min(95, score - 5 + Math.floor(Math.random() * 10)));
    const explIdx = Math.floor(Math.random() * cat.explanations.length);
    const persIdx = Math.floor(Math.random() * cat.personalisations.length);

    return {
      category: cat.category,
      score,
      explanation: cat.explanations[explIdx],
      confidence,
      personalisation: cat.personalisations[persIdx],
      warning: i === 0 ? cat.warnings[0] : undefined,
      icon: cat.icon,
    };
  });
}
