/*
  ÁREA DO ADMINISTRADOR — controle de todas as ilhas da formação continuada.
  Telas trazidas da branch area-administrativa (feita dentro da Área do Formador)
  para o repositório próprio da área: uma área, um repositório.
  - No modo teste (dados inventados), as telas abrem para conferência.
  - Em produção, só o Apps Script libera: ele confere pessoa, vínculo e permissão
    em toda leitura e gravação. Enquanto os endpoints administrativos não existirem,
    a área fica fechada e nenhuma função privada é liberada pelo nome escolhido no aparelho.
  - Toda alteração feita aqui no teste entra no histórico local (quem, quando, motivo,
    antes e depois). Em produção, o histórico é uma aba do Apps Script que não se apaga.
*/
(function (AF) {
  'use strict';
  const { D, esc, iniciais, guia, cartao, painel, linha, lista, pill, botao, link, acoes, campo, barra } = AF;

  // A permissão de verdade vem do servidor. No teste, abre para conferir as telas.
  AF.adminAutorizado = false;
  AF.podeAdmin = function () { return AF.modoTeste !== false || AF.adminAutorizado === true; };

  AF.estado.adminCorFiltro = AF.estado.adminCorFiltro || 'escaladas';

  const A = () => D.admin || (D.admin = {});
  const num = (n) => Number(n || 0).toLocaleString('pt-BR');
  const quem = () => (AF.pessoaAdm && AF.pessoaAdm.nome) || 'Administrador (teste)';
  const listaDe = (x) => (Array.isArray(x) ? x : []);

  function agora() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function diasDesde(txt) {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(txt || '');
    if (!m) return '';
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (isNaN(d.getTime())) return '';
    const n = Math.max(0, Math.round((Date.now() - d.getTime()) / 864e5));
    return n === 0 ? 'hoje' : (n === 1 ? 'há 1 dia' : 'há ' + n + ' dias');
  }

  function registrar(oque, extra) {
    const E = extra || {};
    const admin = A();
    admin.auditoria = listaDe(admin.auditoria);
    admin.auditoria.unshift({
      id: AF.novoId('log'), quando: agora(), quem: quem(), papel: 'Administrador (teste)',
      oque, motivo: E.motivo || '', antes: E.antes || '', depois: E.depois || ''
    });
    if (admin.auditoria.length > 200) admin.auditoria.length = 200;
  }

  function bloqueado() {
    // Em produção, nenhuma ação administrativa roda só na tela: falta o endpoint do servidor.
    if (AF.modoTeste === false) {
      AF.aviso('Esta ação ainda não está ligada à planilha. Por enquanto, só no modo teste.');
      return true;
    }
    return false;
  }

  function motivoDe(id) {
    const el = document.getElementById(id);
    if (!el) return '';
    const v = (el.value || '').trim();
    if (!v) {
      AF.aviso('Escreva o motivo da alteração. Ele fica no histórico.');
      el.focus();
      return '';
    }
    return v;
  }

  const nomeIlha = (id) => {
    const i = listaDe(A().ilhas).find((x) => x.id === id);
    return i ? i.nome : id;
  };

  const ABAS = [
    ['', 'Início'],
    ['ilhas', 'Ilhas formativas'],
    ['equipe', 'Equipe e permissões'],
    ['formacoes', 'Formações'],
    ['eventos', 'Eventos'],
    ['materiais', 'Pedidos de material'],
    ['presencas', 'Presenças a conferir'],
    ['certificados', 'Certificados'],
    ['correcoes', 'Correções'],
    ['regras', 'Regras e modelos'],
    ['auditoria', 'Histórico de alterações'],
    ['ano', 'Abrir o novo ano']
  ];

  function avisoModo() {
    if (AF.modoTeste !== false) {
      return '<div class="af-admin-aviso af-admin-teste"><b>Modo teste.</b> Dados inventados. As alterações ficam só neste aparelho e não vão para o Apps Script.</div>';
    }
    return '<div class="af-admin-aviso"><b>Área administrativa autorizada.</b> Cada ação fica registrada com nome, data e motivo.</div>';
  }

  function tela(sub, corpo) {
    const nome = (ABAS.find((a) => a[0] === sub) || ABAS[0])[1];
    return {
      titulo: sub ? nome : 'Início do Administrador', lugar: sub || 'inicio',
      caminho: sub ? [[nome]] : [],
      html: avisoModo() + corpo
    };
  }

  const numero = (rotulo, valor, alerta) => '<div class="af-admin-numero' + (alerta ? ' alerta' : '') + '"><b>' + esc(String(valor)) + '</b><span>' + esc(rotulo) + '</span></div>';

  const NIVEL = { danger: ['pill-danger', 'Urgente'], waiting: ['pill-waiting', 'Acompanhar'], ok: ['pill-ok', 'Em dia'] };

  function saudacao() {
    const h = new Date().getHours();
    return h < 12 ? { fig: 'bom-dia', txt: 'Bom dia' } : (h < 18 ? { fig: 'boa-tarde', txt: 'Boa tarde' } : { fig: 'boa-noite', txt: 'Boa noite' });
  }

  /* ---------- Início (visão de toda a rede) ---------- */
  function visaoGeral() {
    const I = listaDe(A().ilhas);
    const eq = listaDe(A().equipe);
    const alertas = listaDe(A().alertas);
    const pessoas = I.reduce((s, i) => s + Number(i.pessoas || 0), 0);
    const abertas = listaDe(D.correcoes).filter((c) => c.situacao === 'ABERTO').length;
    const semRel = listaDe(D.encontros).filter((e) => e.data < AF.hoje() && !(e.relatorio && e.relatorio.feito)).length;
    const conferir = listaDe(A().presencasConferir).filter((x) => x.estado === 'A conferir').length;
    const matPend = listaDe(D.pedidosMaterial).filter((m) => m.status === 'pendente').length;
    const pendencias = abertas + semRel + conferir + matPend;
    const todosAlertas = alertas.concat(matPend ? [{ nivel: 'waiting', texto: matPend + ' pedido(s) de material aguardam análise da logística.' }] : []);
    return tela('',
      guia(saudacao().fig, '<b>' + saudacao().txt + ', ' + esc(quem().split(' ')[0]) + '!</b> Esta é a visão de <b>toda a rede</b>. Cada ilha continua trabalhando do seu jeito; aqui você acompanha, confere e resolve o que ficou para a administração.') +
      '<div class="af-admin-numeros">' +
        numero('Ilhas ativas', I.filter((i) => i.situacao === 'ativa').length) +
        numero('Pessoas na rede', num(pessoas)) +
        numero('Equipe cadastrada', eq.length) +
        numero('Pendências', pendencias, pendencias > 0) +
      '</div>' +
      painel('Atenção', 'O que precisa de decisão', lista(todosAlertas.map((a) => {
        const n = NIVEL[a.nivel] || NIVEL.waiting;
        return '<div class="af-admin-alerta">' + pill(n[0], n[1]) + '<span>' + esc(a.texto) + '</span></div>';
      }), guia('concluido', 'Nada pendente por aqui.'))) +
      '<div class="tool-grid">' +
        cartao('#/presencas', 'presenca', 'Presenças a conferir', conferir ? conferir + ' esperando decisão.' : 'Nada esperando decisão.') +
        cartao('#/correcoes', 'comunicado', 'Correções', abertas ? abertas + ' pedido(s) em aberto na rede.' : 'Pedidos das escolas que chegam à administração.') +
        cartao('#/certificados', 'certificados-gerados', 'Certificados', 'A fila de toda a rede e as regras do ano.') +
        cartao('#/materiais', 'documentos', 'Pedidos de material', matPend ? matPend + ' aguardando análise.' : 'Comparar ilhas e escolas, aprovar e registrar entregas.') +
        cartao('#/ilhas', 'area-formador-02', 'Ilhas formativas', 'Ativar, desativar e ver a situação de cada ilha.') +
        cartao('#/equipe', 'area-formador-03', 'Equipe e permissões', 'Formadores, coordenação e o que cada papel pode fazer.') +
        cartao('#/formacoes', 'area-formador-05', 'Formações', 'Turmas de toda a rede e relatórios que faltam.') +
        cartao('#/eventos', 'area-formador-06', 'Eventos', 'Tarefas de cada evento até o certificado.') +
        cartao('#/regras', 'editar-perfil', 'Regras e modelos', 'Modelo do relatório e regras do ano.') +
        cartao('#/auditoria', 'historico', 'Histórico de alterações', 'Quem mudou o quê, quando e por quê.') +
        cartao('#/ano', 'calendario', 'Abrir o novo ano', 'Copiar só a estrutura, sem pessoas nem presenças.') +
      '</div>' +
      painel('Rede', 'Situação por ilha', lista(I.map((i) => linha('#/ilhas', '', i.nome,
        esc(i.detalhe || 'Sem detalhe') + ' · ' + num(i.pessoas) + ' pessoas · ' + num(i.turmas) + ' turmas · ' + num(i.encontros) + ' encontros',
        (i.pendencias ? pill('pill-waiting', i.pendencias + ' pendência(s)') : pill('pill-ok', 'Em dia')) + (i.situacao === 'inativa' ? pill('pill-muted', 'Inativa') : ''))),
        guia('sem-resultados', 'Nenhuma ilha cadastrada.')), String(I.length))
    );
  }

  /* ---------- Ilhas ---------- */
  function telaIlhas() {
    const I = listaDe(A().ilhas);
    const cartaoIlha = (i) => '<article class="af-admin-item">' +
      '<div class="af-admin-item-topo"><h3>' + esc(i.nome) + '</h3>' + (i.situacao === 'ativa' ? pill('pill-ok', 'Ativa') : pill('pill-muted', 'Inativa')) + '</div>' +
      '<p class="af-admin-meta">' + esc(i.detalhe || 'Sem detalhe') + ' · Responsável: ' + esc(i.responsavel || 'a definir') + '</p>' +
      '<div class="af-admin-perms">' +
        '<span>' + num(i.formadores) + ' formador(es)</span><span>' + num(i.turmas) + ' turma(s)</span>' +
        '<span>' + num(i.pessoas) + ' pessoa(s)</span><span>' + num(i.encontros) + ' encontro(s)</span>' +
        (i.pendencias ? '<span>' + num(i.pendencias) + ' pendência(s)</span>' : '<span>Sem pendência</span>') +
      '</div>' +
      '<div class="af-admin-linha-acao">' + botao('adminAlternarIlha', i.situacao === 'ativa' ? 'Desativar ilha' : 'Ativar ilha', 'button-ghost', ' data-id="' + esc(i.id) + '"') + '</div>' +
      '</article>';
    return tela('ilhas',
      guia('area-formador-02', 'Cada ilha tem a sua equipe e as suas turmas. Aqui você vê a rede inteira e pode <b>ativar ou desativar</b> uma ilha. Desativar não apaga nada: só impede novas entradas.') +
      painel('Rede', 'Ilhas formativas', '<div class="af-admin-card-grid">' + I.map(cartaoIlha).join('') + '</div>', String(I.length)) +
      painel('Cadastro', 'Nova ilha (modo teste)',
        '<section class="af-form">' +
          campo('Nome da ilha', '<input id="aiNome" type="text" maxlength="80" placeholder="Ex.: Grupo Educação Infantil III">') +
          campo('Detalhe', '<input id="aiDetalhe" type="text" maxlength="80" placeholder="Ex.: Creche, Pré I e II">') +
          campo('E-mail institucional da ilha', '<input id="aiEmail" type="email" maxlength="120" placeholder="nome@edu.tangaradaserra.mt.gov.br">', 'O e-mail completo fica no Apps Script. Na tela pública, aparece escondido.') +
          acoes(botao('adminCriarIlha', 'Criar ilha')) +
        '</section>', 'Só no teste')
    );
  }

  /* ---------- Equipe e permissões ---------- */
  function telaEquipe() {
    const eq = listaDe(A().equipe);
    const P = A().papeis || {};
    const opcoesDe = (papel) => Object.keys(P).map((k) => '<option value="' + esc(k) + '"' + (papel === k ? ' selected' : '') + '>' + esc(P[k].nome) + '</option>').join('');
    const pessoa = (m) => '<article class="af-admin-pessoa" data-busca="' + esc((m.nome + ' ' + m.email + ' ' + (m.papel || '') + ' ' + listaDe(m.ilhas).map(nomeIlha).join(' ')).toLowerCase()) + '">' +
      '<span class="af-ini">' + esc(iniciais(m.nome)) + '</span>' +
      '<div class="af-admin-pessoa-info"><span class="af-nome">' + esc(m.nome) + '</span>' +
        '<span class="af-sub">' + esc(m.email) + ' · ' + esc(listaDe(m.ilhas).map(nomeIlha).join(', ') || 'Sem ilha') + '</span>' +
        '<span class="af-sub">Desde ' + esc(m.desde) + ' · último acesso ' + esc(m.ultimoAcesso) + ' ' + (m.situacao === 'inativo' ? pill('pill-muted', 'Inativo') : pill('pill-ok', 'Ativo')) + '</span></div>' +
      '<div class="af-admin-papel"><label class="field"><span>Papel</span><select id="papel-' + esc(m.id) + '">' + opcoesDe(m.papel) + '</select></label>' +
        botao('adminSalvarPapel', 'Salvar', 'button-ghost', ' data-id="' + esc(m.id) + '"') + '</div></article>';
    const matriz = '<div class="af-admin-matriz">' + Object.keys(P).map((k) => '<article><h3>' + esc(P[k].nome) + '</h3><p class="af-admin-meta">' + esc(P[k].explica) + '</p>' +
      '<div class="af-admin-perms">' + listaDe(P[k].pode).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></article>').join('') + '</div>';
    return tela('equipe',
      guia('area-formador-03', 'O papel só vale junto com o <b>vínculo</b>: a pessoa, a ilha e a permissão são conferidos no servidor. Aqui no teste você pode simular a troca de papel, sempre com motivo.') +
      painel('Equipe', 'Formadores e coordenação',
        '<label class="field"><span>Motivo da mudança de papel</span><input id="equipeMotivo" type="text" maxlength="120" placeholder="Ex.: passou a coordenar duas ilhas"></label>' +
        '<label class="af-busca" style="margin-top:10px"><span class="sr-only">Procurar na equipe</span><input type="search" data-filtra="adminEquipe" placeholder="Procurar por nome, e-mail ou ilha" autocomplete="off"></label>' +
        '<div id="adminEquipe" class="af-admin-lista-pessoas">' + eq.map(pessoa).join('') + '</div>', String(eq.length)) +
      painel('Permissões', 'O que cada papel pode fazer', matriz, 'Conferido no servidor') +
      painel('Regra de ouro', 'A tela não é a prova de identidade',
        '<p>Escolher o nome no aparelho serve para agilizar o dia a dia, não para provar quem é a pessoa. Em produção, quem abre esta área precisa de uma <b>sessão individual conferida no Apps Script</b>, com vínculo e permissão devolvidos pelo servidor.</p>')
    );
  }

  /* ---------- Formações ---------- */
  function telaFormacoes() {
    const T = listaDe(D.turmas);
    const encs = listaDe(D.encontros);
    const turma = (t) => {
      const es = encs.filter((e) => e.turma === t.id);
      const sem = es.filter((e) => e.data < AF.hoje() && !(e.relatorio && e.relatorio.feito));
      const pres = es.reduce((s, e) => s + listaDe(e.presentes).length, 0);
      return linha(AF.FORMADOR + '#/formacoes', '', t.nome,
        esc(t.programa) + ' · ' + esc((AF.formadorPorId(t.formador) || {}).nome || 'Sem formador') + ' · ' + es.length + ' encontro(s) · ' + pres + ' presença(s)',
        sem.length ? pill('pill-waiting', sem.length + ' sem relatório') : pill('pill-ok', 'Em dia'));
    };
    const semRel = encs.filter((e) => e.data < AF.hoje() && !(e.relatorio && e.relatorio.feito));
    const fechados = encs.filter((e) => e.relatorio && e.relatorio.feito);
    return tela('formacoes',
      guia('area-formador-05', 'Visão de todas as turmas. O que está em dia aparece em verde; o que trava certificado aparece em amarelo. Fechar um turno <b>não fecha os outros</b> nem o encontro inteiro.') +
      painel('Turmas', 'Formações em andamento', lista(T.map(turma), guia('sem-resultados', 'Nenhuma turma cadastrada.')), String(T.length)) +
      painel('Pendências', 'Relatórios que faltam', lista(semRel.map((e) => linha(AF.FORMADOR + '#/formacoes', '', e.titulo,
        esc(AF.dataBR(e.data, true)) + ' · ' + esc((AF.turma(e.turma) || {}).nome || 'Turma') + ' · ' + esc((AF.formadorPorId((AF.turma(e.turma) || {}).formador) || {}).nome || 'Sem formador'),
        pill('pill-waiting', 'Falta relatório'))), guia('concluido', 'Nenhum relatório atrasado.')), String(semRel.length)) +
      painel('Fechamento', 'Encontros com relatório concluído',
        lista(fechados.map((e) => '<div class="af-linha"><span><span class="af-nome">' + esc(e.titulo) + '</span><span class="af-sub">' + esc(AF.dataBR(e.data)) + ' · relatório concluído</span></span>' + pill('pill-ok', 'Fechado') + '</div>'),
          '<p class="af-quando">Nenhum encontro fechado ainda.</p>') +
        '<p class="af-quando">Depois do fechamento, qualquer mudança precisa de permissão, motivo e histórico. Para reabrir, use <a href="#/regras">Regras e modelos</a>.</p>', String(fechados.length))
    );
  }

  /* ---------- Eventos ---------- */
  function telaEventos() {
    const TAREFAS = [['planejar', 'Planejamento'], ['material', 'Pedido de material'], ['inscricoes', 'Inscrições'], ['presenca', 'Presença'], ['conferir', 'Conferência'], ['certificados', 'Certificados']];
    const eventos = listaDe(D.eventos);
    const feitas = (v) => TAREFAS.filter((t) => v.feito && v.feito[t[0]]).length;
    const item = (v) => {
      const n = feitas(v);
      return '<article class="af-admin-item">' +
        '<div class="af-admin-item-topo"><h3>' + esc(v.nome) + '</h3>' + (n === TAREFAS.length ? pill('pill-ok', 'Tudo pronto') : pill('pill-waiting', n + ' de ' + TAREFAS.length)) + '</div>' +
        '<p class="af-admin-meta">' + esc(AF.dataBR(v.data, true)) + ' · ' + esc(v.local) + ' · ' + esc(String(v.horas)) + ' h · ' + num(v.inscritos) + ' de ' + num(v.vagas) + ' inscritos' + (v.externo ? ' · ' + num(v.externos) + ' de fora' : '') + '</p>' +
        barra(n, TAREFAS.length) +
        '<div class="af-admin-perms">' + TAREFAS.map((t) => '<span>' + esc(t[1]) + ': ' + (v.feito && v.feito[t[0]] ? 'feito' : 'falta') + '</span>').join('') + '</div>' +
        '<div class="af-admin-linha-acao">' + link(AF.FORMADOR + '#/eventos', 'Ver na Área do Formador', 'button-ghost') + '</div></article>';
    };
    return tela('eventos',
      guia('area-formador-06', 'Cada evento é uma lista de tarefas em ordem. O certificado do evento só entra na fila depois da <b>conferência</b> da lista de presença.') +
      painel('Eventos', 'Seminários, semanas pedagógicas e outros', '<div class="af-admin-card-grid">' + eventos.map(item).join('') + '</div>', String(eventos.length)) +
      painel('Conferência', 'Antes de gerar certificado',
        '<p>Presença registrada não é o mesmo que presença conferida. O evento pode ter lista do QR, lista assinada e pessoa que chegou depois. Só depois da conferência a lista segue para os certificados.</p>' +
        '<p class="af-quando">No Apps Script, a conferência precisa guardar quem conferiu, quando, qual documento foi usado e o motivo de cada mudança.</p>')
    );
  }

  /* ---------- Presenças ---------- */
  function telaPresencas() {
    const P = listaDe(A().presencasConferir);
    const abertas = P.filter((x) => x.estado === 'A conferir');
    const presentes = P.filter((x) => x.estado === 'Presente');
    const ausentes = P.filter((x) => x.estado === 'Ausente');
    const registradas = listaDe(D.encontros).reduce((s, e) => s + listaDe(e.presentes).length, 0) + listaDe(D.eventos).reduce((s, v) => s + listaDe(v.presentes).length, 0);
    const item = (x) => '<article class="af-admin-item' + (x.estado === 'A conferir' ? ' af-admin-destaque' : '') + '">' +
      '<div class="af-admin-item-topo"><h3>' + esc(x.pessoa) + '</h3>' + (x.estado === 'A conferir' ? pill('pill-waiting', 'A conferir') : (x.estado === 'Presente' ? pill('pill-ok', 'Presente') : pill('pill-muted', 'Ausente'))) + '</div>' +
      '<p class="af-admin-meta">' + esc(x.alvo) + ' · ' + esc(x.data) + ' · ' + esc(x.documento || 'Sem documento') + '</p>' +
      '<p><b>Por que está assim:</b> ' + esc(x.motivo || '—') + '</p>' +
      (x.por ? '<p class="af-admin-meta">Última conferência: ' + esc(x.por) + ' em ' + esc(x.quando || '—') + '.</p>' : '') +
      (x.estado === 'A conferir' ? '<label class="field"><span>Motivo da conferência</span><input id="motivo-' + esc(x.id) + '" type="text" maxlength="140" placeholder="Ex.: lista assinada confere a entrada e a saída"></label>' +
        acoes(botao('adminConferirPresenca', 'Confirmar presença', 'button-primary', ' data-id="' + esc(x.id) + '" data-para="Presente"'),
          botao('adminConferirPresenca', 'Marcar ausente', 'button-ghost', ' data-id="' + esc(x.id) + '" data-para="Ausente"'),
          botao('adminConferirPresenca', 'Manter a conferir', 'button-ghost', ' data-id="' + esc(x.id) + '" data-para="A conferir"')) : '') +
      '</article>';
    return tela('presencas',
      guia('atencao', '<b>A conferir não é ausente.</b> Quem está a conferir continua sem decisão. Marcar ausência exige documento ou motivo registrado, com nome e data no histórico.') +
      '<div class="af-admin-numeros">' +
        numero('Presenças registradas', registradas) +
        numero('A conferir', abertas.length, abertas.length > 0) +
        numero('Presentes conferidos', presentes.length) +
        numero('Ausentes confirmados', ausentes.length) +
      '</div>' +
      painel('Conferência', 'A conferir', lista(abertas.map(item), guia('concluido', 'Nenhuma presença esperando conferência.')), String(abertas.length)) +
      painel('Histórico', 'Já conferidas', lista(P.filter((x) => x.estado !== 'A conferir').map(item), '<p class="af-quando">Nenhuma conferência registrada.</p>'), String(P.length - abertas.length))
    );
  }

  /* ---------- Certificados ---------- */
  function telaCertificados() {
    const G = listaDe(D.paraGerar);
    const conta = (s) => G.filter((g) => g.situacao === s).length;
    const SIT = { pronto: ['pill-ok', 'Pronto para revisar'], pendente: ['pill-waiting', 'Com pendência'], aguardando: ['pill-muted', 'Ainda não terminou'], enviado: ['pill-info', 'Gerado e encaminhado'] };
    const item = (g) => {
      const s = SIT[g.situacao] || SIT.aguardando;
      return '<article class="af-admin-item">' +
        '<div class="af-admin-item-topo"><h3>' + esc(g.nome) + '</h3>' + pill(s[0], s[1]) + '</div>' +
        '<p class="af-admin-meta">' + esc(g.tipo) + ' · ' + esc(g.periodo) + ' · ' + esc(String(g.carga)) + ' h · Regra: ' + esc(g.regra || '—') + '</p>' +
        (g.motivo ? '<p class="af-admin-meta">' + esc(g.motivo) + '</p>' : '') +
        listaDe(g.pendencias).map((p) => '<p class="af-admin-meta">Pendência: ' + esc(p.txt) + '</p>').join('') +
        '<div class="af-admin-linha-acao">' + link(AF.FORMADOR + '#/gerar', 'Ver na Área do Formador', 'button-ghost') + '</div></article>';
    };
    const regras = listaDe(D.regras && D.regras.certificados);
    return tela('certificados',
      guia('certificados-gerados', 'A administração acompanha a fila, mas <b>não emite</b> por aqui. A emissão continua em Gerar certificados, com revisão das informações, revisão das pessoas e conferência da presença.') +
      '<div class="af-admin-numeros">' +
        numero('Prontos', conta('pronto')) + numero('Com pendência', conta('pendente'), conta('pendente') > 0) +
        numero('Aguardando', conta('aguardando')) + numero('Encaminhados', conta('enviado')) +
      '</div>' +
      painel('Fila', 'O que pode virar certificado', '<div class="af-admin-card-grid">' + G.map(item).join('') + '</div>', String(G.length)) +
      painel('Regras do ano', 'Como cada certificado é somado', lista(regras.map((r) => '<div class="af-regra"><h3>' + esc(r.nome) + '</h3><p><b>Soma:</b> ' + esc(r.soma) + '</p><p><b>Carga:</b> ' + esc(r.carga) + '</p><p><b>Quem responde:</b> ' + esc(r.quem) + ' · <b>Quando:</b> ' + esc(r.quando) + '</p></div>'),
        '<p class="af-quando">As regras chegam do Apps Script.</p>')) +
      painel('Cuidado', 'Etapa II e certificado de coordenador',
        '<p>Esses dois continuam com a administração e não são liberados pelo grupo. O que o grupo vê é só o acompanhamento, sem poder de emissão.</p>')
    );
  }

  /* ---------- Correções ---------- */
  function telaCorrecoes() {
    const C = listaDe(D.correcoes);
    const filtro = AF.estado.adminCorFiltro || 'escaladas';
    const escalada = (c) => !!(c.soAdmin || c.ajuda || c.encaminhado);
    const ok = (c) => filtro === 'todas' || (filtro === 'escaladas' && escalada(c)) || (filtro === 'abertas' && c.situacao === 'ABERTO') || (filtro === 'resolvidas' && c.situacao !== 'ABERTO');
    const achadas = C.filter(ok);
    const chip = (v, txt) => '<button class="af-chip" type="button" data-acao="adminFiltroCorrecoes" data-v="' + v + '" aria-pressed="' + (filtro === v) + '">' + txt + '</button>';
    const SIT = { ABERTO: ['pill-waiting', 'Aguardando'], EM_REEMISSAO: ['pill-info', 'Em reemissão'], RESOLVIDO: ['pill-ok', 'Resolvido'], NAO_PROCEDE: ['pill-muted', 'Não procede'] };
    const item = (c) => {
      const s = SIT[c.situacao] || SIT.ABERTO;
      return '<article class="af-admin-item">' +
        '<div class="af-admin-item-topo"><h3>' + esc(c.pessoa) + '</h3>' + pill(s[0], s[1]) + (escalada(c) ? pill('pill-danger', 'Com a administração') : '') + '</div>' +
        '<p class="af-admin-meta">' + esc(c.id) + ' · ' + esc(c.quemPediu) + ' · ' + esc(c.data) + ' · ' + esc(c.tipoNome || c.tipo) + ' · ' + diasDesde(c.data) + '</p>' +
        '<p>' + esc(c.descricao || '') + '</p>' +
        '<div class="af-admin-linha-acao">' + link(AF.FORMADOR + '#/correcoes', 'Ver na Área do Formador', 'button-ghost') +
          (escalada(c) ? botao('adminDevolverCorrecao', 'Devolver ao grupo', 'button-ghost', ' data-id="' + esc(c.id) + '"') : '') + '</div></article>';
    };
    return tela('correcoes',
      guia('comunicado', 'Correções que a escola pediu e que são da administração. O grupo resolve o que é da turma; aqui fica o que é da <b>Etapa II</b>, do certificado de coordenador ou do que o grupo encaminhou.') +
      painel('Fila', 'Pedidos',
        '<div class="af-chips">' + chip('escaladas', 'Com a administração') + chip('abertas', 'Abertas') + chip('resolvidas', 'Resolvidas') + chip('todas', 'Todas') + '</div>' +
        '<label class="field" style="margin-top:12px"><span>Motivo para devolver ao grupo</span><input id="correcaoMotivo" type="text" maxlength="140" placeholder="Ex.: esta correção é da turma; o grupo confere a lista"></label>' +
        '<div class="af-admin-card-grid" style="margin-top:10px">' + achadas.map(item).join('') + '</div>', achadas.length + ' de ' + C.length) +
      painel('Encaminhamento', 'O que fica com a administração',
        '<p>Etapa II e certificado de coordenador ficam com a administração. O grupo pode acompanhar, mas não decide. Ao devolver, o pedido volta para a fila do grupo com o motivo e o histórico.</p>')
    );
  }

  /* ---------- Regras e modelos ---------- */
  function modeloTexto(m) { return listaDe(m && m.perguntas).map((p) => p.join(' | ')).join('\n'); }

  function telaRegras() {
    const M = A().modelos || {};
    const modelo = (chave, nota) => {
      const m = M[chave] || { nome: chave, perguntas: [], versao: 1, atualizado: '—' };
      return painel('Modelo', m.nome,
        '<p class="af-admin-meta">' + nota + '</p>' +
        '<label class="field"><span>Perguntas (uma por linha: identificador | título | ajuda)</span><textarea id="modelo-' + chave + '" rows="6">' + esc(modeloTexto(m)) + '</textarea></label>' +
        '<p class="af-admin-meta">Versão ' + esc(String(m.versao || 1)) + ' · atualizado em ' + esc(m.atualizado || '—') + '</p>' +
        '<label class="field"><span>Motivo da alteração</span><input id="modeloMotivo-' + chave + '" type="text" maxlength="140" placeholder="Ex.: incluir o campo de encaminhamentos"></label>' +
        acoes(botao('adminSalvarModelo', 'Salvar modelo', 'button-primary', ' data-chave="' + chave + '"')),
        'Vale para novos registros');
    };
    const encs = listaDe(D.encontros);
    const fechados = encs.filter((e) => e.relatorio && e.relatorio.feito);
    const reabertos = encs.filter((e) => e.relatorio && e.relatorio.reaberto);
    const regras = listaDe(D.regras && D.regras.certificados);
    return tela('regras',
      guia('editar-perfil', 'O modelo do relatório é <b>por tela</b>. Quando você salva, ele vale para os <b>novos encontros</b>. Os encontros já criados guardam o modelo que valia na época e não mudam sozinhos.') +
      modelo('encontro', 'Aplicado ao abrir o relatório de um encontro novo. Os encontros já criados mantêm o modelo copiado.') +
      modelo('evento', 'Modelo preparado para o relatório de evento. A tela de evento ainda não usa este modelo; ele fica guardado para quando a tela existir.') +
      modelo('atividade', 'Modelo preparado para a devolutiva de atividade. A tela de atividades ainda não usa este modelo.') +
      painel('Regras do ano', 'Como os certificados são somados', lista(regras.map((r) => '<div class="af-regra"><h3>' + esc(r.nome) + '</h3><p><b>Soma:</b> ' + esc(r.soma) + '</p><p><b>Carga:</b> ' + esc(r.carga) + '</p><p><b>Quem responde:</b> ' + esc(r.quem) + ' · <b>Quando:</b> ' + esc(r.quando) + '</p></div>'), '<p class="af-quando">As regras chegam do Apps Script.</p>')) +
      painel('Depois do fechamento', 'Reabrir um relatório concluído',
        '<p>Reabrir não apaga o texto. O relatório volta a ficar editável, e a reabertura fica no histórico com quem, quando e por quê.</p>' +
        lista(fechados.map((e) => '<article class="af-admin-item">' +
          '<div class="af-admin-item-topo"><h3>' + esc(e.titulo) + '</h3>' + pill('pill-ok', 'Fechado') + '</div>' +
          '<p class="af-admin-meta">' + esc(AF.dataBR(e.data)) + ' · ' + esc((AF.turma(e.turma) || {}).nome || 'Turma') + '</p>' +
          '<label class="field"><span>Motivo para reabrir</span><input id="reabrir-' + esc(e.id) + '" type="text" maxlength="140" placeholder="Ex.: falta um encaminhamento combinado"></label>' +
          '<div class="af-admin-linha-acao">' + botao('adminReabrirEncontro', 'Reabrir para correção', 'button-ghost', ' data-id="' + esc(e.id) + '"') + '</div>' +
          '</article>'), '<p class="af-quando">Nenhum relatório concluído.</p>'), String(fechados.length)) +
      (reabertos.length ? painel('Histórico', 'Reabertos para correção', lista(reabertos.map((e) => '<div class="af-admin-item"><div class="af-admin-item-topo"><h3>' + esc(e.titulo) + '</h3>' + pill('pill-waiting', 'Reaberto') + '</div><p class="af-admin-meta">' + esc(e.relatorio.reaberto.motivo) + ' · ' + esc(e.relatorio.reaberto.por) + ' em ' + esc(e.relatorio.reaberto.quando) + '</p></div>')), String(reabertos.length)) : '')
    );
  }

  /* ---------- Auditoria ---------- */
  function telaAuditoria() {
    const L = listaDe(A().auditoria);
    const item = (x) => '<article class="af-admin-auditoria" data-busca="' + esc((x.quando + ' ' + x.quem + ' ' + x.oque + ' ' + x.motivo).toLowerCase()) + '">' +
      '<strong>' + esc(x.quando) + ' · ' + esc(x.quem) + '</strong>' +
      '<p>' + esc(x.oque) + '</p>' +
      (x.motivo ? '<p><b>Motivo:</b> ' + esc(x.motivo) + '</p>' : '') +
      ((x.antes || x.depois) ? '<div class="af-admin-antes-depois">' + (x.antes ? '<span><b>Antes:</b> ' + esc(x.antes) + '</span>' : '') + (x.depois ? '<span><b>Depois:</b> ' + esc(x.depois) + '</span>' : '') + '</div>' : '') +
      '</article>';
    return tela('auditoria',
      guia('historico', 'Tudo o que a administração muda fica registrado: <b>quem</b>, <b>quando</b>, <b>o que</b>, <b>por quê</b> e o que estava antes. No teste, o histórico fica neste aparelho. Em produção, é uma aba do Apps Script que não se apaga.') +
      painel('Histórico', 'Auditoria',
        '<label class="af-busca"><span class="sr-only">Procurar na auditoria</span><input type="search" data-filtra="adminAuditoria" placeholder="Procurar por pessoa, ação ou motivo" autocomplete="off"></label>' +
        '<div id="adminAuditoria" class="af-admin-auditoria-lista">' + L.map(item).join('') + '</div>', String(L.length))
    );
  }

  /* ---------- Novo ano ---------- */
  const COPIAR = [
    ['ilhas', 'Ilhas formativas', 'Nomes, detalhes e situação.'],
    ['programas', 'Programas e regras do ano', 'Lista de programas e encontros previstos.'],
    ['modelos', 'Modelos de relatório', 'Modelo por tela, com versão.'],
    ['regras', 'Regras de certificado', 'Como cada certificado é somado.'],
    ['permissoes', 'Papéis e permissões', 'O que cada papel pode fazer.']
  ];
  const NAO_COPIAR = [
    ['pessoas', 'Pessoas e vínculos'], ['turmas', 'Turmas e matrículas'], ['encontros', 'Encontros e relatórios'],
    ['presencas', 'Presenças'], ['certificados', 'Certificados'], ['correcoes', 'Correções'], ['eventos', 'Eventos e listas']
  ];

  function telaAno() {
    const admin = A();
    const proximo = (admin.anoNovo && admin.anoNovo.proximo) || (Number(D.ano || 0) + 1);
    const escolhidos = listaDe(admin.anoNovo && admin.anoNovo.copiar);
    const abertura = admin.abertura;
    const check = (chave, titulo, texto) => '<label class="check"><input type="checkbox" id="ano-' + chave + '"' + (escolhidos.indexOf(chave) >= 0 ? ' checked' : '') + '><span><b>' + esc(titulo) + '</b><small>' + esc(texto) + '</small></span></label>';
    const previa = '<div class="af-admin-perms">' +
      '<span>' + num(listaDe(admin.ilhas).length) + ' ilha(s)</span>' +
      '<span>' + num(listaDe(D.regras && D.regras.programas).length) + ' programa(s)</span>' +
      '<span>' + num(Object.keys(admin.modelos || {}).length) + ' modelo(s)</span>' +
      '<span>' + num(Object.keys(admin.papeis || {}).length) + ' papel(éis)</span>' +
      '<span>0 pessoa(s)</span><span>0 presença(s)</span><span>0 certificado(s)</span></div>';
    return tela('ano',
      guia('calendario', 'Abrir o novo ano copia <b>só a estrutura</b>: ilhas, programas, modelos, regras e permissões. Pessoas, turmas, encontros, presenças, certificados e correções começam vazios.') +
      painel('Abertura', 'Preparar o ano de ' + esc(String(proximo)),
        '<div class="af-form">' +
          campo('Ano que vai abrir', '<input id="anoAlvo" type="number" min="' + (Number(D.ano || 0) + 1) + '" max="2100" value="' + esc(String(proximo)) + '">') +
          '<div class="af-admin-checks">' + COPIAR.map((c) => check(c[0], c[1], c[2])).join('') + '</div>' +
          '<label class="field"><span>Motivo da abertura</span><input id="anoMotivo" type="text" maxlength="140" placeholder="Ex.: abertura do ano letivo de 2027"></label>' +
          acoes(botao('adminAbrirAno', 'Preparar abertura', 'button-primary')) +
        '</div>', 'Só a estrutura') +
      painel('Prévia', 'O que será copiado', previa +
        '<p class="af-admin-meta">Não entram na cópia: ' + NAO_COPIAR.map((x) => x[1]).join(', ') + '.</p>') +
      (abertura ? painel('Situação', 'Abertura preparada (modo teste)',
        '<p><b>Ano:</b> ' + esc(String(abertura.ano)) + ' · <b>Preparado por:</b> ' + esc(abertura.por) + ' em ' + esc(abertura.em) + '.</p>' +
        '<p><b>Copiado:</b> ' + esc(abertura.copiado.map((k) => (COPIAR.find((c) => c[0] === k) || [k, k])[1]).join(', ')) + '.</p>' +
        '<p class="af-quando">' + esc(abertura.motivo) + '</p>' +
        '<p>No teste, nada é criado de verdade. Em produção, o Apps Script criaria o ano novo com a estrutura copiada e os dados de pessoas vazios.</p>', 'Simulação') : '')
    );
  }

  /* ---------- Área fechada em produção ---------- */
  function fechado() {
    return {
      titulo: 'Área do Administrador', lugar: 'inicio', caminho: [],
      html: guia('seguranca', '<b>Esta área ainda está fechada.</b> Ela só abre quando a planilha do Portal confirmar quem está entrando. Escolher o nome no aparelho não basta.') +
        painel('Enquanto isso', 'Para onde ir', '<p>As outras áreas continuam funcionando normalmente.</p>' +
          acoes(link(AF.FORMADOR, 'Área do Formador', 'button-ghost'), link(AF.PORTAL + 'index.html', 'Página inicial do Portal', 'button-ghost')))
    };
  }

  /* ---------- Roteador da área ---------- */
  const TELAS_ADM = {
    inicio: visaoGeral, ilhas: telaIlhas, equipe: telaEquipe, formacoes: telaFormacoes, eventos: telaEventos,
    materiais: () => (AF.adminTelaMateriais ? AF.adminTelaMateriais() : tela('materiais', guia('sem-conexao', 'A tela de materiais não carregou. Recarregue a página.'))),
    presencas: telaPresencas, certificados: telaCertificados, correcoes: telaCorrecoes, regras: telaRegras, auditoria: telaAuditoria, ano: telaAno
  };
  Object.keys(TELAS_ADM).forEach((k) => { AF.TELAS[k] = () => (AF.podeAdmin() ? TELAS_ADM[k]() : fechado()); });

  /* ---------- Ações ---------- */
  AF.ACOES.adminCriarIlha = () => {
    if (bloqueado()) return;
    const nome = (document.getElementById('aiNome').value || '').trim();
    const detalhe = (document.getElementById('aiDetalhe').value || '').trim();
    const email = (document.getElementById('aiEmail').value || '').trim();
    if (nome.length < 4) { AF.aviso('Escreva o nome da ilha.'); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { AF.aviso('Escreva o e-mail institucional da ilha.'); return; }
    A().ilhas = listaDe(A().ilhas);
    A().ilhas.push({ id: AF.novoId('i'), nome, detalhe, responsavel: 'A definir', formadores: 0, turmas: 0, pessoas: 0, encontros: 0, pendencias: 0, situacao: 'ativa' });
    registrar('Criou a ilha ' + nome, { depois: nome + ' · ' + detalhe + ' · ' + email, motivo: 'Cadastro de ilha (teste)' });
    AF.aviso('Ilha criada no modo teste. Em produção, o Apps Script grava o cadastro.');
    AF.desenhar(true);
  };

  AF.ACOES.adminAlternarIlha = (el) => {
    if (bloqueado()) return;
    const i = listaDe(A().ilhas).find((x) => x.id === el.dataset.id);
    if (!i) return;
    const antes = i.situacao;
    i.situacao = antes === 'ativa' ? 'inativa' : 'ativa';
    registrar((i.situacao === 'ativa' ? 'Ativou' : 'Desativou') + ' a ilha ' + i.nome, { antes, depois: i.situacao, motivo: 'Decisão na área administrativa (teste)' });
    AF.aviso(i.nome + (i.situacao === 'ativa' ? ' está ativa.' : ' está inativa. Nada foi apagado.'));
    AF.desenhar(true);
  };

  AF.ACOES.adminSalvarPapel = (el) => {
    if (bloqueado()) return;
    const motivo = motivoDe('equipeMotivo');
    if (!motivo) return;
    const m = listaDe(A().equipe).find((x) => x.id === el.dataset.id);
    const sel = document.getElementById('papel-' + el.dataset.id);
    const novo = sel ? sel.value : '';
    if (!m || !A().papeis[novo]) { AF.aviso('Escolha um papel da lista.'); return; }
    const antes = m.papel;
    if (antes === novo) { AF.aviso('Esse já é o papel de ' + m.nome + '.'); return; }
    m.papel = novo;
    registrar('Mudou o papel de ' + m.nome + ': ' + (A().papeis[antes] || {}).nome + ' → ' + A().papeis[novo].nome, { antes, depois: novo, motivo });
    AF.aviso('Papel de ' + m.nome + ' alterado no modo teste. A mudança ficou no histórico.');
    AF.desenhar(true);
  };

  AF.ACOES.adminConferirPresenca = (el) => {
    if (bloqueado()) return;
    const item = listaDe(A().presencasConferir).find((x) => x.id === el.dataset.id);
    if (!item) return;
    const destino = el.dataset.para;
    const campoMotivo = document.getElementById('motivo-' + item.id);
    const motivo = destino === 'A conferir' ? ((campoMotivo && campoMotivo.value.trim()) || 'Mantido a conferir') : motivoDe('motivo-' + item.id);
    if (!motivo) return;
    const antes = item.estado;
    item.estado = destino;
    item.motivo = motivo;
    item.por = quem();
    item.quando = agora();
    registrar('Conferiu a presença de ' + item.pessoa + ' em ' + item.alvo + ': ' + antes + ' → ' + destino, { antes, depois: destino, motivo });
    AF.aviso(destino === 'A conferir' ? 'Continua a conferir. Não conta como ausência.' : 'Presença marcada como ' + destino.toLowerCase() + '.');
    AF.desenhar(true);
  };

  AF.ACOES.adminFiltroCorrecoes = (el) => {
    AF.estado.adminCorFiltro = el.dataset.v || 'escaladas';
    AF.desenhar(true);
  };

  AF.ACOES.adminDevolverCorrecao = (el) => {
    if (bloqueado()) return;
    const motivo = motivoDe('correcaoMotivo');
    if (!motivo) return;
    const c = listaDe(D.correcoes).find((x) => x.id === el.dataset.id);
    if (!c) return;
    const antes = c.soAdmin || c.ajuda || c.encaminhado ? 'Com a administração' : 'Com o grupo';
    c.soAdmin = false; c.ajuda = false; c.encaminhado = false;
    c.responsavel = 'Grupo do formador';
    registrar('Devolveu a correção ' + c.id + ' ao grupo do formador', { antes, depois: 'Com o grupo', motivo });
    AF.aviso('Correção devolvida ao grupo no modo teste. O motivo ficou no histórico.');
    AF.desenhar(true);
  };

  AF.ACOES.adminSalvarModelo = (el) => {
    if (bloqueado()) return;
    const chave = el.dataset.chave;
    const m = (A().modelos || {})[chave];
    if (!m) { AF.aviso('Modelo não encontrado.'); return; }
    const motivo = motivoDe('modeloMotivo-' + chave);
    if (!motivo) return;
    const texto = (document.getElementById('modelo-' + chave).value || '');
    const linhas = texto.split('\n').map((l) => l.trim()).filter(Boolean);
    const perguntas = []; const ids = {};
    for (const l of linhas) {
      const partes = l.split('|').map((x) => x.trim());
      const id = (partes[0] || '').toLowerCase().replace(/[^a-z0-9_]/g, '');
      if (!id || !partes[1] || ids[id]) {
        AF.aviso('Cada linha precisa de identificador e título, sem repetir identificador. Ex.: trabalhado | O que foi trabalhado | Escreva o tema.');
        return;
      }
      ids[id] = 1;
      perguntas.push([id, partes[1], partes[2] || '']);
    }
    if (!perguntas.length) { AF.aviso('Escreva pelo menos uma pergunta.'); return; }
    const antes = modeloTexto(m);
    m.perguntas = perguntas;
    m.versao = Number(m.versao || 1) + 1;
    m.atualizado = agora();
    registrar('Atualizou o modelo de ' + m.nome, { antes, depois: texto, motivo });
    AF.aviso('Modelo salvo. Vale para os novos ' + (chave === 'encontro' ? 'encontros' : 'registros') + '; os já criados guardam o modelo antigo.');
    AF.desenhar(true);
  };

  AF.ACOES.adminReabrirEncontro = (el) => {
    if (bloqueado()) return;
    const e = AF.encontro(el.dataset.id);
    if (!e || !e.relatorio) { AF.aviso('Encontro não encontrado.'); return; }
    const motivo = motivoDe('reabrir-' + e.id);
    if (!motivo) return;
    const antes = e.relatorio.feito ? 'Fechado' : 'Aberto';
    e.relatorio.reaberto = { motivo, por: quem(), quando: agora() };
    e.relatorio.feito = false;
    registrar('Reabriu o relatório de ' + e.titulo + ' para correção', { antes, depois: 'Reaberto', motivo });
    AF.aviso('Relatório reaberto. O texto anterior foi mantido e a reabertura ficou no histórico.');
    AF.desenhar(true);
  };

  AF.ACOES.adminAbrirAno = () => {
    if (bloqueado()) return;
    const admin = A();
    const ano = Number((document.getElementById('anoAlvo').value || '').trim());
    if (!ano || ano <= Number(D.ano || 0)) { AF.aviso('Escolha um ano maior que ' + D.ano + '.'); return; }
    const copiar = COPIAR.map((c) => c[0]).filter((k) => { const el = document.getElementById('ano-' + k); return el && el.checked; });
    if (!copiar.length) { AF.aviso('Escolha pelo menos um item da estrutura.'); return; }
    const motivo = motivoDe('anoMotivo');
    if (!motivo) return;
    const antes = admin.abertura ? ('Abertura de ' + admin.abertura.ano) : 'Sem abertura preparada';
    admin.anoNovo = admin.anoNovo || {};
    admin.anoNovo.copiar = copiar;
    admin.abertura = { ano, copiado: copiar, em: agora(), por: quem(), motivo, status: 'preparado (teste)' };
    registrar('Preparou a abertura do ano ' + ano + ' copiando só a estrutura', { antes, depois: copiar.join(', '), motivo });
    AF.aviso('Abertura de ' + ano + ' preparada no modo teste. Nenhuma pessoa, presença ou certificado foi copiado.');
    AF.desenhar(true);
  };

  // Peças reaproveitadas por outras telas administrativas (ex.: materiais).
  AF.adminCasca = tela;
  AF.adminRegistrar = registrar;
  AF.adminBloqueado = bloqueado;
})(window.AF);
