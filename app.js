const db = supabase.createClient(CONFIG.url, CONFIG.key);
const $ = s => document.querySelector(s);
const say = t => $('#msg').textContent = t || '';
let user = null;

function el(tag, props = {}, ...kids) {
  const n = Object.assign(document.createElement(tag), props);
  n.append(...kids);
  return n;
}
async function run(query) {
  say('');
  const { error } = await query;
  if (error) say(error.message);
  await load();
}
const button = (text, onclick, className = '') => el('button', { type: 'button', textContent: text, onclick, className });

function rename(table, column, row, label) {
  const v = prompt(label, row[column]);
  if (v === null) return;
  if (!v.trim()) return say('It can’t be empty.');
  run(db.from(table).update({ [column]: v.trim() }).eq('id', row.id));
}
function addForm(placeholder, save) {
  const input = el('input', { placeholder, maxLength: 500 });
  input.setAttribute('aria-label', placeholder);
  return el('form', { className: 'row', onsubmit: e => {
    e.preventDefault();
    const v = input.value.trim();
    v ? save(v) : say('Type something first.');
  } }, input, el('button', { textContent: 'Add' }));
}
function itemRow(item) {
  const box = el('input', { type: 'checkbox', checked: item.done,
    onchange: () => run(db.from('items').update({ done: box.checked }).eq('id', item.id)) });
  box.setAttribute('aria-label', 'Done: ' + item.text);
  return el('li', { className: item.done ? 'done' : '' }, box, el('span', { textContent: item.text }),
    button('Edit', () => rename('items', 'text', item, 'Edit item')),
    button('Delete', () => run(db.from('items').delete().eq('id', item.id)), 'bad'));
}
function listCard(list) {
  const items = list.items.sort((a, b) => a.done - b.done || a.id - b.id);
  return el('section', {},
    el('div', { className: 'row' }, el('h2', { textContent: list.name }),
      button('Rename', () => rename('lists', 'name', list, 'List name')),
      button('Delete', () => confirm(`Delete “${list.name}” and all its items?`) &&
        run(db.from('lists').delete().eq('id', list.id)), 'bad')),
    el('small', { textContent: items.filter(i => !i.done).length + ' open' }),
    el('ul', {}, ...items.map(itemRow)),
    addForm('Add an item', text => run(db.from('items').insert({ list_id: list.id, text }))));
}
async function load() {
  if (!user) return;
  const { data, error } = await db.from('lists').select('*, items(*)').order('id');
  if (error) return say(error.message);
  if (!user) return;
  $('#lists').replaceChildren(...(data.length ? data.map(listCard) : [el('p', { textContent: 'No lists yet. Name one above to start.' })]));
}
function show(session) {
  user = session?.user || null;
  $('#auth').hidden = !!user;
  $('#app').hidden = !user;
  history.replaceState(null, '', user ? '#lists' : '#login');
  $('#who').textContent = user?.email || '';
  if (!user) $('#lists').replaceChildren();
  load();
}
$('#auth').onsubmit = async e => {
  e.preventDefault();
  say('');
  const email = $('#email').value.trim(), password = $('#pass').value;
  if (!email || !password) return say('Enter both email and password.');
  const signup = e.submitter?.value === 'up';
  const { data, error } = signup ? await db.auth.signUp({ email, password }) : await db.auth.signInWithPassword({ email, password });
  if (error) return say(error.message);
  if (signup && !data.session) return say('Check your email to confirm, or that account already exists.');
  $('#pass').value = '';
};
$('#newlist').onsubmit = e => {
  e.preventDefault();
  const input = e.target.querySelector('input'), name = input.value.trim();
  if (!name) return say('Give the list a name.');
  input.value = '';
  run(db.from('lists').insert({ name }));
};
$('#out').onclick = () => db.auth.signOut();
window.onhashchange = () => history.replaceState(null, '', user ? '#lists' : '#login');
let current;
db.auth.onAuthStateChange((_, session) => {
  const id = session?.user.id || null;
  if (id === current) return;
  current = id;
  setTimeout(() => show(session));
});
