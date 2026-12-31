const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/63JT26983A';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Всё о рекламе и маркировке"],
    ["max_2/channel", "MAX · Малое дело"],
    ["max_3/channel", "MAX · Селлерская · Ozon и Wildberries"],
    ["max_4/channel", "MAX · Клуб директоров: бизнес, маркетинг и менеджмент"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}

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
  {
    const fields = e.currentTarget.elements;
    if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
    const feedback = document.getElementById('msg');
    const contactField = fields.phone;
    const value = contactField.value.trim();
    const digits = value.replace(/\D/g, '');
    const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
      && (!/^\+7/.test(value) || digits.length === 11);
    const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
    if (!fields.name.value.trim()) {
      feedback.textContent = 'Укажите, как к вам обращаться.';
      fields.name.focus();
      return;
    }
    if (!phone && !handle) {
      feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
      contactField.focus();
      return;
    }
  }
  const data = Object.fromEntries(new FormData(form));
  if (!data.name.trim() || !data.phone.trim()) { msg.textContent = 'Заполните имя и контакт.'; return; }
  if (!form.elements.consent.checked) { msg.textContent = 'Отметьте согласие на обработку данных.'; return; }
  const btn = form.querySelector('button[type=submit]');
  btn.disabled = true;
  msg.textContent = 'Отправляем…';
  try {
    const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(withChecklistSource(data)) });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    msg.textContent = 'Заявка отправлена, скоро свяжемся с вами.';
  } catch (err) {
    msg.textContent = 'Не получилось отправить. Напишите в Telegram @ramonpicturies или позвоните +7 (918) 948-61-75.';
  } finally {
    btn.disabled = false;
  }
});
