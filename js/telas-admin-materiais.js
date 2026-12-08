/*
  MATERIAIS — pedidos de toda a rede, comparativo por ilha e escola,
  decisão (aprovar/rejeitar) e registro do que foi entregue, com quantidade e dia.

  - No modo teste, mexe só nos dados de exemplo e no histórico local.
  - Em produção, cada ação precisa do endpoint do Apps Script. Enquanto ele não
    existir, a ação fica bloqueada e a tela não substitui a conferência do servidor.
  - O comparativo conta itens de material (linhas do pedido), não soma unidades
    diferentes. A quantidade e o dia de cada item aparecem na ficha do pedido.
*/
(function (AF) {
  'use strict';
  const { D, esc, guia, painel, pill, botao, acoes, campo, lista } = AF;

  const listaDe = (x) => (Array.isArray(x) ? x : []);
  AF.estado.matFiltro = AF.estado.matFiltro || { status: 'todos', ilha: '', escola: '' };
  const num = (n) => Number(n || 0).toLocaleString('pt-BR');
  const quem = () => (AF.pessoaAdm && AF.pessoaAdm.nome) || 'Administrador (teste)';

  const nomeIlha = (id) => {
    const i = listaDe(D.ilhas).find((x) => x.id === id) || listaDe(D.admin && D.admin.ilhas).find((x) => x.id === id);
    return i ? i.nome : (id || 'Sem ilha');
  };
  const porId = (id) => listaDe(D.pedidosMaterial).find((m) => m.id === id);
  const statusKey = (m) => m.status || (m.numero ? 'aprovado' : 'pendente');

  const ROTULO = {
    pendente: ['pill-waiting', 'Aguardando análise'],
    aprovado: ['pill-info', 'Aprovado'],
    parcial: ['pill-waiting', 'Entregue em parte'],
    entregue: ['pill-ok', 'Entregue'],
    rejeitado: ['pill-danger', 'Rejeitado']
  };
  const pillStatus = (m) => { const s = ROTULO[statusKey(m)] || ROTULO.pendente; return pill(s[0], s[1]); };

  const FILTROS = [
    ['todos', 'Todos'], ['pendente', 'Aguardando'], ['aprovado', 'Aprovados'],
    ['parcial', 'Em entrega'], ['entregue', 'Entregues'], ['rejeitado', 'Rejeitados']
  ];
  const ESTADOS = [
    ['entregue', 'Entregue', 'ent'],
    ['andamento', 'Em andamento', 'and'],
    ['aguardando', 'Aguardando', 'agu'],
    ['rejeitado', 'Rejeitado', 'rej']
  ];

  const totais = (m) => {
    const itens = listaDe(m.itens);
    const qtd = itens.reduce((s, i) => s + (Number(i.qtd) || 0), 0);
    const entregue = itens.reduce((s, i) => s + (Number(i.entregue) || 0), 0);
    const linhasEntregues = itens.filter((i) => Number(i.qtd) > 0 && Number(i.entregue) >= Number(i.qtd)).length;
    return { itens: itens.length, qtd, entregue, linhasEntregues };
  };

  const estadoLinha = (m, it) => {
    const st = statusKey(m);
    if (st === 'rejeitado') return 'rejeitado';
    if (st === 'pendente') return 'aguardando';
    const q = Number(it.qtd) || 0;
    const e = Number(it.entregue) || 0;
    return (q > 0 && e >= q) ? 'entregue' : 'andamento';
  };

  const resumoEntrega = (m) => listaDe(m.itens).map((it) =>
    it.nome + ': ' + (Number(it.entregue) || 0) + '/' + (Number(it.qtd) || 0) +
    (it.dataEntrega ? ' em ' + AF.dataBR(it.dataEntrega) : '')).join(' · ');

  function agregar(chave) {
    const mapa = new Map();
    listaDe(D.pedidosMaterial).forEach((m) => {
      const nome = chave === 'ilha' ? nomeIlha(m.ilha) : (m.escola || 'Sem escola informada');
      let g = mapa.get(nome);
      if (!g) { g = { nome, pedidos: 0, itens: 0, entregue: 0, andamento: 0, aguardando: 0, rejeitado: 0 }; mapa.set(nome, g); }
      g.pedidos++;
      const itens = listaDe(m.itens);
      if (!itens.length) {
        g.itens++;
        if (statusKey(m) === 'rejeitado') g.rejeitado++;
        else if (statusKey(m) === 'pendente') g.aguardando++;
        else g.andamento++;
      } else {
        itens.forEach((it) => { g.itens++; g[estadoLinha(m, it)]++; });
      }
    });
    return [...mapa.values()].sort((a, b) => b.itens - a.itens || a.nome.localeCompare(b.nome));
  }

  function grafico(titulo, grupos) {
    const legenda = '<div class="af-mat-legenda">' + ESTADOS.map((e) => '<span><i class="' + e[2] + '"></i>' + e[1] + '</span>').join('') + '</div>';
    if (!grupos.length) {
      return '<article class="af-mat-grafico"><div class="af-mat-grafico-cab"><h3>' + esc(titulo) + '</h3><span>Itens de material</span></div>' +
        legenda + '<p class="af-quando">Nenhum pedido para comparar.</p></article>';
    }
    const barras = grupos.map((g) => {
      const pct = (n) => (g.itens ? Math.round(100 * n / g.itens) : 0);
      const seg = ESTADOS.map((e) => {
        const n = g[e[0]];
        return n ? '<span class="af-mat-seg ' + e[2] + '" style="width:' + pct(n) + '%" title="' + esc(e[1] + ': ' + n) + '"></span>' : '';
      }).join('');
      const rotulo = g.nome + ': ' + g.entregue + ' entregues, ' + g.andamento + ' em andamento, ' + g.aguardando + ' aguardando, ' + g.rejeitado + ' rejeitados.';
      return '<li><div class="af-mat-barra-topo"><b>' + esc(g.nome) + '</b><span>' + num(g.pedidos) + ' pedido(s) · ' + num(g.itens) + ' item(ns)</span></div>' +
        '<div class="af-mat-barra" role="img" aria-label="' + esc(rotulo) + '">' + (seg || '<span class="af-mat-seg vazio" style="width:100%"></span>') + '</div>' +
        '<div class="af-mat-barra-numeros"><span>' + num(g.entregue) + ' entregues</span><span>' + num(g.andamento) + ' em andamento</span>' +
          '<span>' + num(g.aguardando) + ' aguardando</span><span>' + num(g.rejeitado) + ' rejeitados</span></div></li>';
    }).join('');
    return '<article class="af-mat-grafico"><div class="af-mat-grafico-cab"><h3>' + esc(titulo) + '</h3><span>Itens de material</span></div>' +
      legenda + '<ul class="af-mat-barras">' + barras + '</ul></article>';
  }

  function tabelaItens(m) {
    const itens = listaDe(m.itens);
    if (!itens.length) return '<p class="af-quando">Este pedido não veio com itens detalhados; por isso a entrega não pode ser marcada por item.</p>';
    const editavel = ['aprovado', 'parcial', 'entregue'].indexOf(statusKey(m)) >= 0;
    const linhas = itens.map((it, i) => {
      const q = Number(it.qtd) || 0;
      const e = Number(it.entregue) || 0;
      const pedido = esc(String(q) + ' ' + (it.unidade || 'unidades'));
      let entregue;
      let dia;
      if (editavel) {
        entregue = '<span class="af-mat-entregue"><input type="checkbox" id="ck-' + esc(m.id) + '-' + i + '"' + (e > 0 ? ' checked' : '') +
          ' aria-label="Marcar entrega de ' + esc(it.nome) + '"><input type="number" id="qtd-' + esc(m.id) + '-' + i + '" min="0" max="' + q +
          '" step="1" inputmode="numeric" value="' + (e || '') + '" aria-label="Quantidade entregue de ' + esc(it.nome) + '"><span>' + esc(it.unidade || 'unidades') + '</span></span>';
        dia = '<input type="date" id="dia-' + esc(m.id) + '-' + i + '" value="' + esc(it.dataEntrega || '') + '" aria-label="Dia da entrega de ' + esc(it.nome) + '">';
      } else {
        entregue = e > 0 ? esc(String(e) + ' ' + (it.unidade || 'unidades')) : '—';
        dia = it.dataEntrega ? esc(AF.dataBR(it.dataEntrega)) : '—';
      }
      return '<tr><td>' + esc(it.nome) + '</td><td>' + pedido + '</td><td>' + entregue + '</td><td>' + dia + '</td></tr>';
    }).join('');
    return '<div class="af-mat-tabela-rolagem"><table class="af-mat-tabela"><thead><tr><th>Item</th><th>Pedido</th><th>Entregue</th><th>Dia</th></tr></thead><tbody>' + linhas + '</tbody></table></div>';
  }

  function cartao(m) {
    const st = statusKey(m);
    const t = totais(m);
    const linhas = [
      ['Pedido', m.id + (m.numero ? ' · ' + m.numero : '')],
      ['Pediu', m.por],
      ['Ilha', nomeIlha(m.ilha)],
      ['Escola ou local', m.escola || 'Não informado'],
      ['Pedido em', m.data],
      ['Precisa até', m.precisa ? AF.dataBR(m.precisa) : '—']
    ];
    let decisao = '';
    if (st === 'pendente') {
      decisao = '<label class="field"><span>Motivo (obrigatório para rejeitar)</span><input id="motivoMat-' + esc(m.id) + '" type="text" maxlength="140" placeholder="Ex.: o material é bem permanente e segue outro processo"></label>' +
        acoes(botao('adminAprovarMaterial', 'Aprovar pedido', 'button-primary', ' data-id="' + esc(m.id) + '"'),
          botao('adminRejeitarMaterial', 'Rejeitar', 'button-ghost', ' data-id="' + esc(m.id) + '"'));
    } else if (st === 'rejeitado') {
      decisao = '<p><b>Motivo da rejeição:</b> ' + esc(m.motivoRejeicao || '—') + '</p>' +
        '<label class="field"><span>Motivo para voltar à análise</span><input id="reabrirMat-' + esc(m.id) + '" type="text" maxlength="140" placeholder="Ex.: o material foi reclassificado"></label>' +
        acoes(botao('adminReabrirMaterial', 'Voltar para análise', 'button-ghost', ' data-id="' + esc(m.id) + '"'));
    } else {
      decisao = '<p class="af-admin-meta">Marque o que chegou, a quantidade e o dia. A quantidade não pode passar do pedido; o que ficar desmarcado conta como não entregue.</p>' +
        '<label class="field"><span>Observação da entrega (opcional)</span><input id="obsMat-' + esc(m.id) + '" type="text" maxlength="140" placeholder="Ex.: entregue na secretaria da escola"></label>' +
        acoes(botao('adminSalvarEntrega', 'Salvar entrega', 'button-primary', ' data-id="' + esc(m.id) + '"'),
          botao('adminEntregarTudo', 'Completar o que falta', 'button-ghost', ' data-id="' + esc(m.id) + '"'));
    }
    return '<article class="af-admin-item af-mat-pedido">' +
      '<div class="af-admin-item-topo"><div><h3>' + esc(m.para) + '</h3>' +
        '<p class="af-admin-meta">' + esc(m.id) + ' · ' + esc(m.por) + ' · ' + esc(m.escola || 'Escola não informada') + '</p></div>' +
        '<div class="af-mat-pills">' + pillStatus(m) + (t.itens ? pill('pill-muted', t.linhasEntregues + ' de ' + t.itens + ' itens entregues') : '') + '</div></div>' +
      '<dl class="data-list">' + linhas.map((r) => '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd></div>').join('') + '</dl>' +
      tabelaItens(m) +
      decisao +
      (m.decididoPor ? '<p class="af-admin-meta">Decidido por ' + esc(m.decididoPor) + ' em ' + esc(m.decididoEm || '—') + '.</p>' : '') +
      (m.ultimaEntrega ? '<p class="af-admin-meta">Última entrega registrada por ' + esc(m.ultimaEntrega.por) + ' em ' + esc(m.ultimaEntrega.em) + '.</p>' : '') +
      '</article>';
  }

  AF.adminTelaMateriais = () => {
    const P = listaDe(D.pedidosMaterial);
    const F = AF.estado.matFiltro || (AF.estado.matFiltro = { status: 'todos', ilha: '', escola: '' });
    const ilhas = Array.from(new Set(P.map((m) => nomeIlha(m.ilha)))).sort();
    const escolas = Array.from(new Set(P.map((m) => m.escola || 'Sem escola informada'))).sort();
    const filtrados = P.filter((m) => (F.status === 'todos' || statusKey(m) === F.status) &&
      (!F.ilha || nomeIlha(m.ilha) === F.ilha) &&
      (!F.escola || (m.escola || 'Sem escola informada') === F.escola));
    const totalItens = P.reduce((s, m) => s + totais(m).itens, 0);
    const totalEntregues = P.reduce((s, m) => s + totais(m).linhasEntregues, 0);
    const pendentes = P.filter((m) => statusKey(m) === 'pendente').length;
    const rejeitados = P.filter((m) => statusKey(m) === 'rejeitado').length;
    const numero = (rotulo, valor, alerta) => '<div class="af-admin-numero' + (alerta ? ' alerta' : '') + '"><b>' + esc(String(valor)) + '</b><span>' + esc(rotulo) + '</span></div>';
    const chip = (v, txt) => '<button class="af-chip" type="button" data-acao="adminFiltroMateriais" data-v="' + v + '" aria-pressed="' + (F.status === v) + '">' + txt + '</button>';
    const select = (chave, rotulo, valores) => '<label class="field"><span>' + esc(rotulo) + '</span><select data-muda="' + chave + '"><option value="">Todas</option>' +
      valores.map((v) => '<option value="' + esc(v) + '"' + (F[chave === 'matIlha' ? 'ilha' : 'escola'] === v ? ' selected' : '') + '>' + esc(v) + '</option>').join('') + '</select></label>';
    return AF.adminCasca('materiais',
      guia('documentos', 'Aqui a logística vê os pedidos de material de <b>toda a rede</b>, compara ilhas e escolas e registra o que foi entregue. Aprovar não é entregar: a entrega é marcada item por item, com quantidade e dia.') +
      '<div class="af-admin-numeros">' +
        numero('Pedidos', P.length) +
        numero('Itens pedidos', totalItens) +
        numero('Itens entregues', totalEntregues) +
        numero('Aguardando análise', pendentes, pendentes > 0) +
      '</div>' +
      '<div class="af-mat-graficos">' + grafico('Por ilha', agregar('ilha')) + grafico('Por escola', agregar('escola')) + '</div>' +
      painel('Pedidos', 'Fila de pedidos',
        '<div class="af-chips">' + FILTROS.map((f) => chip(f[0], f[1])).join('') + '</div>' +
        '<div class="af-mat-filtros">' + select('matIlha', 'Ilha', ilhas) + select('matEscola', 'Escola', escolas) + '</div>' +
        (filtrados.length ? '<div class="af-admin-card-grid">' + filtrados.map(cartao).join('') + '</div>' : guia('sem-resultados', 'Nenhum pedido com esses filtros.')),
        filtrados.length + ' de ' + P.length)
    );
  };

  AF.ACOES.adminFiltroMateriais = (el) => {
    AF.estado.matFiltro.status = el.dataset.v || 'todos';
    AF.desenhar(true);
  };

  AF.MUDANCAS.matIlha = (el) => { AF.estado.matFiltro.ilha = el.value; AF.desenhar(true); };
  AF.MUDANCAS.matEscola = (el) => { AF.estado.matFiltro.escola = el.value; AF.desenhar(true); };

  AF.ACOES.adminAprovarMaterial = (el) => {
    if (AF.adminBloqueado()) return;
    const m = porId(el.dataset.id);
    if (!m) return;
    if (statusKey(m) !== 'pendente') { AF.aviso('Este pedido já foi decidido.'); return; }
    m.status = 'aprovado';
    m.situacao = 'Aprovado';
    m.decididoPor = quem();
    m.decididoEm = AF.dataBR(AF.hoje()) + ' ' + AF.agora();
    AF.adminRegistrar('Aprovou o pedido de material ' + m.id + ' — ' + m.para, { antes: 'Aguardando análise', depois: 'Aprovado', motivo: 'Análise da logística' });
    AF.aviso('Pedido aprovado. Agora marque o que for entregue.');
    AF.desenhar(true);
  };

  AF.ACOES.adminRejeitarMaterial = (el) => {
    if (AF.adminBloqueado()) return;
    const m = porId(el.dataset.id);
    if (!m) return;
    const campoMotivo = document.getElementById('motivoMat-' + m.id);
    const motivo = ((campoMotivo && campoMotivo.value) || '').trim();
    if (!motivo) { AF.aviso('Escreva o motivo da rejeição. Ele fica no histórico.'); if (campoMotivo) campoMotivo.focus(); return; }
    m.status = 'rejeitado';
    m.situacao = 'Rejeitado';
    m.motivoRejeicao = motivo;
    m.decididoPor = quem();
    m.decididoEm = AF.dataBR(AF.hoje()) + ' ' + AF.agora();
    AF.adminRegistrar('Rejeitou o pedido de material ' + m.id + ' — ' + m.para, { antes: 'Aguardando análise', depois: 'Rejeitado', motivo });
    AF.aviso('Pedido rejeitado. O motivo ficou no histórico.');
    AF.desenhar(true);
  };

  AF.ACOES.adminReabrirMaterial = (el) => {
    if (AF.adminBloqueado()) return;
    const m = porId(el.dataset.id);
    if (!m) return;
    const campoMotivo = document.getElementById('reabrirMat-' + m.id);
    const motivo = ((campoMotivo && campoMotivo.value) || '').trim();
    if (!motivo) { AF.aviso('Escreva o motivo para voltar à análise.'); if (campoMotivo) campoMotivo.focus(); return; }
    const antes = m.motivoRejeicao || 'Rejeitado';
    m.status = 'pendente';
    m.situacao = 'Aguardando análise';
    m.motivoRejeicao = '';
    AF.adminRegistrar('Voltou o pedido de material ' + m.id + ' para análise', { antes, depois: 'Aguardando análise', motivo });
    AF.aviso('Pedido voltou para a análise.');
    AF.desenhar(true);
  };

  AF.ACOES.adminSalvarEntrega = (el) => {
    if (AF.adminBloqueado()) return;
    const m = porId(el.dataset.id);
    if (!m) return;
    const itens = listaDe(m.itens);
    if (!itens.length) { AF.aviso('Este pedido não tem itens detalhados.'); return; }
    const novos = [];
    for (let i = 0; i < itens.length; i++) {
      const it = itens[i];
      const ck = document.getElementById('ck-' + m.id + '-' + i);
      const q = document.getElementById('qtd-' + m.id + '-' + i);
      const d = document.getElementById('dia-' + m.id + '-' + i);
      if (!ck || !ck.checked) { novos.push({ entregue: 0, dataEntrega: '' }); continue; }
      const qtd = Number(q && q.value);
      const pedida = Number(it.qtd) || 0;
      if (!(qtd > 0)) { AF.aviso('Diga a quantidade entregue de "' + it.nome + '".'); return; }
      if (qtd > pedida) { AF.aviso('A quantidade de "' + it.nome + '" não pode passar de ' + pedida + ' ' + (it.unidade || '') + '.'); return; }
      if (!d || !d.value) { AF.aviso('Escolha o dia da entrega de "' + it.nome + '".'); return; }
      novos.push({ entregue: qtd, dataEntrega: d.value });
    }
    const antes = resumoEntrega(m);
    itens.forEach((it, i) => { it.entregue = novos[i].entregue; it.dataEntrega = novos[i].dataEntrega; });
    const completos = itens.filter((it) => Number(it.qtd) > 0 && Number(it.entregue) >= Number(it.qtd)).length;
    if (completos === itens.length) { m.status = 'entregue'; m.situacao = 'Entregue'; }
    else if (itens.some((it) => Number(it.entregue) > 0)) { m.status = 'parcial'; m.situacao = 'Entregue em parte'; }
    else { m.status = 'aprovado'; m.situacao = 'Aprovado'; }
    m.ultimaEntrega = { por: quem(), em: AF.dataBR(AF.hoje()) + ' ' + AF.agora() };
    const obs = (document.getElementById('obsMat-' + m.id) || {}).value || 'Conferência de entrega';
    AF.adminRegistrar('Registrou a entrega do pedido de material ' + m.id + ' — ' + m.para, { antes, depois: resumoEntrega(m), motivo: obs });
    AF.aviso('Entrega registrada: ' + completos + ' de ' + itens.length + ' itens completos.');
    AF.desenhar(true);
  };

  AF.ACOES.adminEntregarTudo = (el) => {
    if (AF.adminBloqueado()) return;
    const m = porId(el.dataset.id);
    if (!m) return;
    const itens = listaDe(m.itens);
    const faltam = itens.filter((it) => (Number(it.entregue) || 0) < (Number(it.qtd) || 0));
    if (!faltam.length) { AF.aviso('Todos os itens já estão entregues. Se precisar corrigir, use a quantidade e o dia.'); return; }
    const antes = resumoEntrega(m);
    faltam.forEach((it) => { it.entregue = Number(it.qtd) || 0; it.dataEntrega = AF.hoje(); });
    m.status = 'entregue';
    m.situacao = 'Entregue';
    m.ultimaEntrega = { por: quem(), em: AF.dataBR(AF.hoje()) + ' ' + AF.agora() };
    AF.adminRegistrar('Completou a entrega do pedido de material ' + m.id + ' — ' + m.para, { antes, depois: resumoEntrega(m), motivo: 'Entrega total registrada' });
    AF.aviso('Itens que faltavam marcados como entregues hoje. Confira a quantidade e o dia.');
    AF.desenhar(true);
  };
})(window.AF);
