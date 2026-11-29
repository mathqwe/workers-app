import catalog from './catalog.js';
import { webTracks } from './roadmap-catalog.js';

export const tracks = [...catalog.tracks, ...webTracks];
export const phases = [
  ['base', 'Fundamentos'],
  ['pratica', 'Aplicação prática'],
  ['autonomia', 'Autonomia'],
];

const baseProfiles = {
  administrativo: {
    titles: ['administrativo', 'administrativa', 'escritório', 'secretariado', 'secretária', 'secretário'],
    context: ['arquivo', 'gestão documental', 'agendamento', 'outlook', 'rotinas de escritório', 'protocolo'],
    hard: [
      ['Planilhas e controles', ['excel', 'planilha']],
      ['Gestão de documentos', ['documentos', 'arquivo', 'protocolo']],
      ['Agenda e e-mail corporativo', ['outlook', 'agenda', 'e-mail']],
    ],
    soft: ['Comunicação escrita', 'Organização', 'Priorização de tarefas'],
  },
  rh: {
    titles: ['rh', 'recursos humanos', 'departamento pessoal', 'recrutador', 'recrutadora', 'recrutamento e seleção', 'gestão de pessoas'],
    context: ['recrutamento', 'seleção', 'admissão', 'admissional', 'candidatos', 'folha de pagamento', 'integração de colaboradores'],
    hard: [
      ['Triagem e recrutamento', ['triagem', 'seleção', 'recrutamento', 'candidatos']],
      ['Registros e controles de RH', ['excel', 'planilha', 'indicadores']],
      ['Admissão e proteção de dados', ['admissão', 'admissionais', 'lgpd', 'dados pessoais']],
    ],
    soft: ['Escuta ativa', 'Discrição', 'Comunicação com candidatos e equipe'],
  },
  logistica: {
    titles: ['logística', 'estoque', 'almoxarife', 'almoxarifado', 'estoquista', 'expedição', 'transporte'],
    context: ['inventário', 'expedição', 'armazenagem', 'recebimento', 'transporte', 'acuracidade', 'conferência'],
    hard: [
      ['Estoque e inventário', ['estoque', 'inventário', 'acuracidade']],
      ['Recebimento e expedição', ['recebimento', 'conferência', 'expedição', 'transporte']],
      ['Planilhas operacionais', ['excel', 'planilha', 'indicadores']],
    ],
    soft: ['Atenção a detalhes', 'Colaboração', 'Comunicação de divergências'],
  },
  facilities: {
    titles: ['facilities', 'serviços prediais', 'manutenção predial', 'infraestrutura predial', 'serviços gerais', 'gestão predial'],
    context: ['ordem de serviço', 'manutenção predial', 'serviços prediais', 'chamado predial', 'limpeza predial', 'checklist predial', 'fornecedores'],
    hard: [
      ['Inspeção e serviços prediais', ['checklist', 'serviços prediais', 'manutenção']],
      ['Cotações e fornecedores', ['fornecedores', 'orçamento', 'cotação', 'contratos']],
      ['Acompanhamento de solicitações', ['chamados', 'solicitações', 'excel', 'indicadores']],
    ],
    soft: ['Priorização', 'Negociação', 'Alinhamento com clientes internos'],
  },
  ti: {
    titles: ['ti', 'suporte técnico', 'suporte de ti', 'suporte ao usuário', 'tecnologia da informação', 'help desk', 'service desk', 'técnico de informática', 'técnica de informática'],
    context: ['chamado técnico', 'hardware', 'redes', 'wi-fi', 'microsoft 365', 'impressoras', 'diagnóstico técnico'],
    hard: [
      ['Registro e diagnóstico de chamados', ['suporte', 'chamados', 'diagnóstico']],
      ['Equipamentos e redes', ['hardware', 'software', 'redes', 'wi-fi', 'impressoras']],
      ['Acessos e documentação técnica', ['acessos', 'segurança', 'microsoft 365', 'documentação']],
    ],
    soft: ['Escuta ativa', 'Comunicação clara', 'Priorização e escalonamento'],
  },
};

