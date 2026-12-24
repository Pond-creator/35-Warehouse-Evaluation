// สร้างไฟล์ .xlsx ในเบราว์เซอร์ ไม่ใช้ไลบรารีภายนอก
// Xlsx.build([{name, widths, rows:[[ค่า | {v, s}]]}]) → Uint8Array · s: 1=หัวตาราง 2=หัวเรื่อง 3=ทศนิยม 4=ข้อความตัดบรรทัด
const Xlsx = (() => {
  const enc = new TextEncoder();
  const x = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const col = n => { let s = ''; for (n++; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = ~0; for (const v of b) c = T[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; };

  function zip(files) {
    const out = [], dir = []; let off = 0;
    const le = (...p) => { const a = []; p.forEach(([v, n]) => { for (let i = 0; i < n; i++) a.push((v / 2 ** (8 * i)) & 255); }); return Uint8Array.from(a); };
    files.forEach(([name, text]) => {
      const nm = enc.encode(name), d = enc.encode(text);
      const meta = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5C21, 2], [crc(d), 4], [d.length, 4], [d.length, 4], [nm.length, 2], [0, 2]];
      const h = le([0x04034b50, 4], ...meta);
      out.push(h, nm, d);
      dir.push(le([0x02014b50, 4], [20, 2], ...meta, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]), nm);
      off += h.length + nm.length + d.length;
    });
    const size = dir.reduce((s, a) => s + a.length, 0);
    const all = [...out, ...dir, le([0x06054b50, 4], [0, 4], [files.length, 2], [files.length, 2], [size, 4], [off, 4], [0, 2])];
    const r = new Uint8Array(all.reduce((s, a) => s + a.length, 0)); let p = 0;
    all.forEach(a => { r.set(a, p); p += a.length; });
    return r;
  }

  function sheet(s) {
    const rows = s.rows.map((r, i) => `<row r="${i + 1}">${r.map((c, j) => {
      const o = c !== null && typeof c === 'object' ? c : { v: c };
      if (o.v === null || o.v === undefined || o.v === '') return '';
      const at = `r="${col(j)}${i + 1}" s="${o.s || 0}"`;
      return typeof o.v === 'number' ? `<c ${at}><v>${o.v}</v></c>` : `<c ${at} t="inlineStr"><is><t xml:space="preserve">${x(o.v)}</t></is></c>`;
    }).join('')}</row>`).join('');
    const cols = (s.widths || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
    const fr = s.freeze ? `<pane ySplit="${s.freeze}" topLeftCell="A${s.freeze + 1}" activePane="bottomLeft" state="frozen"/>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0">${fr}</sheetView></sheetViews>${cols ? `<cols>${cols}</cols>` : ''}<sheetData>${rows}</sheetData></worksheet>`;
  }

  function build(sheets) {
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/';
    const CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const f = n => `<font>${n}<name val="Tahoma"/></font>`, bd = '<left/><right/><top/><bottom/><diagonal/>', ln = ['left', 'right', 'top', 'bottom'].map(k => `<${k} style="thin"><color rgb="FFCBD5E1"/></${k}>`).join('') + '<diagonal/>';
    return zip([
      ['[Content_Types].xml', `${H}<Types xmlns="${P}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${CT}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${CT}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${CT}worksheet+xml"/>`).join('')}</Types>`],
      ['_rels/.rels', `${H}<Relationships xmlns="${P}relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${H}<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${x(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
      ['xl/_rels/workbook.xml.rels', `${H}<Relationships xmlns="${P}relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', `${H}<styleSheet xmlns="${M}"><fonts count="3">${f('<sz val="10"/>')}${f('<b/><sz val="10"/><color rgb="FFFFFFFF"/>')}${f('<b/><sz val="14"/>')}</fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F172A"/></patternFill></fill></fills><borders count="2"><border>${bd}</border><border>${ln}</border></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="5"><xf fontId="0" borderId="1" applyBorder="1"/><xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf fontId="2" applyFont="1"/><xf numFmtId="2" fontId="0" borderId="1" applyNumberFormat="1" applyBorder="1"/><xf fontId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)])
    ]);
  }
  function download(name, sheets) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([build(sheets)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
    a.download = name.replace(/[\\/:*?"<>|]/g, '-') + '.xlsx';
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  return { build, download };
})();
