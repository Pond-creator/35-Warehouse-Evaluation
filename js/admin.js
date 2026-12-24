// หลังบ้าน: ใส่รหัส → Dashboard / แก้ไขฟอร์ม / เปลี่ยนรหัส
(() => {
  const app = $('#app'), TK = 'ev35_token';
  let token = sessionStorage.getItem(TK) || '', data = null, tab = 'dash', formId = '', jobId = '', res = null, person = '', draft = null, wt = null, wtTouched = false;   // wt = เปอร์เซ็นต์ที่กำลังแก้
  let lang = I18N.REPORT[Store.get('report_lang')] ? Store.get('report_lang') : 'th';   // ภาษาหน้ารายงาน (หน้าแก้ฟอร์ม/เปลี่ยนรหัสเป็นไทย)

  async function api(action, body, text) {
    const r = await UI.run(text, Api(action, { ...body, token }));
    if (r.code === 'AUTH') { sessionStorage.removeItem(TK); token = ''; if (Editor.isDirty()) await relogin(); else login(r.message); return null; }
    return r;
  }
  const setToken = t => { token = t; sessionStorage.setItem(TK, t); };

  function login(msg = '') {
    app.innerHTML = `<form class="login"><h1>หลังบ้านใบประเมิน</h1><label class="fl">รหัสผ่าน<input type="password" name="pw" autocomplete="current-password" required autofocus></label><p class="err" role="alert">${esc(msg)}</p><button class="btn main">เข้าสู่หลังบ้าน</button><a href="./">← กลับหน้าประเมิน</a></form>`;
    $('form').onsubmit = async e => {
      e.preventDefault();
      const r = await UI.run('กำลังตรวจรหัส...', Api('login', { password: e.target.pw.value }));
      if (!r.success) { $('.err').textContent = r.message; e.target.pw.select(); return; }
      setToken(r.token); start();
    };
    $('input').focus();
  }
  // รหัสหมดอายุระหว่างแก้ฟอร์ม: ใส่รหัสในกล่อง งานที่แก้ค้างไม่หาย
  const relogin = () => UI.dialog({ title: 'หมดเวลา กรุณาใส่รหัสอีกครั้ง', html: '<p>สิ่งที่แก้ค้างไว้ยังอยู่ ใส่รหัสแล้วกดทำรายการอีกครั้ง</p><label>รหัสผ่าน<input type="password" name="pw" required></label>', buttons: [{ text: 'ตกลง', value: true, main: true }],
    onSubmit: async v => { const r = await Api('login', { password: v.pw }); if (!r.success) return r.message; setToken(r.token); } });

  async function start() {
    const r = await api('adminInit', {}, 'กำลังโหลด...');
    if (!r) return;
    if (!r.success) { app.innerHTML = `<p class="loading">${esc(r.message)}<br><br><button class="btn" data-a="reload">ลองใหม่</button></p>`; return; }
    data = r;
    if (!data.forms.some(f => f.config.id === formId)) formId = data.forms[0].config.id;
    shell(); show();
  }
  function shell() {
    const R = I18N.REPORT[tab === 'dash' ? lang : 'th'];
    document.documentElement.lang = tab === 'dash' ? lang : 'th';
    app.innerHTML = `${tab === 'dash' ? I18N.bar(lang) : ''}<header class="top"><div><h1>${R.head}</h1></div><a class="btn" href="./">${R.back}</a></header>
      <nav class="tabs"><button data-tab="dash">${R.dash}</button><button data-tab="edit">${R.edit}</button><button data-tab="pw">${R.pw}</button><button data-a="logout">${R.out}</button></nav><div id="body"></div>`;
  }
  const formSel = (id, l = 'th') => `<label>${I18N.REPORT[l].form}<select id="${id}">${data.forms.map(f => `<option value="${f.config.id}" ${f.config.id === formId ? 'selected' : ''}>${esc(I18N.pick(f.config, 'title', f.config.title, l))}${f.config.active ? '' : ` (${I18N.REPORT[l].closedForm})`}</option>`).join('')}</select></label>`;

  function show() {
    $$('[data-tab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.tab === tab));
    if (tab === 'dash') dash(); else if (tab === 'edit') edit(); else pw();
  }

  // ---------- Dashboard ----------
  async function dash(keep) {   // keep = แค่เปลี่ยนภาษา ใช้ผลที่โหลดไว้แล้ว
    const R = I18N.REPORT[lang];
    const jobs = data.jobs.filter(j => j.form_id === formId).reverse();
    if (!jobs.some(j => j.job_id === jobId)) jobId = jobs.find(j => j.open).job_id;
    const job = jobs.find(j => j.job_id === jobId);
    $('#body').innerHTML = `<div class="bar-row">${formSel('fsel', lang)}<label>${R.job}<select id="jsel">${jobs.map(j => `<option value="${j.job_id}" ${j === job ? 'selected' : ''}>${esc(Dashboard.jobLabel(j, lang))}</option>`).join('')}</select></label><span class="sp"></span>
      <button class="btn" data-a="refresh">${R.refresh}</button><button class="btn" data-a="excel" disabled>${R.excel}</button>${job.open ? `<button class="btn main" data-a="close" disabled>${R.close}</button>` : ''}</div>
      ${job.open ? '' : `<p class="mute" style="margin-bottom:14px">${R.closedAt(esc(job.closed_at))} · ${R.wLock}</p>`}<div id="res"></div>`;
    if (!keep) wt = null;
    const want = jobId, r = keep && res && res.job.job_id === jobId ? res : await api('results', { job_id: jobId }, R.loading);
    if (!r || want !== jobId || tab !== 'dash') return;
    if (!r.success) { $('#res').innerHTML = `<p class="loading">${esc(r.message)}</p>`; return; }
    res = r; draw();
    $$('[data-a=excel],[data-a=close]').forEach(b => { b.disabled = !res.rows.length; });
  }
  const draw = () => { $('#res').innerHTML = Dashboard.html(res, person, lang, wt); };

  // ---------- แก้เปอร์เซ็นต์บทบาทที่หัวตาราง ----------
  function editWeights(id) {
    wt = {}; wtTouched = false;
    res.config.roles.filter(r => r.active).forEach(r => { wt[r.id] = r.weight; });
    draw(); const i = $(`[data-w="${id}"]`); i.focus(); i.select();
  }
  function typeWeight(t) {   // แก้ช่องแรก = ช่องอื่นเป็น 0 รอให้กรอกจนครบ 100%
    wt[t.dataset.w] = t.value;
    if (!wtTouched) { wtTouched = true; $$('[data-w]').forEach(i => { if (i !== t) { i.value = 0; wt[i.dataset.w] = 0; } }); }
    const n = Dashboard.weightNote(wt, I18N.REPORT[lang]);
    $('#wnote').textContent = n.text; $('#wnote').className = n.ok ? 'ok' : ''; $('[data-a=wsave]').disabled = !n.ok;
  }
  async function saveWeights() {
    const f = data.forms.find(x => x.config.id === formId), config = JSON.parse(JSON.stringify(f.config));
    config.roles.forEach(r => { if (r.id in wt) r.weight = Math.max(0, Number(wt[r.id]) || 0); });
    const r = await api('saveForm', { config, round: f.round, base_ver: f.ver }, 'กำลังบันทึกเปอร์เซ็นต์...');
    if (!r) return;
    if (!r.success) return UI.alert('ยังบันทึกไม่สำเร็จ', r.message);
    const y = scrollY; await start(); scrollTo(0, y);
    UI.toast('บันทึกเปอร์เซ็นต์แล้ว คะแนนรวมคิดใหม่ตามนี้');
  }

  async function closeJob() {
    let count = 0, wantXls = true;
    const name = `${res.config.title} ${res.job.round}`;
    const ok = await UI.dialog({
      title: 'บันทึกงานประเมินนี้', html: `<p>งานนี้มี ${res.rows.length} ใบ บันทึกแล้วจะรับใบเพิ่มไม่ได้ หน้าประเมินจะเริ่มงานใหม่ทันที ข้อมูลเดิมกลับมาดูและโหลดได้ตลอด</p>
        <label>ชื่องาน<input type="text" name="name" maxlength="120" required value="${esc(name)}"></label><label>ชื่อรอบใหม่ที่จะเริ่ม<input type="text" name="new_round" maxlength="60" required placeholder="เช่น Q1/2027"></label><label class="ck"><input type="checkbox" name="xls" checked> โหลด Excel หลังบันทึก</label>`,
      buttons: [{ text: 'ยกเลิก', value: false }, { text: 'บันทึกงาน', value: true, main: true }],
      onSubmit: async v => { const r = await Api('closeJob', { token, job_id: jobId, name: v.name, new_round: v.new_round }); if (!r.success) return r.message; count = r.count; wantXls = !!v.xls; }
    });
    if (!ok) return;
    const id = jobId;
    if (wantXls) { const r = await api('results', { job_id: id }, 'กำลังสร้าง Excel...'); if (r && r.success) Dashboard.excel(r); }
    jobId = ''; person = '';   // กลับมาที่งานล่าสุด (งานใหม่ที่เพิ่งเปิด)
    await start();
    UI.toast(`บันทึกงานแล้ว ${count} ใบ`);
  }

  // ---------- แก้ไขฟอร์ม ----------
  function edit() {
    $('#body').innerHTML = `<div class="bar-row">${draft ? '<h2>ฟอร์มใหม่ (ยังไม่ซิงค์)</h2>' : formSel('esel')}<span class="sp"></span>${draft ? '<button class="btn" data-a="drop">ยกเลิกฟอร์มใหม่</button>' : '<button class="btn" data-a="add">+ เพิ่มฟอร์ม</button>'}</div><div id="ed"></div>`;
    Editor.mount($('#ed'), draft || data.forms.find(f => f.config.id === formId), !!draft, sync, {
      canTr: (data.features || []).includes('tr'),
      translate: async (texts, to, text) => { const r = await api('translate', { texts, to }, text); if (!r) return null; if (!r.success) { await UI.alert('แปลอัตโนมัติไม่สำเร็จ', r.message); return null; } return r.texts; }
    });
  }
  async function sync(d, dropped) {
    const r = await api('saveForm', { config: d.config, round: d.round, base_ver: d.ver }, 'กำลังซิงค์...');
    if (!r) return;
    if (!r.success) return UI.alert('ยังซิงค์ไม่สำเร็จ', r.message);
    Editor.clean(); draft = null; formId = r.form.config.id;
    const y = scrollY; await start(); scrollTo(0, y);
    UI.toast('ซิงค์เรียบร้อย หน้าประเมินใช้ฟอร์มล่าสุดแล้ว');
    if (dropped) UI.alert('คำแปลที่ต้องแปลใหม่', `ข้อความไทยเปลี่ยนไป ระบบจึงล้างคำแปลเดิม ${dropped} จุด เปิดแท็บคำแปลอังกฤษและพม่าเพื่อแปลใหม่`);
  }
  async function leave() {   // true = ไปต่อได้
    if (!Editor.isDirty()) return true;
    if (!await UI.confirm('ทิ้งการแก้ไขที่ยังไม่ซิงค์?', 'สิ่งที่แก้ไว้ในหน้านี้จะหายไป', 'ทิ้งการแก้ไข')) return false;
    Editor.clean(); draft = null; return true;
  }

  // ---------- เปลี่ยนรหัส ----------
  function pw() {
    $('#body').innerHTML = `<form class="login"><label class="fl">รหัสเดิม<input type="password" name="old_password" required autocomplete="current-password"></label><label class="fl">รหัสใหม่ (อย่างน้อย 6 ตัว)<input type="password" name="new_password" required minlength="6" autocomplete="new-password"></label><label class="fl">รหัสใหม่อีกครั้ง<input type="password" name="again" required autocomplete="new-password"></label><p class="err" role="alert"></p><button class="btn main">เปลี่ยนรหัส</button></form>`;
    $('#body form').onsubmit = async e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(e.target)), err = $('#body .err');
      if (v.new_password !== v.again) { err.textContent = 'รหัสใหม่สองช่องไม่ตรงกัน'; return; }
      const r = await api('changePassword', { old_password: v.old_password, new_password: v.new_password }, 'กำลังเปลี่ยนรหัส...');
      if (!r) return;
      if (!r.success) { err.textContent = r.message; return; }
      setToken(r.token); e.target.reset(); err.textContent = ''; UI.toast('เปลี่ยนรหัสแล้ว');
    };
  }

  app.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return;
    const s = b.dataset;
    if (s.tab === 'dash') { if (await leave()) { tab = 'dash'; jobId = ''; person = ''; start(); } }   // เข้า Dashboard = งานล่าสุด ข้อมูลสดเสมอ
    else if (s.tab) { if (s.tab !== tab && await leave()) { tab = s.tab; shell(); show(); } }
    else if (s.lang && tab === 'dash') { const y = scrollY; lang = s.lang; Store.set('report_lang', lang); shell(); $$('[data-tab]').forEach(x => x.setAttribute('aria-pressed', x.dataset.tab === tab)); await dash(true); scrollTo(0, y); }
    else if (s.person) { person = s.person; draw(); $('#detail').scrollIntoView({ behavior: 'smooth' }); }
    else if (s.a === 'refresh' || s.a === 'reload') start();
    else if (s.a === 'excel') Dashboard.excel(res);
    else if (s.a === 'close') closeJob();
    else if (s.weight) editWeights(s.weight);
    else if (s.a === 'wcancel') { wt = null; draw(); }
    else if (s.a === 'wsave') saveWeights();
    else if (s.a === 'add') { if (await leave()) { draft = Editor.copy(data.forms.find(f => f.config.id === formId)); edit(); } }
    else if (s.a === 'drop') { if (await leave()) edit(); }
    else if (s.a === 'logout') { if (await leave()) { sessionStorage.removeItem(TK); location.href = './'; } }
  });
  app.addEventListener('input', e => { if (e.target.dataset.w) typeWeight(e.target); });
  app.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'fsel') { formId = t.value; jobId = ''; person = ''; dash(); }
    else if (t.id === 'jsel') { jobId = t.value; person = ''; dash(); }
    else if (t.id === 'person') { person = t.value; draw(); }
    else if (t.id === 'esel') { const v = t.value; if (await leave()) formId = v; edit0(); }
  });
  const edit0 = () => { if (!Editor.isDirty()) edit(); else $('#esel').value = formId; };
  addEventListener('beforeunload', e => { if (Editor.isDirty()) e.preventDefault(); });

  if (token) start(); else login();
})();
