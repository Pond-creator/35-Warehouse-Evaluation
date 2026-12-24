// 3 ภาษา: ไทย (ต้นฉบับ) · อังกฤษ · พม่า
// ลำดับการเลือกคำแปล: ที่แก้ในหลังบ้าน (tr) → คำแปลตั้งต้นด้านล่าง (ตรงกับข้อความไทยเป๊ะ) → ข้อความไทย
const I18N = (() => {
  const LANGS = [['th', 'ไทย'], ['en', 'English'], ['my', 'မြန်မာ']];

  // ---------- ข้อความของหน้าเว็บ ----------
  const UI_TEXT = {
    th: {
      round: 'รอบ', pickForm: 'เลือกแบบประเมิน', person: 'ผู้ถูกประเมิน', role: 'บทบาทผู้ประเมิน', dept: 'แผนกย่อย', date: 'วันที่ประเมิน', sent: 'ส่งแล้ว',
      criteria: 'เกณฑ์การให้คะแนน', rule: 'กติกา', no: 'ข้อ', topic: 'หัวข้อประเมิน', section: (i, t, n) => `หมวดที่ ${i}: ${t} (${n} ข้อ)`, secSum: i => `รวมคะแนนหมวดที่ ${i} (ไม่นับ N/A)`,
      answered: 'จำนวนข้อที่ตอบ', score: 'คะแนนที่ได้ / คะแนนเต็ม', avg: 'คะแนนเฉลี่ย (เต็ม 100)', na: 'ติด N/A', ofItems: (a, b) => `${a} จาก ${b} ข้อ`, items: n => `${n} ข้อ`,
      evaluator: 'ชื่อผู้ประเมิน (เว้นว่างได้)', clear: 'ล้างคะแนน', send: 'ส่งใบประเมิน', ok: 'ตกลง', cancel: 'ยกเลิก', settings: 'ตั้งค่า (ต้องใส่รหัส)',
      clearQ: 'ล้างคะแนนที่กรอกไว้?', clearT: 'คะแนนและความเห็นที่ยังไม่ได้ส่งจะถูกล้าง', clearY: 'ล้าง',
      needT: 'ยังเลือกไม่ครบ', need: s => 'กรุณาเลือก: ' + s, missT: n => `ยังไม่ได้ให้คะแนน ${n} ข้อ`, miss: 'ข้อที่ขาดมีแถบสีแดง ถ้าไม่เคยเห็นพฤติกรรมจริงให้เลือก N/A',
      allNaT: 'ทุกข้อเป็น N/A', allNa: 'ถ้าไม่ได้ทำงานร่วมกันเลย ไม่ต้องส่งใบนี้',
      sendQ: 'ส่งใบประเมิน?', sendT: (p, s) => `ผู้ถูกประเมิน: ${p} · คะแนนเฉลี่ย ${s} · ส่งแล้วแก้ไขไม่ได้`, sendY: 'ส่ง', sending: 'กำลังส่ง...',
      doneT: 'ส่งเรียบร้อย ✓', done: p => `บันทึกใบประเมินของ ${p} แล้ว ขอบคุณครับ`, next: 'ประเมินคนถัดไป',
      staleT: 'แบบประเมินมีการเปลี่ยนแปลง', failT: 'ยังส่งไม่สำเร็จ', kept: '(คะแนนที่กรอกยังอยู่ครบ)', retry: 'ลองใหม่', none: 'ขณะนี้ยังไม่มีแบบประเมินที่เปิดรับ', heading: 'แบบประเมินพนักงาน',
      STALE: 'แบบประเมินเพิ่งถูกแก้ไขหรือขึ้นรอบใหม่ ตรวจคำตอบอีกครั้งแล้วกดส่ง', BUSY: 'มีคนส่งพร้อมกันหลายคน กรุณากดอีกครั้ง', NET: 'ติดต่อระบบไม่ได้ กรุณาตรวจอินเทอร์เน็ตแล้วลองใหม่'
    },
    en: {
      round: 'Round', pickForm: 'Choose a form', person: 'Person being evaluated', role: 'Your role', dept: 'Your department', date: 'Date', sent: 'Sent',
      criteria: 'Rating scale', rule: 'Instructions', no: 'No.', topic: 'Topic', section: (i, t, n) => `Section ${i}: ${t} (${n} ${n === 1 ? 'item' : 'items'})`, secSum: i => `Section ${i} total (excluding N/A)`,
      answered: 'Items rated', score: 'Score / Full score', avg: 'Average (out of 100)', na: 'Marked N/A', ofItems: (a, b) => `${a} of ${b}`, items: n => `${n}`,
      evaluator: 'Your name (optional)', clear: 'Clear ratings', send: 'Submit evaluation', ok: 'OK', cancel: 'Cancel', settings: 'Settings (password required)',
      clearQ: 'Clear your ratings?', clearT: 'Ratings and comments you have not submitted will be cleared.', clearY: 'Clear',
      needT: 'Some choices are missing', need: s => 'Please choose: ' + s, missT: n => `${n} ${n === 1 ? 'item is' : 'items are'} not rated yet`, miss: 'Missing items are marked in red. If you have never seen this behaviour, choose N/A.',
      allNaT: 'Every item is N/A', allNa: 'If you have never worked with this person, you do not need to submit this form.',
      sendQ: 'Submit this evaluation?', sendT: (p, s) => `Person: ${p} · Average ${s} · You cannot edit it after submitting.`, sendY: 'Submit', sending: 'Submitting...',
      doneT: 'Submitted ✓', done: p => `The evaluation for ${p} has been saved. Thank you.`, next: 'Evaluate the next person',
      staleT: 'The form has changed', failT: 'Not submitted yet', kept: '(Your ratings are still here.)', retry: 'Try again', none: 'No evaluation form is open right now.', heading: 'Employee evaluation',
      STALE: 'The form was just edited or a new round has started. Please check your answers and submit again.', BUSY: 'Several people are submitting at once. Please try again.', NET: 'Cannot reach the system. Please check your internet connection and try again.'
    },
    my: {
      round: 'အကြိမ်', pickForm: 'ပုံစံ ရွေးပါ', person: 'အကဲဖြတ်ခံရသူ', role: 'အကဲဖြတ်သူ၏ တာဝန်', dept: 'ဌာနခွဲ', date: 'အကဲဖြတ်သည့်ရက်', sent: 'ပို့ပြီး',
      criteria: 'အမှတ်ပေးစံနှုန်း', rule: 'လမ်းညွှန်ချက်', no: 'စဉ်', topic: 'အကဲဖြတ်မည့် အချက်', section: (i, t, n) => `အပိုင်း ${i}: ${t} (${n} ချက်)`, secSum: i => `အပိုင်း ${i} စုစုပေါင်းအမှတ် (N/A မပါ)`,
      answered: 'ဖြေပြီးသော အချက်', score: 'ရမှတ် / အမှတ်ပြည့်', avg: 'ပျမ်းမျှအမှတ် (100 မှတ်ပြည့်)', na: 'N/A အရေအတွက်', ofItems: (a, b) => `${b} ချက်တွင် ${a} ချက်`, items: n => `${n} ချက်`,
      evaluator: 'အကဲဖြတ်သူအမည် (မဖြည့်လည်းရသည်)', clear: 'အမှတ်များ ဖျက်ရန်', send: 'အကဲဖြတ်လွှာ ပို့ရန်', ok: 'အိုကေ', cancel: 'မလုပ်တော့ပါ', settings: 'ဆက်တင် (စကားဝှက် လိုသည်)',
      clearQ: 'ဖြည့်ထားသော အမှတ်များကို ဖျက်မလား?', clearT: 'မပို့ရသေးသော အမှတ်နှင့် မှတ်ချက်များ ပျက်သွားပါမည်။', clearY: 'ဖျက်မည်',
      needT: 'ရွေးချယ်မှု မပြည့်စုံသေးပါ', need: s => 'ရွေးပေးပါ: ' + s, missT: n => `အမှတ်မပေးရသေးသော အချက် ${n} ချက် ရှိသည်`, miss: 'ကျန်နေသော အချက်များကို အနီရောင်ဖြင့် ပြထားသည်။ တကယ့်အပြုအမူကို မမြင်ဖူးပါက N/A ကို ရွေးပါ။',
      allNaT: 'အချက်အားလုံး N/A ဖြစ်နေသည်', allNa: 'ဤဝန်ထမ်းနှင့် လုံးဝ အလုပ်မလုပ်ဖူးပါက ဤပုံစံကို ပို့ရန် မလိုပါ။',
      sendQ: 'အကဲဖြတ်လွှာ ပို့မလား?', sendT: (p, s) => `အကဲဖြတ်ခံရသူ: ${p} · ပျမ်းမျှအမှတ် ${s} · ပို့ပြီးပါက ပြင်၍မရပါ`, sendY: 'ပို့မည်', sending: 'ပို့နေသည်...',
      doneT: 'ပို့ပြီးပါပြီ ✓', done: p => `${p} ၏ အကဲဖြတ်လွှာကို သိမ်းပြီးပါပြီ။ ကျေးဇူးတင်ပါသည်။`, next: 'နောက်တစ်ယောက်ကို အကဲဖြတ်ရန်',
      staleT: 'ပုံစံ ပြောင်းလဲသွားပါသည်', failT: 'မပို့ရသေးပါ', kept: '(ဖြည့်ထားသော အမှတ်များ ရှိနေဆဲဖြစ်သည်)', retry: 'ထပ်ကြိုးစားပါ', none: 'ယခု ဖွင့်ထားသော အကဲဖြတ်ပုံစံ မရှိသေးပါ။', heading: 'ဝန်ထမ်း အကဲဖြတ်လွှာ',
      STALE: 'ပုံစံကို ပြင်ဆင်ထားသည် သို့မဟုတ် အကြိမ်အသစ် စတင်ထားသည်။ အဖြေများကို ပြန်စစ်ပြီး ထပ်ပို့ပါ။', BUSY: 'လူများစွာ တစ်ပြိုင်နက် ပို့နေသည်။ ထပ်နှိပ်ပါ။', NET: 'စနစ်နှင့် ဆက်သွယ်၍မရပါ။ အင်တာနက်ကို စစ်ပြီး ထပ်ကြိုးစားပါ။'
    }
  };

  // ---------- หน้ารายงาน (Dashboard) · ไฟล์ Excel เป็นภาษาไทยเสมอ ไม่ใช้ตารางนี้ ----------
  const REPORT = {
    th: {
      head: 'หลังบ้านใบประเมิน', back: '← หน้าประเมิน', dash: 'Dashboard', edit: 'แก้ไขฟอร์ม', pw: 'เปลี่ยนรหัส', out: 'ออก', form: 'ฟอร์ม', closedForm: 'ปิดรับ', job: 'งานประเมิน', refresh: 'รีเฟรช', excel: 'โหลด Excel', close: 'บันทึกงานประเมินนี้',
      jobOpen: (r, n) => `งานปัจจุบัน — รอบ ${r} (${n} ใบ)`, jobDone: (t, r, n) => `${t} — รอบ ${r} (${n} ใบ)`, closedAt: d => `งานนี้บันทึกแล้วเมื่อ ${d}`, loading: 'กำลังโหลดผลประเมิน...', empty: 'ยังไม่มีใบประเมินในงานนี้',
      total: 'ใบประเมินทั้งหมด', seen: 'พนักงานที่ถูกประเมินแล้ว', team: 'คะแนนรวมเฉลี่ยทั้งทีม', low: 'หัวข้อที่คะแนนต่ำสุด', byPerson: 'สรุปคะแนนรายคน', byPersonT: 'คะแนนเต็ม 100 ถ่วงน้ำหนักเฉพาะบทบาทที่มีคนประเมินแล้ว · ในวงเล็บคือจำนวนใบ · กดชื่อเพื่อดูรายคน',
      name: 'ชื่อ', sum: 'คะแนนรวม', grade: 'เกรด', byItem: 'คะแนนเฉลี่ยรายข้อของแต่ละคน', byItemT: 'เต็ม 5 ไม่นับ N/A · เลขหัวตารางคือเลขข้อ ดูชื่อหัวข้อได้ในส่วนถัดไป', below: 'ต่ำกว่า 2', detail: p => 'รายละเอียด: ' + p, teamItems: 'คะแนนรายข้อทั้งทีม', only: 'ดูเฉพาะคน', all: 'ทั้งทีม', noneFor: 'ยังไม่มีใบประเมินของคนนี้', noCm: 'ยังไม่มีความเห็น', wEdit: 'กดเพื่อแก้เปอร์เซ็นต์', wHint: 'กดที่เปอร์เซ็นต์ในหัวตารางเพื่อแก้', wSum: s => `รวมตอนนี้ ${s}%`, wLeft: s => `ขาดอีก ${s}%`, wOver: s => `เกินมา ${s}%`, wOk: 'ครบ 100% บันทึกได้', wSave: 'บันทึกเปอร์เซ็นต์', wCancel: 'ยกเลิก', wLock: 'เปอร์เซ็นต์ของงานที่บันทึกแล้วแก้ไม่ได้', from: 'จาก', of5: 'จาก 5'
    },
    en: {
      head: 'Evaluation admin', back: '← Evaluation form', dash: 'Dashboard', edit: 'Edit form', pw: 'Change password', out: 'Log out', form: 'Form', closedForm: 'closed', job: 'Evaluation', refresh: 'Refresh', excel: 'Download Excel (Thai)', close: 'Save this evaluation',
      jobOpen: (r, n) => `Current — round ${r} (${n} forms)`, jobDone: (t, r, n) => `${t} — round ${r} (${n} forms)`, closedAt: d => `Saved on ${d}`, loading: 'Loading results...', empty: 'No forms have been submitted yet.',
      total: 'Forms submitted', seen: 'Staff evaluated', team: 'Team average score', low: 'Lowest-scoring topic', byPerson: 'Score by person', byPersonT: 'Out of 100, weighted over the roles that have submitted · Number of forms in brackets · Select a name for details',
      name: 'Name', sum: 'Total score', grade: 'Grade', byItem: 'Average per item for each person', byItemT: 'Out of 5, excluding N/A · Column numbers are item numbers; topic names are in the next section', below: 'Below 2', detail: p => 'Details: ' + p, teamItems: 'Score per item, whole team', only: 'Show one person', all: 'Whole team', noneFor: 'No forms for this person yet.', noCm: 'No comments yet', wEdit: 'Select to edit the percentage', wHint: 'Select a percentage in the table header to edit it', wSum: s => `Total now ${s}%`, wLeft: s => `${s}% still to assign`, wOver: s => `${s}% too much`, wOk: '100% reached, ready to save', wSave: 'Save percentages', wCancel: 'Cancel', wLock: 'Percentages of a saved evaluation cannot be changed', from: 'from', of5: 'out of 5'
    },
    my: {
      head: 'အကဲဖြတ်မှု စီမံခန့်ခွဲရန်', back: '← အကဲဖြတ်လွှာ', dash: 'အစီရင်ခံစာ', edit: 'ပုံစံ ပြင်ရန်', pw: 'စကားဝှက် ပြောင်းရန်', out: 'ထွက်ရန်', form: 'ပုံစံ', closedForm: 'ပိတ်ထားသည်', job: 'အကဲဖြတ်မှု', refresh: 'ပြန်ဖွင့်ရန်', excel: 'Excel ဒေါင်းလုဒ် (ထိုင်းဘာသာ)', close: 'ဤအကဲဖြတ်မှုကို သိမ်းရန်',
      jobOpen: (r, n) => `လက်ရှိ — အကြိမ် ${r} (${n} စောင်)`, jobDone: (t, r, n) => `${t} — အကြိမ် ${r} (${n} စောင်)`, closedAt: d => `သိမ်းခဲ့သည့်အချိန် ${d}`, loading: 'ရလဒ်များ ဖွင့်နေသည်...', empty: 'အကဲဖြတ်လွှာ မရှိသေးပါ။',
      total: 'အကဲဖြတ်လွှာ စုစုပေါင်း', seen: 'အကဲဖြတ်ပြီးသော ဝန်ထမ်း', team: 'အဖွဲ့ ပျမ်းမျှအမှတ်', low: 'အမှတ်အနည်းဆုံး အချက်', byPerson: 'တစ်ဦးချင်း အမှတ်', byPersonT: '100 မှတ်ပြည့် · အကဲဖြတ်ပြီးသော တာဝန်များကိုသာ အချိုးချ တွက်ထားသည် · ကွင်းထဲတွင် အကဲဖြတ်လွှာ အရေအတွက် · အသေးစိတ်ကြည့်ရန် အမည်ကို နှိပ်ပါ',
      name: 'အမည်', sum: 'စုစုပေါင်းအမှတ်', grade: 'အဆင့်', byItem: 'တစ်ဦးချင်း အချက်အလိုက် ပျမ်းမျှအမှတ်', byItemT: '5 မှတ်ပြည့်၊ N/A မပါ · ဇယားခေါင်းစီးနံပါတ်သည် အချက်နံပါတ်ဖြစ်ပြီး အမည်များကို နောက်အပိုင်းတွင် ကြည့်နိုင်သည်', below: '2 အောက်', detail: p => 'အသေးစိတ်: ' + p, teamItems: 'အဖွဲ့တစ်ခုလုံး၏ အချက်အလိုက် အမှတ်', only: 'တစ်ဦးတည်း ကြည့်ရန်', all: 'အဖွဲ့တစ်ခုလုံး', noneFor: 'ဤဝန်ထမ်းအတွက် အကဲဖြတ်လွှာ မရှိသေးပါ။', noCm: 'မှတ်ချက် မရှိသေးပါ', wEdit: 'ရာခိုင်နှုန်း ပြင်ရန် နှိပ်ပါ', wHint: 'ပြင်ရန် ဇယားခေါင်းစီးရှိ ရာခိုင်နှုန်းကို နှိပ်ပါ', wSum: s => `ယခု စုစုပေါင်း ${s}%`, wLeft: s => `${s}% လိုသေးသည်`, wOver: s => `${s}% ပိုနေသည်`, wOk: '100% ပြည့်ပြီ၊ သိမ်းနိုင်ပါပြီ', wSave: 'ရာခိုင်နှုန်း သိမ်းရန်', wCancel: 'မလုပ်တော့ပါ', wLock: 'သိမ်းပြီးသော အကဲဖြတ်မှု၏ ရာခိုင်နှုန်းကို ပြင်၍မရပါ', from: 'မှ', of5: '/ 5'
    }
  };

  // ---------- คำแปลตั้งต้นของหัวข้อในฟอร์ม: ข้อความไทย → [อังกฤษ, พม่า] ----------
  const DICT = {
    'ดีเยี่ยม (A)': ['Excellent (A)', 'ထူးချွန် (A)'], 'ดี (B)': ['Good (B)', 'ကောင်း (B)'], 'ปานกลาง (C)': ['Average (C)', 'အလယ်အလတ် (C)'], 'ต้องปรับปรุง (D)': ['Needs improvement (D)', 'တိုးတက်ရန်လို (D)'],
    'แบบประเมินพนักงานสต๊อก 360 องศา': ['360° Stock Staff Evaluation', 'စတော့ဝန်ထမ်း 360° အကဲဖြတ်လွှာ'],
    'ฉบับ 10 ข้อ เน้นความละเอียดการทำงาน': ['10 items, focused on accuracy at work', 'အချက် 10 ချက် - အလုပ်၏ သေချာတိကျမှုကို အလေးပေးသည်'],
    'เลือกคะแนนที่ต้องการให้ในแต่ละข้อ หากไม่เคยเห็นพฤติกรรมจริงให้เลือก N/A และหากไม่ได้ดิวงานกับพนักงานท่านนั้นเลยสามารถข้ามการประเมินได้': ['Choose a rating for each item. If you have never seen the behaviour yourself, choose N/A. If you have never worked with this person, you can skip the evaluation.', 'အချက်တစ်ခုစီအတွက် ပေးလိုသောအမှတ်ကို ရွေးပါ။ တကယ့်အပြုအမူကို မမြင်ဖူးပါက N/A ကို ရွေးပါ။ ထိုဝန်ထမ်းနှင့် လုံးဝ အလုပ်မလုပ်ဖူးပါက အကဲဖြတ်ခြင်းကို ကျော်နိုင်ပါသည်။'],
    'ดีเยี่ยมสม่ำเสมอ': ['Consistently excellent', 'အမြဲတမ်း ထူးချွန်သည်'],
    'ดี': ['Good', 'ကောင်းသည်'],
    'ปานกลาง': ['Average', 'အလယ်အလတ်'],
    'ควรปรับปรุง': ['Needs improvement', 'တိုးတက်ရန် လိုသည်'],
    'ต้องแก้ไขด่วน': ['Needs urgent correction', 'အမြန်ဆုံး ပြင်ဆင်ရမည်'],
    'ไม่ได้ทำงานส่วนนี้ร่วมกัน': ['Did not work together on this', 'ဤအလုပ်ကို အတူမလုပ်ဖူးပါ'],
    'หัวหน้า': ['Supervisor', 'ခေါင်းဆောင်'], 'หัวหน้าสต็อก': ['Stock supervisor', 'စတော့ခေါင်းဆောင်'],
    'แอดมิน': ['Admin', 'အက်ဒမင်'], 'แอดมินสต็อก': ['Stock admin', 'စတော့အက်ဒမင်'],
    'พนักงาน': ['Staff', 'ဝန်ထမ်း'], 'พนักงานสต็อก': ['Stock staff', 'စတော့ဝန်ထမ်း'],
    'แผนกที่เกี่ยวข้อง': ['Related department', 'သက်ဆိုင်ရာ ဌာန'],
    'สต๊อก': ['Stock', 'စတော့'],
    'ขายพรีเมี่ยม': ['Premium sales', 'ပရီမီယံ အရောင်း'],
    'ขายออนไลน์': ['Online sales', 'အွန်လိုင်း အရောင်း'],
    'ขายคอนไซน์เม้นต์': ['Consignment sales', 'ကုန်အပ် အရောင်း'],
    'แอดมินพรีเมี่ยม': ['Premium admin', 'ပရီမီယံ အက်ဒမင်'],
    'แอดมินบัญชี': ['Accounting admin', 'စာရင်းကိုင် အက်ဒမင်'],
    'ขนส่ง': ['Delivery', 'ပို့ဆောင်ရေး'],
    'ความถูกต้องและคุณภาพงานสต๊อก': ['Accuracy and quality of stock work', 'စတော့အလုပ်၏ မှန်ကန်မှုနှင့် အရည်အသွေး'],
    'การจัด/หยิบ/นับสินค้า': ['Arranging, picking and counting goods', 'ပစ္စည်း စီခြင်း/ယူခြင်း/ရေတွက်ခြင်း'],
    'จัด หยิบ และนับจำนวนสินค้าตรงตามใบสั่งงาน ไม่มีหยิบผิดรุ่นหรือขาดเกิน': ['Arranges, picks and counts goods exactly as ordered, with no wrong models, shortages or extras', 'အမှာစာအတိုင်း ပစ္စည်းများကို စီ၊ ယူ၊ ရေတွက်သည်။ မော်ဒယ်မှားယူခြင်း၊ လိုခြင်း၊ ပိုခြင်း မရှိပါ'],
    'ความเข้าใจหน่วยนับและตำแหน่งจัดเก็บ': ['Understanding units and storage locations', 'ရေတွက်သည့် ယူနစ်နှင့် သိမ်းဆည်းသည့်နေရာကို နားလည်မှု'],
    'แม่นยำเรื่องหน่วยนับ (ชิ้น/แพ็ค/ลัง) และวางสินค้าตรงโซน/ตำแหน่งที่กำหนด': ['Gets units right (piece/pack/carton) and puts goods in the correct zone or location', 'ယူနစ် (ခု/ထုပ်/သေတ္တာ) ကို တိကျစွာသိပြီး ပစ္စည်းကို သတ်မှတ်ထားသော ဇုန်/နေရာတွင် မှန်ကန်စွာ ထားသည်'],
    'การหมุนเวียนและคัดแยกสินค้า': ['Stock rotation and sorting', 'ပစ္စည်း လှည့်ပတ်ခြင်းနှင့် ခွဲခြားခြင်း'],
    'ปฏิบัติตามหลัก FIFO (เข้าก่อน-ออกก่อน) และคัดแยกของดี-ของเสียชัดเจน': ['Follows FIFO (first in, first out) and clearly separates good and damaged goods', 'FIFO (အရင်ဝင်-အရင်ထွက်) စည်းမျဉ်းကို လိုက်နာပြီး ပစ္စည်းကောင်းနှင့် ပစ္စည်းပျက်ကို ရှင်းလင်းစွာ ခွဲထားသည်'],
    'ความครบถ้วนของเอกสารและข้อมูล': ['Complete documents and data', 'စာရွက်စာတမ်းနှင့် အချက်အလက် ပြည့်စုံမှု'],
    'บันทึกข้อมูลหรือส่งต่อเอกสารรับเข้า-จ่ายออก ถูกต้อง ครบถ้วน ไม่มีตกหล่น': ['Records data and passes on goods-in and goods-out documents correctly and completely, with nothing missing', 'ပစ္စည်းအဝင်-အထွက် အချက်အလက်နှင့် စာရွက်စာတမ်းများကို မှန်ကန်ပြည့်စုံစွာ မှတ်တမ်းတင်/လွှဲပေးပြီး ကျန်ရစ်ခြင်း မရှိပါ'],
    'การตรวจสภาพสินค้าและส่งมอบตรงเวลา': ['Checking goods and delivering on time', 'ပစ္စည်းအခြေအနေ စစ်ဆေးခြင်းနှင့် အချိန်မီ ပေးပို့ခြင်း'],
    'ตรวจสอบสภาพกล่อง/สินค้าก่อนส่ง และทำงานเสร็จทันตามกำหนดเวลา': ['Checks the condition of boxes and goods before sending, and finishes work on time', 'မပို့မီ သေတ္တာ/ပစ္စည်း အခြေအနေကို စစ်ဆေးပြီး အလုပ်ကို သတ်မှတ်ချိန်အတွင်း ပြီးစီးသည်'],
    'การประสานงานและการทำงานเป็นทีม': ['Coordination and teamwork', 'ညှိနှိုင်းဆောင်ရွက်ခြင်းနှင့် အဖွဲ့လိုက် အလုပ်လုပ်ခြင်း'],
    'การสื่อสารและส่งต่องาน': ['Communication and handover', 'ဆက်သွယ်ပြောဆိုခြင်းနှင့် အလုပ်လွှဲပြောင်းခြင်း'],
    'สื่อสารชัดเจน สุภาพ และส่งต่องานค้าง/ข้อมูลสำคัญครบถ้วน (โดยเฉพาะกับแอดมินและแผนกที่เกี่ยวข้อง)': ['Communicates clearly and politely, and fully hands over pending work and key information (especially to admins and related departments)', 'ရှင်းလင်းယဉ်ကျေးစွာ ပြောဆိုပြီး ကျန်နေသောအလုပ်/အရေးကြီးအချက်အလက်များကို ပြည့်စုံစွာ လွှဲပေးသည် (အထူးသဖြင့် အက်ဒမင်နှင့် သက်ဆိုင်ရာဌာနများသို့)'],
    'ความร่วมมือและการแจ้งเตือนเชิงรุก': ['Cooperation and early warning', 'ပူးပေါင်းဆောင်ရွက်ခြင်းနှင့် ကြိုတင်အသိပေးခြင်း'],
    'เต็มใจช่วยงานด่วนของทีม และรีบแจ้งทันทีเมื่อพบความผิดปกติของสต๊อกหรือเอกสาร': ['Willingly helps with urgent team work, and reports stock or document problems right away', 'အဖွဲ့၏ အရေးပေါ်အလုပ်ကို စိတ်လိုလက်ရ ကူညီပြီး စတော့ သို့မဟုတ် စာရွက်စာတမ်း ပုံမှန်မဟုတ်သည်ကို တွေ့လျှင် ချက်ချင်း အသိပေးသည်'],
    'วินัยและความปลอดภัย': ['Discipline and safety', 'စည်းကမ်းနှင့် ဘေးကင်းလုံခြုံရေး'],
    'ความตรงต่อเวลาและความซื่อสัตย์': ['Punctuality and honesty', 'အချိန်တိကျမှုနှင့် ရိုးသားမှု'],
    'มาทำงานสม่ำเสมอ ตรงต่อเวลา โปร่งใส และทำตามขั้นตอนการเบิก-จ่ายอย่างเคร่งครัด': ['Attends work regularly and on time, is transparent, and strictly follows the steps for issuing goods', 'အလုပ်ကို ပုံမှန် အချိန်မှန် လာပြီး ပွင့်လင်းမြင်သာစွာ လုပ်ကိုင်ကာ ပစ္စည်းထုတ်ပေးသည့် အဆင့်များကို တိကျစွာ လိုက်နာသည်'],
    'ความเป็นระเบียบและความปลอดภัย': ['Tidiness and safety', 'သပ်ရပ်မှုနှင့် ဘေးကင်းမှု'],
    'รักษาพื้นที่ทำงานให้เรียบร้อย (5ส) ดูแลอุปกรณ์ และปฏิบัติตามกฎความปลอดภัย': ['Keeps the work area tidy (5S), looks after equipment and follows safety rules', 'အလုပ်နေရာကို သပ်ရပ်စွာ ထား (5S)၊ ကိရိယာများကို ဂရုစိုက်ပြီး ဘေးကင်းရေး စည်းမျဉ်းများကို လိုက်နာသည်'],
    'การแก้ปัญหาและทัศนคติ': ['Problem solving and attitude', 'ပြဿနာဖြေရှင်းခြင်းနှင့် စိတ်နေသဘောထား'],
    'การแก้ปัญหาและปรับปรุงงาน': ['Solving problems and improving work', 'ပြဿနာဖြေရှင်းခြင်းနှင့် အလုပ်ကို တိုးတက်အောင်လုပ်ခြင်း'],
    'ช่างสังเกต แก้ปัญหาเฉพาะหน้าอย่างมีสติ และน้อมรับคำแนะนำไปปรับปรุงการทำงานจริง': ['Is observant, handles problems calmly, and uses advice to improve their work', 'သတိထားကြည့်တတ်သည်၊ ရုတ်တရက်ပြဿနာကို တည်ငြိမ်စွာ ဖြေရှင်းပြီး အကြံပြုချက်များကို လက်ခံကာ အလုပ်တွင် တကယ် ပြင်ဆင်သည်'],
    'จุดเด่นของพนักงาน (สิ่งที่ทำได้ดีและควรรักษาไว้)': ['Strengths (what this person does well and should keep doing)', 'ဝန်ထမ်း၏ အားသာချက် (ကောင်းစွာလုပ်နိုင်ပြီး ဆက်ထိန်းထားသင့်သည့်အရာ)'],
    'สิ่งที่อยากให้พัฒนาเพิ่มเติม / ข้อเสนอแนะหน้างาน': ['What to improve / Suggestions', 'ပိုမိုတိုးတက်စေလိုသည့်အရာ / အကြံပြုချက်']
  };
  const IDX = { en: 0, my: 1 };
  const has = th => Object.prototype.hasOwnProperty.call(DICT, th);
  const preset = (th, lang) => has(th) ? DICT[th][IDX[lang]] : '';
  const custom = (o, lang, k) => (((o || {}).tr || {})[lang] || {})[k] || '';
  // ข้อความที่จะแสดง: o = ฟอร์ม/หมวด/หัวข้อ/ชื่อ, k = ช่อง, th = ข้อความไทย
  const pick = (o, k, th, lang) => lang === 'th' || !th ? th : custom(o, lang, k) || preset(th, lang) || th;

  // ทุกช่องที่แปลได้ในฟอร์ม (ใช้ในหน้าแก้คำแปล)
  function fields(c) {
    const a = [], add = (group, o, k, th, name) => { if (th) a.push({ group, o, k, th, name: !!name }); };
    ['title', 'subtitle', 'rule'].forEach(k => add('ข้อมูลฟอร์ม', c, k, c[k]));
    c.legend.forEach((t, i) => add('ความหมายคะแนน', c, 'lg' + i, t));
    c.people.forEach(x => add('ผู้ถูกประเมิน (ใส่ชื่อตามที่อ่านออกเสียง)', x, 'name', x.name, true));
    c.roles.forEach(x => add('บทบาทผู้ประเมิน', x, 'name', x.name));
    c.depts.forEach(x => add('แผนกย่อย', x, 'name', x.name));
    c.sections.forEach((s, i) => { const g = `หมวดที่ ${i + 1}`; add(g, s, 'title', s.title); s.questions.forEach(q => { add(g, q, 'title', q.title); add(g, q, 'desc', q.desc); }); });
    c.comments.forEach(x => add('ช่องความเห็น', x, 'title', x.title));
    return a;
  }
  function set(o, lang, k, v) {
    o.tr = o.tr || {}; o.tr[lang] = o.tr[lang] || {};
    if (v) o.tr[lang][k] = v; else delete o.tr[lang][k];
  }
  // ข้อความไทยถูกแก้แต่คำแปลที่แก้ไว้ยังเป็นของเดิม → ล้างคำแปลนั้น (กันคนละภาษาประเมินคนละเรื่อง) · คืนจำนวนจุดที่ล้าง
  function dropStale(before, after) {
    const key = f => (f.o.id || 'form') + '|' + f.k, old = {};
    fields(before).forEach(f => { old[key(f)] = f; });
    let n = 0;
    fields(after).forEach(f => ['en', 'my'].forEach(l => {
      const b = old[key(f)], v = custom(f.o, l, f.k);
      if (b && v && b.th !== f.th && custom(b.o, l, b.k) === v) { set(f.o, l, f.k, ''); n++; }
    }));
    return n;
  }
  const bar = lang => `<div class="langs" role="group" aria-label="ภาษา / Language / ဘာသာစကား">${LANGS.map(([k, n]) => `<button type="button" lang="${k}" data-lang="${k}" aria-pressed="${k === lang}">${n}</button>`).join('')}</div>`;
  return { LANGS, UI_TEXT, REPORT, bar, preset, custom, pick, fields, set, dropStale };
})();
