/* Busca por palavra nos 66 livros, fora da tela principal para não travar o celular */
'use strict';

const BIBLE_CACHE = 'pef-biblia-v1';
let verses = null;   // [{ b, c, v, t, n }]
let loading = null;
let latest = 0;

const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// Palavra digitada hoje → palavras que a ARC 1911 usa. "*" significa "começa com".
const SYNONYMS = {
  ansiedade: ['solicit*', 'inquiet*', 'cuidados'], ansioso: ['solicit*', 'inquiet*'],
  preocupacao: ['solicit*', 'inquiet*', 'cuidados'],
  medo: ['temor', 'temas', 'temais', 'temerei', 'temer'],
  coragem: ['animo', 'esforca*'],
  cura: ['curar', 'curou', 'curado', 'sarar', 'sarou', 'sarado', 'saude'],
  tristeza: ['triste*', 'angusti*', 'choro'],
  provisao: ['suprira', 'provera', 'sustent*'],
  perdao: ['perdoa*', 'perdoe*', 'perdoou'],
  esperanca: ['espera*'],
  protecao: ['guarda*', 'refugio', 'escudo'],
  casamento: ['casament*', 'bodas', 'matrimonio'],
  emprego: ['trabalh*'], trabalho: ['trabalh*'],
  solidao: ['desampar*'],
  alegria: ['gozo', 'regozij*', 'alegr*']
};
const STOP = new Set(['a', 'o', 'as', 'os', 'e', 'de', 'da', 'do', 'das', 'dos', 'em', 'no', 'na', 'um', 'uma', 'que', 'com', 'para', 'por']);

async function getBook(file) {
  const url = `./texto/json/${file}.json`;
  let resp = null;
  try { resp = await (await caches.open(BIBLE_CACHE)).match(url); } catch (e) {}
  if (!resp) resp = await fetch(url);
  if (!resp.ok) throw new Error('indisponível');
  return resp.json();
}

async function load(files) {
  const books = new Array(files.length);
  let next = 0;
  let done = 0;
  const lane = async () => {
    while (next < files.length) {
      const i = next++;
      books[i] = await getBook(files[i]);
      postMessage({ id: latest, type: 'progress', done: ++done });
    }
  };
  await Promise.all([lane(), lane(), lane(), lane()]);
  verses = [];
  books.forEach((list, b) => list.forEach(x => {
    const t = String(x.texto).trim();
    verses.push({ b, c: Number(x.cap), v: Number(x.vers), t, n: ` ${norm(t)} ` });
  }));
}

function search(q) {
  let words = norm(q).split(' ').filter(Boolean);
  const meaningful = words.filter(w => !STOP.has(w));
  if (meaningful.length) words = meaningful;
  if (!words.length) return { hits: [], related: [] };

  const related = [];
  const groups = words.map(w => {
    // palavras curtas ("fé", "paz") só inteiras; as maiores valem como começo
    const own = w.length <= 3 ? ` ${w} ` : ` ${w}`;
    const extra = (SYNONYMS[w] || []).map(s => {
      related.push(s.replace('*', '…'));
      return s.endsWith('*') ? ` ${s.slice(0, -1)}` : ` ${s} `;
    });
    return [own, ...extra];
  });

  const hits = [];
  for (const x of verses) {
    if (groups.every(g => g.some(term => x.n.includes(term)))) hits.push({ b: x.b, c: x.c, v: x.v, t: x.t });
  }
  return { hits, related };
}

onmessage = async ({ data }) => {
  latest = data.id;
  try {
    if (!verses) {
      if (!loading) loading = load(data.files).catch(err => { loading = null; throw err; });
      await loading;
    }
    if (data.id !== latest) return;
    postMessage({ id: data.id, type: 'result', ...search(data.q) });
  } catch (e) {
    postMessage({ id: data.id, type: 'error' });
  }
};
