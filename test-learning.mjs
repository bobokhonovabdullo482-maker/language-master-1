import assert from 'node:assert/strict';
import { orderLessons, nextLesson, resumeLesson, speechRate, selectSpeechVoice, lessonsForLevel, isLevelComplete, completedLevels } from '../public/learning-utils.js';

const sample = [
  { id: 'b1', level: 'B1' },
  { id: 'a1b', level: 'A1' },
  { id: 'a0', level: 'A0' },
  { id: 'a2', level: 'A2' },
  { id: 'a1a', level: 'A1' },
];
assert.deepEqual(orderLessons(sample).map((x) => x.id), ['a0', 'a1b', 'a1a', 'a2', 'b1']);
assert.equal(nextLesson(sample, ['a0'])?.id, 'a1b');
assert.equal(resumeLesson(sample, ['a0'], { lessonId: 'a2' })?.id, 'a2');
assert.equal(resumeLesson(sample, ['a0', 'a2'], { lessonId: 'a2' })?.id, 'a1b');
assert.equal(speechRate('en'), 0.84);
assert.equal(speechRate('ru'), 0.84);
assert.equal(speechRate('zh'), 0.82);
const voices = [
  { name: 'English generic', lang: 'en-GB', default: true },
  { name: 'English US natural', lang: 'en-US', default: false },
  { name: 'Mandarin voice', lang: 'zh-CN', default: true },
];
assert.equal(selectSpeechVoice(voices, 'en-US')?.name, 'English US natural');
assert.equal(selectSpeechVoice(voices, 'zh-CN')?.name, 'Mandarin voice');
assert.equal(selectSpeechVoice(voices, 'ru-RU'), null);
const levels = [{id:'a0-1',level:'A0'},{id:'a0-2',level:'A0'},{id:'a1-1',level:'A1'}];
assert.deepEqual(lessonsForLevel(levels,'A0').map(x=>x.id), ['a0-1','a0-2']);
assert.equal(isLevelComplete(levels,['a0-1'],'A0'), false);
assert.equal(isLevelComplete(levels,['a0-1','a0-2'],'A0'), true);
assert.deepEqual(completedLevels(levels,['a0-1','a0-2']), ['A0']);
console.log('Learning path, resume, speaking, level completion and certificate-gating tests passed.');
