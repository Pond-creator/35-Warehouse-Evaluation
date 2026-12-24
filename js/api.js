// เรียกหลังบ้าน (POST text/plain กัน CORS preflight · รหัส/token ไม่อยู่ใน URL) + ตัวช่วยหน้าจอ
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

const Store = {
  get(k) { try { return JSON.parse(localStorage.getItem('ev35_' + k)); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('ev35_' + k, JSON.stringify(v)); } catch (e) {} },
  del(k) { try { localStorage.removeItem('ev35_' + k); } catch (e) {} }
};

const Api = (() => {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const url = local ? '/api' : API_URL;
  const RETRY = ['forms', 'adminInit', 'results', 'submit'];   // ส่งซ้ำได้ปลอดภัย (submit กันซ้ำด้วยรหัสใบ)

  async function once(body) {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 45000);
    try {
      const r = await fetch(url, { method: 'POST', body: JSON.stringify(body), headers: { 'Content-Type': 'text/plain;charset=utf-8' }, signal: ac.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }
  // คืนผลเสมอ ไม่ throw: {success, message, code}
  return async function call(action, data = {}) {
    if (!url) return { success: false, code: 'NET', message: 'ยังไม่ได้ใส่ URL หลังบ้านใน js/config.js' };
    const body = { action, ...data };
    for (let i = RETRY.includes(action) ? 1 : 0; ; i--) {
      try { return await once(body); } catch (e) {
        if (i <= 0) return { success: false, code: 'NET', message: 'ติดต่อระบบไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่' };
        await new Promise(r => setTimeout(r, 1200));
      }
    }
  };
})();

const UI = (() => {
  let n = 0;
  function busy(text) {
    let el = $('#busy');
    if (!el) { document.body.insertAdjacentHTML('beforeend', '<div id="busy" role="status"><div class="spin"></div><span></span></div>'); el = $('#busy'); }
    n = Math.max(0, n + (text ? 1 : -1));
    if (text) $('span', el).textContent = text;
    el.classList.toggle('on', n > 0);
  }
  async function run(text, p) { busy(text); try { return await p; } finally { busy(); } }

  // กล่องข้อความ: คืนค่าปุ่มที่กด (null = ปิด) · html ต้อง esc มาแล้ว
  function dialog({ title, html = '', buttons = [{ text: 'ตกลง', value: true, main: true }], onSubmit }) {
    return new Promise(done => {
      const d = document.createElement('dialog');
      d.innerHTML = `<form method="dialog"><h2>${esc(title)}</h2><div class="dlg">${html}</div><p class="err" role="alert"></p><div class="dlg-btns">${buttons.map((b, i) => `<button type="${b.main ? 'submit' : 'button'}" class="btn ${b.main ? 'main' : ''}" data-i="${i}">${esc(b.text)}</button>`).join('')}</div></form>`;
      document.body.append(d);
      let val = null;
      $$('button[data-i]', d).forEach(b => { if (b.type === 'button') b.onclick = () => { val = buttons[b.dataset.i].value; d.close(); }; });
      $('form', d).onsubmit = async e => {
        e.preventDefault();
        const main = buttons.find(b => b.main);
        if (onSubmit) {
          const err = await onSubmit(Object.fromEntries(new FormData(e.target)));
          if (err) { $('.err', d).textContent = err; return; }
        }
        val = main ? main.value : true; d.close();
      };
      d.onclose = () => { d.remove(); done(val); };
      d.showModal();
    });
  }
  const alert = (title, text = '', ok = 'ตกลง') => dialog({ title, html: `<p>${esc(text)}</p>`, buttons: [{ text: ok, value: true, main: true }] });
  const confirm = (title, text, yes, no = 'ยกเลิก') => dialog({ title, html: `<p>${esc(text)}</p>`, buttons: [{ text: no, value: false }, { text: yes, value: true, main: true }] });
  function toast(t) {
    const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = t;
    document.body.append(el); setTimeout(() => el.remove(), 3500);
  }
  return { run, dialog, alert, confirm, toast };
})();
