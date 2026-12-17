const API_BASE = 'https://smart-price-hunter-api.vangelis-xyxoc.workers.dev';
const STORAGE_KEY = 'smart_price_hunter_tasks';
const queryEl = document.querySelector('#query');
const tasksEl = document.querySelector('#tasks');
const countEl = document.querySelector('#taskCount');
const toastEl = document.querySelector('#toast');
const statusEl = document.querySelector('#connectionStatus');
const searchBtn = document.querySelector('#searchBtn');
let tasks = loadTasks();

function loadTasks() {
  try { const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(v) ? v : []; }
  catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function toast(message) {
  toastEl.textContent = message; toastEl.classList.add('show'); clearTimeout(toast.timer);
  toast.timer = setTimeout(() => toastEl.classList.remove('show'), 3600);
}
function parseQuery(text) {
  const lower = text.toLowerCase().replace(/ё/g, 'е'); const filters = {};
  const budget = text.match(/(?:до|не дороже|максимум)\s*([\d\s.,]+)\s*(?:сум|сўм)?/i);
  if (budget) { const n = Number(budget[1].replace(/[^\d]/g, '')); if (n > 0) filters.maxPrice = n; }
  const size = lower.match(/размер\s*(\d{1,2}(?:[.,]\d)?)/i); if (size) filters.size = size[1].replace(',', '.');
  const colors = [
    ['чёрный', /черн(ый|ая|ое|ые|ого|ой|ых|ому|ым|ыми|ую)?/], ['белый', /бел(ый|ая|ое|ые|ого|ой|ых|ому|ым|ыми|ую)?/],
    ['серый', /сер(ый|ая|ое|ые|ого|ой|ых|ому|ым|ыми|ую)?/], ['синий', /син(ий|яя|ее|ие|его|ей|их|ему|им|ими|юю)/],
    ['красный', /красн(ый|ая|ое|ые|ого|ой|ых|ому|ым|ыми|ую)?/], ['зелёный', /зелен(ый|ая|ое|ые|ого|ой|ых|ому|ым|ыми|ую)?/],
    ['хаки', /хаки/], ['оливковый', /оливк(овый|овая|овое|овые|ого|ой|ых|ому|ым|ыми|овую)?/]
  ];
  const color = colors.find(([, re]) => re.test(lower)); if (color) filters.color = color[0];
  const brands = ['Nike','Adidas','Puma','Reebok','New Balance','Asics','Samsung','Apple','Xiaomi','Sony','Bosch','HP','Lenovo'];
  const brand = brands.find(x => lower.includes(x.toLowerCase())); if (brand) filters.brand = brand;
  if (/кроссов|кед|ботин|обув/.test(lower)) filters.category = 'Обувь';
  else if (/телефон|смартфон/.test(lower)) filters.category = 'Смартфоны';
  else if (/ноутбук/.test(lower)) filters.category = 'Ноутбуки';
  else if (/телевизор/.test(lower)) filters.category = 'Телевизоры';
  return filters;
}
function price(value) { return new Intl.NumberFormat('ru-RU').format(value) + ' сум'; }
function el(tag, cls, text) { const node = document.createElement(tag); if (cls) node.className = cls; if (text !== undefined) node.textContent = text; return node; }
function render() {
  countEl.textContent = tasks.length; tasksEl.replaceChildren();
  if (!tasks.length) {
    const empty = el('div', 'empty-state');
    empty.innerHTML = '<div class="empty-icon">⌕</div><strong>Пока ничего не отслеживается</strong><p>Добавь поисковый запрос — он появится здесь.</p>';
    tasksEl.append(empty); return;
  }
  for (const task of tasks) {
    const card = el('article', 'task'); const top = el('div', 'task-top');
    top.append(el('div', 'task-title', task.query), el('span', 'demo-tag', 'ЗАПРОС СОХРАНЁН'));
    const note = el('div', 'task-note', 'Запрос сохранён на этом устройстве. Это ещё не активное отслеживание товара: для него нужно выбрать конкретную карточку и вариант SKU.');
    const f = task.filters || {}; const details = [];
    if (f.brand) details.push('Бренд: ' + f.brand); if (f.category) details.push('Категория: ' + f.category);
    if (f.color) details.push('Цвет: ' + f.color); if (f.size) details.push('Размер: ' + f.size);
    if (f.maxPrice) details.push('Бюджет: до ' + price(f.maxPrice));
    const info = el('div', 'task-note', details.join(' · ') || 'Фильтры не распознаны');
    const actions = el('div', 'task-actions'); actions.append(el('span', 'task-note', new Date(task.createdAt).toLocaleString('ru-RU')));
    const remove = el('button', '', 'Удалить'); remove.addEventListener('click', () => { tasks = tasks.filter(x => x.id !== task.id); saveTasks(); render(); toast('Запрос удалён.'); });
    actions.append(remove); card.append(top, note, info, actions); tasksEl.append(card);
  }
}
async function checkBackend() {
  try {
    const r = await fetch(API_BASE + '/api/health', { cache: 'no-store' }); const data = await r.json();
    const ok = r.ok && data.ok === true; statusEl.classList.toggle('online', ok);
    statusEl.innerHTML = '<i></i>' + (ok ? (data.databaseConfigured ? 'СЕРВЕР И БАЗА НА СВЯЗИ' : 'СЕРВЕР НА СВЯЗИ') : 'СЕРВЕР НЕДОСТУПЕН');
    statusEl.title = ok ? 'Backend отвечает. Поиск Uzum: ' + data.liveUzumSearch : 'Проверьте Worker';
  } catch { statusEl.classList.remove('online'); statusEl.innerHTML = '<i></i> НЕТ СВЯЗИ С СЕРВЕРОМ'; }
}
async function runSearch() {
  const query = queryEl.value.trim(); if (!query) { toast('Напиши, какой товар нужно найти.'); queryEl.focus(); return; }
  const task = { id: String(Date.now()) + Math.random(), query, filters: parseQuery(query), createdAt: new Date().toISOString() };
  if (!tasks.some(x => x.query.toLowerCase() === query.toLowerCase())) { tasks.unshift(task); saveTasks(); render(); }
  searchBtn.disabled = true; searchBtn.textContent = 'Проверяем…';
  try {
    const r = await fetch(API_BASE + '/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query, filters: task.filters }) });
    const data = await r.json().catch(() => ({}));
    if (r.status === 503 && data.code === 'UZUM_QUERY_NOT_CONFIGURED') {
      toast('Запрос сохранён. Поиск каталога Uzum пока не активирован: не показываем выдуманные товары.'); return;
    }
    if (!r.ok) throw new Error(data.message || data.error || 'Ошибка поиска');
    toast('Поиск завершён. Найдено карточек: ' + (data.items || []).length);
  } catch (e) { toast('Запрос сохранён, но сервер поиска недоступен: ' + e.message); }
  finally { searchBtn.disabled = false; searchBtn.innerHTML = 'Найти <span>→</span>'; }
}
searchBtn.addEventListener('click', runSearch);
queryEl.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') runSearch(); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(console.error));
render(); checkBackend();
