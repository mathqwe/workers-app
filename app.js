import { makeRoadmap, tracks, phases } from './roadmap.js';
import { downloadResume, entryFields, lines, makeResume, skillItems } from './resume.js';

const views = [...document.querySelectorAll('[data-view]')];
const navigation = [...document.querySelectorAll('nav a')];
const roadmapForm = document.querySelector('#roadmap-form');
const roadmapOutput = document.querySelector('#roadmap-output');
const resumeForm = document.querySelector('#resume-form');
const resumeOutput = document.querySelector('#resume-output');
const progressKey = 'workers-demo-progress-v2:';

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

function printRoadmap() {
  const closed = [...roadmapOutput.querySelectorAll('details:not([open])')];
  for (const detail of closed) detail.open = true;
  window.addEventListener('afterprint', () => {
    for (const detail of closed) detail.open = false;
  }, { once: true });
  window.print();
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

const sessionProgress = new Map();

function readProgress(scope) {
  if (sessionProgress.has(scope)) return sessionProgress.get(scope);
  let saved;
  try {
    saved = JSON.parse(localStorage.getItem(progressKey + scope));
  } catch {
    // Local storage can be blocked by the browser.
  }
  const state = {
    completed: new Set(Array.isArray(saved?.completed) ? saved.completed : []),
    known: new Set(Array.isArray(saved?.known) ? saved.known : []),
  };
  sessionProgress.set(scope, state);
  return state;
}

function checkbox(label, description, checked, handler) {
  const wrapper = element('label', null, 'check-control');
  const input = element('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.setAttribute('aria-label', description);
  if (handler) input.addEventListener('change', () => handler(input.checked));
  wrapper.append(input, document.createTextNode(label));
  return wrapper;
}

function stageCard(step, plan, state, saveProgress) {
  const card = element('details', null, 'stage');
  const top = element('summary');
  const tags = element('span', null, 'node-tags');
  const status = element('span', null, 'node-status');
  const printed = element('p', null, 'print-only');
  const priority = step.review ? 'Revisão' : step.priority ? 'Essencial' : 'Complementar';
  tags.append(element('span', priority, 'node-priority'));
  if (step.highlighted) tags.append(element('span', 'Destaque da vaga', 'node-highlight'));
  top.append(element('span', step.title, 'node-title'), tags, status);
  card.append(top);

  function refreshStatus() {
    const completed = state.completed.has(step.id);
    const known = state.known.has(step.id);
    status.textContent = completed ? 'Concluída' : known ? 'Já domino' : '';
    printed.textContent = status.textContent;
    printed.hidden = !status.textContent;
    card.dataset.completed = String(completed);
  }

  function mark(set, checked) {
    if (checked) set.add(step.id);
    else set.delete(step.id);
    refreshStatus();
    saveProgress();
  }
  refreshStatus();

  const body = element('div', null, 'node-body');
  body.append(element('p', step.whyItMatters ?? step.summary), element('h4', 'O que aprender'), list(step.learnChecklist));
  body.append(element('h4', 'Atividade prática'), element('p', step.practice));
  if (step.priority) body.append(element('p', plan.guidance.tip, 'result-note'));
  body.append(element('h4', 'Evidência de aprendizagem'), element('p', step.evidencePrompt));
  if (step.materials.length) {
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
    body.append(element('h4', 'Materiais'), materials);
  }
  const controls = element('div', null, 'node-controls no-print');
  controls.append(checkbox('Concluir etapa', 'Concluir ' + step.title, state.completed.has(step.id),
    (checked) => mark(state.completed, checked)));
  if (step.phase) controls.append(checkbox('Já domino', 'Já domino ' + step.title, state.known.has(step.id),
    (checked) => mark(state.known, checked)));
  body.append(controls, printed);
  card.append(body);
  return card;
}

function skillBranches(plan) {
  const clusters = element('div', null, 'skills');
  for (const [label, items] of [['Competências técnicas', plan.hard], ['Competências comportamentais', plan.soft]]) {
    const detail = element('details', null, 'skill-branch');
    detail.append(element('summary', label), list(items));
    clusters.append(detail);
  }
  return clusters;
}

function classification(plan) {
  const detail = element('details', null, 'classification');
  detail.append(element('summary', 'Como a área foi identificada'));
  for (const [label, terms] of [
    ['Cargo', plan.titleTerms],
    ['Requisitos técnicos', plan.required],
    ['Competências comportamentais', plan.behaviors],
    ['Conhecimentos desejáveis', plan.desirable],
    ['Áreas relacionadas', plan.related],
  ]) {
    if (!terms.length) continue;
    const line = element('p');
    line.append(element('strong', label + ' · '), document.createTextNode(terms.join(', ')));
    detail.append(line);
  }
  if (detail.childElementCount === 1) detail.append(element('p', 'Compare a descrição da vaga e selecione a área mais próxima no formulário.'));
  return detail;
}

function roadmapActions(plan) {
  const actions = element('div', null, 'output-actions no-print');
  const startResume = element('button', 'Usar objetivo no currículo', 'button');
  startResume.type = 'button';
  startResume.addEventListener('click', () => {
    updateForm(resumeForm, { objective: plan.goal });
    showSkillSuggestions(plan);
    refreshResume();
    location.hash = 'curriculo';
  });
  const print = element('button', 'Imprimir roadmap', 'button button-outline');
  print.type = 'button';
  print.addEventListener('click', printRoadmap);
  actions.append(startResume, print);
  return actions;
}

function renderRoadmap(plan, name) {
  const content = element('article', null, 'roadmap-map');
  content.append(
    element('p', plan.area, 'plan-area'),
    element('h2', plan.goal, 'plan-title'),
    element('p', name ? name + ', ' + plan.note[0].toLowerCase() + plan.note.slice(1) : plan.note, 'result-note'),
  );
  if (plan.confidence) content.append(element('p', 'Correspondência ' + plan.confidence.toLowerCase(), 'plan-confidence'));

  const state = readProgress(plan.scope);
  const steps = [...plan.steps, plan.application];
  const progressGroup = element('div', null, 'progress-group');
  const progressText = element('p');
  progressText.setAttribute('role', 'status');
  const progress = element('progress');
  progress.setAttribute('aria-label', 'Progresso do roadmap');
  progress.max = steps.length;
  const nextText = element('p', null, 'next-step');
  const storageNote = element('p', 'O navegador não conseguiu salvar as marcações para a próxima visita.', 'result-note no-print');
  storageNote.hidden = true;

  function updateProgress() {
    const count = steps.filter((step) => state.completed.has(step.id)).length;
    progress.value = count;
    progressText.textContent = count + ' de ' + steps.length + ' etapas concluídas · ' + Math.round(count / steps.length * 100) + '%';
    const pending = (step) => !state.completed.has(step.id) && !state.known.has(step.id);
    const base = plan.steps.find((step) => step.phase === 'base' && pending(step));
    const next = base ?? (plan.next && pending(plan.next) ? plan.next : plan.steps.find((step) => step.priority && pending(step)))
      ?? plan.steps.find(pending) ?? (pending(plan.application) ? plan.application : undefined);
    nextText.textContent = next ? 'Próximo passo · ' + next.title : 'Todas as etapas foram revisadas ou concluídas.';
  }

  function saveProgress() {
    try {
      localStorage.setItem(progressKey + plan.scope, JSON.stringify({
        completed: [...state.completed], known: [...state.known],
      }));
    } catch {
      storageNote.hidden = false;
    }
    updateProgress();
  }

  updateProgress();
  progressGroup.append(progressText, progress);
  content.append(progressGroup, element('p', plan.guidance.message, 'plan-focus'), nextText);
  content.append(element('p', 'Abra um nó para ver a atividade.', 'help map-legend'));

  const timeline = element('div', null, 'timeline');
  for (const [phase, title] of phases) {
    const phaseSteps = plan.steps.filter((step) => step.phase === phase);
    if (!phaseSteps.length) continue;
    const block = element('section', null, 'phase');
    const nodes = element('div', null, 'phase-nodes');
    for (const step of phaseSteps) nodes.append(stageCard(step, plan, state, saveProgress));
    block.append(element('h3', title), nodes);
    timeline.append(block);
  }
  const preparation = element('section', null, 'phase');
  preparation.append(element('h3', 'Preparação para a vaga'), stageCard(plan.application, plan, state, saveProgress));
  timeline.append(preparation);
  content.append(timeline, skillBranches(plan), classification(plan), storageNote);
  roadmapOutput.replaceChildren(content, roadmapActions(plan));
  roadmapOutput.focus();
}

roadmapForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!hasText(roadmapForm, ['goal'])) return;
  const fields = readFields(roadmapForm);
  renderRoadmap(makeRoadmap(fields), fields.name);
});