const profiles = { ...baseProfiles, ...Object.fromEntries(webTracks.map((track) => [track.id, track])) };
const softTerms = ['comunicação', 'organização', 'trabalho em equipe', 'colaboração', 'empatia', 'escuta ativa',
  'proatividade', 'atenção a detalhes', 'resolução de problemas', 'negociação', 'pensamento crítico'];
const sharedTechnical = ['Excel', 'Power BI', 'SQL', 'ERP', 'CRM', 'Git', 'LGPD', 'Microsoft 365'];
const protectedWords = new Set(['facilities', 'business', 'sac', 'vendas', 'compras', 'dados', 'rh', 'sql', 'sdr', 'serviços', 'devops']);

function singular(word) {
  if (protectedWords.has(word)) return word;
  if (word === 'ordens') return 'ordem';
  if (word.endsWith('coes') || word.endsWith('soes')) return word.slice(0, -3) + 'ao';
  if (word.endsWith('ais')) return word.slice(0, -3) + 'al';
  if (word.endsWith('eis')) return word.slice(0, -3) + 'el';
  if (word.endsWith('res')) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith('s')) return word.slice(0, -1);
  return word;
}

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\bfront end\b/g, 'frontend')
    .replace(/\bback end\b/g, 'backend')
    .replace(/\bfullstack\b/g, 'full stack')
    .replace(/\b(t i|r h|b i)\b/g, (letters) => letters.replaceAll(' ', ''))
    .replace(/\bassist\b/g, 'assistente')
    .replace(/\baux\b/g, 'auxiliar')
    .trim().split(/\s+/).map(singular).join(' ');
}

function matches(text, terms) {
  return terms.filter((term) => (' ' + text + ' ').includes(' ' + normalize(term) + ' '));
}

function readPosting(goal) {
  const rows = goal.split(/\r?\n/).map((row) => row.trim()).filter(Boolean);
  const roleOpening = /^(?:vaga|cargo|assist(?:ente)?|aux(?:iliar)?|analista|t[eé]cnic[oa]|operador[ae]?|engenheir[oa]|desenvolvedor[ae]?|programador[ae]?|dev)\b/i;
  const labeled = rows.findIndex((row) => /^(cargo|vaga|título|posição|função)\s*[:–-]/i.test(row));
  const firstDetail = rows.findIndex((row) => /^(responsabilidades|requisitos|atividades|desejável)\b/i.test(row));
  const lead = rows.slice(0, firstDetail < 0 ? 5 : Math.min(firstDetail, 5));
  const row = labeled < 0 ? (lead.find((line) => roleOpening.test(line)) ?? rows[0]) : rows[labeled];
  const title = (row?.replace(/^(cargo|vaga|título|posição|função)\s*[:–-]\s*/i, '') || rows[labeled + 1] || '')
    .replace(/^(?:vaga(?: de| para)?|busco(?: vaga (?:de|para))?|quero (?:ser|trabalhar como)|objetivo)\s+/i, '')
    .split(/\s+(?:com|que tenha|com foco|para atuar)\s+|[;]|\s+[-–—]\s+(?=requisitos|responsabilidades|atividades|desejável)/i, 1)[0]
    .trim();
  const primary = title.length <= 115 && !/^(?:sobre|descrição|responsabilidades|requisitos|atividades|empresa)\b/i.test(title) ? title : '';
  const wants = /\b(?:desej[áa]ve(?:l|is)|diferencia(?:l|is)|será um diferencial)\s*[:–-]?\s*([\s\S]*)/i.exec(goal);
  const requiredText = wants ? goal.slice(0, wants.index) : goal;
  return {
    primary,
    explicit: labeled !== -1 || roleOpening.test(row ?? ''),
    titleText: normalize(primary),
    required: normalize(requiredText),
    desired: normalize(wants?.[1] ?? ''),
  };
}

