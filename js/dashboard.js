// Dashboard + ไฟล์ Excel
const Dashboard = (() => {
  const fx = (v, d = 2) => v === null || v === undefined ? '–' : v.toFixed(d);
  const heat = r => { const v = r === null ? null : Math.round(r * 10) / 10; return v === null ? 0 : v < 2 ? 1 : v < 3 ? 2 : v < 4 ? 3 : v < 4.5 ? 4 : 5; };
  const jobLabel = (j, lang) => { const R = I18N.REPORT[lang]; return j.open ? R.jobOpen(j.round, j.count) : R.jobDone(j.name, j.round, j.count); };
  const tr = (o, k, lang) => I18N.pick(o, k, o[k], lang);

  function qBars(sum, rows, R, qt) {
    return `<div class="qb">${sum.questions.map(q => {
      const v = Calc.mean(Calc.num(rows.map(r => r[q.id])));
      return `<span>${q.no}. ${esc(qt(q))}</span><i title="${esc(qt(q))}: ${fx(v)} ${R.of5}"><u style="width:${(v || 0) * 20}%"></u></i><b>${fx(v)}</b>`;
    }).join('')}</div>`;
  }

  // ความเห็นรวมเป็นรายคน (ลำดับคนตามฟอร์ม) แล้วไล่ข้อ 1, 2, 3 ตามลำดับที่ส่ง
  function comments(cfg, rows, R, lang) {
    const nm = (list, id, old) => { const x = list.find(y => y.id === id); return esc(x ? tr(x, 'name', lang) : old); };
    return cfg.comments.map(c => {
      const list = rows.filter(r => String(r[c.id] ?? '').trim() !== '');
      const groups = cfg.people.map(p => list.filter(r => r.person_id === p.id)).filter(g => g.length);
      return `<h3 class="cmh">${esc(tr(c, 'title', lang))}</h3>${groups.length ? groups.map(g => `<div class="cm"><b>${nm(cfg.people, g[0].person_id, g[0].person)}</b> <span class="mute">(${g.length})</span><ol>${g.map(r => `<li><span class="tx">${esc(String(r[c.id]).trim())}</span> <span class="mute">— ${nm(cfg.roles, r.role_id, r.role)}${r.dept ? ' · ' + nm(cfg.depts, r.dept_id, r.dept) : ''}</span></li>`).join('')}</ol></div>`).join('') : `<p class="mute">${R.noCm}</p>`}`;
    }).join('');
  }

  // ข้อความผลรวมเปอร์เซ็นต์ตอนกำลังแก้
  function weightNote(edit, R) {
    const vals = Object.values(edit).map(v => Math.max(0, Number(v) || 0)), r2 = v => Math.round(v * 100) / 100;
    const s = r2(vals.reduce((a, v) => a + v, 0)), ok = s === 100;
    return { ok, text: `${R.wSum(s)} · ${ok ? R.wOk : s > 100 ? R.wOver(r2(s - 100)) : R.wLeft(r2(100 - s))}` };
  }

  // edit = { รหัสบทบาท: เปอร์เซ็นต์ } ตอนกำลังแก้ · แก้ได้เฉพาะงานที่ยังเปิดรับ
  function html(res, person, lang, edit) {
    const R = I18N.REPORT[lang];
    const { config: cfg, rows } = res, sum = Calc.summary(cfg, rows);
    const byId = {}; cfg.sections.forEach(s => s.questions.forEach(q => { byId[q.id] = q; }));
    const qt = q => tr(byId[q.id], 'title', lang), pn = p => tr(cfg.people.find(x => x.id === p.id), 'name', lang);
    const seen = sum.people.filter(p => p.n), tot = seen.map(p => p.total).filter(v => v !== null);
    const low = sum.questions.map(q => ({ q, v: Calc.mean(Calc.num(rows.map(r => r[q.id]))) })).filter(x => x.v !== null).sort((a, b) => a.v - b.v)[0];
    const pick = sum.people.find(p => p.id === person), view = pick ? rows.filter(r => r.person_id === pick.id) : rows;
    const note = edit && weightNote(edit, R);
    const weight = r => !res.job.open || !r.active ? `${r.weight}%`
      : edit ? `<span class="we"><input type="number" min="0" max="100" step="any" inputmode="decimal" data-w="${r.id}" value="${esc(edit[r.id])}" aria-label="${esc(tr(r, 'name', lang))} %">%</span>`
      : `<button type="button" class="wb" data-weight="${r.id}" title="${R.wEdit}">${r.weight}% ✎</button>`;
    const byPerson = `<section><h2>${R.byPerson}</h2><p class="mute">${R.byPersonT}${res.job.open ? ' · ' + R.wHint : ''}</p>
        ${edit ? `<div class="bar-row wbar"><b id="wnote" class="${note.ok ? 'ok' : ''}" role="status">${note.text}</b><span class="sp"></span><button type="button" class="btn" data-a="wcancel">${R.wCancel}</button><button type="button" class="btn main" data-a="wsave" ${note.ok ? '' : 'disabled'}>${R.wSave}</button></div>` : ''}
        <div class="scroll"><table><thead><tr><th class="l">${R.name}</th>${sum.roles.map(r => `<th>${esc(tr(r, 'name', lang))}<br>${weight(r)}</th>`).join('')}<th>${R.sum}</th><th>${R.grade}</th></tr></thead><tbody>
        ${sum.people.map(p => `<tr><td class="l">${rows.length ? `<button type="button" data-person="${p.id}">${esc(pn(p))}</button>` : esc(pn(p))}</td>${p.byRole.map(x => `<td>${fx(x.avg)}${x.n ? ` <small>(${x.n})</small>` : ''}</td>`).join('')}<td><div class="meter">${fx(p.total)}<i><u style="width:${p.total || 0}%"></u></i></div></td><td>${esc(I18N.pick({}, '', p.grade, lang)) || '–'}</td></tr>`).join('')}</tbody></table></div></section>`;
    if (!rows.length) return `<p class="loading">${R.empty}</p>${byPerson}`;   // ยังไม่มีใบก็ตั้งเปอร์เซ็นต์ได้
    return `
      <div class="kpi">
        <div>${R.total}<strong>${rows.length}</strong></div>
        <div>${R.seen}<strong>${seen.length} / ${sum.people.length}</strong></div>
        <div>${R.team}<strong>${fx(Calc.mean(tot))}</strong></div>
        <div>${R.low}<strong class="txt">${low ? `${low.q.no}. ${esc(qt(low.q))} (${fx(low.v)}/5)` : '–'}</strong></div>
      </div>
      ${byPerson}
      <section><h2>${R.byItem}</h2><p class="mute">${R.byItemT}</p>
        <div class="scroll"><table class="heat"><thead><tr><th class="l">${R.name}</th>${sum.questions.map(q => `<th title="${esc(qt(q))}">${q.no}</th>`).join('')}</tr></thead><tbody>
        ${seen.map(p => `<tr><td class="l">${esc(pn(p))}</td>${p.q.map((v, i) => `<td class="h${heat(v)}" title="${esc(pn(p))} · ${sum.questions[i].no}. ${esc(qt(sum.questions[i]))}">${fx(v, 1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="key heat"><span class="h1">${R.below}</span><span class="h2">2–2.9</span><span class="h3">3–3.9</span><span class="h4">4–4.4</span><span class="h5">4.5–5</span></div></section>
      <section id="detail"><div class="bar-row"><h2 style="flex:1">${pick ? R.detail(esc(pn(pick))) : R.teamItems}</h2><label>${R.only}<select id="person"><option value="">${R.all}</option>${sum.people.map(p => `<option value="${p.id}" ${pick === p ? 'selected' : ''}>${esc(pn(p))}</option>`).join('')}</select></label></div>
        ${view.length ? qBars(sum, view, R, qt) + comments(cfg, view, R, lang) : `<p class="mute">${R.noneFor}</p>`}</section>`;
  }

  // Excel เป็นภาษาไทยเสมอ ไม่ขึ้นกับภาษาที่เลือกบนจอ
  function sheets(res) {
    const { config: cfg, rows, job } = res, sum = Calc.summary(cfg, rows);
    const H = a => a.map(v => ({ v, s: 1 })), N = v => v === null ? '' : { v: Math.round(v * 100) / 100, s: 3 };
    const qs = sum.questions, cs = cfg.comments, qh = qs.map(q => `${q.no}. ${q.title}`);
    return [
      { name: 'สรุปผล', widths: [18, ...sum.roles.map(() => 16), 14, 20, 12], rows: [
        [{ v: cfg.title, s: 2 }], [{ v: `${job.name || 'งานปัจจุบัน (ยังไม่บันทึก)'} · รอบ ${job.round}`, s: 2 }], [],
        H(['ชื่อพนักงาน', ...sum.roles.map(r => `${r.name} (${r.weight}%)`), 'คะแนนรวม (เต็ม 100)', 'เกรด', 'จำนวนใบ']),
        ...sum.people.map(p => [p.name, ...p.byRole.map(x => N(x.avg)), N(p.total), p.grade, p.n])] },
      { name: 'คะแนนรายข้อ', freeze: 1, widths: [18, ...qs.map(() => 18)], rows: [H(['ชื่อพนักงาน', ...qh]), ...sum.people.filter(p => p.n).map(p => [p.name, ...p.q.map(N)])] },
      { name: 'คำตอบทั้งหมด', freeze: 1, widths: [20, 16, 18, 18, 18, ...qs.map(() => 14), 14, ...cs.map(() => 40)], rows: [
        H(['วันเวลาที่ส่ง', 'ผู้ถูกประเมิน', 'บทบาทผู้ประเมิน', 'แผนกย่อย', 'ผู้ประเมิน', ...qh, 'คะแนนเฉลี่ย (เต็ม 100)', ...cs.map(c => c.title)]),
        ...rows.map(r => [r.time, r.person, r.role, r.dept, r.evaluator, ...qs.map(q => r[q.id]), N(r.score), ...cs.map(c => ({ v: String(r[c.id] ?? ''), s: 4 }))])] },
      { name: 'หัวข้อประเมิน', freeze: 1, widths: [8, 36, 40, 80], rows: [H(['ข้อ', 'หมวด', 'หัวข้อ', 'คำอธิบาย']), ...qs.map(q => [q.no, q.section, q.title, { v: q.desc, s: 4 }])] }
    ];
  }
  const excel = res => Xlsx.download(`${res.job.name || res.config.title} ${res.job.round}`, sheets(res));
  return { html, sheets, excel, jobLabel, weightNote };
})();
