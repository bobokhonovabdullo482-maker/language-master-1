export const LEVEL_RANK = Object.freeze({
  A0: 0,
  A1: 1,
  'HSK 1': 1,
  A2: 2,
  'HSK 2': 2,
  B1: 3,
  'HSK 3': 3,
  B2: 4,
  'HSK 4': 4,
  C1: 5,
  'HSK 5': 5,
  C2: 6,
  'HSK 6': 6,
});

export function orderLessons(input = []) {
  return (Array.isArray(input) ? input : [])
    .map((lesson, index) => ({ lesson, index }))
    .sort((a, b) => {
      const ar = LEVEL_RANK[a.lesson?.level] ?? 99;
      const br = LEVEL_RANK[b.lesson?.level] ?? 99;
      return ar - br || a.index - b.index;
    })
    .map(({ lesson }) => lesson);
}

export function nextLesson(input = [], completedIds = []) {
  const completed = new Set(Array.isArray(completedIds) ? completedIds : []);
  return orderLessons(input).find((lesson) => lesson?.id && !completed.has(lesson.id)) || null;
}

export function resumeLesson(input = [], completedIds = [], resume = null) {
  const completed = new Set(Array.isArray(completedIds) ? completedIds : []);
  const ordered = orderLessons(input);
  const savedId = resume && typeof resume.lessonId === 'string' ? resume.lessonId : '';
  const saved = ordered.find((lesson) => lesson.id === savedId && !completed.has(lesson.id));
  return saved || nextLesson(ordered, [...completed]);
}

export function speechRate(language) {
  return language === 'zh' ? 0.82 : 0.84;
}

export function selectSpeechVoice(voices = [], locale = '') {
  if (!Array.isArray(voices) || !voices.length || !locale) return null;
  const wanted = locale.toLowerCase();
  const prefix = wanted.split('-')[0];
  const exact = voices.filter((voice) => String(voice?.lang || '').toLowerCase() === wanted);
  const candidates = exact.length
    ? exact
    : voices.filter((voice) => String(voice?.lang || '').toLowerCase().startsWith(`${prefix}-`) || String(voice?.lang || '').toLowerCase() === prefix);
  if (!candidates.length) return null;
  return candidates.find((voice) => /natural|enhanced|premium/i.test(String(voice.name || '')))
    || candidates.find((voice) => voice.default)
    || candidates[0];
}

export function lessonsForLevel(input = [], level = '') {
  return orderLessons(input).filter((lesson) => lesson?.level === level);
}

export function isLevelComplete(input = [], completedIds = [], level = '') {
  const lessons = lessonsForLevel(input, level);
  const completed = new Set(Array.isArray(completedIds) ? completedIds : []);
  return lessons.length > 0 && lessons.every((lesson) => completed.has(lesson.id));
}

export function completedLevels(input = [], completedIds = []) {
  const levels = [...new Set(orderLessons(input).map((lesson) => lesson?.level).filter(Boolean))];
  return levels.filter((level) => isLevelComplete(input, completedIds, level));
}
