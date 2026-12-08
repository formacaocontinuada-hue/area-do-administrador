/* Certificado complementar — só usa a API autenticada do Administrador. */
(function () {
  'use strict';
  let eventos = [], revisado = null, ocupado = false;
  const g = id => document.getElementById(id);
  const evento = g('compEvento'), pessoa = g('compPessoa'), motivo = g('compMotivo'), pres = g('compPresenca');
  const conferir = g('compConferir'), emitir = g('compEmitir');
  const msg = (t, tipo) => alerta('compMsg', t, tipo);
  function opcoes(select, placeholder, lista, id, rotulo) {
    select.replaceChildren(new Option(placeholder, ''));
    lista.forEach(x => select.add(new Option(rotulo(x), id(x))));
  }
  function botoes() {
    conferir.disabled = ocupado || !evento.value || !pessoa.value;
    emitir.disabled = ocupado || !revisado || !pres.checked || motivo.value.trim().length < 5;
  }
  function zerar() {
    revisado = null; pres.checked = false; motivo.value = '';
    g('compRevisao').hidden = true; botoes();
  }
  function pessoasVazias() {
    opcoes(pessoa, 'Selecione o servidor', [], () => '', () => '');
    pessoa.disabled = true; zerar();
  }
  async function chamarUma(fn, arg, espera, pronto) {
    if (ocupado) return;
    ocupado = true; botoes(); msg('');
    try { pronto(await chamar(fn, arg, espera)); }
    catch (e) {
      const m = msgErro(e);
      msg(/Ação desconhecida|Função não instalada/.test(m)
        ? 'A emissão complementar ainda não foi habilitada no Apps Script do Administrador.' : m, 'error');
    } finally { ocupado = false; botoes(); }
  }
  function abrir() {
    if (ocupado) return;
    pessoasVazias(); g('compDados').hidden = true; g('compEventoInfo').textContent = ''; g('compTermo').value = '';
    // Busca a lista ao abrir: não mantém dados de uma sessão anterior.
    chamarUma('ADM_complementoEventos', null, 'Buscando eventos já emitidos…', r => {
      eventos = r.eventos || [];
      opcoes(evento, 'Selecione o evento', eventos, x => x.aba, x => x.nome + ' · ' + x.data);
      g('compDados').hidden = !eventos.length;
      if (!eventos.length) msg('Nenhum evento já emitido com lista compatível foi encontrado.');
    });
  }
  evento.addEventListener('change', () => {
    const e = eventos.find(x => x.aba === evento.value);
    pessoasVazias(); g('compTermo').value = ''; msg('');
    g('compEventoInfo').textContent = e ? [e.titulo !== e.nome ? e.titulo : '', e.data, e.carga + ' h', e.local].filter(Boolean).join(' · ') : '';
  });
  pessoa.addEventListener('change', () => { zerar(); msg(''); });
  motivo.addEventListener('input', botoes); pres.addEventListener('change', botoes);
  g('compBuscar').addEventListener('submit', ev => {
    ev.preventDefault();
    if (ocupado) return;
    const aba = evento.value; const termo = g('compTermo').value.trim();
    if (!aba) { msg('Escolha o evento primeiro.', 'error'); return; }
    if (termo.split(/\s+/).filter(s => /\p{L}{2}/u.test(s)).length < 2) { msg('Digite pelo menos nome e sobrenome.', 'error'); return; }
    pessoasVazias();
    chamarUma('ADM_buscarBase', { termo }, 'Buscando no cadastro…', r => {
      if (aba !== evento.value) return;
      const achados = Array.isArray(r) ? r : (r.pessoas || []);
      const lista = achados.filter(p => /^ID:SRV-\d+$/.test(p.ref));
      opcoes(pessoa, 'Selecione o servidor', lista, x => x.ref, x => [x.nome, x.escolas, x.idSrv].filter(Boolean).join(' · '));
      pessoa.disabled = !lista.length;
      if (!lista.length) msg('Não achei servidor com ID para esse nome.');
      if (lista.length === 1) pessoa.value = lista[0].ref;
    });
  });
  conferir.addEventListener('click', () => {
    if (ocupado || !evento.value || !pessoa.value) return;
    zerar();
    const dados = { aba: evento.value, ref: pessoa.value };
    chamarUma('ADM_complementoConferir', dados, 'Conferindo cadastro e emissão…', r => {
      if (dados.aba !== evento.value || dados.ref !== pessoa.value) return;
      msg([r.mensagem, r.idCertificado].filter(Boolean).join(' '), r.podeEmitir ? '' : 'error');
      if (!r.podeEmitir) return;
      revisado = dados;
      g('compResumo').textContent = [r.pessoa, r.unidade, r.evento.nome, r.evento.data, r.evento.carga + ' h'].filter(Boolean).join(' · ');
      g('compRevisao').hidden = false;
    });
  });
  emitir.addEventListener('click', () => {
    if (ocupado || !revisado || !pres.checked || motivo.value.trim().length < 5) return;
    if (!window.confirm('Emitir um certificado oficial somente para esta pessoa?')) return;
    const dados = Object.assign({}, revisado, { motivo: motivo.value.trim(), presencaConfirmada: true });
    chamarUma('ADM_complementoEmitir', dados, 'Gerando um certificado…', r => {
      zerar();
      msg([r.mensagem || (r.ok ? 'Certificado emitido.' : 'O certificado não foi emitido.'), r.idCertificado].filter(Boolean).join(' '), r.ok ? '' : 'error');
    });
  });
  g('compAbrir').addEventListener('click', abrir);
})();
