import { orderLessons } from '../public/learning-utils.js';
import fs from 'node:fs';
const data=JSON.parse(fs.readFileSync('public/data/vocabulary.json','utf8'));
const lessons=JSON.parse(fs.readFileSync('public/data/lessons.json','utf8'));
for (const lang of ['en','ru','zh']) {
  const entries=data[lang];
  if(!Array.isArray(entries) || entries.length<1000) throw new Error(`${lang} vocabulary has fewer than 1,000 cards`);
  const ids=new Set();
  for(const [index,item] of entries.entries()) {
    if(!item.id || !item.term || !item.tajik) throw new Error(`${lang} vocabulary row ${index+1} is missing id, term or tajik`);
    if(ids.has(item.id)) throw new Error(`${lang} contains duplicate id: ${item.id}`);
    ids.add(item.id);
  }
  const words=entries.filter(x=>x.kind==='word').length;
  const phrases=entries.filter(x=>x.kind==='phrase').length;
  if(!Array.isArray(lessons[lang]) || !lessons[lang].length) throw new Error(`${lang} has no grammar lessons`);
  const ordered=orderLessons(lessons[lang]);
  if(ordered[0]?.level!=='A0') throw new Error(`${lang} grammar path must begin at A0`);
  const rank={A0:0,A1:1,'HSK 1':1,A2:2,'HSK 2':2,B1:3,'HSK 3':3,B2:4,'HSK 4':4,C1:5,'HSK 5':5,C2:6,'HSK 6':6};
  for(let i=1;i<ordered.length;i++) if((rank[ordered[i-1].level]??99)>(rank[ordered[i].level]??99)) throw new Error(`${lang} grammar lessons are not ordered by level`);
  if(lang==='en' && lessons[lang].length<=30) throw new Error(`English grammar curriculum must contain more than 30 topics; found ${lessons[lang].length}`);
  if(lang==='en'){
    const expected=['A0','A1','A2','B1','B2','C1','C2'];
    for(const level of expected){
      const count=lessons[lang].filter(x=>x.level===level).length;
      if(count!==6) throw new Error(`English grammar level ${level} must contain 6 topics; found ${count}`);
    }
  }
  for(const lesson of lessons[lang]) {
    if(!lesson.id || !lesson.title || !lesson.rule || !lesson.quiz || !Array.isArray(lesson.quiz.opts) || !Number.isInteger(lesson.quiz.a) || lesson.quiz.a<0 || lesson.quiz.a>=lesson.quiz.opts.length) {
      throw new Error(`${lang} has an invalid grammar lesson: ${lesson.id || 'unknown'}`);
    }
    if(lesson.examQuestions!==undefined){
      if(!Array.isArray(lesson.examQuestions)) throw new Error(`${lesson.id} examQuestions must be an array`);
      for(const [qi,q] of lesson.examQuestions.entries()) if(!q.q || !Array.isArray(q.opts) || !Number.isInteger(q.a) || q.a<0 || q.a>=q.opts.length) throw new Error(`${lesson.id} has invalid exam question ${qi+1}`);
    }
  }
  if(lang==='en'){
    const qCount=lessons[lang].reduce((n,l)=>n+1+(l.examQuestions||[]).length,0);
    if(qCount<80) throw new Error(`English grammar question bank is too small: ${qCount}`);
    console.log(`English grammar: ${lessons[lang].length} topics, ${qCount} lesson/exam questions across A0–C2`);
  }
  console.log(`${lang}: ${entries.length} cards (${words} words + ${phrases} phrases), ${lessons[lang].length} validated lessons`);
}
console.log('Omuzish TJ data and lesson checks passed.');
