import { makeRoadmap, tracks, phases, phaseLabels } from './roadmap.js';

const views = [...document.querySelectorAll('[data-view]')];
const navigation = [...document.querySelectorAll('nav a')];
const roadmapForm = document.querySelector('#roadmap-form');
const roadmapOutput = document.querySelector('#roadmap-output');
const resumeForm = document.querySelector('#resume-form');
const resumeOutput = document.querySelector('#resume-output');
const progressKey = 'workers-demo-progress-v1';

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function showView(focus = false) {
  const requested = location.hash.slice(1);
  if (requested === 'conteudo' && focus) return;
  const current = views.find((view) => view.id === requested) ?? views[0];
  for (const view of views) view.hidden = view !== current;
  for (const link of navigation) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (focus) {
    const heading = current.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

showView();
window.addEventListener('hashchange', () => showView(true));

function list(items) {
  const result = element('ul');
  for (const item of items) result.append(element('li', item));
  return result;
}

function readFields(form) {
  return Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]));
}

function hasText(form, fields) {
  for (const name of fields) {
    const input = form.elements.namedItem(name);
    if (!input.value.trim()) {
      input.setCustomValidity('Preencha este campo.');
      input.reportValidity();
      return false;
    }
  }
  return true;
}

for (const form of [roadmapForm, resumeForm]) {
  form.addEventListener('input', (event) => event.target.setCustomValidity(''));
}

function updateForm(form, values) {
  for (const [name, value] of Object.entries(values)) {
    const input = form.elements.namedItem(name);
    input.value = value;
    input.setCustomValidity('');
  }
}

const printButton = (name) => {
  const actions = element('div', null, 'output-actions');
  const button = element('button', 'Imprimir ou salvar PDF', 'button button-outline');
  button.type = 'button';
  button.addEventListener('click', () => {
    document.body.dataset.print = name;
    try {
      window.print();
    } finally {
      delete document.body.dataset.print;
    }
  });
  actions.append(button);
  return actions;
};

const checkedSteps = new Set();
try {
  const saved = JSON.parse(localStorage.getItem(progressKey) ?? '[]');
  if (Array.isArray(saved)) {
    for (const id of saved) if (typeof id === 'string') checkedSteps.add(id);
  }
} catch {
  // Storage may be unavailable in a private or restricted browsing context.
}

const areaSelect = roadmapForm.elements.namedItem('area');
for (const track of tracks) areaSelect.add(new Option(track.title, track.id));
areaSelect.add(new Option('Plano geral', 'geral'));

document.querySelector('#roadmap-example').addEventListener('click', () => {
  updateForm(roadmapForm, {
    goal: 'Assistente de logística com Excel, controle de estoque e inventário',
    level: 'base',
    area: '',
  });
  roadmapForm.requestSubmit();
});

function stageCard(step, updateProgress) {
  const card = element('article', null, 'stage');
  card.append(element('h4', step.title), element('p', step.summary));
  if (step.highlighted) card.append(element('p', 'Em destaque para o seu objetivo', 'highlight'));
  card.append(list(step.learnChecklist));

  const practice = element('p');
  practice.append(element('strong', 'Atividade prática. '), document.createTextNode(step.practice));
  card.append(practice);

  const materials = element('ul');
  for (const material of step.materials) {
    const item = element('li', null, 'material');
    const link = element('a', material.title);
    link.href = material.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link, document.createTextNode(' · ' + material.provider));
    materials.append(item);
  }
  if (materials.childNodes.length) {
    card.append(element('p', 'Materiais', 'material'), materials);
  }

  const label = element('label', null, 'no-print');
  const input = element('input');
  input.type = 'checkbox';
  input.checked = checkedSteps.has(step.id);
  input.setAttribute('aria-label', 'Concluir ' + step.title);
  input.addEventListener('change', () => {
    if (input.checked) checkedSteps.add(step.id);
    else checkedSteps.delete(step.id);
    try {
      localStorage.setItem(progressKey, JSON.stringify([...checkedSteps]));
    } catch {
      statusNote.hidden = false;
    }
    status.hidden = !input.checked;
    updateProgress();
  });
  label.append(input, document.createTextNode('Etapa concluída'));
  const status = element('p', 'Etapa concluída', 'print-only');
  status.hidden = !input.checked;
  const statusNote = element('p', 'O navegador não conseguiu salvar a marcação para a próxima visita.', 'result-note no-print');
  statusNote.hidden = true;
  card.append(label, status, statusNote);
  return card;
}