function classify(posting) {
  const candidates = tracks.map((track) => {
    const { titles, context } = profiles[track.id];
    const titleTerms = matches(posting.titleText, titles.filter((term) => term !== 'bi'));
    if (track.id === 'dados' && posting.titleText === 'bi') titleTerms.push('BI');
    const contextTerms = matches(posting.required, context);
    const desiredTerms = matches(posting.desired, context);
    const contextScore = Math.min(4, contextTerms.length) + Math.min(2, desiredTerms.length) * 0.4;
    const titleScore = titleTerms.reduce((best, term) => Math.max(best, normalize(term).split(' ').length), 0);
    const score = titleScore ? 12 + Math.min(3, titleScore) * 1.4 + contextScore * 0.25 : contextScore;
    return { track, titleTerms, contextTerms, score };
  }).filter((candidate) => candidate.titleTerms.length || candidate.score >= 1.8)
    .sort((a, b) => b.score - a.score);

  const [best, next] = candidates;
  const rankedTitles = candidates.filter((candidate) => candidate.titleTerms.length);
  const tie = Boolean(best && next && best.score - next.score <= (rankedTitles.length ? 2.1 : 0.8));
  const unknownTitle = posting.explicit && !rankedTitles.length;
  return {
    suggested: tie || unknownTitle ? undefined : best,
    ambiguous: tie && !unknownTitle,
    candidates,
  };
}

const admin = catalog.tracks.find((track) => track.id === 'administrativo');
const generalSteps = [
  {
    id: 'geral-base', phase: 'base', title: 'Mapeie o que a vaga pede',
    whyItMatters: 'Comparar vagas ajuda a reconhecer requisitos que se repetem.',
    learnChecklist: ['Separe competências técnicas e comportamentais.', 'Defina uma habilidade prioritária.'],
    practice: 'Faça uma tabela com requisito, nível atual e próximo passo.',
    evidencePrompt: 'Registre duas fontes da área e como elas orientaram a escolha.',
    materials: admin.modules[2].materials,
  },
  {
    id: 'geral-pratica', phase: 'pratica', title: 'Faça uma atividade da área',
    whyItMatters: 'Uma entrega própria ajuda a demonstrar o que você aprendeu.',
    learnChecklist: ['Defina uma entrega curta e um critério de avaliação.', 'Explique sua escolha e considere o feedback.'],
    practice: 'Aplique um requisito a um caso simples da área, com dados fictícios.',
    evidencePrompt: 'Guarde a entrega e uma nota explicando o resultado.',
    materials: admin.modules[0].materials,
  },
];

const application = {
  title: 'Prepare sua candidatura',
  whyItMatters: 'Exemplos concretos ajudam a explicar como você aprendeu e colocou as competências em prática.',
  learnChecklist: ['Relacione a descrição da vaga ao seu currículo.', 'Prepare um exemplo com contexto, ação e resultado observado.'],
  practice: 'Apresente uma atividade em até dois minutos e peça feedback sobre a clareza.',
  evidencePrompt: 'Currículo revisado e roteiro curto de entrevista.',
  materials: admin.modules[0].materials,
};

const levelProfiles = {
  base: {
    message: 'Comece pelos fundamentos. Faça os exercícios com casos pequenos antes de avançar para a aplicação.',
    tip: 'Comece com poucas entradas e compare o resultado com seu checklist.',
  },
  pratica: {
    message: 'Revise os fundamentos que ainda não domina e priorize as atividades de aplicação.',
    tip: 'Varie uma entrada e registre como o resultado mudou.',
  },
  autonomia: {
    message: 'Confira a base e avance para entregas de autonomia. Documente critérios, decisões e resultados.',
    tip: 'Compare duas abordagens e mostre como verificou o resultado.',
  },
};

