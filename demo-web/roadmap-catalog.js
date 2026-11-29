const source = (title, provider, url) => ({ title, provider, url });

const caixa = source('Controle da movimentação financeira', 'Sebrae', 'https://loja.sebrae.com.br/controle-da-movimentac-o-financeira-1-302000002221');
const excel = source('Excel na Prática', 'Fundação Bradesco', 'https://www.ev.org.br/cursos/excel-na-pratica');
const vendas = source('Como aumentar suas vendas', 'Sebrae', 'https://loja.sebrae.com.br/como-aumentar-suas-vendas-1-2155');
const negociacao = source('Negociação', 'Sebrae', 'https://loja.sebrae.com.br/negociac-o-1-372000027025');
const marketing = source('Marketing digital e redes sociais', 'Sebrae', 'https://es.loja.sebrae.com.br/marketing-digital-e-redes-sociais-1-372000114127');
const campanha = source('Marketing digital: estratégias e aplicações para conquistar clientes', 'Sebrae', 'https://mg.loja.sebrae.com.br/marketing-digital-estrategias-e-aplicacoes-para-conquistar-clientes-1-372000110038');
const atendimento = source('Atendimento ao cliente', 'Sebrae', 'https://loja.sebrae.com.br/atendimento-ao-cliente-1-372000017766');
const compradores = source('Como comprar bem e de bons fornecedores', 'Sebrae', 'https://loja.sebrae.com.br/como-comprar-bem-e-de-bons-fornecedores-1-372000017779');
const industria = source('Fundamentos da Indústria 4.0', 'SENAI-PE', 'https://www.pe.senai.br/cursos/fundamentos-da-industria-4-0/');
const processos = source('Análise e Melhoria de Processos', 'Escola Virtual de Governo', 'https://www5.escolavirtual.gov.br/curso/424');
const pdca = source('Saiba o que é e como funciona a metodologia PDCA', 'Sebrae', 'https://meuatendimento.sebrae.com.br/sites/PortalSebrae/artigos/artigosOrganizacao/4-etapas-do-pdca-melhoram-gestao-dos-processos-e-qualidade-do-produto%2C9083438af1c92410VgnVCM100000b272010aRCRD');
const mdn = source('Aprendendo desenvolvimento web', 'MDN Web Docs', 'https://developer.mozilla.org/pt-BR/docs/Learn_web_development');
const node = source('Introduction to Node.js (em inglês)', 'Node.js Learn', 'https://nodejs.org/learn/getting-started/introduction-to-nodejs');
const git = source('Pro Git (livro em português)', 'Git', 'https://git-scm.com/book/pt-br/v2');
const sql = source('Consultar e modificar dados com Transact-SQL', 'Microsoft Learn', 'https://learn.microsoft.com/pt-br/training/paths/get-started-querying-with-transact-sql/');
const powerBi = source('Comece a criar com o Power BI', 'Microsoft Learn', 'https://learn.microsoft.com/pt-br/training/modules/get-started-with-power-bi/');
const clean = source('Limpar, transformar e carregar dados no Power BI', 'Microsoft Learn', 'https://learn.microsoft.com/pt-br/training/modules/clean-data-power-bi/');

function lesson(id, phase, title, { why, learn, practice, evidence, materials, focus }) {
  return {
    id, phase, title, whyItMatters: why, learnChecklist: learn,
    practice, evidencePrompt: evidence, materials, focus,
  };
}

