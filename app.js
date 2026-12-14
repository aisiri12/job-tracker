const STATUSES = ['Applied', 'Interview', 'Offer', 'Rejected'];
const $ = (s) => document.querySelector(s);
let jobs = [];

const el = (tag, text = '') => Object.assign(document.createElement(tag), { textContent: text });

async function api(url, method = 'GET', body) {
  const res = await fetch(url, {
    method,
    headers: body && { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Request failed.');
  return res.status === 204 ? null : res.json();
}

async function run(action) {
  try {
    await action();
    jobs = await api('/api/jobs');
    $('#message').textContent = '';
    render();
  } catch (err) {
    $('#message').textContent = err.message;
  }
}

function card(job) {
  const item = el('article');
  const row = el('div');
  const select = el('select');
  select.setAttribute('aria-label', 'Status');
  STATUSES.forEach((s) => select.add(new Option(s, s, false, s === job.status)));
  select.onchange = () => run(() => api(`/api/jobs/${job.id}`, 'PATCH', { status: select.value }));
  const remove = el('button', 'Delete');
  remove.onclick = () => confirm(`Delete ${job.company}?`) && run(() => api(`/api/jobs/${job.id}`, 'DELETE'));
  row.append(select, remove);
  item.append(el('strong', job.company), el('p', job.role), row);
  return item;
}

function render() {
  const q = $('#search').value.toLowerCase();
  const shown = jobs.filter((j) => `${j.company} ${j.role}`.toLowerCase().includes(q));
  $('#board').replaceChildren(...STATUSES.map((status) => {
    const list = shown.filter((j) => j.status === status);
    const column = el('section');
    column.append(el('h2', `${status} (${list.length})`), ...list.map(card));
    return column;
  }));
}

$('#form').onsubmit = (e) => {
  e.preventDefault();
  const form = e.target;
  run(async () => {
    await api('/api/jobs', 'POST', Object.fromEntries(new FormData(form)));
    form.reset();
  });
};
$('#search').oninput = render;
run(async () => {});
