// Dashboard + ไฟล์ Excel
const Dashboard = (() => {
  const fx = (v, d = 2) => v === null || v === undefined ? '–' : v.toFixed(d);
  const heat = r => { const v = r === null ? null : Math.round(r * 10) / 10; return v === null ? 0 : v < 2 ? 1 : v < 3 ? 2 : v < 4 ? 3 : v < 4.5 ? 4 : 5; };
  const jobLabel = j => j.open ? `งานปัจจุบัน — รอบ ${j.round} (${j.count} ใบ)` : `${j.name} — รอบ ${j.round} (${j.count} ใบ)`;

  function qBars(sum, rows) {
    return `<div class="qb">${sum.questions.map(q => {
      const v = Calc.mean(Calc.num(rows.map(r => r[q.id])));
      return `<span>${q.no}. ${esc(q.title)}</span><i title="${esc(q.title)}: ${fx(v)} จาก 5"><u style="width:${(v || 0) * 20}%"></u></i><b>${fx(v)}</b>`;
    }).join('')}</div>`;
  }

  function comments(cfg, rows) {
    return cfg.comments.map(c => {
      const list = rows.filter(r => String(r[c.id] ?? '') !== '');
      return `<h3 style="margin-top:14px">${esc(c.title)}</h3>${list.length ? list.map(r => `<div class="cm"><b>${esc(r.person)}</b> <span class="mute">จาก ${esc(r.role)}${r.dept ? ' · ' + esc(r.dept) : ''}</span>\n${esc(r[c.id])}</div>`).join('') : '<p class="mute">ยังไม่มีความเห็น</p>'}`;
    }).join('');
  }

  function html(res, person) {
    const { config: cfg, rows } = res, sum = Calc.summary(cfg, rows);
    if (!rows.length) return '<p class="loading">ยังไม่มีใบประเมินในงานนี้</p>';
    const seen = sum.people.filter(p => p.n), tot = seen.map(p => p.total).filter(v => v !== null);
    const low = sum.questions.map(q => ({ q, v: Calc.mean(Calc.num(rows.map(r => r[q.id]))) })).filter(x => x.v !== null).sort((a, b) => a.v - b.v)[0];
    const pick = sum.people.find(p => p.id === person), view = pick ? rows.filter(r => r.person_id === pick.id) : rows;
    return `
      <div class="kpi">
        <div>ใบประเมินทั้งหมด<strong>${rows.length}</strong></div>
        <div>พนักงานที่ถูกประเมินแล้ว<strong>${seen.length} / ${sum.people.length}</strong></div>
        <div>คะแนนรวมเฉลี่ยทั้งทีม<strong>${fx(Calc.mean(tot))}</strong></div>
        <div>หัวข้อที่คะแนนต่ำสุด<strong class="txt">${low ? `${low.q.no}. ${esc(low.q.title)} (${fx(low.v)}/5)` : '–'}</strong></div>
      </div>
      <section><h2>สรุปคะแนนรายคน</h2><p class="mute">คะแนนเต็ม 100 ถ่วงน้ำหนักเฉพาะบทบาทที่มีคนประเมินแล้ว · ในวงเล็บคือจำนวนใบ · กดชื่อเพื่อดูรายคน</p>
        <div class="scroll"><table><thead><tr><th class="l">ชื่อ</th>${sum.roles.map(r => `<th>${esc(r.name)}<br>${r.weight}%</th>`).join('')}<th>คะแนนรวม</th><th>เกรด</th></tr></thead><tbody>
        ${sum.people.map(p => `<tr><td class="l"><button type="button" data-person="${p.id}">${esc(p.name)}</button></td>${p.byRole.map(x => `<td>${fx(x.avg)}${x.n ? ` <small>(${x.n})</small>` : ''}</td>`).join('')}<td><div class="meter">${fx(p.total)}<i><u style="width:${p.total || 0}%"></u></i></div></td><td>${esc(p.grade) || '–'}</td></tr>`).join('')}</tbody></table></div></section>
      <section><h2>คะแนนเฉลี่ยรายข้อของแต่ละคน</h2><p class="mute">เต็ม 5 ไม่นับ N/A · ชี้ที่ช่องเพื่อดูชื่อหัวข้อ</p>
        <div class="scroll"><table class="heat"><thead><tr><th class="l">ชื่อ</th>${sum.questions.map(q => `<th title="${esc(q.title)}">${q.no}</th>`).join('')}</tr></thead><tbody>
        ${seen.map(p => `<tr><td class="l">${esc(p.name)}</td>${p.q.map((v, i) => `<td class="h${heat(v)}" title="${esc(p.name)} · ${sum.questions[i].no}. ${esc(sum.questions[i].title)}">${fx(v, 1)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
        <div class="key heat"><span class="h1">ต่ำกว่า 2</span><span class="h2">2–2.9</span><span class="h3">3–3.9</span><span class="h4">4–4.4</span><span class="h5">4.5–5</span></div></section>
      <section id="detail"><div class="bar-row"><h2 style="flex:1">${pick ? 'รายละเอียด: ' + esc(pick.name) : 'คะแนนรายข้อทั้งทีม'}</h2><label>ดูเฉพาะคน<select id="person"><option value="">ทั้งทีม</option>${sum.people.map(p => `<option value="${p.id}" ${pick === p ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></label></div>
        ${view.length ? qBars(sum, view) + comments(cfg, view) : '<p class="mute">ยังไม่มีใบประเมินของคนนี้</p>'}</section>`;
  }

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
  return { html, sheets, excel, jobLabel };
})();
