// หน้าใบประเมิน (เปิดได้เลย ไม่ต้องล็อกอิน)
(() => {
  const app = $('#app');
  const GEAR = '<a class="gear" href="admin.html" title="ตั้งค่า (ต้องใส่รหัส)" aria-label="ตั้งค่า"><svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M19.4 13a7.5 7.5 0 0 0 0-2l2.1-1.6a.5.5 0 0 0 .1-.7l-2-3.4a.5.5 0 0 0-.6-.2l-2.5 1a7.4 7.4 0 0 0-1.7-1l-.4-2.6a.5.5 0 0 0-.5-.5h-4a.5.5 0 0 0-.5.4L9 5.1a7.7 7.7 0 0 0-1.7 1l-2.5-1a.5.5 0 0 0-.6.2l-2 3.4c-.1.2 0 .5.1.7L4.500 11a7.500 7.500 0 0 0 0 2l-2.100 1.600a.5.5 0 0 0-.1.700l2 3.400c.1.200.4.300.6.200l2.500-1c.5.400 1.100.700 1.700 1l.4 2.600c0 .300.200.500.500.500h4c.300 0 .500-.200.500-.400l.4-2.700a7.700 7.700 0 0 0 1.700-1l2.500 1c.200.100.500 0 .6-.200l2-3.400a.5.5 0 0 0-.1-.700zM12 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z"/></svg></a>';
  let forms = [], f = null, st = null;

  const blank = () => ({ id: uuid(), person_id: '', role_id: '', dept_id: '', evaluator: '', answers: {}, comments: {} });
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  const save = () => Store.set('draft_' + f.id, st);
  const qs = () => f.sections.flatMap(s => s.questions);
  const today = () => new Date().toLocaleDateString('en-GB');
  const doneKey = () => 'done_' + f.job_id;

  function open(id) {
    f = forms.find(x => x.id === id) || forms[0];
    const old = Store.get('draft_' + f.id) || {};
    // ขึ้นรอบใหม่ = เริ่มว่างทั้งหมด · ยกเว้นกรอกคะแนนหรือความเห็นค้างอยู่ (เก็บไว้ให้ ไม่ให้งานหาย)
    const filled = Object.keys(old.answers || {}).length || Object.values(old.comments || {}).some(Boolean);
    st = Object.assign(blank(), old.job_id === f.job_id || filled ? old : {}, { job_id: f.job_id });
    // ตัดค่าที่ไม่มีในฟอร์มแล้วออกจากงานที่กรอกค้าง
    const keep = (k, list) => { if (!list.some(x => x.id === st[k])) st[k] = ''; };
    keep('person_id', f.people); keep('role_id', f.roles); keep('dept_id', f.depts);
    render();
  }

  const opts = (name, list, cur, mark) => `<div class="opts" role="radiogroup" aria-label="${name}">${list.map(x => `<label><input type="radio" name="${name}" value="${x.id}" ${cur === x.id ? 'checked' : ''}><span>${esc(x.name)}${mark && mark.includes(x.id) ? ' <small>✓ ส่งแล้ว</small>' : ''}</span></label>`).join('')}</div>`;

  function render() {
    document.title = f.title;
    let no = 0;
    const L = ['5', '4', '3', '2', '1', 'N/A'];
    app.innerHTML = `
      <header class="top"><div><h1>${esc(f.title)}</h1><p class="mute">${esc(f.subtitle)}</p></div><div class="round">รอบ: ${esc(f.round)}</div>${GEAR}</header>
      ${forms.length > 1 ? `<nav class="tabs" aria-label="เลือกแบบประเมิน">${forms.map(x => `<button type="button" data-form="${x.id}" aria-pressed="${x === f}">${esc(x.title)}</button>`).join('')}</nav>` : ''}
      <div class="info">
        <div class="k">ผู้ถูกประเมิน</div><div>${opts('person_id', f.people, st.person_id, Store.get(doneKey()) || [])}</div>
        <div class="k">บทบาทผู้ประเมิน</div><div>${opts('role_id', f.roles, st.role_id)}</div>
        ${f.depts.length ? `<div class="k">แผนกย่อย</div><div>${opts('dept_id', f.depts, st.dept_id)}</div>` : ''}
        <div class="k">วันที่ประเมิน</div><div>${today()}</div>
      </div>
      <div class="weights">${f.roles.map(r => `<div><b>${esc(r.name)}</b> ${r.weight}%</div>`).join('')}</div>
      <div class="rule"><p><b>เกณฑ์การให้คะแนน:</b> ${f.legend.map((t, i) => `<b>${L[i]}</b> = ${esc(t)}`).join(' &nbsp;|&nbsp; ')}</p>${f.rule ? `<p><b>กติกา:</b> ${esc(f.rule)}</p>` : ''}</div>
      ${f.sections.map((s, i) => `
        <h2 class="sec">หมวดที่ ${i + 1}: ${esc(s.title)} (${s.questions.length} ข้อ)</h2>
        <div class="qh" aria-hidden="true"><div>ข้อ</div><div>หัวข้อประเมิน</div>${L.map(x => `<div>${x}</div>`).join('')}</div>
        ${s.questions.map(q => `<div class="q" id="${q.id}" role="radiogroup" aria-label="${esc(q.title)}"><div class="no">${++no}</div><div class="t"><b>${esc(q.title)}${q.desc ? ':' : ''}</b> ${esc(q.desc)}</div>${L.map((x, k) => { const v = k === 5 ? 'NA' : 5 - k; return `<label class="sc" title="${esc(f.legend[k])}"><input type="radio" name="${q.id}" data-q value="${v}" aria-label="${x} ${esc(f.legend[k])}" ${st.answers[q.id] === v ? 'checked' : ''}><span>${x}</span></label>`; }).join('')}</div>`).join('')}
        <div class="sum">รวมคะแนนหมวดที่ ${i + 1} (ไม่นับ N/A): <span data-sum="${i}"></span></div>`).join('')}
      ${f.comments.map(c => `<div class="box"><label for="${c.id}">${esc(c.title)}</label><textarea id="${c.id}" data-c maxlength="2000">${esc(st.comments[c.id])}</textarea></div>`).join('')}
      <div class="totals"><div><b>จำนวนข้อที่ตอบ</b><span id="t1"></span></div><div><b>คะแนนที่ได้ / คะแนนเต็ม</b><span id="t2"></span></div><div><b>คะแนนเฉลี่ย (เต็ม 100)</b><span id="t3"></span></div><div><b>ติด N/A</b><span id="t4"></span></div></div>
      <div class="box"><label for="ev">ชื่อผู้ประเมิน (เว้นว่างได้)</label><input type="text" id="ev" maxlength="100" value="${esc(st.evaluator)}" autocomplete="off"></div>
      <div class="send"><button type="button" class="btn" id="clear">ล้างคะแนน</button><button type="button" class="btn main" id="send">ส่งใบประเมิน</button></div>`;
    totals();
  }

  function totals() {
    const sum = list => { const a = list.map(q => st.answers[q.id]).filter(v => typeof v === 'number'); return { n: a.length, s: a.reduce((x, y) => x + y, 0) }; };
    f.sections.forEach((s, i) => { const t = sum(s.questions); $(`[data-sum="${i}"]`).textContent = t.n ? `${t.s} / ${t.n * 5}` : '– / –'; });
    const t = sum(qs());
    $('#t1').textContent = `${t.n} จาก ${qs().length} ข้อ`;
    $('#t2').textContent = t.n ? `${t.s} / ${t.n * 5}` : '–';
    $('#t3').textContent = t.n ? (t.s / t.n * 20).toFixed(2) : '–';
    $('#t4').textContent = qs().filter(q => st.answers[q.id] === 'NA').length + ' ข้อ';
  }

  app.addEventListener('change', e => {
    const t = e.target;
    if ('q' in t.dataset) { st.answers[t.name] = t.value === 'NA' ? 'NA' : Number(t.value); $('#' + t.name).classList.remove('miss'); totals(); }
    else if (['person_id', 'role_id', 'dept_id'].includes(t.name)) st[t.name] = t.value;
    else return;
    save();
  });
  app.addEventListener('input', e => {
    if ('c' in e.target.dataset) st.comments[e.target.id] = e.target.value;
    else if (e.target.id === 'ev') st.evaluator = e.target.value;
    else return;
    save();
  });
  app.addEventListener('click', async e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.form) { Store.set('form', b.dataset.form); open(b.dataset.form); }
    else if (b.id === 'clear') { if (await UI.confirm('ล้างคะแนนที่กรอกไว้?', 'คะแนนและความเห็นที่ยังไม่ได้ส่งจะถูกล้าง', 'ล้าง')) next(false); }
    else if (b.id === 'send') send();
    else if (b.id === 'retry') load();
  });

  // เริ่มใบใหม่: จำบทบาท แผนก และชื่อผู้ประเมินไว้ให้
  function next(top = true) {
    st = Object.assign(blank(), { job_id: f.job_id, role_id: st.role_id, dept_id: st.dept_id, evaluator: st.evaluator, person_id: top ? '' : st.person_id });
    save(); render(); if (top) scrollTo(0, 0);
  }

  async function send() {
    const need = [['person_id', 'ผู้ถูกประเมิน', f.people], ['role_id', 'บทบาทผู้ประเมิน', f.roles], ['dept_id', 'แผนกย่อย', f.depts]].filter(x => x[2].length && !st[x[0]]).map(x => x[1]);
    if (need.length) { await UI.alert('ยังเลือกไม่ครบ', 'กรุณาเลือก: ' + need.join(', ')); scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const miss = qs().filter(q => st.answers[q.id] === undefined);
    $$('.q').forEach(el => el.classList.toggle('miss', miss.some(q => q.id === el.id)));
    if (miss.length) { await UI.alert(`ยังไม่ได้ให้คะแนน ${miss.length} ข้อ`, 'ข้อที่ขาดมีแถบสีแดง ถ้าไม่เคยเห็นพฤติกรรมจริงให้เลือก N/A'); $('.q.miss').scrollIntoView({ block: 'center' }); return; }
    const person = f.people.find(p => p.id === st.person_id).name;
    if (!await UI.confirm('ส่งใบประเมิน?', `ผู้ถูกประเมิน: ${person} · คะแนนเฉลี่ย ${$('#t3').textContent} · ส่งแล้วแก้ไขไม่ได้`, 'ส่ง')) return;

    const r = await UI.run('กำลังส่ง...', Api('submit', { ...st, form_id: f.id, job_id: f.job_id, ver: f.ver }));
    if (r.success) {
      Store.set(doneKey(), [...new Set([...(Store.get(doneKey()) || []), st.person_id])]);
      next();
      await UI.dialog({ title: 'ส่งเรียบร้อย ✓', html: `<p>บันทึกใบประเมินของ ${esc(person)} แล้ว ขอบคุณครับ</p>`, buttons: [{ text: 'ประเมินคนถัดไป', value: true, main: true }] });
    } else if (r.code === 'STALE') {
      if (r.form) { forms[forms.indexOf(f)] = r.form; Store.set('forms', forms); open(r.form.id); } else await load();
      await UI.alert('แบบประเมินมีการเปลี่ยนแปลง', r.message);
    } else await UI.alert('ยังส่งไม่สำเร็จ', r.message + ' (คะแนนที่กรอกยังอยู่ครบ)');
  }

  // แสดงฟอร์มที่จำไว้ก่อน (เปิดไว) แล้วดึงของล่าสุดเงียบๆ
  async function load() {
    const old = Store.get('forms');
    if (old && old.length) { forms = old; open(Store.get('form')); }
    const r = await Api('forms');
    if (!r.success) {
      if (!f) app.innerHTML = `<p class="loading">${esc(r.message)}<br><br><button class="btn" id="retry">ลองใหม่</button></p>`;
      return;
    }
    Store.set('forms', r.forms);
    if (!r.forms.length) { f = null; app.innerHTML = `<header class="top"><div><h1>แบบประเมินพนักงาน</h1></div>${GEAR}</header><p class="loading">ขณะนี้ยังไม่มีแบบประเมินที่เปิดรับ</p>`; return; }
    if (f && JSON.stringify(r.forms) === JSON.stringify(forms)) return;
    const y = scrollY; forms = r.forms; open(f ? f.id : Store.get('form')); scrollTo(0, y);
  }
  load();
})();
