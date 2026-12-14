const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/63JT26983A';

const ad = document.querySelector('.card-ad');
document.querySelectorAll('.switch button').forEach((b) => b.addEventListener('click', () => {
  ad.dataset.state = b.dataset.v;
  document.querySelectorAll('.switch button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));

const form = document.getElementById('lead');
const msg = document.getElementById('msg');
document.querySelectorAll('[data-topic]').forEach((a) => a.addEventListener('click', () => {
  form.elements.topic.value = a.dataset.topic;
}));

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.phone.trim()) { msg.textContent = 'Заполните имя и контакт.'; return; }
  if (!form.elements.consent.checked) { msg.textContent = 'Отметьте согласие на обработку данных.'; return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  msg.textContent = 'Отправляем…';
  try {
    const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    msg.textContent = 'Заявка отправлена, скоро свяжемся с вами.';
  } catch (err) {
    msg.textContent = 'Не получилось отправить. Напишите в Telegram @ramonpicturies или позвоните +7 (918) 948-61-75.';
  } finally {
    btn.disabled = false;
  }
});
