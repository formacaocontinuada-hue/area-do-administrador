/* Entrada da Área do Administrador — igual às outras áreas:
   1) pede o código  2) o código chega no e-mail institucional da administração do Portal
   3) "Quem está usando?". O aparelho fica lembrado por 30 dias. Não depende da conta do Chrome. */
(function (AF) {
  'use strict';
  const { D, esc, iniciais, mascote, PORTAL } = AF;
  const DIAS_LEMBRAR = 30;

  // Sem endereço do Apps Script = modo teste (dados inventados de js/exemplo.js)
  AF.modoTeste = !(window.AF_CONFIG && window.AF_CONFIG.API);
  // As outras áreas ficam nas pastas ao lado, no mesmo GitHub Pages
  const AO_LADO = location.hostname.endsWith('github.io') ? '../' : 'https://formacaocontinuada-hue.github.io/';
  AF.FORMADOR = AO_LADO + 'area-do-formador/';
  AF.ESCOLA = AO_LADO + 'area-da-escola/';
  AF.QUADRO = AO_LADO + 'quadro-de-servidores/';
  AF.CENTRAL = AO_LADO + 'central-certificados-semec/';

  AF.estado.entrada = { passo: 'pedir' };
  function casca(fig, kicker, titulo, corpo) {
    return '<div class="auth-shell"><section class="auth-intro"><span class="auth-brand"><img src="' + PORTAL + 'assets/marca/brasao-tangara.webp" alt="Brasão de Tangará da Serra">' +
      '<span><strong>Prefeitura Municipal de Tangará da Serra</strong><small>SEMEC — Secretaria Municipal de Educação</small></span></span>' +
      '<p class="auth-kicker">Portal SEMEC</p><h2>Área do Administrador</h2></section>' +
      '<section class="auth-card" aria-labelledby="entrada-titulo"><img class="auth-mascot" src="' + mascote(fig) + '" alt="">' +
      '<p class="auth-kicker">' + esc(kicker) + '</p><h1 id="entrada-titulo">' + titulo + '</h1>' + corpo + '</section></div>';
  }

  AF.TELAS.entrada = () => {
    if (AF.acesso) {
      return { entrada: true, titulo: 'Quem está usando?', html: casca('boas-vindas', 'Administração', 'Quem está usando?',
        '<p>Toque no seu nome. Este aparelho vai lembrar de você.</p>' +
        '<div class="af-nomes">' + (D.administradores || []).map((a) => '<button type="button" data-acao="entrar" data-id="' + esc(a.id) + '"><span class="af-ini">' + esc(iniciais(a.nome)) + '</span>' + esc(a.nome) + '</button>').join('') + '</div>' +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="sairAparelho">Sair deste aparelho</button></p>') };
    }
    if (AF.estado.entrada.passo === 'codigo') {
      return { entrada: true, titulo: 'Código de acesso', html: casca('comunicado', 'Administração', 'Digite o código',
        '<p>Mandei um <b>código de 6 números</b> para o <b>e-mail institucional da administração do Portal</b>.</p>' +
        '<label class="field af-codigo-campo"><span>Código</span><input id="eCodigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></label>' +
        '<button class="auth-submit" type="button" data-acao="conferirCodigo">Entrar</button>' +
        '<p class="af-quando">Não chegou? Olhe também a caixa de spam. <button class="af-link" type="button" data-acao="reenviarCodigo">Mandar de novo</button></p>' +
        (AF.modoTeste ? '<p class="af-teste">No teste, o código é <b>123456</b>.</p>' : '') +
        '<p class="af-entrada-rodape"><button class="af-link" type="button" data-acao="voltarPedir">‹ Voltar</button></p>') };
    }
    return { entrada: true, titulo: 'Entrada', html: casca('login', 'Bem-vinda!', 'Entrar na Área do Administrador',
      '<p>Esta área acompanha <b>toda a rede</b>: ilhas, equipes, presenças, correções e certificados.</p>' +
      '<p>Para entrar, vamos mandar um código para o <b>e-mail institucional da administração do Portal</b>.</p>' +
      '<button class="auth-submit" type="button" data-acao="pedirCodigo">Mandar o código</button>' +
      '<p class="af-entrada-rodape"><a class="af-link" href="' + PORTAL + 'index.html">‹ Página inicial do Portal</a></p>') };
  };

  AF.ACOES.pedirCodigo = () => { AF.estado.entrada = { passo: 'codigo' }; AF.desenhar(); setTimeout(() => { const c = document.getElementById('eCodigo'); if (c) c.focus(); }, 50); };
  AF.ACOES.voltarPedir = () => { AF.estado.entrada = { passo: 'pedir' }; AF.desenhar(); };
  AF.ACOES.reenviarCodigo = () => AF.aviso(AF.modoTeste ? 'Mandei um código novo. No teste, continua 123456.' : 'Mandei um código novo.');
  AF.ACOES.conferirCodigo = () => {
    const v = document.getElementById('eCodigo').value.replace(/\D/g, '');
    if (v.length !== 6) { AF.aviso('O código tem 6 números.'); return; }
    if (!AF.modoTeste) { AF.aviso('A entrada com código ainda não está ligada à planilha.'); return; }
    if (v !== '123456') { AF.aviso('Código errado. Confira no e-mail e tente de novo.'); return; }
    AF.acesso = { ate: Date.now() + DIAS_LEMBRAR * 864e5 };
    AF.gravar('adm-acesso', AF.acesso);
    AF.estado.entrada = { passo: 'pedir' }; AF.desenhar();
  };
  AF.ACOES.entrar = (el) => {
    const p = (D.administradores || []).find((a) => a.id === el.dataset.id);
    if (!p) return;
    AF.pessoaAdm = { id: p.id, nome: p.nome }; AF.gravar('adm-pessoa', AF.pessoaAdm);
    location.hash = '#/inicio'; AF.desenhar();
  };
  AF.ACOES.sairAparelho = () => { AF.gravar('adm-acesso', null); AF.gravar('adm-pessoa', null); AF.acesso = null; AF.pessoaAdm = null; location.hash = '#/inicio'; AF.desenhar(); };
})(window.AF);