const suggestions = document.querySelector('#resume-suggestions');
let resumeGenerated = false;

function showSkillSuggestions(plan) {
  suggestions.hidden = false;
  suggestions.replaceChildren(element('p', 'Selecione apenas as competências que já consegue demonstrar.', 'help'));
  const groups = [
    ['skills', 'Técnicas', plan.hard],
    ['softSkills', 'Comportamentais', plan.soft],
  ];
  const choices = [];
  for (const [field, title, items] of groups) {
    const group = element('fieldset');
    group.append(element('legend', title));
    for (const item of items) {
      const control = checkbox(item, item, false);
      choices.push({ field, item, input: control.querySelector('input') });
      group.append(control);
    }
    suggestions.append(group);
  }
  const add = element('button', 'Adicionar selecionadas', 'button button-outline');
  add.type = 'button';
  const message = element('p', null, 'help');
  message.setAttribute('role', 'status');
  add.addEventListener('click', () => {
    let count = 0;
    for (const { field, item, input } of choices) {
      if (!input.checked) continue;
      const fieldInput = resumeForm.elements.namedItem(field);
      const current = skillItems(fieldInput.value);
      if (!current.some((skill) => skill.toLowerCase() === item.toLowerCase())) {
        fieldInput.value = [...current, item].join(', ');
        count += 1;
      }
      input.checked = false;
    }
    message.textContent = count ? 'Competências adicionadas ao formulário.' : 'Selecione competências que deseja acrescentar.';
    refreshResume();
  });
  suggestions.append(add, message);
}