function renderRoadmap(plan, name) {
  const content = element('article');
  content.append(
    element('p', plan.area, 'plan-area'),
    element('h2', plan.goal, 'plan-title'),
    element('p', name ? name + ', confira a área proposta. ' + plan.note : plan.note, 'result-note'),
  );
  if (plan.identified.length) {
    content.append(element('p', 'Termos encontrados: ' + plan.identified.join(', ') + '.', 'plan-focus'));
  }
  content.append(element('p', 'Ponto de partida sugerido: ' + phaseLabels[plan.phase].title + '.', 'plan-focus'));

  const skills = element('div', null, 'skills');
  const technical = element('section');
  const behavioral = element('section');
  technical.append(element('h3', 'Competências técnicas'), list(plan.hard.map(({ label }) => label)));
  behavioral.append(element('h3', 'Competências comportamentais'), list(plan.soft));
  skills.append(technical, behavioral);
  content.append(skills);

  const progressGroup = element('div', null, 'progress-group');
  const progressText = element('p');
  progressText.setAttribute('role', 'status');
  const progress = element('progress');
  progress.setAttribute('aria-label', 'Progresso do roadmap');
  progress.max = plan.steps.length;

  function updateProgress() {
    const count = plan.steps.filter((step) => checkedSteps.has(step.id)).length;
    progress.value = count;
    progressText.textContent = count + ' de ' + plan.steps.length + ' etapas concluídas';
  }
  updateProgress();
  progressGroup.append(progressText, progress);
  content.append(progressGroup);

  const timeline = element('div', null, 'timeline');
  for (const phase of phases) {
    const block = element('section', null, 'phase');
    block.append(element('h3', phaseLabels[phase].title));
    for (const step of plan.steps.filter((step) => step.phase === phase)) {
      block.append(stageCard(step, updateProgress));
    }
    timeline.append(block);
  }
  content.append(timeline);
  roadmapOutput.replaceChildren(content, printButton('roadmap'));
  roadmapOutput.focus();
}

roadmapForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!hasText(roadmapForm, ['goal'])) return;
  const fields = readFields(roadmapForm);
  renderRoadmap(makeRoadmap(fields), fields.name);
});

const lineFields = [
  ['experience', 'Experiências e projetos', 5],
  ['education', 'Formação', 3],
  ['courses', 'Cursos e certificações', 4],
];
const lines = (value) => value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
let resumeGenerated = false;

function renderResume(fields) {
  const result = element('article', null, 'resume');
  const header = element('div', null, 'resume-header');
  header.append(element('h2', fields.name));
  const contact = [fields.location, fields.email, fields.phone].filter(Boolean);
  if (contact.length) header.append(element('p', contact.join(' · '), 'contact'));
  result.append(header);

  const objective = element('section');
  objective.append(element('h3', 'Objetivo profissional'), element('p', fields.objective));
  result.append(objective);

  for (const [key, title] of lineFields) {
    const values = lines(fields[key]);
    if (!values.length) continue;
    const section = element('section');
    section.append(element('h3', title), list(values));
    result.append(section);
  }

  const skills = fields.skills.split(/[,;\n]+/).map((item) => item.trim()).filter(Boolean);
  if (skills.length) {
    const section = element('section');
    section.append(element('h3', 'Habilidades'), element('p', skills.join(' · ')));
    result.append(section);
  }

  resumeOutput.replaceChildren(result, printButton('resume'));
}

function validateResumeLines(fields) {
  for (const [name, , limit] of lineFields) {
    const input = resumeForm.elements.namedItem(name);
    const valid = lines(fields[name]).length <= limit;
    input.setCustomValidity(valid ? '' : 'Para manter o currículo breve, inclua até ' + limit + ' itens, um por linha.');
    if (!valid) {
      input.reportValidity();
      return false;
    }
  }
  return true;
}

resumeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!hasText(resumeForm, ['name', 'objective'])) return;
  const fields = readFields(resumeForm);
  if (!validateResumeLines(fields)) return;
  renderResume(fields);
  resumeGenerated = true;
  resumeOutput.focus();
});

resumeForm.addEventListener('input', () => {
  if (!resumeGenerated) return;
  const fields = readFields(resumeForm);
  if (fields.name && fields.objective && resumeForm.checkValidity() && validateResumeLines(fields)) {
    renderResume(fields);
  } else {
    resumeOutput.replaceChildren(element('p', 'Revise os campos do formulário para atualizar sua prévia.', 'empty'));
  }
});

document.querySelector('#resume-example').addEventListener('click', () => {
  updateForm(resumeForm, {
    name: 'Camila Exemplo',
    email: 'camila@example.com',
    phone: '',
    location: 'São Paulo, SP',
    objective: 'Atuar como assistente de logística e apoiar o controle de estoque.',
    experience: 'Projeto acadêmico de inventário — organizei uma planilha de entradas e saídas com dados simulados e documentei divergências.',
    education: 'Ensino médio · Escola Exemplo · conclusão prevista em 2027',
    courses: 'Excel básico · Curso de demonstração · 2026',
    skills: 'Excel básico, organização de estoque, trabalho em equipe',
  });
  resumeForm.requestSubmit();
});
