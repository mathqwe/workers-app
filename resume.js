export const entryFields = [
  ['education', 'Formação acadêmica', 4],
  ['experience', 'Experiência profissional', 6],
  ['projects', 'Projetos e atividades', 5],
  ['courses', 'Cursos e certificações', 5],
];

export const lines = (value) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
export const skillItems = (value) => value.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);

function entries(value) {
  return lines(value).map((line) => {
    const [title, institution, period, ...notes] = line.split('|').map((part) => part.trim());
    const years = (period ?? '').match(/\b(?:19|20)\d{2}\b/g);
    const year = /atual|presente/i.test(period ?? '') ? Infinity : Number(years?.at(-1) ?? 0);
    return {
      title: [title, institution, period].filter(Boolean).join(' · '),
      description: notes.filter(Boolean).join(' | '),
      year,
    };
  }).sort((a, b) => b.year - a.year);
}

export function makeResume(fields) {
  const sections = [{ title: 'Objetivo profissional', text: fields.objective }];
  if (fields.summary) sections.push({ title: 'Resumo profissional', text: fields.summary });
  for (const [key, title] of entryFields) {
    const items = entries(fields[key]);
    if (items.length) sections.push({ title, items });
  }
  for (const [key, title] of [
    ['skills', 'Competências técnicas'],
    ['softSkills', 'Competências comportamentais'],
    ['languages', 'Idiomas'],
  ]) {
    const items = skillItems(fields[key]);
    if (items.length) sections.push({ title, text: items.join(', ') });
  }
  return {
    name: fields.name,
    contact: [fields.location, fields.email, fields.phone, fields.portfolio].filter(Boolean).join(' | '),
    sections,
  };
}

export async function downloadResume(resume) {
  await import('./pdf-library.js');
  const { jsPDF } = globalThis.jspdf;
  const pdf = new jsPDF({ unit: 'pt', format: 'a4', compress: true, putOnlyUsedFonts: true });
  const margin = 46;
  const width = pdf.getPageWidth() - 2 * margin;
  const bottom = pdf.getPageHeight() - margin;
  let y = margin;

  pdf.setProperties({ title: 'Currículo de ' + resume.name });
  pdf.setTextColor(30, 30, 30);

  function ensureRoom(height) {
    if (y + height <= bottom) return;
    pdf.addPage();
    y = margin;
  }

  function write(text, size = 10.5, bold = false, indent = 0) {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal');
    pdf.setFontSize(size);
    const lineHeight = size * 1.38;
    const safeText = text.normalize('NFC').replace(/[‐‑‒–—]/g, '-');
    for (const line of pdf.splitTextToSize(safeText, width - indent)) {
      ensureRoom(lineHeight);
      pdf.text(line, margin + indent, y + size);
      y += lineHeight;
    }
  }

  write(resume.name, 23, true);
  if (resume.contact) write(resume.contact);

  for (const section of resume.sections) {
    ensureRoom(56);
    y += 9;
    write(section.title.toUpperCase(), 11.5, true);
    if (section.text) write(section.text);
    for (const item of section.items ?? []) {
      ensureRoom(item.description ? 31 : 15);
      write(item.title, 10.5, Boolean(item.description));
      if (item.description) write(item.description, 10.5, false, 9);
      y += 2;
    }
  }

  const filename = resume.name.normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '');
  pdf.save('Curriculo_' + (filename || 'Profissional') + '.pdf');
}
