// Mock test yozishni qisqartiradigan yordamchilar (mock-4-5.js, mock-6-7.js, mock-8-9.js ishlatadi)
export const minutes = { listening: 32, reading: 60, writing: 60, speaking: 15 };
export const desc = "To'liq test. Matn va savollar original, faktlar va Writing raqamlari ochiq manbalar bilan tekshirilgan";
const NUM = ['one', 'two', 'three', 'four'];
const FORM = 'Complete the form below. Write ONE WORD AND/OR A NUMBER for each answer.';
const NOTES = 'Complete the notes below. Write ONE WORD ONLY for each answer.';
const ONE = 'Choose ONE WORD ONLY from the passage for each answer.';
const BOX = 'Choose FIVE answers from the box and write the correct letter, A–G.';
const part = (n, intro, groups, audio) => ({
  title: `Part ${n}`, intro, groups,
  audio: [['N', `Part ${NUM[n - 1]}. ${intro}`], ...audio, n === 4 ? ['N', 'That is the end of the recording. You now have some time to check your answers.'] : ['N', `That is the end of part ${NUM[n - 1]}.`]],
});
const box = (list) => list.map((t, i) => ['ABCDEFGHIJ'[i], t]);

export const L1 = (intro, title, lines, audio) => part(1, intro, [{ type: 'gap', title, note: FORM, lines }], audio);
/** 2- va 3-qism: 5 ta tanlov + 5 ta moslashtirish */
export const L23 = (n, intro, items, m, audio) => part(n, intro, [
  { type: 'mcq', note: 'Choose the correct letter, A, B or C.', items },
  { type: 'match', title: m.title, note: `${m.ask} ${BOX}`, options: box(m.box), items: m.items },
], audio);
export const L4 = (intro, title, lines, audio) => part(4, intro, [{ type: 'gap', title, note: NOTES, lines }], audio);

export const tf = (items) => ({ type: 'tfng', note: 'Do the following statements agree with the information in the passage? Choose TRUE, FALSE or NOT GIVEN.', items });
export const yn = (items) => ({ type: 'ynng', note: "Do the following statements agree with the views of the writer? Choose YES, NO or NOT GIVEN.", items });
export const gap = (title, lines) => ({ type: 'gap', title, note: `Complete the ${lines.length === 1 ? 'summary' : 'notes'} below. ${ONE}`, lines });
export const mc = (items) => ({ type: 'mcq', note: 'Choose the correct letter, A, B, C or D.', items });
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix'];
export const heads = (list, answers) => ({
  type: 'match', title: 'List of headings', note: `The passage has ${['', '', '', '', '', 'five', 'six', 'seven', 'eight'][answers.length]} paragraphs, A–${'ABCDEFGH'[answers.length - 1]}. Choose the correct heading for each paragraph from the list below.`,
  options: list.map((t, i) => [ROMAN[i], t]), items: answers.map((a, i) => [`Paragraph ${'ABCDEFGH'[i]}`, a]),
});
export const paras = (n, items) => ({
  type: 'match', note: `Which paragraph, A–${'ABCDEFGH'[n - 1]}, contains the following information? You may use any letter more than once.`,
  options: [...'ABCDEFGH'].slice(0, n).map((x) => [x, `Paragraph ${x}`]), items,
});
export const src = (name, url) => ({ name, url });

export const bank = (title, code, years, rows, ask, max = 100) => ({
  title: 'Task 1', minutes: 20, minWords: 150,
  prompt: `The chart below shows ${ask}\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant.`,
  chart: { title, max, years, rows, source: { name: `World Bank, ${code} (CC BY 4.0)`, url: `https://data.worldbank.org/indicator/${code}` } },
});
export const task2 = (text) => ({ title: 'Task 2', minutes: 40, minWords: 250, prompt: `Write about the following topic:\n\n${text}\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience.` });
export const speaking = (one, cue, points, three) => [
  { title: 'Part 1 — Introduction and interview', seconds: 270, prep: 0, prompt: 'Answer each question in two or three sentences.', questions: one },
  { title: 'Part 2 — Long turn', seconds: 120, prep: 60, cue: true, prompt: cue, questions: points },
  { title: 'Part 3 — Discussion', seconds: 300, prep: 0, prompt: 'Give longer answers with reasons and examples.', questions: three },
];
