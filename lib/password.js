import 'server-only';

// Правильный пароль во всех вариантах написания.
const ACCEPTED = ['մակտուբ', 'մաքտուբ', 'մակթուբ', 'մաքթուբ', 'мактуб', 'maktub', 'maktoob', 'maktup'];

// Пасхальные ответы на «почти правильные» слова. Сам пароль они не раскрывают.
const REPLIES = [
  [['ալքիմիկոս', 'ալքիմիկոսը', 'алхимик', 'alchemist'], 'Գիրքը ճիշտ է, բայց բառը նրա ներսում է։'],
  [['կոելյո', 'պաուլոկոելյո', 'коэльо', 'coelho'], 'Հեղինակին գտար։ Հիմա գտիր նրա բառը։'],
  [['շերլոկ', 'շերլոկհոլմս', 'шерлок', 'sherlock', '221b'], 'Լավ փորձ էր, բայց այս գործը քոնն է, ոչ թե Հոլմսինը։'],
  [['33'], 'Դա գործի համարն է։ Մեզ բառ է պետք։'],
];

const normalize = (s) => String(s).normalize('NFC').toLowerCase().replace(/և/g, 'եւ').replace(/[^\p{L}\p{N}]/gu, '');

export function checkPassword(value) {
  const v = normalize(value);
  if (ACCEPTED.includes(v)) return { ok: true };
  const hit = REPLIES.find(([words]) => words.map(normalize).includes(v));
  return { ok: false, message: hit?.[1] };
}