export const webTracks = [
  {
    id: 'financeiro',
    title: 'Financeiro e Contabilidade',
    targetRole: 'Assistente Financeiro',
    titles: ['financeiro', 'financeira', 'contabilidade', 'contábil', 'contabilista', 'contador', 'faturamento', 'tesouraria'],
    context: ['contas a pagar', 'contas a receber', 'conciliação bancária', 'fluxo de caixa', 'nota fiscal', 'DRE', 'orçamento financeiro'],
    hard: [
      ['Controle de fluxo de caixa', ['fluxo de caixa', 'tesouraria', 'capital de giro']],
      ['Contas a pagar e a receber', ['vencimentos', 'contas a pagar', 'contas a receber', 'faturamento']],
      ['Conciliação e planilhas', ['conciliação', 'conciliação bancária', 'extrato', 'excel']],
    ],
    soft: ['Atenção a detalhes', 'Sigilo', 'Comunicação de divergências'],
    modules: [
      lesson('fin-base', 'base', 'Registros financeiros e fluxo de caixa', {
        why: 'Separar entradas, saídas e saldo evita interpretar faturamento como dinheiro disponível.',
        learn: ['Diferencie receita, despesa e saldo.', 'Identifique datas de lançamento e de pagamento.'],
        practice: 'Monte um fluxo de caixa semanal com oito lançamentos simulados.',
        evidence: 'Planilha com categorias, datas e saldo final.', materials: [caixa, excel],
      }),
      lesson('fin-contas', 'pratica', 'Contas a pagar e a receber', {
        why: 'Uma agenda de vencimentos ajuda a identificar atrasos e planejar pagamentos.',
        learn: ['Registre vencimento, valor e status.', 'Filtre vencimentos em atraso.'],
        practice: 'Organize uma lista de contas fictícias e destaque os próximos vencimentos.',
        evidence: 'Controle com filtros e status coerentes.', materials: [caixa, excel],
      }),
      lesson('fin-conciliacao', 'pratica', 'Conciliação de lançamentos', {
        why: 'Comparar registros internos com o extrato torna divergências rastreáveis.',
        learn: ['Compare data, valor e referência.', 'Separe diferenças confirmadas de itens ainda em análise.'],
        practice: 'Concilie um extrato fictício com a planilha e explique duas diferenças.',
        evidence: 'Planilha de conciliação com justificativas.', materials: [excel],
      }),
      lesson('fin-relatorio', 'autonomia', 'Resumo financeiro e projeção', {
        why: 'Uma projeção com premissas explícitas ajuda a discutir o que pode mudar no caixa.',
        learn: ['Separe realizado e previsto.', 'Compare cenários de recebimento.'],
        practice: 'Projete quatro semanas e explique o efeito de um pagamento atrasado.',
        evidence: 'Resumo de uma página com premissas e riscos.', materials: [caixa],
      }),
    ],
  },
  {
    id: 'comercial',
    title: 'Comercial e Vendas',
    targetRole: 'Assistente Comercial',
    titles: ['comercial', 'vendas', 'vendedor', 'vendedora', 'representante comercial', 'pré-vendas', 'sdr', 'executivo de contas'],
    context: ['prospecção', 'funil de vendas', 'crm', 'qualificação de leads', 'proposta comercial', 'fechamento', 'pós-venda'],
    hard: [
      ['Prospecção e qualificação', ['prospecção', 'leads', 'pré-vendas']],
      ['CRM e acompanhamento de oportunidades', ['crm', 'pipeline', 'funil de vendas']],
      ['Propostas e negociação', ['proposta comercial', 'negociação', 'fechamento']],
    ],
    soft: ['Escuta ativa', 'Clareza na comunicação', 'Negociação'],
    modules: [
      lesson('com-base', 'base', 'Entenda o cliente e o processo de venda', {
        why: 'Conhecer a necessidade do cliente orienta a abordagem e evita propostas inadequadas.',
        learn: ['Identifique perfil, necessidade e etapa do funil.', 'Diferencie prospecção, proposta e pós-venda.'],
        practice: 'Escreva três perguntas de descoberta para um cliente fictício.',
        evidence: 'Roteiro de conversa com objetivo para cada pergunta.', materials: [vendas],
      }),
      lesson('com-crm', 'pratica', 'Registre oportunidades e próximos passos', {
        why: 'Um registro organizado ajuda a equipe a acompanhar contatos sem repeti-los.',
        learn: ['Padronize etapas e lembretes.', 'Registre situação, responsável e próxima ação.'],
        practice: 'Simule um CRM em planilha com seis oportunidades em estágios diferentes.',
        evidence: 'Controle com próximo passo e prazo em cada oportunidade.', materials: [vendas, excel],
      }),
      lesson('com-proposta', 'pratica', 'Prepare propostas e trate objeções', {
        why: 'Uma proposta clara conecta as necessidades discutidas às condições comerciais.',
        learn: ['Contextualize a oferta.', 'Registre dúvidas e condições acordadas.'],
        practice: 'Prepare uma proposta fictícia e responda a duas objeções comuns.',
        evidence: 'Proposta resumida e roteiro de negociação.', materials: [negociacao, vendas],
      }),
      lesson('com-conversao', 'autonomia', 'Analise a conversão do funil', {
        why: 'Taxas por etapa ajudam a descobrir onde priorizar acompanhamento.',
        learn: ['Calcule conversão de uma etapa para a seguinte.', 'Avalie se o registro tem volume e qualidade suficientes.'],
        practice: 'Compare duas semanas de dados simulados e sugira uma ação comercial.',
        evidence: 'Resumo do funil com hipótese e próximos passos.', materials: [excel, vendas],
      }),
    ],
  },
  {
    id: 'marketing',
    title: 'Marketing e Comunicação',
    targetRole: 'Assistente de Marketing',
    titles: ['marketing', 'social media', 'mídias sociais', 'analista de comunicação', 'assessoria de comunicação', 'publicitário', 'publicitária', 'copywriter', 'redator', 'redatora'],
    context: ['calendário editorial', 'campanha', 'seo', 'tráfego pago', 'engajamento', 'marketing de conteúdo', 'persona'],
    hard: [
      ['Planejamento de conteúdo', ['calendário editorial', 'conteúdo', 'redes sociais']],
      ['Segmentação e campanhas', ['campanha', 'persona', 'tráfego pago', 'seo']],
      ['Métricas de comunicação', ['engajamento', 'alcance', 'conversão', 'CTR']],
    ],
    soft: ['Clareza na escrita', 'Criatividade', 'Colaboração'],
    modules: [
      lesson('mkt-base', 'base', 'Público, mensagem e canais', {
        why: 'Uma mensagem funciona melhor quando tem público, canal e objetivo definidos.',
        learn: ['Defina público e propósito do conteúdo.', 'Escolha um canal compatível com o objetivo.'],
        practice: 'Escreva um briefing para comunicar um serviço fictício.',
        evidence: 'Briefing com público, tese e chamada para ação.', materials: [marketing],
      }),
      lesson('mkt-editorial', 'pratica', 'Calendário editorial e produção de conteúdo', {
        why: 'Planejar temas e formatos ajuda a manter consistência sem repetir a mesma mensagem.',
        learn: ['Organize temas por etapa da jornada.', 'Adapte linguagem e formato a cada canal.'],
        practice: 'Proponha três conteúdos para duas semanas e redija o primeiro.',
        evidence: 'Calendário com tema, formato, objetivo e texto de exemplo.', materials: [marketing],
      }),
      lesson('mkt-campanha', 'pratica', 'Campanhas e indicadores', {
        why: 'Relacionar métricas ao objetivo evita tomar decisões com base apenas no número de curtidas.',
        learn: ['Diferencie alcance, cliques e conversão.', 'Escolha métricas para informar a decisão.'],
        practice: 'Leia os números simulados de duas peças e recomende qual testar em seguida.',
        evidence: 'Planilha de comparação com premissas.', materials: [campanha, excel],
      }),
      lesson('mkt-portfolio', 'autonomia', 'Documente uma campanha para o portfólio', {
        why: 'Explicar decisões e limites torna o portfólio mais informativo do que mostrar peças isoladas.',
        learn: ['Conecte objetivo, peças e hipótese de medição.', 'Identifique dados simulados como simulação.'],
        practice: 'Monte um estudo de caso de uma página com um conteúdo e seu critério de avaliação.',
        evidence: 'Estudo de caso com contexto, peças e aprendizados.', materials: [campanha],
      }),
    ],
  },
  {
    id: 'atendimento',
    title: 'Atendimento ao Cliente',
    targetRole: 'Assistente de Atendimento',
    titles: ['atendimento', 'atendente', 'sac', 'telemarketing', 'call center', 'customer service', 'customer success', 'sucesso do cliente', 'relacionamento com cliente'],
    context: ['reclamações', 'atendimento ao público', 'atendimento ao cliente', 'protocolo de atendimento', 'triagem de solicitações', 'satisfação do cliente', 'fila de atendimento'],
    hard: [
      ['Registro e triagem de solicitações', ['protocolo de atendimento', 'triagem', 'fila de atendimento']],
      ['Atendimento multicanal', ['sac', 'chat', 'e-mail', 'telefone']],
      ['Indicadores de atendimento', ['satisfação do cliente', 'tempo de resposta', 'SLA', 'CSAT']],
    ],
    soft: ['Empatia', 'Escuta ativa', 'Mediação de conflitos'],
    modules: [
      lesson('ate-base', 'base', 'Escuta e atendimento inicial', {
        why: 'Confirmar a solicitação antes de responder reduz desencontros.',
        learn: ['Faça perguntas abertas e confirme o entendimento.', 'Diferencie dúvida, solicitação e reclamação.'],
        practice: 'Simule uma conversa inicial e registre a necessidade em uma frase.',
        evidence: 'Roteiro de atendimento com perguntas e confirmação.', materials: [atendimento],
      }),
      lesson('ate-triagem', 'pratica', 'Protocolos, prioridade e encaminhamento', {
        why: 'Registrar as informações necessárias facilita que outra pessoa continue o atendimento.',
        learn: ['Defina campos úteis para o protocolo.', 'Separe urgência de impacto.'],
        practice: 'Classifique seis solicitações fictícias e defina quem deve tratá-las.',
        evidence: 'Fila de triagem com prioridade justificada.', materials: [atendimento, excel],
      }),
      lesson('ate-respostas', 'pratica', 'Respostas e acompanhamento', {
        why: 'Um retorno claro informa o próximo passo e reduz pedidos repetidos.',
        learn: ['Estruture respostas para chat e e-mail.', 'Reconheça limites e explique encaminhamentos.'],
        practice: 'Redija duas respostas para a mesma reclamação, adaptadas a canais diferentes.',
        evidence: 'Modelos com resposta, prazo e indicação de retorno.', materials: [atendimento],
      }),
      lesson('ate-qualidade', 'autonomia', 'Qualidade do atendimento e melhoria', {
        why: 'Analisar casos recorrentes ajuda a reduzir causas de novos contatos.',
        learn: ['Agrupe protocolos por motivo.', 'Compare tempos de resposta e resoluções.'],
        practice: 'Analise uma amostra fictícia e proponha uma melhoria para a causa mais frequente.',
        evidence: 'Resumo de problemas recorrentes e ação proposta.', materials: [atendimento, excel],
      }),
    ],
  },
  {
    id: 'compras',
    title: 'Compras e Suprimentos',
    targetRole: 'Assistente de Compras',
    titles: ['compras', 'suprimentos', 'comprador', 'compradora', 'procurement', 'sourcing'],
    context: ['cotação', 'pedido de compra', 'fornecedores', 'lead time', 'homologação', 'mapa de cotação', 'reposição'],
    hard: [
      ['Requisições e pedidos de compra', ['requisição', 'pedido de compra', 'suprimentos']],
      ['Cotação e comparação de fornecedores', ['cotação', 'fornecedores', 'mapa de cotação']],
      ['Negociação e acompanhamento de entregas', ['negociação', 'lead time', 'prazo de entrega']],
    ],
    soft: ['Negociação', 'Organização', 'Ética'],
    modules: [
      lesson('cmp-base', 'base', 'Requisições e critérios de compra', {
        why: 'Uma solicitação bem descrita permite que propostas sejam comparáveis.',
        learn: ['Identifique especificações, quantidade e prazo.', 'Separe a necessidade dos critérios de escolha.'],
        practice: 'Escreva uma requisição simulada de material de escritório.',
        evidence: 'Requisição com item, especificações, quantidade e prazo.', materials: [compradores],
      }),
      lesson('cmp-cotacao', 'pratica', 'Mapa comparativo de cotações', {
        why: 'Frete, prazo e condições de pagamento podem mudar a melhor escolha.',
        learn: ['Calcule o custo total da compra.', 'Compare critérios além do menor preço.'],
        practice: 'Monte um mapa para três fornecedores fictícios com prazos e fretes diferentes.',
        evidence: 'Planilha de cotações com recomendação justificada.', materials: [compradores, excel],
      }),
      lesson('cmp-pedido', 'pratica', 'Negociação e controle de pedidos', {
        why: 'Registrar condições e datas ajuda a identificar desvios antes da entrega.',
        learn: ['Consolide os itens acordados.', 'Controle o status da entrega e registre mudanças.'],
        practice: 'Simule uma negociação de prazo e registre o resultado em um pedido.',
        evidence: 'Pedido e histórico de acompanhamento.', materials: [negociacao, compradores],
      }),
      lesson('cmp-avaliacao', 'autonomia', 'Avalie o desempenho de fornecedores', {
        why: 'Uma avaliação documentada permite comparar fornecedores ao longo do tempo.',
        learn: ['Compare prazo, qualidade e atendimento.', 'Defina critérios verificáveis para novas compras.'],
        practice: 'Avalie três entregas simuladas e sugira uma melhoria ao processo.',
        evidence: 'Quadro de desempenho com recomendação.', materials: [compradores, excel],
      }),
    ],
  },
  {
    id: 'producao',
    title: 'Produção Industrial',
    targetRole: 'Auxiliar de Produção',
    titles: ['produção industrial', 'auxiliar de produção', 'operador de produção', 'operadora de produção', 'operador industrial', 'operador de máquinas', 'operadora de máquinas', 'linha de produção', 'manufatura', 'pcp', 'chão de fábrica'],
    context: ['ordem de produção', 'controle de qualidade', 'refugo', 'reprocesso', 'tempo de ciclo', 'lote', 'produtividade industrial', 'linha de montagem'],
    hard: [
      ['Fluxo produtivo e ordens de produção', ['ordem de produção', 'linha de montagem', 'pcp']],
      ['Qualidade e rastreabilidade de lotes', ['controle de qualidade', 'lote', 'refugo']],
      ['Indicadores de produção', ['tempo de ciclo', 'produtividade', 'retrabalho', 'OEE']],
    ],
    soft: ['Disciplina operacional', 'Trabalho em equipe', 'Comunicação de desvios'],
    modules: [
      lesson('ind-base', 'base', 'Fluxo de produção, lotes e registros', {
        why: 'Entender o fluxo ajuda a localizar em que etapa um desvio surgiu.',
        learn: ['Identifique entrada, processo e saída.', 'Localize lote, quantidade e ordem de produção.'],
        practice: 'Desenhe o fluxo fictício de montagem de um produto simples, usando papel e lápis.',
        evidence: 'Mapa de processo com pontos de registro.', materials: [processos, industria],
      }),
      lesson('ind-qualidade', 'pratica', 'Inspeção documental e registro de não conformidades', {
        why: 'Um registro objetivo permite que a equipe identifique padrões de defeito.',
        learn: ['Diferencie padrão esperado de ocorrência observada.', 'Registre lote, contagem e tipo de desvio.'],
        practice: 'Analise uma amostra de registros simulados e categorize os desvios.',
        evidence: 'Planilha de qualidade com categorias e critérios.', materials: [industria, excel],
      }),
      lesson('ind-indicadores', 'pratica', 'Produção, tempo de ciclo e retrabalho', {
        why: 'Comparar volume com qualidade evita confundir velocidade com bom desempenho.',
        learn: ['Calcule volume por período e proporção de retrabalho.', 'Identifique se há dados faltantes.'],
        practice: 'Compare dois turnos fictícios e sintetize volume, retrabalho e um ponto de atenção.',
        evidence: 'Relatório de turno com indicadores.', materials: [excel, industria],
      }),
      lesson('ind-melhoria', 'autonomia', 'Proposta de melhoria do processo', {
        why: 'Um teste medido ajuda a separar hipóteses plausíveis de melhorias comprovadas.',
        learn: ['Escolha uma hipótese ligada ao indicador.', 'Defina como comparar antes e depois.'],
        practice: 'Proponha um teste de melhoria para o fluxo fictício e escolha como avaliá-lo.',
        evidence: 'Plano de melhoria com hipótese, indicador e critério de avaliação.', materials: [pdca, excel],
      }),
    ],
  },
  {
    id: 'software',
    title: 'Desenvolvimento de Software',
    targetRole: 'Desenvolvedor de Software',
    titles: ['desenvolvedor', 'desenvolvedora', 'desenvolvimento de software', 'programador', 'programadora', 'programação', 'engenharia de software', 'engenheiro de software', 'engenheira de software', 'frontend', 'backend', 'full stack', 'dev', 'software engineer'],
    context: ['javascript', 'typescript', 'react', 'html', 'css', 'api rest', 'node js', 'git', 'testes automatizados'],
    hard: [
      ['Lógica de programação e versionamento', ['javascript', 'typescript', 'programação', 'lógica', 'git']],
      ['Interfaces web e acessibilidade', ['frontend', 'html', 'css', 'react', 'acessibilidade']],
      ['APIs e validação de dados', ['backend', 'api', 'api rest', 'node js', 'servidor']],
    ],
    soft: ['Resolução de problemas', 'Colaboração', 'Comunicação técnica'],
    modules: [
      lesson('dev-base', 'base', 'Lógica, JavaScript e Git', {
        why: 'Entender o fluxo do código facilita depurar e documentar pequenas mudanças.',
        learn: ['Pratique variáveis, condições, funções e listas.', 'Registre mudanças pequenas com Git.'],
        practice: 'Escreva uma função que filtra itens de uma lista e teste entradas vazias.',
        evidence: 'Repositório com código, exemplos e instruções de execução.', materials: [mdn, git],
      }),
      lesson('dev-front', 'pratica', 'Frontend acessível e responsivo', {
        why: 'Interfaces semânticas servem a mais pessoas e se adaptam melhor a telas pequenas.',
        learn: ['Estruture uma página com HTML semântico.', 'Controle layout responsivo e estados de foco com CSS.'],
        practice: 'Crie um catálogo de projetos com filtros e navegação por teclado.',
        evidence: 'Página demonstrável com roteiro de teste em duas larguras.', materials: [mdn], focus: 'frontend',
      }),
      lesson('dev-back', 'pratica', 'Backend, HTTP e validação de entrada', {
        why: 'Contratos claros entre componentes permitem tratar dados inválidos de forma previsível.',
        learn: ['Diferencie métodos e códigos HTTP.', 'Valide campos e defina respostas para erros.'],
        practice: 'Crie uma API de teste para tarefas fictícias e documente duas respostas de validação.',
        evidence: 'Projeto local com exemplos de requisição e resposta.', materials: [node], focus: 'backend',
      }),
      lesson('dev-entrega', 'autonomia', 'Teste, documente e apresente uma entrega', {
        why: 'Uma entrega que outra pessoa consegue entender e rodar é mais fácil de avaliar.',
        learn: ['Registre como executar e verificar o projeto.', 'Cubra um cenário normal e um caso de erro.'],
        practice: 'Revise o seu projeto, registre os testes e demonstre uma decisão técnica.',
        evidence: 'README, histórico Git e evidência dos testes executados.', materials: [git, mdn],
      }),
    ],
  },
  {
    id: 'dados',
    title: 'Análise de Dados e BI',
    targetRole: 'Analista de Dados',
    titles: ['analista de dados', 'análise de dados', 'analista de bi', 'analista bi', 'analista de power bi', 'business intelligence', 'cientista de dados', 'data analyst', 'bi'],
    context: ['sql', 'power bi', 'power query', 'dashboard', 'visualização de dados', 'indicadores', 'limpeza de dados', 'modelagem de dados'],
    hard: [
      ['Qualidade e preparação de dados', ['power query', 'limpeza de dados', 'excel']],
      ['Consultas e agregações SQL', ['sql', 't-sql', 'consulta', 'agregação']],
      ['Indicadores e painéis', ['power bi', 'dashboard', 'indicadores', 'visualização de dados']],
    ],
    soft: ['Pensamento crítico', 'Comunicação de resultados', 'Atenção a detalhes'],
    modules: [
      lesson('dados-base', 'base', 'Perguntas de negócio e qualidade dos dados', {
        why: 'Uma boa pergunta e dados consistentes ajudam a evitar conclusões apressadas.',
        learn: ['Defina o que cada coluna significa.', 'Identifique duplicatas, lacunas e tipos inconsistentes.'],
        practice: 'Limpe uma planilha simulada e documente o que foi alterado.',
        evidence: 'Planilha limpa com dicionário e registro de mudanças.', materials: [clean, excel],
      }),
      lesson('dados-sql', 'pratica', 'Consultas e agregações SQL', {
        why: 'Consultas reproduzíveis permitem revisar como uma métrica foi calculada.',
        learn: ['Pratique SELECT, filtros e GROUP BY.', 'Verifique duplicações ao combinar tabelas.'],
        practice: 'Consulte uma base fictícia e compare totais por categoria antes e depois de um agrupamento.',
        evidence: 'Consultas comentadas e resultado esperado.', materials: [sql],
      }),
      lesson('dados-bi', 'pratica', 'Painel e métricas no Power BI', {
        why: 'Um painel útil responde a uma pergunta clara com a visualização adequada.',
        learn: ['Selecione indicadores ligados à pergunta.', 'Rotule filtros, unidades e períodos.'],
        practice: 'Crie um painel pequeno e documente a fonte e a definição de cada métrica.',
        evidence: 'Captura do painel e ficha de métricas.', materials: [powerBi, clean],
      }),
      lesson('dados-relato', 'autonomia', 'Apresente resultados e limitações', {
        why: 'Comunicar limitações ajuda a equipe a interpretar um resultado com responsabilidade.',
        learn: ['Separe observação de hipótese.', 'Registre o que faltaria para validar a conclusão.'],
        practice: 'Apresente dois achados do painel e uma pergunta para análise futura.',
        evidence: 'Relatório curto com achados, limites e próximos passos.', materials: [powerBi, sql],
      }),
    ],
  },
];
