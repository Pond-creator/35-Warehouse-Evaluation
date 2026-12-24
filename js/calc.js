// สูตรคะแนน (ใช้ร่วมกันทั้ง Dashboard และไฟล์ Excel)
const Calc = (() => {
  const mean = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null;
  const num = a => a.filter(x => typeof x === 'number');

  // แสดงรายการที่ใช้งานอยู่ + รายการที่ซ่อนแล้วแต่มีคำตอบในงานนี้ (ข้อมูลเก่าต้องไม่หายจากรายงาน)
  function questions(cfg, rows) {
    const out = [];
    let no = 0;
    cfg.sections.forEach(s => s.questions.forEach(q => {
      no++;
      const has = rows.some(r => r[q.id] !== '' && r[q.id] !== undefined);
      if ((s.active && q.active) || has) out.push({ id: q.id, no, title: q.title, desc: q.desc, section: s.title, sid: s.id });
    }));
    return out;
  }
  const used = (list, rows, key) => list.filter(x => x.active || rows.some(r => r[key] === x.id));

  function grade(cfg, t) { return t === null ? '' : cfg.grades.find(g => t >= g.min).label; }

  // คะแนนรวม = เฉลี่ยถ่วงน้ำหนักเฉพาะบทบาทที่มีคะแนน (ตามสูตรใน Excel ต้นแบบ)
  function summary(cfg, rows) {
    const roles = used(cfg.roles, rows, 'role_id'), qs = questions(cfg, rows);
    const people = used(cfg.people, rows, 'person_id').map(p => {
      const mine = rows.filter(r => r.person_id === p.id);
      const byRole = roles.map(ro => {
        const a = num(mine.filter(r => r.role_id === ro.id).map(r => r.score));
        return { id: ro.id, avg: mean(a), n: a.length };
      });
      let w = 0, s = 0;
      byRole.forEach((x, i) => { if (x.avg !== null) { w += roles[i].weight; s += x.avg * roles[i].weight; } });
      const total = w ? s / w : null;
      return { id: p.id, name: p.name, n: mine.length, byRole, total, grade: grade(cfg, total), q: qs.map(q => mean(num(mine.map(r => r[q.id])))) };
    });
    people.sort((a, b) => (b.total ?? -1) - (a.total ?? -1));
    return { roles, questions: qs, people };
  }
  return { mean, num, questions, summary, grade, used };
})();