function renderResume(fields) {
  const resume = makeResume(fields);
  const result = element('article', null, 'resume');
  const header = element('div', null, 'resume-header');
  header.append(element('h2', resume.name));
  if (resume.contact) header.append(element('p', resume.contact, 'contact'));
  result.append(header);

  for (const section of resume.sections) {
    const part = element('section');
    part.append(element('h3', section.title));
    if (section.text) part.append(element('p', section.text));
    for (const item of section.items ?? []) {
      const entry = element('div', null, 'resume-entry');
      const title = element('p', item.title);
      if (item.description) {
        title.replaceChildren(element('strong', item.title));
        entry.append(title, element('p', item.description, 'entry-description'));
      } else {
        entry.append(title);
      }
      part.append(entry);
    }
    result.append(part);
  }

  const actions = element('div', null, 'output-actions');
  const button = element('button', 'Baixar currículo em PDF', 'button');
  button.type = 'button';
  const message = element('p', null, 'help');
  message.setAttribute('role', 'status');
  button.addEventListener('click', async () => {
    button.disabled = true;
    message.textContent = '';
    try {
      await downloadResume(resume);
    } catch {
      message.textContent = 'Não foi possível baixar o PDF. Tente novamente ou imprima a prévia com cabeçalhos e rodapés desativados.';
    } finally {
      button.disabled = false;
    }
  });
  actions.append(button);
  resumeOutput.replaceChildren(result, actions, message);
}

function validateResumeLines(fields, report = false) {
  let valid = true;
  for (const [name, , limit] of entryFields) {
    const input = resumeForm.elements.namedItem(name);
    const withinLimit = lines(fields[name]).length <= limit;
    input.setCustomValidity(withinLimit ? '' : 'Inclua até ' + limit + ' itens, um por linha.');
    valid = valid && withinLimit;
  }
  if (report && !valid) resumeForm.reportValidity();
  return valid;
}

function refreshResume() {
  if (!resumeGenerated) return;
  const fields = readFields(resumeForm);
  if (validateResumeLines(fields) && fields.name && fields.objective && resumeForm.checkValidity()) {
    renderResume(fields);
  } else {
    resumeOutput.replaceChildren(element('p', 'Revise os campos do formulário para atualizar a prévia.', 'empty'));
  }
}

resumeForm.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!hasText(resumeForm, ['name', 'objective'])) return;
  const fields = readFields(resumeForm);
  if (!validateResumeLines(fields, true)) return;
  renderResume(fields);
  resumeGenerated = true;
  resumeOutput.focus();
});

resumeForm.addEventListener('input', refreshResume);

document.querySelector('#resume-example').addEventListener('click', () => {
  updateForm(resumeForm, {
    name: 'Camila Exemplo',
    email: 'camila@example.com',
    phone: '',
    location: 'São Paulo, SP',
    portfolio: '',
    objective: 'Assistente de Logística',
    summary: '',
    experience: '',
    projects: 'Projeto acadêmico de inventário | Escola Exemplo | 2026 | Organizei uma planilha de entradas e saídas com dados simulados e documentei divergências.',
    education: 'Ensino Médio | Escola Exemplo | Conclusão prevista em 2027',
    courses: 'Excel básico | Curso de demonstração | 2026',
    skills: 'Excel básico, organização de estoque',
    softSkills: 'Trabalho em equipe',
    languages: '',
  });
  resumeForm.requestSubmit();
});
