import catalog from './catalog.js';

export const { tracks, phaseLabels } = catalog;
export const phases = ['base', 'pratica', 'autonomia'];

const profiles = {
  administrativo: {
    aliases: ['administrativo', 'administrativa', 'escritório', 'secretariado', 'arquivo', 'gestão documental', 'agendamento', 'outlook'],
    hard: [
      ['Planilhas e controles', ['excel', 'planilha', 'planilhas']],
      ['Gestão de documentos', ['documentos', 'arquivo', 'protocolo']],
      ['Agenda e e-mail corporativo', ['outlook', 'agenda', 'e-mail']],
    ],
    soft: ['Comunicação escrita', 'Organização', 'Priorização de tarefas'],
  },
  rh: {
    aliases: ['rh', 'recursos humanos', 'departamento pessoal', 'recrutamento', 'seleção', 'admissão', 'admissional', 'candidatos', 'folha de pagamento'],
    hard: [
      ['Triagem e recrutamento', ['triagem', 'seleção', 'recrutamento', 'candidatos']],
      ['Registros e controles de RH', ['excel', 'planilha', 'planilhas', 'indicadores']],
      ['Admissão e proteção de dados', ['admissão', 'admissionais', 'lgpd', 'dados pessoais']],
    ],
    soft: ['Escuta ativa', 'Discrição', 'Comunicação com candidatos e equipe'],
  },
  logistica: {
    aliases: ['logística', 'estoque', 'almoxarifado', 'inventário', 'expedição', 'armazenagem', 'recebimento', 'transporte'],
    hard: [
      ['Estoque e inventário', ['estoque', 'inventário', 'acuracidade']],
      ['Recebimento e expedição', ['recebimento', 'conferência', 'expedição', 'transporte']],
      ['Planilhas operacionais', ['excel', 'planilha', 'planilhas', 'indicadores']],
    ],
    soft: ['Atenção a detalhes', 'Colaboração', 'Comunicação de divergências'],
  },
  facilities: {
    aliases: ['facilities', 'serviços prediais', 'manutenção predial', 'infraestrutura predial', 'ordem de serviço', 'serviços gerais', 'fornecedores', 'gestão predial'],
    hard: [
      ['Inspeção e serviços prediais', ['checklist', 'serviços prediais', 'manutenção']],
      ['Cotações e fornecedores', ['fornecedores', 'orçamento', 'cotação', 'contratos']],
      ['Acompanhamento de solicitações', ['chamados', 'solicitações', 'excel', 'indicadores']],
    ],
    soft: ['Priorização', 'Negociação', 'Alinhamento com clientes internos'],
  },
  ti: {
    aliases: ['ti', 'suporte técnico', 'suporte de ti', 'suporte ao usuário', 'tecnologia da informação', 'help desk', 'service desk', 'hardware', 'redes', 'wi-fi', 'microsoft 365'],
    hard: [
      ['Registro e diagnóstico de chamados', ['suporte', 'chamados', 'diagnóstico']],
      ['Equipamentos e redes', ['hardware', 'software', 'redes', 'wi-fi', 'impressoras']],
      ['Acessos e documentação técnica', ['acessos', 'segurança', 'microsoft 365', 'documentação']],
    ],
    soft: ['Escuta ativa', 'Comunicação clara', 'Priorização e escalonamento'],
  },
};

function normalize(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}

function matches(text, terms) {
  return terms.filter((term) => (' ' + text + ' ').includes(' ' + normalize(term) + ' '));
}

function summarizeGoal(goal) {
  const first = goal.trim().split(/\r?\n/, 1)[0];
  return first.length > 100 ? first.slice(0, 97).trimEnd() + '…' : first;
}

const admin = tracks.find((track) => track.id === 'administrativo');
const generalSteps = [
  {
    id: 'geral-base', phase: 'base', title: 'Mapeie o que a vaga pede',
    summary: 'Compare descrições de vagas e identifique os requisitos que se repetem.',
    learnChecklist: ['Separe habilidades técnicas e comportamentais.', 'Defina uma prioridade que você possa estudar nesta semana.'],
    practice: 'Faça uma tabela com requisito, nível atual e próximo passo. Use fontes da área para confirmar o vocabulário.',
    materials: admin.modules[2].materials,
  },
  {
    id: 'geral-pratica', phase: 'pratica', title: 'Faça uma atividade da área',
    summary: 'Escolha um requisito técnico da sua lista e aplique-o em uma pequena atividade.',
    learnChecklist: ['Defina uma entrega curta e um critério para avaliar seu resultado.', 'Explique seu raciocínio a outra pessoa e incorpore o feedback.'],
    practice: 'Use informações fictícias e reúna o resultado em uma planilha, relatório ou registro de prática.',
    materials: admin.modules[0].materials,
  },
];

const application = {
  id: 'candidatura', phase: 'autonomia', title: 'Prepare sua candidatura',
  summary: 'Relacione o que você aprendeu com o objetivo informado.',
  learnChecklist: ['Descreva um projeto real com contexto, sua ação e o resultado.', 'Revise seu currículo e treine uma resposta de entrevista sobre o projeto.'],
  practice: 'Apresente sua atividade em até dois minutos e peça feedback sobre a clareza. Registre apenas resultados que você consegue explicar.',
  materials: admin.modules[0].materials,
};

export function makeRoadmap({ goal, area, level }) {
  const text = normalize(goal);
  const candidates = tracks
    .map((track) => ({ track, terms: matches(text, profiles[track.id].aliases) }))
    .filter(({ terms }) => terms.length)
    .sort((a, b) => b.terms.length - a.terms.length);
  const [best, second] = candidates;
  const ambiguous = Boolean(second && second.terms.length === best.terms.length);
  const manual = tracks.find((track) => track.id === area);
  const track = manual ?? (area === 'geral' || ambiguous ? null : best?.track);
  const profile = track ? profiles[track.id] : null;
  const identified = profile ? matches(text, profile.aliases) : [];
  const hard = profile
    ? profile.hard.map(([label, terms]) => ({ label, terms: matches(text, terms) }))
        .sort((a, b) => b.terms.length - a.terms.length)
    : [{ label: 'Ferramentas e rotinas a confirmar nas vagas da área', terms: [] }];
  const explicitSkills = hard.flatMap(({ terms }) => terms);
  const steps = (track?.modules ?? generalSteps).map((step) => ({
    ...step,
    highlighted: matches(normalize([step.title, step.summary, ...step.learnChecklist].join(' ')), explicitSkills).length > 0,
  }));
  return {
    goal: summarizeGoal(goal),
    area: track?.title ?? 'Plano geral',
    key: track?.id ?? 'geral',
    note: manual
      ? 'Área escolhida por você.'
      : area === 'geral'
        ? 'Plano geral escolhido por você.'
        : ambiguous
          ? 'O texto combina com ' + candidates.filter(({ terms }) => terms.length === best.terms.length).map(({ track }) => track.title).join(', ') + '. Confira a vaga e escolha uma área para montar uma trilha específica.'
          : track
            ? 'Área sugerida pelas palavras encontradas no seu texto.'
            : 'O catálogo ainda não cobre esse objetivo. Use o plano geral ou escolha a área mais próxima.',
    identified: [...new Set([...identified, ...explicitSkills])],
    hard,
    soft: profile?.soft ?? ['Organização do estudo', 'Comunicação', 'Abertura a feedback'],
    phase: phases.includes(level) ? level : 'base',
    steps: [...steps, { ...application, id: (track?.id ?? 'geral') + '-candidatura' }],
  };
}
