// Dars yaratish uchun ixcham yordamchi.
// vocab: [word, uzbekcha, misol]
// questions: [savol, [variantlar], to'g'ri_javob_indeksi, izoh?]
const qs = (arr) => arr.map(([q, options, answer, explain = '']) => ({ q, options, answer, explain }));

export function lesson(o) {
  return {
    key: o.key,
    title: o.title,
    topic: o.topic,
    cefr: o.cefr,
    grammar: o.grammar,
    grammarNote: o.grammarNote,
    grammarExamples: o.examples || [],
    vocabulary: (o.vocab || []).map(([word, uz, example]) => ({ word, uz, example })),
    reading: { title: o.reading.title, text: o.reading.text.trim(), questions: qs(o.reading.q) },
    listening: { title: o.listening.title || 'Listening', script: o.listening.script.trim(), questions: qs(o.listening.q), voice: o.listening.voice || 'en-GB' },
    writing: { prompt: o.writing.prompt, promptUz: o.writing.uz, minWords: o.writing.min || 30, tips: o.writing.tips || [] },
    speaking: { prompt: o.speaking.prompt, promptUz: o.speaking.uz, questions: o.speaking.questions || [], seconds: o.speaking.seconds || 60 },
    sources: o.sources || ['cefr', 'egp', 'evp'],
    extra: o.extra || [],
    teacherNote: o.teacherNote || '',
  };
}
