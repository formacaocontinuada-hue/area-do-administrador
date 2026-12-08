/*
  ÁREA DO ADMINISTRADOR — o "motor": rotas, menu ☰, cliques.
  Mesmo padrão da Área do Formador: as telas ficam em telas-*.js e se registram em AF.TELAS.
  Toda tela tem o caminho "Início › ..." e o botão Voltar (ida e volta).
*/
(function (AF) {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const { esc, iniciais, D } = AF;

  // Acesso do aparelho (código do e-mail, vale 30 dias) e quem está usando
  AF.acesso = AF.ler('adm-acesso');
  if (AF.acesso && !(AF.acesso.ate > Date.now())) { AF.acesso = null; AF.gravar('adm-acesso', null); }
  AF.pessoaAdm = AF.acesso ? AF.ler('adm-pessoa') : null;
  if (AF.pessoaAdm && !(D.administradores || []).some((a) => a.id === AF.pessoaAdm.id)) AF.pessoaAdm = null;

  // Privacidade e Acessibilidade ficam só no rodapé (não no menu)
  const LINKS_RODAPE = '<nav aria-label="Rodapé"><a href="' + AF.CENTRAL + 'politica-privacidade.html">Política de Privacidade</a><a href="' + AF.CENTRAL + 'acessibilidade.html">Acessibilidade</a></nav>';
  const RODAPE = '<footer class="site-footer"><strong>Portal SEMEC</strong><span>Secretaria Municipal de Educação de Tangará da Serra</span>' + LINKS_RODAPE + '</footer>';
  const RODAPE_ENTRADA = '<footer class="site-footer af-rodape-entrada"><span>Portal SEMEC — Secretaria Municipal de Educação de Tangará da Serra</span>' + LINKS_RODAPE + '</footer>';

  function rota() {
    const partes = (location.hash || '#/inicio').replace(/^#\/?/, '').split('/').filter(Boolean);
    if (!AF.acesso || !AF.pessoaAdm) return { tela: 'entrada', partes: [] };
    const nome = partes[0] || 'inicio';
    return AF.TELAS[nome] && nome !== 'entrada' ? { tela: nome, partes } : { tela: 'inicio', partes: ['inicio'] };
  }

  AF.desenhar = function (manterLugar) {
    const r = rota();
    let t;
    try { t = AF.TELAS[r.tela](r.partes); } catch (e) {
      console.error(e);
      t = { titulo: 'Ops', caminho: [['Ops']], html: AF.guia('erro', 'Algo deu errado nesta tela. <a href="#/inicio">Voltar para o Início</a>.') };
    }
    const entrada = !!t.entrada;
    document.body.classList.toggle('auth-page', entrada);
    $('topo').hidden = entrada;
    $('conteudo').className = entrada ? 'auth-main' : 'main';
    if (entrada) {
      $('tela').className = ''; $('tela').innerHTML = t.html + RODAPE_ENTRADA;
    } else {
      $('tela').className = 'content';
      const caminho = '<nav class="af-caminho" aria-label="Você está em">' +
        (r.tela !== 'inicio' ? '<a class="af-voltar" href="#" data-acao="voltar">‹ Voltar</a>' : '') +
        '<a href="#/inicio">Início</a>' + (t.caminho || []).map((c) => ' › ' + (c[1] ? '<a href="' + c[1] + '">' + esc(c[0]) + '</a>' : '<span>' + esc(c[0]) + '</span>')).join('') + '</nav>';
      $('tela').innerHTML = caminho + t.html + RODAPE;
      $('tituloTela').textContent = t.titulo;
      $('quemIni').textContent = iniciais(AF.pessoaAdm.nome);
      $('quemNome').textContent = AF.pessoaAdm.nome;
      document.querySelectorAll('#menu-lateral [data-lugar]').forEach((a) => {
        if (a.dataset.lugar === (t.lugar || r.tela)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
      });
    }
    document.title = t.titulo + ' | Área do Administrador';
    if (t.depois) t.depois();
    if (!manterLugar) { window.scrollTo(0, 0); $('conteudo').focus({ preventScroll: true }); }
  };

  /* Menu ☰ (mesmo comportamento do Portal) */
  const menu = $('menu-lateral');
  const botaoMenu = document.querySelector('.menu-toggle');
  const fundo = document.querySelector('.backdrop');
  function abrirMenu() {
    menu.classList.add('is-open'); menu.removeAttribute('inert'); fundo.hidden = false;
    document.body.classList.add('menu-open'); botaoMenu.setAttribute('aria-expanded', 'true');
    const primeiro = menu.querySelector('a, button'); if (primeiro) primeiro.focus();
  }
  function fecharMenu(devolverFoco) {
    if (!menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open'); menu.setAttribute('inert', ''); fundo.hidden = true;
    document.body.classList.remove('menu-open'); botaoMenu.setAttribute('aria-expanded', 'false');
    if (devolverFoco) botaoMenu.focus();
  }
  botaoMenu.addEventListener('click', abrirMenu);
  document.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', () => fecharMenu(true)));
  document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape') fecharMenu(true); });
  menu.addEventListener('click', (ev) => { if (ev.target.closest('a, button')) fecharMenu(false); });
  $('marcaMenu').src = AF.PORTAL + 'assets/marca/emblema-portal-semec.webp';
  $('linkPortal').href = AF.PORTAL + 'index.html';
  $('linkFormador').href = AF.FORMADOR;
  $('linkEscola').href = AF.ESCOLA;
  $('linkQuadro').href = AF.QUADRO;
  $('linkCentral').href = AF.CENTRAL;

  /* Ações gerais */
  AF.ACOES.voltar = () => { if (history.length > 1) history.back(); else location.hash = '#/inicio'; };
  AF.ACOES.trocar = () => { AF.gravar('adm-pessoa', null); AF.pessoaAdm = null; location.hash = '#/inicio'; AF.desenhar(); };

  document.addEventListener('click', (ev) => {
    const el = ev.target.closest('[data-acao]');
    if (!el) return;
    const fn = AF.ACOES[el.dataset.acao];
    if (!fn) return;
    ev.preventDefault();
    fn(el, ev);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.dataset.filtra) {
      const termo = el.value.trim().toLowerCase();
      document.querySelectorAll('#' + el.dataset.filtra + ' [data-busca]').forEach((x) => { x.hidden = termo && !x.dataset.busca.includes(termo); });
    }
  });
  document.addEventListener('change', (ev) => {
    const fn = ev.target.dataset && AF.MUDANCAS[ev.target.dataset.muda];
    if (fn) fn(ev.target);
  });
  window.addEventListener('hashchange', () => AF.desenhar());

  AF.desenhar();
})(window.AF);