function softwareFocus(posting) {
  for (const text of [posting.titleText, posting.required]) {
    const front = matches(text, ['frontend', 'interface web']).length > 0;
    const back = matches(text, ['backend', 'api rest', 'servidor']).length > 0;
    if (front || back) return front === back ? '' : front ? 'frontend' : 'backend';
  }
  return '';
}

function goalKey(text) {
  let hash = 2166136261;
  for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
  return (hash >>> 0).toString(36);
}

export function makeRoadmap({ goal, area, level }) {
  const posting = readPosting(goal);
  const { suggested, ambiguous, candidates } = classify(posting);
  const manual = tracks.find((track) => track.id === area);
  const track = manual ?? (area === 'geral' ? undefined : suggested?.track);
  const profile = track ? profiles[track.id] : undefined;
  const experience = Object.hasOwn(levelProfiles, level) ? level : 'base';
  const guidance = levelProfiles[experience];
  const focus = track?.id === 'software' ? softwareFocus(posting) : '';
  const key = track?.id ?? 'geral';
  const technicalTerms = profile ? [...new Set([...profile.context, ...profile.hard.flatMap(([, terms]) => terms)])] : [];
  const knownTechnical = [...new Set([...technicalTerms, ...sharedTechnical.filter((term) => !technicalTerms.some((item) => normalize(item) === normalize(term)))])];
  const required = matches(posting.required, knownTechnical).filter((term) => !softTerms.some((item) => normalize(item) === normalize(term)));
  const behaviors = matches(posting.required, softTerms);
  const desirable = matches(posting.desired, [...knownTechnical, ...softTerms]);
  const role = posting.primary || track?.targetRole || 'Seu objetivo profissional';
  const lessonList = track?.modules ?? generalSteps;
  const steps = lessonList.map((step) => {
    const content = normalize([step.title, step.summary, ...step.learnChecklist].filter(Boolean).join(' '));
    const highlighted = (focus && step.focus === focus) || matches(content, required).length > 0;
    const review = step.phase === 'base' && experience !== 'base';
    return { ...step, highlighted, review, priority: step.phase === experience || (experience === 'base' && step.phase === 'pratica') };
  });
  const recommendations = steps.filter((step) => step.phase === experience);
  const next = recommendations.find((step) => step.highlighted) ?? recommendations[0];
  const note = manual
    ? 'Área escolhida por você.'
    : area === 'geral'
      ? 'Plano geral escolhido por você.'
      : ambiguous
        ? 'O objetivo combina com mais de uma área. Escolha a que mais se aproxima do cargo para obter um plano específico.'
        : suggested
          ? suggested.titleTerms.length
            ? 'O cargo indicado definiu a área. A descrição orientou os destaques.'
            : 'A área foi sugerida pelas atividades e ferramentas encontradas na descrição.'
          : 'O catálogo ainda não cobre esse objetivo. Use o plano geral ou escolha a área mais próxima.';

  return {
    goal: role,
    area: track?.title ?? 'Plano geral',
    scope: key + ':' + goalKey(normalize(goal)),
    confidence: manual || area === 'geral' ? '' : track ? (suggested.titleTerms.length ? 'Alta' : 'Moderada') : 'Inconclusiva',
    note,
    related: candidates.filter((candidate) => candidate.track.id !== track?.id).slice(0, 3).map(({ track: option }) => option.title),
    titleTerms: manual ? [] : (suggested?.titleTerms ?? []),
    required,
    behaviors,
    desirable,
    hard: profile?.hard.map(([label]) => label) ?? ['Ferramentas e rotinas a confirmar nas vagas da área'],
    soft: profile?.soft ?? ['Organização do estudo', 'Comunicação', 'Abertura a feedback'],
    guidance,
    next,
    steps,
    application: { ...application, id: key + '-candidatura', highlighted: experience === 'autonomia', priority: true },
  };
}
