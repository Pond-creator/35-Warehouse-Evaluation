// หน้าแก้ไขฟอร์ม: แก้ในเครื่องก่อน กด "ซิงค์" แล้วจึงบันทึกเข้า Google Sheet
const Editor = (() => {
  let d = null, dirty = false, el = null;   // d = {config, round, ver}
  let base = null, lang = 'th', canTr = false, translate = null;   // lang = ภาษาที่กำลังแก้
  const clone = x => JSON.parse(JSON.stringify(x));
  const rid = p => p + '_' + Array.from(crypto.getRandomValues(new Uint8Array(6)), b => (b % 36).toString(36)).join('') + Date.now().toString(36).slice(-4);
  const at = path => path.split('.').reduce((o, k) => o[k], d.config);
  const NEW = {
    people: () => ({ id: rid('p'), name: '', active: true, _new: 1 }), roles: () => ({ id: rid('r'), name: '', weight: 0, active: true, _new: 1 }),
    depts: () => ({ id: rid('d'), name: '', active: true, _new: 1 }), comments: () => ({ id: rid('c'), title: '', active: true, _new: 1 }),
    sections: () => ({ id: rid('s'), title: '', active: true, _new: 1, questions: [NEW.questions()] }), questions: () => ({ id: rid('q'), title: '', desc: '', active: true, _new: 1 })
  };

  const inp = (path, k, ph, extra = '') => `<input type="text" data-p="${path}" data-k="${k}" value="${esc(at(path)[k])}" placeholder="${ph}" aria-label="${ph}" ${extra}>`;
  function tools(path, i, n) {
    const x = at(`${path}.${i}`);
    return `<button type="button" class="btn" data-mv="-1" data-l="${path}" data-i="${i}" ${i ? '' : 'disabled'} aria-label="เลื่อนขึ้น">↑</button><button type="button" class="btn" data-mv="1" data-l="${path}" data-i="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="เลื่อนลง">↓</button><button type="button" class="btn" data-off="${path}.${i}">${x._new ? 'ลบ' : x.active ? 'ซ่อน' : 'แสดง'}</button>`;
  }
  const list = (path, k, ph, add, extra = () => '') => { const a = at(path); return a.map((x, i) => `<div class="it ${x.active ? '' : 'off'}"><div class="in">${inp(`${path}.${i}`, k, ph)}</div>${extra(i)}${tools(path, i, a.length)}</div>`).join('') + `<button type="button" class="btn small" data-add="${path}">+ ${add}</button>`; };

  const langTabs = () => `<div class="tabs" role="group" aria-label="ภาษาที่กำลังแก้">${[['th', 'ไทย (ต้นฉบับ)'], ['en', 'คำแปลอังกฤษ'], ['my', 'คำแปลพม่า']].map(([k, n]) => `<button type="button" data-lang="${k}" aria-pressed="${k === lang}">${n}</button>`).join('')}</div>`;
  const saveBar = '<div class="savebar"><span id="dirty"></span><button type="button" class="btn main" data-sync>ซิงค์เข้าระบบ</button></div>';

  // ---------- หน้าแก้คำแปล ----------
  const value = f => I18N.custom(f.o, lang, f.k) || I18N.preset(f.th, lang);
  const missing = () => I18N.fields(d.config).filter(f => !f.name && !value(f));
  function renderTr() {
    const list = I18N.fields(d.config); let g = '';
    el.innerHTML = `${langTabs()}
      ${canTr ? '' : '<div class="rule"><b>ยังแก้คำแปลไม่ได้</b> ต้องอัปเดต Code.gs ใน Apps Script เป็นเวอร์ชันใหม่ก่อน (ตอนนี้ดูได้อย่างเดียว)</div>'}
      <div class="bar-row"><p class="mute" style="flex:1 1 300px">ช่องที่ว่างจะแสดงเป็นภาษาไทย · คำแปลอัตโนมัติควรให้คนที่รู้ภาษาตรวจก่อนใช้</p><button type="button" class="btn" data-auto ${canTr && missing().length ? '' : 'disabled'}>แปลช่องที่ว่างอัตโนมัติ (${missing().length})</button></div>
      ${list.map((f, i) => { const h = f.group !== g ? `${g ? '</div></div>' : ''}<div class="ed"><h2>${esc(f.group)}</h2><div>` : ''; g = f.group;
        const v = esc(value(f)), a = `data-tr="${i}" lang="${lang}" ${canTr ? '' : 'disabled'} placeholder="ยังไม่มีคำแปล"`;
        return `${h}<label class="fl">${esc(f.th)}${f.th.length > 60 ? `<textarea ${a}>${v}</textarea>` : `<input type="text" ${a} value="${v}">`}</label>`; }).join('')}</div></div>${saveBar}`;
    status();
  }
  async function auto(btn) {
    btn.disabled = true;
    const todo = missing(), to = lang;
    for (let i = 0; i < todo.length; i += 5) {
      const part = todo.slice(i, i + 5), out = await translate(part.map(f => f.th), to, `กำลังแปล ${Math.min(i + 5, todo.length)} จาก ${todo.length}...`);
      if (!out) break;
      part.forEach((f, k) => I18N.set(f.o, to, f.k, out[k])); dirty = true;
    }
    if (el.isConnected) render();
  }

  function render() {
    if (lang !== 'th') return renderTr();
    const c = d.config; let no = 0;
    el.innerHTML = `${langTabs()}
      <div class="ed"><h2>ข้อมูลฟอร์ม</h2><div>
        <label class="fl">ชื่อฟอร์ม<input type="text" data-c="title" value="${esc(c.title)}"></label>
        <label class="fl">คำอธิบายใต้ชื่อ<input type="text" data-c="subtitle" value="${esc(c.subtitle)}"></label>
        <label class="fl">รอบประเมิน<input type="text" data-round value="${esc(d.round)}"></label>
        <label class="fl">กติกา<textarea data-c="rule">${esc(c.rule)}</textarea></label>
        <label><input type="checkbox" data-active ${c.active ? 'checked' : ''}> เปิดรับการประเมิน (เอาออก = ฟอร์มนี้ไม่แสดงหน้าเว็บ)</label></div></div>
      <div class="ed"><h2>ผู้ถูกประเมิน</h2><div>${list('people', 'name', 'ชื่อพนักงาน', 'เพิ่มพนักงาน')}</div></div>
      <div class="ed"><h2>บทบาทผู้ประเมินและน้ำหนัก</h2><div><p class="mute" style="margin-bottom:8px">รวมตอนนี้ <b id="wsum"></b> (ต้องได้ 100%)</p>${list('roles', 'name', 'ชื่อบทบาท', 'เพิ่มบทบาท', i => `<input type="number" class="w" min="0" max="100" data-p="roles.${i}" data-k="weight" value="${c.roles[i].weight}" aria-label="น้ำหนัก %">`)}</div></div>
      <div class="ed"><h2>แผนกย่อย</h2><div>${list('depts', 'name', 'ชื่อแผนก', 'เพิ่มแผนก')}</div></div>
      <div class="ed"><h2>หมวดและหัวข้อประเมิน</h2><div><p class="mute" style="margin-bottom:10px">แก้ข้อความได้ตลอด คำตอบเก่าไม่เปลี่ยน · ถ้าจะเปลี่ยนเป็นคนละเรื่อง ให้ซ่อนข้อเดิมแล้วเพิ่มข้อใหม่ คะแนนจะได้ไม่ปนกัน</p>
        ${c.sections.map((s, i) => `<div class="secbox"><div class="it ${s.active ? '' : 'off'}"><div class="in">${inp(`sections.${i}`, 'title', 'ชื่อหมวด', 'style="font-weight:700"')}</div>${tools('sections', i, c.sections.length)}</div>
          ${s.questions.map((q, j) => `<div class="it ${q.active ? '' : 'off'}"><div class="num">${++no}</div><div class="in">${inp(`sections.${i}.questions.${j}`, 'title', 'หัวข้อ')}<textarea data-p="sections.${i}.questions.${j}" data-k="desc" placeholder="คำอธิบาย" aria-label="คำอธิบาย">${esc(q.desc)}</textarea></div>${tools(`sections.${i}.questions`, j, s.questions.length)}</div>`).join('')}
          <button type="button" class="btn small" data-add="sections.${i}.questions">+ เพิ่มหัวข้อ</button></div>`).join('')}
        <button type="button" class="btn small" data-add="sections">+ เพิ่มหมวด</button></div></div>
      <div class="ed"><h2>ช่องความเห็น</h2><div>${list('comments', 'title', 'หัวข้อความเห็น', 'เพิ่มช่องความเห็น')}</div></div>
      <div class="ed"><h2>คำอธิบายคะแนนและเกรด</h2><div>
        ${['5', '4', '3', '2', '1', 'N/A'].map((l, i) => `<div class="it"><div class="num">${l}</div><div class="in"><input type="text" data-lg="${i}" value="${esc(c.legend[i])}" aria-label="ความหมายคะแนน ${l}"></div></div>`).join('')}
        <h3 style="margin:14px 0 8px">เกรด (คะแนนรวมตั้งแต่)</h3>
        ${c.grades.map((g, i) => `<div class="it"><input type="number" class="w" min="0" max="100" data-p="grades.${i}" data-k="min" value="${g.min}" aria-label="คะแนนขั้นต่ำ" ${i === c.grades.length - 1 ? 'disabled' : ''}><div class="in">${inp(`grades.${i}`, 'label', 'ชื่อเกรด')}</div></div>`).join('')}</div></div>
      ${saveBar}`;
    status();
  }
  function status() {
    const w = d.config.roles.filter(r => r.active).reduce((s, r) => s + (Number(r.weight) || 0), 0);
    if ($('#wsum', el)) $('#wsum', el).textContent = w + '%';
    $('#dirty', el).textContent = dirty ? '● มีการแก้ไขที่ยังไม่ซิงค์' : 'ข้อมูลตรงกับระบบแล้ว';
  }
  const touch = () => { dirty = true; status(); };

  function mount(node, form, isNew, onSync, opt) {
    el = node; d = clone(form); base = clone(form); dirty = isNew; canTr = opt.canTr; translate = opt.translate; render();
    el.oninput = e => {
      const t = e.target, s = t.dataset;
      if (s.tr) { const f = I18N.fields(d.config)[s.tr]; I18N.set(f.o, lang, f.k, t.value.trim() === I18N.preset(f.th, lang) ? '' : t.value.trim()); }
      else if (s.p) at(s.p)[s.k] = t.type === 'number' ? Number(t.value) : t.value;
      else if (s.c) d.config[s.c] = t.value;
      else if (s.lg) d.config.legend[s.lg] = t.value;
      else if ('round' in s) d.round = t.value;
      else if ('active' in s) d.config.active = t.checked;
      else return;
      touch();
    };
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      const s = b.dataset;
      if (s.lang) { lang = s.lang; render(); }
      else if ('auto' in s) auto(b);
      else if (s.add) { at(s.add).push(NEW[s.add.split('.').pop()]()); dirty = true; render(); const f = $$(`[data-p="${s.add}.${at(s.add).length - 1}"]`, el)[0]; if (f) f.focus(); }
      else if (s.mv) { const a = at(s.l), i = +s.i, j = i + +s.mv; [a[i], a[j]] = [a[j], a[i]]; dirty = true; render(); }
      else if (s.off) {
        const k = s.off.split('.'), i = +k.pop(), a = at(k.join('.')), x = a[i];
        if (x._new) a.splice(i, 1); else x.active = !x.active;
        dirty = true; render();
      } else if ('sync' in s) { const n = I18N.dropStale(base.config, d.config); onSync(clone(d), n); }
    };
  }
  // ทำสำเนาฟอร์มเป็นฟอร์มใหม่
  function copy(form) { const c = clone(form); c.ver = 0; c.config.id = ''; c.config.active = true; c.config.title += ' (ฟอร์มใหม่)'; return c; }
  return { mount, copy, isDirty: () => dirty, clean: () => { dirty = false; } };
})();
