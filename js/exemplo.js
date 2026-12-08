/*
  DADOS DE EXEMPLO — só para testar as telas.
  Nomes, escolas e e-mails inventados. Nenhum dado real, nenhum CPF.
  Na versão de verdade, estes dados vêm do Apps Script.
*/
window.EXEMPLO = {
  ano: 2026,
  ilha: 'Grupo Educação Infantil I',
  // Ilhas formativas: quem entra escolhe a ilha e recebe um código no e-mail institucional dela.
  // Aqui só o começo do e-mail, escondido. O e-mail completo fica no Apps Script, nunca no GitHub.
  ilhas: [
    { id: 'i1', nome: 'Grupo Educação Infantil I', detalhe: 'Berçário, Maternal I e II', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i2', nome: 'Grupo Educação Infantil II', detalhe: 'Maternal III, Pré I e II', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i3', nome: 'Grupo Anos Iniciais I', detalhe: '1º e 2º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i4', nome: 'Grupo Anos Iniciais II', detalhe: '3º ao 5º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i5', nome: 'Grupo Anos Finais', detalhe: '6º ao 9º ano', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i6', nome: 'Grupo Educação do Campo', detalhe: '', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i7', nome: 'Grupo Educação Indígena', detalhe: '', email: 'fo•••••@edu.tangaradaserra.mt.gov.br' },
    { id: 'i8', nome: 'Grupo Educação Especial', detalhe: '', email: 'ed•••••@edu.tangaradaserra.mt.gov.br' }
  ],
  formadores: [
    { id: 'f1', nome: 'Ana Souza', funcao: 'Formadora · coordena o grupo', email: 'ana.souza@exemplo.edu' },
    { id: 'f2', nome: 'Beatriz Lima', funcao: 'Formadora', email: 'beatriz.lima@exemplo.edu' },
    { id: 'f3', nome: 'Carla Mendes', funcao: 'Formadora', email: 'carla.mendes@exemplo.edu' }
  ],

  turmas: [
    { id: 't1', nome: 'Berçário — manhã', programa: 'Formação em Serviço — Etapa I', formador: 'f1' },
    { id: 't2', nome: 'Maternal I — tarde', programa: 'Formação em Serviço — Etapa I', formador: 'f2' },
    { id: 't3', nome: 'Maternal II — manhã', programa: 'Programa Mais Infância', formador: 'f3' }
  ],

  pessoas: [
    { id: 'p1', nome: 'Maria Aparecida Souza', cargo: 'Professora', escola: 'CME Jardim das Flores', turmas: ['t1', 't3'],
      emFormacao: true, pedido: 'No Mais Infância ela ficou 4 h, foi o dia todo.',
      certificados: [
        { evento: 'Etapa I — Formação em Serviço', horas: '52 horas', data: '01/12/2026' },
        { evento: 'VIII Seminário de Educação Infantil', horas: '8 horas', data: '25/11/2026' }
      ],
      presencas: ['05/06 — Mais Infância (tarde)', '21/07 — Encontro de julho (manhã)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p2', nome: 'Joana Lima', cargo: 'Professora', escola: 'CME Primavera', turmas: ['t2'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '48 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/10 — Escutar, brincar e descobrir'] },
    { id: 'p3', nome: 'Paulo Rocha', cargo: 'Monitor', escola: 'CME Jardim das Flores', turmas: ['t3'],
      emFormacao: false, certificados: [], presencas: [] },
    { id: 'p4', nome: 'Rosa Silva', cargo: 'Professora', escola: 'CME Sol Nascente', turmas: ['t3'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '36 horas', data: '01/12/2026' }],
      presencas: ['21/07 — Encontro de julho (manhã)'] },
    { id: 'p5', nome: 'Teresa Andrade', cargo: 'Professora', escola: 'CME Primavera', turmas: ['t1'],
      emFormacao: true, certificados: [{ evento: 'Etapa I — Formação em Serviço', horas: '56 horas', data: '01/12/2026' }],
      presencas: ['05/06 — Mais Infância (dia todo)', '21/07 — Encontro de julho (manhã)'] },
    { id: 'p6', nome: 'Luciana Prado', cargo: 'Coordenadora pedagógica', escola: 'CME Sol Nascente', turmas: ['t1'],
      emFormacao: false, certificados: [], presencas: [] }
  ],

  encontros: [
    { id: 'e0', turma: 't1', titulo: 'Escutar, brincar e descobrir', data: '2026-10-21', inicio: '13:00', fim: '17:00', modo: 'Presencial',
      local: 'CME Jardim das Flores', presentes: [{ p: 'p1', hora: '13:04', como: 'QR' }, { p: 'p5', hora: '13:10', como: 'QR' }], relatorio: { feito: true } },
    { id: 'e1', turma: 't1', titulo: 'Encontro de dezembro — Berçário', data: '2026-12-10', inicio: '13:00', fim: '17:00', modo: 'Presencial',
      local: 'CME Jardim das Flores', presentes: [], relatorio: null },
    { id: 'e2', turma: 't2', titulo: 'Encontro de dezembro — Maternal I', data: '2026-12-12', inicio: '07:00', fim: '11:00', modo: 'On-line',
      local: 'Google Meet (o link vai no e-mail)', presentes: [], relatorio: null },
    { id: 'e3', turma: 't3', titulo: 'Mais Infância — brincadeiras de quintal', data: '2026-11-18', inicio: '07:00', fim: '11:00', modo: 'Presencial',
      local: 'CME Sol Nascente', presentes: [{ p: 'p4', hora: '07:05', como: 'Manual (documento)' }], relatorio: null }
  ],

  atividades: [
    { id: 'a1', turma: 't1', titulo: 'Leitura: o brincar no berçário', orientacao: 'Ler o texto e contar uma situação de brincadeira da sua turma.', prazo: '2026-12-15', horas: 2, entregues: 2 },
    { id: 'a2', turma: 't3', titulo: 'Registro em vídeo de uma brincadeira de quintal', orientacao: 'Gravar até 1 minuto e enviar pelo formulário.', prazo: '2026-12-05', horas: 3, entregues: 1 }
  ],

  // Regras do ano: quem define é a coordenação, na Área do Administrador. Aqui só se consulta.
  regras: {
    encontrosPrevistos: 6,
    programas: ['Formação em Serviço — Etapa I', 'Programa Mais Infância', 'Alfabetiza MT', 'Educação Especial na Infância'],
    certificados: [
      { nome: 'Etapa I — Formação em Serviço', soma: 'Encontros da turma + atividades a distância', carga: 'até 60 horas', quem: 'Formador da turma', quando: 'No fim do ano, depois de todos os relatórios' },
      { nome: 'Etapa II — Formação na escola', soma: 'Encontros feitos na escola', carga: 'até 40 horas', quem: 'Coordenação pedagógica da escola', quando: 'No fim do ano' },
      { nome: 'Eventos (seminários, semanas pedagógicas)', soma: 'Presença no evento', carga: 'a carga do evento', quem: 'Equipe que organizou', quando: 'Depois da conferência' }
    ]
  },

  // GERAR CERTIFICADOS — o que está pronto (ou quase) para virar certificado.
  // Tem lugar próprio: revisar as informações, revisar as pessoas e só então gerar e encaminhar.
  paraGerar: [
    { id: 'g1', nome: 'VIII Seminário de Educação Infantil', tipo: 'Evento', periodo: '25/11/2026', carga: 8, regra: 'Presença no evento',
      situacao: 'pronto', verso: ['Palestra de abertura — 2 horas', 'Oficinas por faixa etária — 4 horas', 'Mesa-redonda de encerramento — 2 horas'],
      pessoas: [{ p: 'p1', horas: 8 }, { p: 'p2', horas: 8 }, { p: 'p5', horas: 8 }, { p: 'p6', horas: 8 }, { p: 'p3', horas: 4, aviso: 'Registrou só a entrada da manhã' }] },
    { id: 'g2', nome: 'Programa Mais Infância 2026', tipo: 'Formação', periodo: 'agosto a novembro de 2026', carga: 40, regra: 'Encontros da turma',
      situacao: 'pendente', pendencias: [{ txt: 'Falta o relatório do encontro "Mais Infância — brincadeiras de quintal" (18/11/2026).', href: '#/relatorio/e3' }] },
    { id: 'g3', nome: 'Etapa I — Formação em Serviço 2026', tipo: 'Formação', periodo: 'março a dezembro de 2026', carga: 60, regra: 'Encontros da turma + atividades a distância',
      situacao: 'aguardando', motivo: 'Ainda há encontros marcados (10/12 e 12/12). Gere depois do último encontro e dos relatórios.' },
    { id: 'g4', nome: 'Formação de Formadores 2026', tipo: 'Formação', periodo: 'fevereiro a novembro de 2026', carga: 40, regra: 'Encontros da turma',
      situacao: 'enviado', enviado: '30/11/2026', quantos: 18 }
  ],

  // CORREÇÕES — pedidos das escolas para o grupo (exemplo inventado)
  correcoes: [
    { id: 'PED-000101', data: '02/12/2026 09:10', quemPediu: 'Escola: CME Jardim das Flores · Helena Martins', formacao: 'Etapa I — Formação em Rede', evento: '21/10/2026 — Escutar, brincar e descobrir',
      pessoa: 'Maria Aparecida Souza', tipo: 'HORAS', tipoNome: 'Carga horária errada', valor: '', descricao: 'Falta no certificado: 21/10/2026 — Escutar, brincar e descobrir.', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: false },
    { id: 'PED-000102', lote: 'CONF-20261202', data: '02/12/2026 10:40', quemPediu: 'Escola: CME Primavera · Sílvia Ramos', formacao: 'Etapa III — VIII Seminário de Educação Infantil', evento: '',
      pessoa: 'Joana Lima', tipo: 'FALTA', tipoNome: 'Participou e não recebeu (pendente)', valor: 'Joana Lima', descricao: 'Conferência de presença (lista anexada).', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: true },
    { id: 'PED-000090', data: '25/11/2026 14:02', quemPediu: 'Escola: CME Sol Nascente · Marcos Teixeira', formacao: 'ProLEEI', evento: '', pessoa: 'Rosa Silva', tipo: 'NOME', tipoNome: 'Nome errado no certificado',
      valor: 'Rosa Maria Silva', descricao: 'Nome certo: Rosa Maria Silva.', situacao: 'RESOLVIDO', situacaoNome: 'Resolvido', resposta: 'Nome corrigido.', temAnexo: false },
    { id: 'PED-000095', data: '01/12/2026 16:20', quemPediu: 'Escola: EM Vale Verde · Diretora', formacao: 'Etapa III — Palestra Setembro Amarelo', evento: '', pessoa: 'Carlos Henrique Dias', tipo: 'HORAS', tipoNome: 'Carga horária errada',
      valor: '3 h', descricao: 'Carga horária certa: 3 h.', situacao: 'ABERTO', situacaoNome: 'Aguardando avaliação', temAnexo: false, ajuda: true, responsavel: 'Administrador do Portal' }
  ],
  fichas: {},

  // Datas da rede (depois vêm do Google Agenda da SEMEC)
  calendario: [
    { data: '2026-12-18', o: 'Último dia letivo', tipo: 'Letivo' },
    { data: '2026-12-21', o: 'Início do recesso escolar', tipo: 'Recesso' },
    { data: '2027-02-09', o: 'Início do ano letivo de 2027', tipo: 'Letivo' }
  ],

  eventos: [
    { id: 'ev1', nome: 'IX Seminário de Educação Infantil', tipo: 'Seminário', data: '2027-03-20', local: 'Auditório da SEMEC', horas: 8,
      vagas: 200, inscritos: 146, espera: 0, externo: true, externos: 12,
      feito: { planejar: true, material: true, inscricoes: true, presenca: false, conferir: false, certificados: false },
      itens: ['Água mineral 500 ml — 300 unidades', 'Cordões para crachá — 250 unidades', 'Coffee break para 200 pessoas'],
      cerimonial: 'Abertura com a Secretária de Educação. Apresentação cultural das crianças do CME Primavera. Palestra de abertura.',
      presentes: [] },
    { id: 'ev2', nome: 'Semana Pedagógica 2027 — Educação Infantil', tipo: 'Semana pedagógica', data: '2027-02-02', local: 'CME Jardim das Flores', horas: 20,
      vagas: 80, inscritos: 0, espera: 0, externo: false, externos: 0,
      feito: { planejar: false, material: false, inscricoes: false, presenca: false, conferir: false, certificados: false },
      itens: [], cerimonial: '', presentes: [] }
  ],

  // PEDIDOS DE MATERIAL — cada pedido tem itens com quantidade e unidade.
  // status: pendente | aprovado | parcial | entregue | rejeitado
  // Cada item guarda o que foi entregue e o dia (data ISO) para o comparativo.
  pedidosMaterial: [
    { id: 'm1', para: 'IX Seminário de Educação Infantil', por: 'Beatriz Lima', ilha: 'i1', escola: 'CME Jardim das Flores',
      data: '28/11/2026', precisa: '2027-03-10', numero: 'Memorando 1234/2026', status: 'pendente', situacao: 'Aguardando análise',
      itens: [
        { nome: 'Água mineral 500 ml', qtd: 300, unidade: 'unidades', entregue: 0, dataEntrega: '' },
        { nome: 'Cordões para crachá', qtd: 250, unidade: 'unidades', entregue: 0, dataEntrega: '' },
        { nome: 'Copos descartáveis 200 ml', qtd: 400, unidade: 'unidades', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm2', para: 'Semana Pedagógica 2027 — Educação Infantil', por: 'Ana Souza', ilha: 'i1', escola: 'CME Primavera',
      data: '02/12/2026', precisa: '2027-01-28', numero: 'Memorando 1288/2026', status: 'aprovado', situacao: 'Aprovado',
      decididoPor: 'Logística (teste)', decididoEm: '03/12/2026 10:20',
      itens: [
        { nome: 'Papel A4', qtd: 20, unidade: 'resmas', entregue: 0, dataEntrega: '' },
        { nome: 'Cartolina', qtd: 50, unidade: 'unidades', entregue: 0, dataEntrega: '' },
        { nome: 'Cola branca', qtd: 30, unidade: 'unidades', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm3', para: 'Encontro de dezembro — Berçário', por: 'Carla Mendes', ilha: 'i1', escola: 'CME Jardim das Flores',
      data: '20/11/2026', precisa: '2026-12-08', numero: 'Memorando 1201/2026', status: 'parcial', situacao: 'Entregue em parte',
      decididoPor: 'Logística (teste)', decididoEm: '22/11/2026 09:15', ultimaEntrega: { por: 'Logística (teste)', em: '03/12/2026 15:40' },
      itens: [
        { nome: 'Tinta guache', qtd: 24, unidade: 'unidades', entregue: 24, dataEntrega: '2026-12-03' },
        { nome: 'Papel kraft', qtd: 10, unidade: 'rolos', entregue: 6, dataEntrega: '2026-12-03' },
        { nome: 'Barbante', qtd: 12, unidade: 'rolos', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm4', para: 'Formação de Formadores — encontro de março', por: 'Marcos Teixeira', ilha: 'i3', escola: 'EM Vale Verde',
      data: '25/11/2026', precisa: '2027-03-01', numero: 'Memorando 1250/2026', status: 'entregue', situacao: 'Entregue',
      decididoPor: 'Logística (teste)', decididoEm: '26/11/2026 08:30', ultimaEntrega: { por: 'Logística (teste)', em: '30/11/2026 14:10' },
      itens: [
        { nome: 'Bloco de notas', qtd: 60, unidade: 'unidades', entregue: 60, dataEntrega: '2026-11-30' },
        { nome: 'Caneta esferográfica', qtd: 60, unidade: 'unidades', entregue: 60, dataEntrega: '2026-11-30' }
      ] },
    { id: 'm5', para: 'Projeto de leitura — Anos Finais', por: 'Carlos Henrique Dias', ilha: 'i5', escola: 'EM Vale Verde',
      data: '18/11/2026', precisa: '2026-12-05', numero: '', status: 'pendente', situacao: 'Aguardando análise',
      itens: [
        { nome: 'Livros infantojuvenis', qtd: 40, unidade: 'unidades', entregue: 0, dataEntrega: '' },
        { nome: 'Cartaz de papel', qtd: 15, unidade: 'unidades', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm6', para: 'Tertúlia literária', por: 'Joana Lima', ilha: 'i6', escola: 'EM Campo Belo',
      data: '10/11/2026', precisa: '2026-11-28', numero: 'Memorando 1190/2026', status: 'rejeitado', situacao: 'Rejeitado',
      motivoRejeicao: 'Caixa de som e microfone são bens permanentes e seguem outro processo.',
      decididoPor: 'Logística (teste)', decididoEm: '12/11/2026 11:05',
      itens: [
        { nome: 'Caixa de som', qtd: 2, unidade: 'unidades', entregue: 0, dataEntrega: '' },
        { nome: 'Microfone sem fio', qtd: 2, unidade: 'unidades', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm7', para: 'Encontro de dezembro — Maternal I', por: 'Beatriz Lima', ilha: 'i2', escola: 'CME Primavera',
      data: '01/12/2026', precisa: '2026-12-10', numero: 'Memorando 1290/2026', status: 'aprovado', situacao: 'Aprovado',
      decididoPor: 'Logística (teste)', decididoEm: '02/12/2026 16:00',
      itens: [
        { nome: 'Papel pardo', qtd: 8, unidade: 'rolos', entregue: 0, dataEntrega: '' },
        { nome: 'Fita adesiva larga', qtd: 6, unidade: 'unidades', entregue: 0, dataEntrega: '' }
      ] },
    { id: 'm8', para: 'Semana Pedagógica 2027 — Anos Iniciais', por: 'Sílvia Ramos', ilha: 'i4', escola: 'CME Sol Nascente',
      data: '03/12/2026', precisa: '2027-01-30', numero: 'Memorando 1295/2026', status: 'entregue', situacao: 'Entregue',
      decididoPor: 'Logística (teste)', decididoEm: '03/12/2026 17:10', ultimaEntrega: { por: 'Logística (teste)', em: '04/12/2026 09:20' },
      itens: [
        { nome: 'Pasta catálogo', qtd: 35, unidade: 'unidades', entregue: 35, dataEntrega: '2026-12-04' },
        { nome: 'Etiquetas adesivas', qtd: 10, unidade: 'pacotes', entregue: 10, dataEntrega: '2026-12-04' }
      ] },
    { id: 'm9', para: 'Oficina de educação especial', por: 'Rosa Silva', ilha: 'i8', escola: 'CME Sol Nascente',
      data: '27/11/2026', precisa: '2026-12-12', numero: 'Memorando 1260/2026', status: 'pendente', situacao: 'Aguardando análise',
      itens: [
        { nome: 'Massinha de modelar', qtd: 20, unidade: 'caixas', entregue: 0, dataEntrega: '' },
        { nome: 'Papel colorido', qtd: 10, unidade: 'pacotes', entregue: 0, dataEntrega: '' }
      ] }
  ],

  registro: [
    { quando: 'hoje, 09:12', quem: 'Beatriz Lima', oque: 'marcou o Encontro de dezembro — Maternal I' },
    { quando: 'ontem, 16:40', quem: 'Carla Mendes', oque: 'registrou 1 presença no Mais Infância — brincadeiras de quintal' },
    { quando: '28/11, 10:05', quem: 'Beatriz Lima', oque: 'guardou o pedido de material do IX Seminário' }
  ],

  // Meu perfil (do formador que está usando)
  perfil: {
    // aniversario: só dia e mês (MM-DD). No teste, a f1 faz aniversário hoje, para ver o "Feliz aniversário".
    f1: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0001', sobre: '', aniversario: (function () { const d = new Date(); return String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); })() },
    f2: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0002', sobre: '', aniversario: '03-15' },
    f3: { cargo: 'Professora formadora', lotacao: 'SEMEC — Formação Continuada', codigo: 'TESTE-AF-0003', sobre: '', aniversario: '08-22' }
  },
  meusCertificados: [
    { evento: 'VIII Seminário de Educação Infantil', horas: '8 horas', data: '25/11/2026', papel: 'Organização' },
    { evento: 'Formação de Formadores 2026', horas: '40 horas', data: '30/11/2026', papel: 'Participante' }
  ],
  historico: [
    { ano: 2026, itens: [{ evento: 'Formação de Formadores 2026', horas: 40 }, { evento: 'VIII Seminário de Educação Infantil', horas: 8 }] },
    { ano: 2025, itens: [{ evento: 'Formação de Formadores 2025', horas: 40 }, { evento: 'Semana Pedagógica 2025', horas: 20 }] }
  ],

  proximos: [
    { data: 'Qua, 10/12', titulo: 'Encontro de dezembro — Berçário', hora: '13h às 17h', local: 'CME Jardim das Flores' },
    { data: 'Sex, 12/12', titulo: 'Encontro de dezembro — Maternal I', hora: '7h às 11h', local: 'On-line' }
  ]
};

// Fichas de exemplo (o que aparece ao abrir cada pedido)
(function (E) {
  const cat = [{ rotulo: '10/03/2026 — Encontro de março', turnos: ['MANHA'], doGrupo: false }, { rotulo: '21/10/2026 — Escutar, brincar e descobrir', turnos: ['MANHA', 'TARDE'], doGrupo: true }];
  E.correcoes.forEach((c) => {
    E.fichas[c.id] = Object.assign({}, c, {
      certificado: c.tipo === 'FALTA' ? null : { id: 'TESTE-' + c.id, formacao: c.formacao, ch: '52 h', data: '01/12/2026', temPdf: true },
      verso: c.formacao.indexOf('Etapa I') === 0 ? ['10/03/2026 — Encontro de março (manhã)'] : (c.formacao === 'ProLEEI' ? ['1º encontro (4 h)', '2º encontro (4 h)'] : []),
      catalogo: c.formacao.indexOf('Etapa I') === 0 ? cat : [], etapa1: c.formacao.indexOf('Etapa I') === 0, proleei: c.formacao === 'ProLEEI',
      presencas: c.formacao === 'ProLEEI' ? { itens: Array.from({ length: 25 }, (_, i) => ({ i, rotulo: i < 3 ? 'Semana Pedagógica ' + (i + 1) : (i < 20 ? (i - 2) + 'º encontro' : (i < 23 ? 'Tertúlia ' + (i - 19) : (i === 23 ? 'Plano de Ação' : 'Feira de Literatura'))), horas: i < 20 ? 4 : (i < 23 ? 2 : (i === 23 ? 30 : 10)), marcado: i === 3 || i === 4 })) } : null,
      permiteCh: c.formacao.indexOf('Etapa III') === 0, candidatos: c.tipo === 'FALTA' ? [{ ref: 'ID:p2', nome: 'Joana Lima', unidade: 'CME Primavera', cargo: 'Professora', cpfConfere: false }] : [],
      pessoaBase: { ref: 'ID:p1', nome: c.pessoa }, podeDecidir: c.situacao === 'ABERTO', podeCorrigirDeNovo: c.situacao === 'RESOLVIDO', historico: []
    });
  });
})(window.EXEMPLO);

// ÁREA ADMINISTRATIVA — visão inventada de toda a rede, só para conferir as telas.
// Em produção, cada número e cada lista vêm do Apps Script depois de conferir
// pessoa, vínculo e permissão. Nada aqui é dado real.
(function (E) {
  E.admin = {
    anoLetivo: E.ano,
    ilhas: [
      { id: 'i1', nome: 'Grupo Educação Infantil I', detalhe: 'Berçário, Maternal I e II', responsavel: 'Ana Souza', formadores: 3, turmas: 3, pessoas: 42, encontros: 6, pendencias: 1, situacao: 'ativa' },
      { id: 'i2', nome: 'Grupo Educação Infantil II', detalhe: 'Maternal III, Pré I e II', responsavel: 'Helena Martins', formadores: 2, turmas: 4, pessoas: 38, encontros: 5, pendencias: 0, situacao: 'ativa' },
      { id: 'i3', nome: 'Grupo Anos Iniciais I', detalhe: '1º e 2º ano', responsavel: 'Marcos Teixeira', formadores: 2, turmas: 3, pessoas: 31, encontros: 4, pendencias: 2, situacao: 'ativa' },
      { id: 'i4', nome: 'Grupo Anos Iniciais II', detalhe: '3º ao 5º ano', responsavel: 'Sílvia Ramos', formadores: 2, turmas: 3, pessoas: 29, encontros: 4, pendencias: 0, situacao: 'ativa' },
      { id: 'i5', nome: 'Grupo Anos Finais', detalhe: '6º ao 9º ano', responsavel: 'Carlos Henrique Dias', formadores: 3, turmas: 5, pessoas: 47, encontros: 6, pendencias: 1, situacao: 'ativa' },
      { id: 'i6', nome: 'Grupo Educação do Campo', detalhe: '', responsavel: 'Joana Lima', formadores: 1, turmas: 2, pessoas: 18, encontros: 3, pendencias: 0, situacao: 'ativa' },
      { id: 'i7', nome: 'Grupo Educação Indígena', detalhe: '', responsavel: 'Paulo Rocha', formadores: 1, turmas: 1, pessoas: 12, encontros: 2, pendencias: 0, situacao: 'ativa' },
      { id: 'i8', nome: 'Grupo Educação Especial', detalhe: '', responsavel: 'Rosa Silva', formadores: 1, turmas: 2, pessoas: 16, encontros: 3, pendencias: 0, situacao: 'inativa' }
    ],
    equipe: [
      { id: 'f1', nome: 'Ana Souza', email: 'ana.souza@exemplo.edu', ilhas: ['i1'], papel: 'administrador', desde: '02/2025', ultimoAcesso: '03/12/2026 08:12', situacao: 'ativo' },
      { id: 'f2', nome: 'Beatriz Lima', email: 'beatriz.lima@exemplo.edu', ilhas: ['i1'], papel: 'formador', desde: '03/2025', ultimoAcesso: '04/12/2026 14:30', situacao: 'ativo' },
      { id: 'f3', nome: 'Carla Mendes', email: 'carla.mendes@exemplo.edu', ilhas: ['i1'], papel: 'formador', desde: '04/2025', ultimoAcesso: '02/12/2026 09:05', situacao: 'ativo' },
      { id: 'f4', nome: 'Helena Martins', email: 'helena.martins@exemplo.edu', ilhas: ['i2', 'i3'], papel: 'coordenacao', desde: '01/2026', ultimoAcesso: '04/12/2026 17:40', situacao: 'ativo' },
      { id: 'f5', nome: 'Marcos Teixeira', email: 'marcos.teixeira@exemplo.edu', ilhas: ['i3'], papel: 'formador', desde: '02/2026', ultimoAcesso: '28/11/2026 11:20', situacao: 'inativo' },
      { id: 'f6', nome: 'Sílvia Ramos', email: 'silvia.ramos@exemplo.edu', ilhas: ['i4'], papel: 'formador', desde: '02/2025', ultimoAcesso: '03/12/2026 16:18', situacao: 'ativo' },
      { id: 'f7', nome: 'Carlos Henrique Dias', email: 'carlos.dias@exemplo.edu', ilhas: ['i5'], papel: 'formador', desde: '02/2025', ultimoAcesso: '01/12/2026 08:00', situacao: 'ativo' },
      { id: 'f8', nome: 'Joana Lima', email: 'joana.lima@exemplo.edu', ilhas: ['i6'], papel: 'formador', desde: '05/2025', ultimoAcesso: '30/11/2026 10:10', situacao: 'ativo' },
      { id: 'f9', nome: 'Rosa Silva', email: 'rosa.silva@exemplo.edu', ilhas: ['i8'], papel: 'leitor', desde: '08/2026', ultimoAcesso: '20/11/2026 15:45', situacao: 'ativo' }
    ],
    papeis: {
      administrador: { nome: 'Administrador', explica: 'Controla a rede inteira, permissões, modelos, correções encaminhadas e a abertura do ano.', pode: ['Ver todas as ilhas', 'Gerenciar equipe e papéis', 'Conferir presenças', 'Decidir correções encaminhadas', 'Editar modelos', 'Abrir novo ano', 'Ver auditoria'] },
      coordenacao: { nome: 'Coordenação', explica: 'Acompanha as ilhas e ajuda os formadores, sem mexer em permissões nem na abertura do ano.', pode: ['Ver todas as ilhas', 'Acompanhar formações e eventos', 'Conferir presenças', 'Encaminhar correções', 'Ver auditoria da própria ilha'] },
      formador: { nome: 'Formador', explica: 'Trabalha com as próprias turmas, presenças, relatórios e certificados do grupo.', pode: ['Ver o próprio grupo', 'Registrar presença', 'Fazer relatórios', 'Gerar certificados do grupo', 'Pedir correção'] },
      leitor: { nome: 'Leitor', explica: 'Só consulta o que foi liberado. Não altera nada.', pode: ['Ver o próprio grupo', 'Consultar certificados'] }
    },
    alertas: [
      { nivel: 'danger', texto: '1 relatório de encontro passou do prazo e trava o certificado do grupo.' },
      { nivel: 'waiting', texto: '3 presenças estão “a conferir” e não podem virar ausência sem motivo.' },
      { nivel: 'waiting', texto: '1 correção foi encaminhada ao administrador e aguarda decisão.' },
      { nivel: 'ok', texto: 'Abertura de 2027 ainda não foi preparada. Copie só a estrutura.' }
    ],
    auditoria: [
      { id: 'log1', quando: '04/12/2026 17:42', quem: 'Helena Martins', papel: 'Coordenação', oque: 'Conferiu a presença de Joana Lima no encontro de 12/12.', motivo: 'Lista assinada anexada pela escola.', antes: 'A conferir', depois: 'Presente' },
      { id: 'log2', quando: '04/12/2026 10:05', quem: 'Ana Souza', papel: 'Administrador', oque: 'Atualizou o modelo do relatório de encontro.', motivo: 'Incluir o campo de encaminhamentos.', antes: '3 perguntas', depois: '3 perguntas revisadas' },
      { id: 'log3', quando: '03/12/2026 09:12', quem: 'Ana Souza', papel: 'Administrador', oque: 'Devolveu a correção PED-000095 ao grupo do formador.', motivo: 'A etapa II é da escola; o grupo consegue conferir a lista.', antes: 'Com o administrador', depois: 'Com o grupo' }
    ],
    modelos: {
      encontro: { nome: 'Relatório de encontro', versao: 1, atualizado: '04/12/2026 10:05', perguntas: [
        ['trabalhado', 'O que foi trabalhado no encontro', 'Tema, objetivos e atividades realizadas.'],
        ['participacao', 'Como o grupo participou', 'Interesse, falas, dúvidas e o que chamou a atenção.'],
        ['encaminhamentos', 'Encaminhamentos', 'O que fica combinado para o próximo encontro.']
      ] },
      evento: { nome: 'Relatório de evento', versao: 1, atualizado: '—', perguntas: [
        ['publico', 'Quem participou', 'Equipes, escolas e público de fora.'],
        ['aconteceu', 'O que aconteceu', 'Abertura, palestras, oficinas e imprevistos.'],
        ['certificados', 'O que fica para os certificados', 'Carga horária, lista de presença e pendências.']
      ] },
      atividade: { nome: 'Devolutiva de atividade', versao: 1, atualizado: '—', perguntas: [
        ['entrega', 'O que foi entregue', 'Texto, vídeo ou registro enviado.'],
        ['aprendizagem', 'O que a pessoa mostrou', 'Avanços, dúvidas e o que precisa de apoio.'],
        ['proximo', 'Próximo passo', 'O que fica combinado para a próxima atividade.']
      ] }
    },
    presencasConferir: [
      { id: 'pc1', pessoa: 'Maria Aparecida Souza', alvo: 'Escutar, brincar e descobrir', data: '21/10/2026', estado: 'A conferir', motivo: 'QR lido só na entrada; falta a saída.', documento: 'Lista assinada anexada' },
      { id: 'pc2', pessoa: 'Joana Lima', alvo: 'VIII Seminário de Educação Infantil', data: '25/11/2026', estado: 'A conferir', motivo: 'Chegou depois da chamada; a escola confirmou por e-mail.', documento: 'E-mail da escola' },
      { id: 'pc3', pessoa: 'Paulo Rocha', alvo: 'Mais Infância — brincadeiras de quintal', data: '18/11/2026', estado: 'A conferir', motivo: 'Registro manual sem documento no primeiro momento.', documento: 'Aguardando lista' },
      { id: 'pc4', pessoa: 'Rosa Silva', alvo: 'Encontro de julho', data: '21/07/2026', estado: 'Presente', motivo: 'Lista assinada conferida.', documento: 'Lista assinada' },
      { id: 'pc5', pessoa: 'Teresa Andrade', alvo: 'Escutar, brincar e descobrir', data: '21/10/2026', estado: 'Ausente', motivo: 'Não compareceu e não avisou a escola.', documento: '—' }
    ],
    fechamentos: [
      { id: 'fc1', encontro: 'Escutar, brincar e descobrir', data: '21/10/2026', fechado: '22/10/2026 10:12', por: 'Ana Souza' }
    ],
    anoNovo: { proximo: 2027, copiar: ['ilhas', 'programas', 'modelos', 'regras', 'permissoes'] },
    abertura: null
  };

  // Cada encontro já criado guarda o modelo que valia na época.
  // Modelo novo só vale para encontros criados depois da mudança.
  E.encontros.forEach((e) => { if (!e.modeloRelatorio) e.modeloRelatorio = JSON.parse(JSON.stringify(E.admin.modelos.encontro)); });

  // Quem pode entrar na Área do Administrador (no teste, nomes inventados).
  // Em produção, a lista vem da planilha de Acessos.
  E.administradores = [
    { id: 'adm1', nome: 'Administração do Portal (teste)' },
    { id: 'adm2', nome: 'Coordenação de Formação (teste)' }
  ];
})(window.EXEMPLO);
