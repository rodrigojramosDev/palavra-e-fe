/* Palavra & Fé — aplicativo (100% estático, sem dependências) */
(function () {
  'use strict';

  const STORAGE_KEY = 'palavra_e_fe_v3';
  const APP_URL = 'https://rodrigojramosdev.github.io/palavra-e-fe/';
  const MENTORAHUB_URL = 'https://sites.google.com/view/mentorahub/?utm_source=palavra_e_fe';
  const BIBLE_CACHE = 'pef-biblia-v1'; // o mesmo nome usado no sw.js
  const APP_NAME = 'Palavra & Fé';

  // [arquivo, nome, capítulos] — os 39 primeiros são o Antigo Testamento
  const BIBLE_BOOKS = `01-GEN:Gênesis:50,02-EXO:Êxodo:40,03-LEV:Levítico:27,04-NUM:Números:36,05-DEU:Deuteronômio:34,06-JOS:Josué:24,07-JDG:Juízes:21,08-RUT:Rute:4,09-1SA:1 Samuel:31,10-2SA:2 Samuel:24,11-1KI:1 Reis:22,12-2KI:2 Reis:25,13-1CH:1 Crônicas:29,14-2CH:2 Crônicas:36,15-EZR:Esdras:10,16-NEH:Neemias:13,17-EST:Ester:10,18-JOB:Jó:42,19-PSA:Salmos:150,20-PRO:Provérbios:31,21-ECC:Eclesiastes:12,22-SNG:Cânticos:8,23-ISA:Isaías:66,24-JER:Jeremias:52,25-LAM:Lamentações:5,26-EZK:Ezequiel:48,27-DAN:Daniel:12,28-HOS:Oseias:14,29-JOL:Joel:3,30-AMO:Amós:9,31-OBA:Obadias:1,32-JON:Jonas:4,33-MIC:Miqueias:7,34-NAM:Naum:3,35-HAB:Habacuque:3,36-ZEP:Sofonias:3,37-HAG:Ageu:2,38-ZEC:Zacarias:14,39-MAL:Malaquias:4,40-MAT:Mateus:28,41-MRK:Marcos:16,42-LUK:Lucas:24,43-JHN:João:21,44-ACT:Atos:28,45-ROM:Romanos:16,46-1CO:1 Coríntios:16,47-2CO:2 Coríntios:13,48-GAL:Gálatas:6,49-EPH:Efésios:6,50-PHP:Filipenses:4,51-COL:Colossenses:4,52-1TH:1 Tessalonicenses:5,53-2TH:2 Tessalonicenses:3,54-1TI:1 Timóteo:6,55-2TI:2 Timóteo:4,56-TIT:Tito:3,57-PHM:Filemom:1,58-HEB:Hebreus:13,59-JAS:Tiago:5,60-1PE:1 Pedro:5,61-2PE:2 Pedro:3,62-1JN:1 João:5,63-2JN:2 João:1,64-3JN:3 João:1,65-JUD:Judas:1,66-REV:Apocalipse:22`
    .split(',').map((s, i) => { const [c, n, ch] = s.split(':'); return { c, n, ch: Number(ch), t: i < 39 ? 'AT' : 'NT' }; });

  // Reserva usada somente se ./data/devocionais.json não puder ser lido
  let DEVOTIONALS = [{
    id: 'd12', mood: 'Gratidão', theme: 'Fidelidade de Deus', title: 'O socorro vem do Senhor',
    verse: '“O meu socorro vem do Senhor, que fez o céu e a terra.”', ref: 'Salmos 121:2 (ARC-1911)',
    reflection: 'As pessoas podem falhar ou se atrasar, mas o guarda de Israel não dorme. Olhe para o Alto antes de olhar para o problema.',
    action: 'Desafio de hoje: relembre uma oração que Deus já respondeu na sua vida.',
    prayer: 'Senhor, obrigado porque o meu socorro vem de Ti e não das circunstâncias. Em nome de Jesus, amém.',
    declaration: 'Meu socorro vem do Senhor, Criador dos céus e da terra.'
  }];

  const MOODS = ['Ansiedade', 'Família', 'Finanças / Trabalho', 'Luta / Medo', 'Sabedoria', 'Gratidão'];
  const SHORTCUTS = [['Salmo 23', 'Salmos', 23], ['Salmo 91', 'Salmos', 91], ['Salmo 121', 'Salmos', 121], ['Salmo 1', 'Salmos', 1], ['Provérbios 3', 'Provérbios', 3], ['João 14', 'João', 14], ['Mateus 6', 'Mateus', 6], ['Romanos 8', 'Romanos', 8], ['Filipenses 4', 'Filipenses', 4]];

  // Cada dia: [livro, capítulo, referência, nota, versículo inicial]
  const PLANS = [
    { id: 'familia', title: 'Paz no lar e família', desc: '7 dias firmando a casa na Palavra, no respeito e na oração.', days: [
      ['Josué', 24, 'Josué 24:15', 'Eu e a minha casa serviremos ao Senhor.', 15], ['Salmos', 127, 'Salmos 127:1', 'Entregar o sustento e a proteção do lar a Deus.', 1], ['Provérbios', 15, 'Provérbios 15:1', 'A resposta branda desvia o furor.', 1], ['Colossenses', 3, 'Colossenses 3:13', 'Perdão e unidade cristã.', 13], ['Provérbios', 22, 'Provérbios 22:6', 'Ensinar princípios bíblicos desde cedo.', 6], ['Efésios', 5, 'Efésios 5:25', 'Amor e cuidado no casamento.', 25], ['Salmos', 91, 'Salmos 91', 'Oração de cobertura sobre o lar.', 0]] },
    { id: 'provisao', title: 'Sabedoria e provisão', desc: 'Princípios bíblicos de trabalho honesto e mordomia.', days: [
      ['Provérbios', 3, 'Provérbios 3:5–6', 'Confiar em Deus antes de decidir.', 5], ['Provérbios', 10, 'Provérbios 10:4', 'Diligência no trabalho.', 4], ['Salmos', 23, 'Salmos 23', 'O Senhor é o meu pastor.', 0], ['Provérbios', 21, 'Provérbios 21:5', 'Planos feitos com prudência.', 5], ['Malaquias', 3, 'Malaquias 3:10', 'Fidelidade e coração generoso.', 10], ['Colossenses', 3, 'Colossenses 3:23', 'Excelência como para o Senhor.', 23], ['Filipenses', 4, 'Filipenses 4:19', 'Provisão fiel de Deus em Cristo.', 19]] },
    { id: 'fe', title: 'Fé em tempos difíceis', desc: 'Firmeza espiritual para atravessar lutas sem recuar.', days: [
      ['Salmos', 46, 'Salmos 46:1', 'Deus é refúgio e fortaleza.', 1], ['Isaías', 41, 'Isaías 41:10', 'Não temas, Eu sou contigo.', 10], ['Romanos', 8, 'Romanos 8:31', 'Se Deus é por nós, quem será contra nós?', 31], ['Salmos', 121, 'Salmos 121', 'Meu socorro vem do Senhor.', 0], ['Tiago', 1, 'Tiago 1:2–5', 'Perseverança e sabedoria.', 2], ['2 Coríntios', 5, '2 Coríntios 5:7', 'Andar por fé, não por vista.', 7], ['João', 16, 'João 16:33', 'Bom ânimo e vitória em Cristo.', 33]] },
    { id: 'oracao', title: 'Vida constante de oração', desc: 'Construa o hábito diário de buscar a Deus.', days: [
      ['Mateus', 6, 'Mateus 6:6–13', 'Oração em secreto e Pai Nosso.', 6], ['Jeremias', 33, 'Jeremias 33:3', 'Clama a mim, e responder-te-ei.', 3], ['1 Tessalonicenses', 5, '1 Tessalonicenses 5:17', 'Orai sem cessar.', 17], ['Tiago', 5, 'Tiago 5:16', 'A oração do justo pode muito.', 16], ['Marcos', 11, 'Marcos 11:24', 'Orar com fé.', 24], ['Salmos', 5, 'Salmos 5:3', 'A primeira hora da manhã com Deus.', 3], ['Filipenses', 4, 'Filipenses 4:6–7', 'A paz que excede o entendimento.', 6]] }
  ];

  const $ = id => document.getElementById(id);
  const each = (sel, fn) => document.querySelectorAll(sel).forEach(fn);
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const slug = s => norm(s).replace(/\s+/g, '-');
  const bookByName = n => BIBLE_BOOKS.find(b => b.n === n);

  function el(tag, props, ...kids) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([k, v]) => {
      if (k === 'onclick' || k === 'onchange' || k === 'onsubmit') node[k] = v;
      else if (k === 'text') node.textContent = v;
      else if (v !== false && v != null) node.setAttribute(k, v === true ? '' : v);
    });
    node.append(...kids.filter(Boolean));
    return node;
  }
  const button = (text, onclick, cls) => el('button', { type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), text, onclick });
  const waUrl = text => 'https://wa.me/?text=' + encodeURIComponent(text);

  // ---------- datas ----------
  const pad = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => iso(new Date());
  const daysAgo = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - n); return d; };
  const dayNumber = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000); };
  const todayIndex = () => dayNumber() % DEVOTIONALS.length;

  // ---------- estado ----------
  function freshState() {
    return { activeTab: 'hoje', fontScale: 1.05, theme: 'claro', testament: 'all', selectedBook: 'Salmos', selectedChapter: 23, selectedPlanId: null, planDone: {}, favorites: [], savedVerses: [], prayers: [], readDates: [], reminderTime: '0700', mentorDismissed: 0, engaged: false };
  }
  // Aceita somente campos conhecidos e do tipo certo; também migra dados antigos
  function sanitize(raw) {
    const s = freshState();
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return s;
    const str = v => typeof v === 'string';
    if (['hoje', 'leitor', 'planos', 'favoritos'].includes(raw.activeTab)) s.activeTab = raw.activeTab;
    if (['claro', 'sepia', 'dark'].includes(raw.theme)) s.theme = raw.theme;
    if (['all', 'AT', 'NT'].includes(raw.testament)) s.testament = raw.testament;
    if (Number.isFinite(raw.fontScale)) s.fontScale = Math.min(1.55, Math.max(0.95, raw.fontScale));
    if (bookByName(raw.selectedBook)) s.selectedBook = raw.selectedBook;
    if (Number.isInteger(raw.selectedChapter) && raw.selectedChapter > 0) s.selectedChapter = raw.selectedChapter;
    if (PLANS.some(p => p.id === raw.selectedPlanId)) s.selectedPlanId = raw.selectedPlanId;
    if (raw.planDone && typeof raw.planDone === 'object') Object.keys(raw.planDone).forEach(k => { if (raw.planDone[k]) s.planDone[k] = true; });
    if (Array.isArray(raw.favorites)) s.favorites = raw.favorites.filter(str);
    if (Array.isArray(raw.savedVerses)) s.savedVerses = raw.savedVerses.filter(v => v && str(v.ref) && str(v.text)).map(v => ({ ref: v.ref, text: v.text }));
    if (Array.isArray(raw.prayers)) s.prayers = raw.prayers.filter(p => p && str(p.text)).map((p, i) => ({ id: str(p.id) ? p.id : 'p_' + Date.now() + '_' + i, text: p.text, answered: !!p.answered }));
    const dates = Array.isArray(raw.readDates) ? raw.readDates : [raw.lastReadDate];
    s.readDates = [...new Set(dates.filter(d => str(d) && /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort().slice(-400);
    if (str(raw.reminderTime) && /^\d{4}$/.test(raw.reminderTime)) s.reminderTime = raw.reminderTime;
    if (Number.isFinite(raw.mentorDismissed)) s.mentorDismissed = raw.mentorDismissed;
    s.engaged = !!raw.engaged;
    return s;
  }
  // Libera o espaço que a versão antiga ocupava com livros da Bíblia
  function freeOldBookCache() {
    try { Object.keys(localStorage).filter(k => k.startsWith('pef_book_')).forEach(k => localStorage.removeItem(k)); } catch (e) {}
  }
  function loadState() {
    try { return sanitize(JSON.parse(localStorage.getItem(STORAGE_KEY))); } catch (e) { return freshState(); }
  }
  freeOldBookCache();
  let state = loadState();
  let devOffset = 0;        // navegação Anterior/Próximo, só nesta visita
  let pinnedDevId = null;   // devocional aberto por link ou por tema
  let shownDay = today();

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (e) { showToast('Não consegui salvar neste aparelho. Libere espaço no navegador.'); }
  }

  // ---------- avisos ----------
  let toastTimer = 0;
  let undoFn = null;
  function showToast(msg, undo) {
    $('toast-text').textContent = msg;
    undoFn = undo || null;
    $('toast-undo').hidden = !undoFn;
    $('toast').hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').hidden = true; undoFn = null; }, undo ? 9000 : 3500);
  }
  $('toast-undo').onclick = () => { const fn = undoFn; undoFn = null; $('toast').hidden = true; if (fn) fn(); };

  async function copyText(text, msg) {
    try { await navigator.clipboard.writeText(text); showToast(msg); return; } catch (e) {}
    const ta = el('textarea');
    ta.value = text;
    (document.querySelector('dialog[open]') || document.body).appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    ta.remove();
    showToast(ok ? msg : 'Não foi possível copiar.');
  }
  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // ---------- áudio (um trecho curto por vez) ----------
  let speech = null;
  function stopSpeech() {
    if (speech) { speech.btn.textContent = 'Ouvir'; speech = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  function splitForSpeech(text) {
    const parts = [];
    let cur = '';
    String(text).split(/(?<=[.!?;:,])\s+/).forEach(p => {
      if (cur && (cur + ' ' + p).length > 180) { parts.push(cur); cur = p; }
      else cur = cur ? cur + ' ' + p : p;
    });
    if (cur) parts.push(cur);
    return parts;
  }
  function speak(texts, btn) {
    if (!('speechSynthesis' in window)) { showToast('Este navegador não lê em voz alta.'); return; }
    const same = speech && speech.btn === btn;
    stopSpeech();
    if (same) return;
    const job = { btn, queue: texts.flatMap(splitForSpeech), i: 0 };
    speech = job;
    btn.textContent = 'Parar áudio';
    const voice = speechSynthesis.getVoices().find(v => /pt[-_]BR/i.test(v.lang));
    const next = () => {
      if (speech !== job) return; // áudio antigo: ignora
      if (job.i >= job.queue.length) { btn.textContent = 'Ouvir'; speech = null; return; }
      const u = new SpeechSynthesisUtterance(job.queue[job.i++]);
      u.lang = 'pt-BR'; u.rate = 0.95;
      if (voice) u.voice = voice;
      u.onend = next;
      u.onerror = () => { if (speech === job) stopSpeech(); };
      job.current = u; // mantém referência (evita corte no Chrome)
      speechSynthesis.speak(u);
    };
    next();
  }

  // ---------- Bíblia ----------
  const bookMemory = {};
  async function fetchBook(book) {
    if (bookMemory[book.c]) return bookMemory[book.c];
    const url = `./texto/json/${book.c}.json`;
    let resp = null;
    try { if ('caches' in window) resp = await (await caches.open(BIBLE_CACHE)).match(url); } catch (e) {}
    if (!resp) resp = await fetch(url);
    if (!resp.ok) throw new Error('indisponível');
    const data = await resp.json();
    bookMemory[book.c] = data;
    return data;
  }
  async function chapterVerses(book, ch) {
    const data = await fetchBook(book);
    return data.filter(v => Number(v.cap) === ch).map(v => [Number(v.vers), String(v.texto).trim()]);
  }
  const refLink = (book, ch, v) => `${APP_URL}?ref=${slug(book.n)}-${ch}${v ? '-' + v : ''}`;
  const isMarked = ref => state.savedVerses.some(v => v.ref === ref);

  let current = null;  // { book, ch, verses }
  let openToken = 0;

  async function openChapter(bookName, chapNum, targetVerse) {
    const book = bookByName(bookName) || bookByName('Salmos');
    const ch = Math.max(1, Math.min(book.ch, Number(chapNum) || 1));
    const token = ++openToken;
    stopSpeech();
    current = null;
    state.selectedBook = book.n; state.selectedChapter = ch;
    saveState(); syncSelectors();
    $('chapter-reader').hidden = false;
    $('chapter-title').textContent = `${book.n} ${ch}`;
    $('chapter-verses').replaceChildren();
    $('chapter-error').hidden = true;
    $('chapter-loading').hidden = false;
    $('btn-wa-chapter').removeAttribute('href');
    let verses = [];
    try { verses = await chapterVerses(book, ch); } catch (e) {}
    if (token !== openToken) return; // a pessoa já pediu outro capítulo
    $('chapter-loading').hidden = true;
    if (!verses.length) {
      $('chapter-error').hidden = false;
      $('btn-retry-chapter').onclick = () => openChapter(book.n, ch, targetVerse);
      return;
    }
    current = { book, ch, verses };
    renderVerses(targetVerse);
    $('btn-wa-chapter').href = waUrl(chapterShareText());
    const target = $('chapter-verses').querySelector('.alvo');
    (target || $('chapter-title')).focus({ preventScroll: true });
    (target || $('chapter-reader')).scrollIntoView({ block: target ? 'center' : 'start' });
  }
  function renderVerses(targetVerse) {
    if (!current) return;
    const { book, ch, verses } = current;
    $('chapter-verses').replaceChildren(...verses.map(([v, text]) => {
      const ref = `${book.n} ${ch}:${v}`;
      const marked = isMarked(ref);
      return el('button', { type: 'button', class: 'verso' + (marked ? ' grifado' : '') + (v === targetVerse ? ' alvo' : ''), onclick: () => openVerse(ref, text, book, ch, v) },
        el('sup', { text: v }), document.createTextNode(text), marked ? el('span', { class: 'oculto', text: ' (grifado)' }) : null);
    }));
  }
  // Só versículos inteiros; o restante fica no link
  function chapterShareText() {
    const { book, ch, verses } = current;
    let body = '';
    let complete = true;
    for (const [v, t] of verses) {
      const line = `${v} ${t}\n`;
      if (body.length + line.length > 1400) { complete = false; break; }
      body += line;
    }
    return `*${book.n} ${ch}* (Almeida ARC 1911)\n\n${body}\n${complete ? 'Leia no Palavra & Fé' : 'Continue lendo'}: ${refLink(book, ch)}`;
  }
  function stepChapter(delta) {
    let i = BIBLE_BOOKS.findIndex(b => b.n === state.selectedBook);
    let ch = state.selectedChapter + delta;
    if (ch > BIBLE_BOOKS[i].ch) { i = (i + 1) % 66; ch = 1; }
    if (ch < 1) { i = (i + 65) % 66; ch = BIBLE_BOOKS[i].ch; }
    openChapter(BIBLE_BOOKS[i].n, ch);
  }

  function openVerse(ref, text, book, ch, v) {
    $('verse-title').textContent = ref;
    $('verse-text').textContent = text;
    const mark = $('btn-verse-mark');
    mark.textContent = isMarked(ref) ? 'Tirar grifo' : 'Grifar';
    mark.onclick = () => {
      $('verse-modal').close();
      if (isMarked(ref)) removeVerse(ref);
      else { state.savedVerses.push({ ref, text }); state.engaged = true; saveState(); renderVerses(); renderFavorites(); showToast(`Grifado: ${ref}`); }
    };
    $('btn-verse-wa').href = waUrl(`“${text}”\n— ${ref} (ARC 1911)\n\n${refLink(book, ch, v)}`);
    $('btn-verse-card').onclick = () => { $('verse-modal').close(); openCard({ theme: 'Palavra de Deus', verse: `“${text}”`, ref: `${ref} (ARC 1911)`, link: refLink(book, ch, v), file: slug(book.n) + `-${ch}-${v}` }); };
    $('verse-modal').showModal();
  }
  function removeVerse(ref) {
    const removed = state.savedVerses.find(x => x.ref === ref);
    state.savedVerses = state.savedVerses.filter(x => x.ref !== ref);
    saveState(); renderVerses(); renderFavorites();
    showToast(`Grifo removido: ${ref}`, () => { state.savedVerses.push(removed); saveState(); renderVerses(); renderFavorites(); });
  }

  function syncSelectors() {
    const bSel = $('select-book');
    if (!bSel.options.length) bSel.replaceChildren(...BIBLE_BOOKS.map(b => el('option', { value: b.n, text: b.n })));
    bSel.value = state.selectedBook;
    fillChapters(bookByName(state.selectedBook), state.selectedChapter);
  }
  function fillChapters(book, selected) {
    const cSel = $('select-chapter');
    cSel.replaceChildren(...Array.from({ length: book.ch }, (_, i) => el('option', { value: i + 1, text: i + 1 })));
    cSel.value = String(Math.min(book.ch, selected || 1));
  }
  function renderBooks() {
    each('.filtro', b => b.setAttribute('aria-pressed', String(b.dataset.testament === state.testament)));
    const q = norm($('book-search').value.trim());
    $('books-grid').replaceChildren(...BIBLE_BOOKS
      .filter(b => (state.testament === 'all' || b.t === state.testament) && norm(b.n).includes(q))
      .map(b => el('button', { type: 'button', class: 'btn', 'aria-label': `${b.n}, ${b.ch} capítulos`, onclick: () => openChapter(b.n, 1) },
        el('span', { text: b.n }), el('small', { text: b.ch }))));
  }

  // ---------- busca ----------
  let worker = null;
  let searchId = 0;
  let hits = [];
  let shown = 0;
  let related = [];

  function parseReference(q) {
    const m = norm(q).trim().match(/^(.+?)\s*(\d+)(?:\s*[:.,]\s*(\d+))?$/);
    if (!m) return null;
    let name = m[1].trim().replace(/\s+/g, ' ');
    if (name === 'salmo') name = 'salmos';
    const book = BIBLE_BOOKS.find(b => norm(b.n) === name);
    return book ? { book, ch: Number(m[2]), v: m[3] ? Number(m[3]) : 0 } : null;
  }
  function ensureWorker() {
    if (worker) return;
    worker = new Worker('./busca-worker.js');
    worker.onmessage = ({ data }) => {
      if (data.id !== searchId) return;
      if (data.type === 'progress') {
        $('search-progress').hidden = false;
        $('search-progress').value = data.done;
        $('search-status').textContent = `Preparando a Bíblia para a busca: ${data.done} de 66 livros`;
        return;
      }
      $('search-progress').hidden = true;
      if (data.type === 'error') { $('search-status').textContent = 'Não consegui carregar a Bíblia toda. Confira a internet e toque em Procurar de novo.'; return; }
      hits = data.hits; related = data.related; shown = 0;
      $('search-results').replaceChildren();
      $('search-status').textContent = hits.length
        ? `${hits.length} versículo(s) encontrado(s).` + (related.length ? ` Incluímos também palavras da ARC 1911: ${related.join(', ')}.` : '')
        : 'Nada encontrado. Tente uma palavra mais simples.';
      showMore();
    };
    worker.onerror = () => { $('search-progress').hidden = true; $('search-status').textContent = 'A busca não funcionou neste navegador.'; worker = null; };
  }
  function showMore() {
    hits.slice(shown, shown + 20).forEach(h => {
      const book = BIBLE_BOOKS[h.b];
      $('search-results').append(el('li', {}, el('button', { type: 'button', class: 'item resultado', onclick: () => openChapter(book.n, h.c, h.v) },
        el('span', { class: 'titulo', text: `${book.n} ${h.c}:${h.v}` }), el('span', { class: 'escritura', text: h.t }))));
    });
    shown = Math.min(hits.length, shown + 20);
    $('btn-more-results').hidden = shown >= hits.length;
  }
  $('search-form').onsubmit = e => {
    e.preventDefault();
    const q = $('search-input').value.trim();
    searchId++;
    $('search-results').replaceChildren();
    $('btn-more-results').hidden = true;
    $('search-progress').hidden = true;
    if (q.length < 2) { $('search-status').textContent = 'Digite pelo menos 2 letras.'; return; }
    const ref = parseReference(q);
    if (ref) { $('search-status').textContent = ''; $('search-input').blur(); openChapter(ref.book.n, ref.ch, ref.v); return; }
    $('search-input').blur();
    $('search-status').textContent = 'Procurando…';
    ensureWorker();
    worker.postMessage({ id: searchId, q, files: BIBLE_BOOKS.map(b => b.c) });
  };
  $('btn-more-results').onclick = showMore;

  // ---------- baixar a Bíblia ----------
  async function offlineCount() {
    if (!('caches' in window)) return -1;
    const keys = await (await caches.open(BIBLE_CACHE)).keys();
    return keys.filter(r => r.url.includes('/texto/json/')).length;
  }
  async function refreshOffline() {
    try {
      const n = await offlineCount();
      if (n < 0) return;
      $('btn-offline').disabled = n >= 66;
      $('btn-offline').textContent = n >= 66 ? '✓ Bíblia guardada no aparelho' : 'Baixar a Bíblia';
    } catch (e) {}
  }
  $('btn-offline').onclick = async () => {
    if (!('caches' in window)) { showToast('Este navegador não permite guardar a Bíblia.'); return; }
    const btn = $('btn-offline');
    btn.disabled = true;
    try {
      const cache = await caches.open(BIBLE_CACHE);
      for (let i = 0; i < BIBLE_BOOKS.length; i++) {
        const url = `./texto/json/${BIBLE_BOOKS[i].c}.json`;
        $('offline-status').textContent = `Baixando ${i + 1} de 66: ${BIBLE_BOOKS[i].n}`;
        if (!(await cache.match(url))) {
          const resp = await fetch(url);
          if (!resp.ok) throw new Error('falhou');
          await cache.put(url, resp);
        }
      }
      $('offline-status').textContent = 'Pronto! Agora você pode ler sem internet.';
    } catch (e) {
      $('offline-status').textContent = 'Parou no meio. Toque de novo para continuar.';
      btn.disabled = false;
    }
    refreshOffline();
  };

  // ---------- leitura, sequência, convite ----------
  function streak() {
    const set = new Set(state.readDates);
    let start = set.has(today()) ? 0 : 1; // hoje ainda pode ser feito
    let n = 0;
    while (set.has(iso(daysAgo(start + n)))) n++;
    return n;
  }
  function registerRead() {
    const t = today();
    const first = !state.readDates.includes(t);
    if (first) state.readDates.push(t);
    state.engaged = true;
    saveState(); renderHabit(); renderMentor();
    return first;
  }
  function renderHabit() {
    const n = streak();
    $('streak-badge').textContent = n ? `🔥 ${n} ${n === 1 ? 'dia seguido' : 'dias seguidos'}` : (state.readDates.length ? 'Que bom ter você de volta. Comece de novo hoje.' : 'Comece hoje a sua sequência');
    const set = new Set(state.readDates);
    $('week').replaceChildren(...[6, 5, 4, 3, 2, 1, 0].map(i => {
      const d = daysAgo(i);
      const done = set.has(iso(d));
      const name = d.toLocaleDateString('pt-BR', { weekday: 'long' });
      return el('li', { class: done ? 'lido' : '', 'aria-label': `${name}: ${done ? 'lido' : 'sem leitura'}` },
        document.createTextNode(name.slice(0, 3)), el('span', { 'aria-hidden': 'true', text: done ? '✓' : d.getDate() }));
    }));
    const done = set.has(today());
    $('btn-mark-read').textContent = done ? '✓ Lido hoje' : 'Amém, li hoje';
    $('btn-mark-read').classList.toggle('feito', done);
  }
  function renderMentor() {
    const recentlyDismissed = Date.now() - state.mentorDismissed < 30 * 86400000;
    $('mentor-cta').hidden = !(state.readDates.includes(today()) && !recentlyDismissed);
  }

  // ---------- Hoje ----------
  function currentDev() {
    const pinned = pinnedDevId && DEVOTIONALS.find(d => d.id === pinnedDevId);
    const len = DEVOTIONALS.length;
    return pinned || DEVOTIONALS[((todayIndex() + devOffset) % len + len) % len];
  }
  const devLink = dev => `${APP_URL}?d=${encodeURIComponent(dev.id)}`;
  const devShareText = dev => `*${dev.title}*\n\n${dev.verse}\n— ${dev.ref}\n\n${dev.reflection}\n\n*Oração:* ${dev.prayer}\n*Declaração:* ${dev.declaration}\n\nOuça e leia no Palavra & Fé: ${devLink(dev)}`;

  function renderToday() {
    const dev = currentDev();
    const now = new Date();
    const hour = now.getHours();
    $('hero-greeting').textContent = hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
    $('hero-date').textContent = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });
    $('dev-when').textContent = DEVOTIONALS.indexOf(dev) === todayIndex() ? 'Devocional de hoje' : 'Outro devocional';
    ['theme', 'title', 'verse', 'ref', 'reflection', 'action', 'prayer', 'declaration'].forEach(k => { $('dev-' + k).textContent = dev[k] || ''; });
    $('dev-simple').hidden = !dev.simple;
    $('dev-simple').textContent = dev.simple ? `Em palavras de hoje (explicação, não é o texto bíblico): ${dev.simple}` : '';
    const fav = state.favorites.includes(dev.id);
    $('btn-fav-today').textContent = fav ? '✓ Salvo' : 'Salvar';
    $('btn-fav-today').setAttribute('aria-pressed', String(fav));
    $('btn-wa-today').href = waUrl(devShareText(dev));
    $('btn-continue-reading').textContent = `Continuar: ${state.selectedBook} ${state.selectedChapter}`;

    const plan = PLANS.find(p => p.id === state.selectedPlanId);
    const nextDay = plan ? plan.days.findIndex((_, i) => !state.planDone[`${plan.id}_${i + 1}`]) : -1;
    $('btn-plan-today').hidden = nextDay < 0;
    if (nextDay >= 0) $('btn-plan-today').textContent = `Plano: dia ${nextDay + 1} de ${plan.title}`;

    $('mood-pills').replaceChildren(...MOODS.map(m => {
      const b = button(m, () => chooseMood(m));
      b.setAttribute('aria-pressed', String(dev.mood === m));
      return b;
    }));
    renderReminder();
    renderHabit();
  }
  function chooseMood(mood) {
    const list = DEVOTIONALS.filter(d => d.mood === mood);
    if (!list.length) return;
    const cur = currentDev();
    const i = cur.mood === mood ? list.findIndex(d => d.id === cur.id) + 1 : dayNumber();
    pinnedDevId = list[i % list.length].id;
    stopSpeech(); renderToday();
    $('dev-title').closest('article').scrollIntoView({ block: 'start' });
  }
  function stepDev(delta) {
    const i = DEVOTIONALS.indexOf(currentDev());
    pinnedDevId = null;
    devOffset = i - todayIndex() + delta;
    stopSpeech(); renderToday();
  }

  // ---------- lembrete ----------
  function reminderStamp() {
    const d = new Date();
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  }
  function renderReminder() {
    $('gcal-time').value = state.reminderTime;
    const t = $('gcal-time').value || '0700';
    const start = `${reminderStamp()}T${t}00`;
    const end = `${reminderStamp()}T${t.slice(0, 2)}1500`;
    $('btn-gcal-habit').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      + `&text=${encodeURIComponent('Devocional Diário | ' + APP_NAME)}&dates=${start}/${end}`
      + `&recur=${encodeURIComponent('RRULE:FREQ=DAILY')}&details=${encodeURIComponent('Momento de Palavra e oração: ' + APP_URL)}`;
  }
  function downloadIcs() {
    const t = state.reminderTime;
    const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MentoraHub//Palavra e Fe//PT', 'BEGIN:VEVENT',
      'UID:devocional-diario@palavra-e-fe', `DTSTAMP:${now}`, `DTSTART:${reminderStamp()}T${t}00`, 'DURATION:PT15M', 'RRULE:FREQ=DAILY',
      `SUMMARY:Devocional Diário | ${APP_NAME}`, `DESCRIPTION:${APP_URL}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Hora do devocional', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    download(new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' }), 'lembrete-palavra-e-fe.ics');
    showToast('Abra o arquivo baixado para adicionar à agenda.');
  }

  // ---------- imagem para Status ----------
  let card = null;
  function wrapLines(ctx, text, width) {
    const lines = [];
    let cur = '';
    text.split(/\s+/).forEach(w => {
      const test = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(test).width > width) { lines.push(cur); cur = w; } else cur = test;
    });
    if (cur) lines.push(cur);
    return lines;
  }
  function drawCard(info) {
    const c = el('canvas');
    c.width = 1080; c.height = 1920;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
    grad.addColorStop(0, '#0f172a'); grad.addColorStop(0.65, '#1e293b'); grad.addColorStop(1, '#451a03');
    ctx.fillStyle = grad; ctx.fillRect(0, 0, 1080, 1920);
    ctx.strokeStyle = 'rgba(251,191,36,0.35)'; ctx.lineWidth = 4; ctx.strokeRect(60, 100, 960, 1720);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fcd34d'; ctx.font = 'bold 38px system-ui, sans-serif';
    ctx.fillText(info.theme.toUpperCase(), 540, 260);
    ctx.fillStyle = '#d97706'; ctx.fillRect(460, 300, 160, 6);
    // diminui a letra até o versículo caber
    let size = 80, lines;
    do { ctx.font = `italic ${size}px Georgia, serif`; lines = wrapLines(ctx, info.verse, 860); size -= 2; }
    while (lines.length * size * 1.45 > 1060 && size > 30);
    const lh = Math.round((size + 2) * 1.45);
    ctx.fillStyle = '#ffffff';
    let y = 920 - ((lines.length - 1) * lh) / 2;
    lines.forEach(l => { ctx.fillText(l, 540, y); y += lh; });
    ctx.fillStyle = '#fde68a'; ctx.font = 'bold 40px system-ui, sans-serif';
    ctx.fillText(info.ref, 540, Math.min(y + 50, 1550));
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(340, 1620, 400, 2);
    ctx.fillStyle = '#ffffff'; ctx.font = '700 40px system-ui, sans-serif';
    ctx.fillText('Palavra & Fé • MentoraHub', 540, 1690);
    ctx.fillStyle = '#e2e8f0'; ctx.font = '30px system-ui, sans-serif';
    ctx.fillText(APP_URL.replace('https://', '').replace(/\/$/, ''), 540, 1750);
    return c;
  }
  function openCard(info) {
    stopSpeech();
    card = { info, blob: null };
    const canvas = drawCard(info);
    $('card-image').src = canvas.toDataURL('image/png');
    $('card-image').alt = `Imagem com o texto: ${info.verse} ${info.ref}`;
    const job = card;
    canvas.toBlob(blob => { job.blob = blob; }, 'image/png');
    $('card-modal').showModal();
  }
  function saveCard() {
    if (!card || !card.blob) { showToast('A imagem ainda está sendo preparada.'); return; }
    download(card.blob, `palavra-e-fe-${card.info.file}.png`);
    showToast('Imagem baixada. Poste no seu Status.');
  }
  async function shareCard() {
    if (!card || !card.blob) { showToast('A imagem ainda está sendo preparada.'); return; }
    const file = new File([card.blob], `palavra-e-fe-${card.info.file}.png`, { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], text: `${card.info.ref}\n${card.info.link}` }); return; }
      catch (e) { if (e.name === 'AbortError') return; }
    }
    saveCard();
  }

  // ---------- planos ----------
  const planCount = p => p.days.filter((_, i) => state.planDone[`${p.id}_${i + 1}`]).length;
  function renderPlans() {
    $('plans-list').replaceChildren(...PLANS.map(p => el('button', {
      type: 'button', class: 'item plano', 'aria-pressed': String(state.selectedPlanId === p.id),
      onclick: () => { state.selectedPlanId = p.id; saveState(); renderPlans(); renderToday(); $('plan-detail-title').focus(); }
    }, el('span', { class: 'titulo', text: `${p.title} (${planCount(p)}/7)` }), el('span', { text: p.desc }))));

    const plan = PLANS.find(p => p.id === state.selectedPlanId);
    $('plan-detail').hidden = !plan;
    if (!plan) return;
    const done = planCount(plan);
    $('plan-detail-title').textContent = plan.title;
    $('plan-detail-desc').textContent = plan.desc;
    $('plan-detail-progress').textContent = done === 7 ? 'Plano concluído! Glória a Deus.' : `${done} de 7 dias`;
    $('plan-detail-bar').value = done;
    $('plan-days').replaceChildren(...plan.days.map(([b, ch, ref, note, v], i) => {
      const key = `${plan.id}_${i + 1}`;
      const ok = !!state.planDone[key];
      const check = el('input', { type: 'checkbox', checked: ok, id: 'chk_' + key, onchange: () => {
        if (check.checked) state.planDone[key] = true; else delete state.planDone[key];
        saveState();
        if (check.checked && registerRead()) showToast('Dia concluído. Deus abençoe!');
        renderPlans(); renderToday();
        const again = $('chk_' + key); if (again) again.focus();
      } });
      return el('div', { class: 'item' + (ok ? ' feito' : '') },
        el('label', { class: 'marcar' }, check, el('span', { class: 'titulo', text: `Dia ${i + 1}: ${ref}` })),
        el('p', { text: note }),
        el('div', { class: 'linha' },
          button('Abrir leitura', () => { showTab('leitor'); openChapter(b, ch, v); }, 'escuro'),
          el('a', { class: 'btn whats', target: '_blank', rel: 'noopener', text: 'WhatsApp', href: waUrl(`*${plan.title} — Dia ${i + 1}*\n${ref}: ${note}\n\nLeia comigo: ${refLink(bookByName(b), ch, v)}`) })));
    }));
  }

  // ---------- oração e favoritos ----------
  let editingId = null;
  function renderFavorites() {
    const items = [];
    DEVOTIONALS.filter(d => state.favorites.includes(d.id)).forEach(d => items.push(el('li', { class: 'item' },
      el('span', { class: 'titulo', text: d.title }), el('span', { text: d.ref }),
      el('div', { class: 'linha' },
        button('Abrir', () => { pinnedDevId = d.id; showTab('hoje'); }),
        button('Remover', () => toggleFavorite(d.id), 'perigo')))));
    state.savedVerses.forEach(v => items.push(el('li', { class: 'item' },
      el('span', { class: 'titulo', text: v.ref }), el('span', { class: 'escritura', text: v.text }),
      el('div', { class: 'linha' },
        el('a', { class: 'btn whats', target: '_blank', rel: 'noopener', text: 'WhatsApp', href: waUrl(`“${v.text}”\n— ${v.ref} (ARC 1911)\n\n${APP_URL}`) }),
        button('Remover', () => removeVerse(v.ref), 'perigo')))));
    if (!items.length) items.push(el('li', { class: 'suave', text: 'Nada salvo ainda. Salve um devocional ou toque em um versículo da Bíblia para grifar.' }));
    $('favorites-list').replaceChildren(...items);
    renderPrayers();
  }
  function renderPrayers() {
    const answered = state.prayers.filter(p => p.answered).length;
    $('prayer-stats').textContent = `${answered} ${answered === 1 ? 'respondida' : 'respondidas'}`;
    if (!state.prayers.length) { $('prayers-list').replaceChildren(el('li', { class: 'suave', text: 'Nenhum pedido anotado ainda.' })); return; }
    $('prayers-list').replaceChildren(...state.prayers.map(p => {
      if (p.id === editingId) {
        const input = el('input', { type: 'text', id: 'edit_input', maxlength: 500, 'aria-label': 'Editar pedido' });
        input.value = p.text;
        const save = () => { const t = input.value.trim(); if (!t) return; p.text = t; editingId = null; saveState(); renderPrayers(); };
        input.onkeydown = e => { if (e.key === 'Enter') save(); };
        return el('li', { class: 'item' }, input, el('div', { class: 'linha' }, button('Salvar', save, 'escuro'), button('Cancelar', () => { editingId = null; renderPrayers(); })));
      }
      const check = el('input', { type: 'checkbox', checked: p.answered, id: 'chk_' + p.id, onchange: () => { p.answered = check.checked; saveState(); renderPrayers(); const again = $('chk_' + p.id); if (again) again.focus(); } });
      return el('li', { class: 'item' + (p.answered ? ' feito' : '') },
        el('label', { class: 'marcar' }, check, el('span', { class: 'titulo', text: p.text })),
        el('div', { class: 'linha' },
          button('Editar', () => { editingId = p.id; renderPrayers(); $('edit_input').focus(); }),
          button('Excluir', () => {
            const at = state.prayers.indexOf(p);
            state.prayers.splice(at, 1); saveState(); renderPrayers();
            showToast('Pedido excluído.', () => { state.prayers.splice(at, 0, p); saveState(); renderPrayers(); });
          }, 'perigo')));
    }));
  }
  function toggleFavorite(id) {
    const has = state.favorites.includes(id);
    state.favorites = has ? state.favorites.filter(x => x !== id) : [...state.favorites, id];
    if (!has) state.engaged = true;
    saveState(); renderToday(); renderFavorites();
    showToast(has ? 'Removido dos salvos.' : 'Salvo.', has ? () => toggleFavorite(id) : null);
  }

  // ---------- abas e aparência ----------
  function applyPrefs() {
    document.documentElement.style.setProperty('--escala', (state.fontScale / 1.05).toFixed(3));
    document.body.classList.toggle('theme-sepia', state.theme === 'sepia');
    document.body.classList.toggle('theme-dark', state.theme === 'dark');
    $('btn-theme').textContent = 'Tema: ' + { claro: 'Claro', sepia: 'Sépia', dark: 'Noturno' }[state.theme];
    document.querySelector('meta[name="theme-color"]').content = { claro: '#0f172a', sepia: '#3b2f20', dark: '#0f172a' }[state.theme];
  }
  function showTab(tab) {
    if (tab !== state.activeTab) stopSpeech();
    state.activeTab = tab; saveState();
    each('.aba', b => { if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    ['hoje', 'leitor', 'planos', 'favoritos'].forEach(id => { $('tab-' + id).hidden = id !== tab; });
    if (tab === 'hoje') renderToday();
    if (tab === 'leitor') { syncSelectors(); refreshOffline(); }
    if (tab === 'planos') renderPlans();
    if (tab === 'favoritos') renderFavorites();
  }

  // ---------- eventos ----------
  each('.aba', b => { b.onclick = () => { showTab(b.dataset.tab); window.scrollTo(0, 0); }; });
  $('btn-font-up').onclick = () => { state.fontScale = Math.min(1.55, state.fontScale + 0.1); saveState(); applyPrefs(); };
  $('btn-font-down').onclick = () => { state.fontScale = Math.max(0.95, state.fontScale - 0.1); saveState(); applyPrefs(); };
  $('btn-theme').onclick = () => { const t = ['claro', 'sepia', 'dark']; state.theme = t[(t.indexOf(state.theme) + 1) % 3]; saveState(); applyPrefs(); };

  $('btn-mark-read').onclick = () => {
    if (!registerRead()) { showToast('Você já marcou a leitura de hoje.'); return; }
    const n = streak();
    showToast(`Amém! ${n} ${n === 1 ? 'dia' : 'dias seguidos'}.`);
  };
  $('btn-listen-today').onclick = () => {
    const d = currentDev();
    speak([d.title + '.', d.ref.replace('(ARC-1911)', '') + '.', d.verse, d.reflection, 'Oração: ' + d.prayer, 'Declaração de fé: ' + d.declaration], $('btn-listen-today'));
  };
  $('btn-fav-today').onclick = () => toggleFavorite(currentDev().id);
  $('btn-copy-today').onclick = () => copyText(devShareText(currentDev()), 'Devocional copiado.');
  $('btn-card-preview').onclick = () => { const d = currentDev(); openCard({ theme: d.theme, verse: d.verse, ref: d.ref, link: devLink(d), file: d.id }); };
  $('btn-prev-dev').onclick = () => stepDev(-1);
  $('btn-next-dev').onclick = () => stepDev(1);
  $('gcal-time').onchange = () => { state.reminderTime = $('gcal-time').value; saveState(); renderReminder(); };
  $('btn-ics').onclick = downloadIcs;
  $('btn-continue-reading').onclick = () => { showTab('leitor'); openChapter(state.selectedBook, state.selectedChapter); };
  $('btn-plan-today').onclick = () => { showTab('planos'); $('plan-detail').scrollIntoView({ block: 'start' }); };

  $('select-book').onchange = () => fillChapters(bookByName($('select-book').value), 1);
  $('select-chapter').onchange = () => openChapter($('select-book').value, Number($('select-chapter').value));
  $('btn-open-selected').onclick = () => openChapter($('select-book').value, Number($('select-chapter').value));
  $('btn-chap-prev').onclick = () => stepChapter(-1);
  $('btn-chap-next').onclick = () => stepChapter(1);
  $('btn-listen-chapter').onclick = () => { if (current) speak([`${current.book.n}, capítulo ${current.ch}.`, ...current.verses.map(v => v[1])], $('btn-listen-chapter')); };
  $('btn-copy-chapter').onclick = () => { if (current) copyText(`${current.book.n} ${current.ch} (ARC 1911)\n\n${current.verses.map(([v, t]) => `${v} ${t}`).join('\n')}\n\n${refLink(current.book, current.ch)}`, 'Capítulo copiado.'); };
  $('book-search').oninput = renderBooks;
  each('.filtro', b => { b.onclick = () => { state.testament = b.dataset.testament; saveState(); renderBooks(); }; });
  $('featured-passages').replaceChildren(...SHORTCUTS.map(([label, b, ch]) => button(label, () => openChapter(b, ch))));

  $('prayer-form').onsubmit = e => {
    e.preventDefault();
    const text = $('prayer-input').value.trim();
    if (!text) return;
    state.prayers.push({ id: 'p_' + Date.now(), text, answered: false });
    $('prayer-input').value = '';
    state.engaged = true; saveState(); renderPrayers(); showToast('Pedido anotado.');
  };
  $('btn-export-backup').onclick = () => {
    download(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }), `palavra-e-fe-copia-${today()}.json`);
    showToast('Cópia baixada.');
  };
  $('input-import-backup').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    try {
      const raw = JSON.parse(await file.text());
      const valid = raw && !Array.isArray(raw) && ['prayers', 'savedVerses', 'favorites'].some(k => Array.isArray(raw[k]));
      if (!valid) throw new Error('não é uma cópia');
      const previous = state;
      state = sanitize(raw);
      state.activeTab = 'favoritos';
      saveState(); applyPrefs(); showTab('favoritos');
      showToast('Cópia restaurada.', () => { state = previous; saveState(); applyPrefs(); showTab('favoritos'); });
    } catch (err) { showToast('Este arquivo não é uma cópia do Palavra & Fé.'); }
  };

  $('mentor-link').href = MENTORAHUB_URL;
  $('mentor-footer').href = MENTORAHUB_URL;
  $('mentor-dismiss').onclick = () => { state.mentorDismissed = Date.now(); saveState(); renderMentor(); };

  $('btn-download-card-png').onclick = saveCard;
  $('btn-share-card').onclick = shareCard;
  $('btn-copy-card-text').onclick = () => { if (card) copyText(`${card.info.verse}\n— ${card.info.ref}\n\n${card.info.link}`, 'Texto copiado.'); };
  $('btn-close-card').onclick = () => $('card-modal').close();
  $('btn-verse-close').onclick = () => $('verse-modal').close();

  // Se o app ficar aberto de um dia para o outro
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || shownDay === today()) return;
    shownDay = today(); devOffset = 0; pinnedDevId = null;
    renderToday(); renderMentor();
  });
  window.addEventListener('pagehide', stopSpeech);

  // ---------- início ----------
  // Links compartilhados: ?d=d4  ou  ?ref=salmos-23  ou  ?ref=joao-3-16
  function openFromLink() {
    const params = new URLSearchParams(location.search);
    const m = (params.get('ref') || '').match(/^(.+?)-(\d+)(?:-(\d+))?$/);
    const book = m && BIBLE_BOOKS.find(b => slug(b.n) === m[1]);
    if (book) { showTab('leitor'); openChapter(book.n, Number(m[2]), Number(m[3] || 0)); return; }
    const d = params.get('d');
    if (d) { pinnedDevId = d; showTab('hoje'); return; }
    showTab(state.activeTab);
  }

  applyPrefs();
  renderBooks();
  syncSelectors();
  renderMentor();
  openFromLink();

  fetch('./data/devocionais.json')
    .then(r => (r.ok ? r.json() : null))
    .then(list => {
      if (!Array.isArray(list) || !list.length) return;
      DEVOTIONALS = list;
      renderToday();
      if (state.activeTab === 'favoritos') renderFavorites();
    })
    .catch(() => {});

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
})();
