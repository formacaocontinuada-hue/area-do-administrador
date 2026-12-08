/* Certificado complementar — só usa a API autenticada do Administrador. */
(function () {
  'use strict';
  let eventos = [], revisado = null, ocupado = false;
  const g = id => document.getElementById(id);
  const evento = g('compEvento'), pessoa = g('compPessoa'), motivo = g('compMotivo'), pres = g('compPresenca');
  const conferir = g('compConferir'), emitir = g('compEmitir');
  const msg = (t, tipo) => alerta('compMsg', t, tipo);
  const campos = document.createElement('fieldset');
  campos.hidden = true;
  campos.style.marginBlock = '0.75rem';
  g('compResumo').after(campos);
  let programa = null;
  const dadosPrograma = document.createElement('fieldset');
  dadosPrograma.hidden = true;
  dadosPrograma.style.marginBlock = '0.75rem';
  campos.after(dadosPrograma);
  let turmaManual, fonteManual, horasManual, totalManual, atividadesManual;
  function mostrarPrograma(p) {
    programa = p || null;
    dadosPrograma.replaceChildren();
    dadosPrograma.hidden = !programa;
    if (!programa) return;
    const legend = document.createElement('legend');
    legend.textContent = 'Incluir com presença comprovada';
    dadosPrograma.append(legend);
    function campo(texto, controle) {
      const label = document.createElement('label');
      label.style.display = 'block';
      label.style.marginBlock = '0.6rem';
      label.textContent = texto + ' ';
      label.append(controle);
      dadosPrograma.append(label);
    }
    turmaManual = document.createElement('select');
    opcoes(turmaManual, 'Selecione', programa.turmas, x=>x, x=>x);
    if (programa.turmas.length === 1) turmaManual.value = programa.turmas[0];
    campo(programa.tipo === 'PROLEEI' ? 'Turma' : 'Grupo da formação', turmaManual);
    fonteManual = document.createElement('input');
    fonteManual.type = 'text'; fonteManual.maxLength = 170;
    fonteManual.placeholder = 'Ex.: lista do módulo 2, folha 3';
    campo('Referência da presença oficial (sem CPF)', fonteManual);
    if (programa.tipo === 'ALFABETIZA') {
      horasManual = document.createElement('input');
      horasManual.type = 'text'; horasManual.inputMode = 'decimal'; horasManual.maxLength = 7;
      horasManual.placeholder = 'Ex.: 24';
      campo('Carga horária comprovada (até ' + programa.max + ' h)', horasManual);
    } else {
      atividadesManual = [];
      let grupo = '';
      (programa.atividades || []).forEach(x => {
        if (x.grupo !== grupo) {
          grupo = x.grupo;
          const titulo = document.createElement('p');
          titulo.textContent = grupo; titulo.style.fontWeight = 'bold';
          dadosPrograma.append(titulo);
        }
        const input = document.createElement('input');
        input.type = 'checkbox'; atividadesManual.push(input);
        campo(x.rotulo + ' · ' + x.horas + ' h', input);
      });
      totalManual = document.createElement('p');
      totalManual.setAttribute('aria-live','polite');
      totalManual.textContent = 'Carga das atividades selecionadas: 0 h';
      dadosPrograma.append(totalManual);
    }
  }
  function lerPrograma() {
    if (!programa) return {};
    const x = { versaoPrograma: programa.versao, turmaPrograma: turmaManual.value,
      fontePrograma: fonteManual.value.trim() };
    if (programa.tipo === 'ALFABETIZA') x.horasPrograma = horasManual.value.trim();
    else x.marcasPrograma = atividadesManual.map(f => f.checked ? '1' : '0').join('');
    return x;
  }
  function programaPronto() {
    if (!programa) return true;
    const x = lerPrograma();
    if (!x.turmaPrograma || x.fontePrograma.length < 10) return false;
    if (programa.tipo === 'PROLEEI') return x.marcasPrograma.includes('1');
    const n = Number(x.horasPrograma.replace(',', '.'));
    return /^\d{1,4}(?:[.,]\d{1,2})?$/.test(x.horasPrograma) && n > 0 && n <= programa.max;
  }
  dadosPrograma.addEventListener('change', () => {
    if (programa && programa.tipo === 'PROLEEI') {
      const n = programa.atividades.reduce((s, x, i) => s + (atividadesManual[i].checked ? Number(x.horas) : 0), 0);
      totalManual.textContent = 'Carga das atividades selecionadas: ' + n + ' h';
    }
    botoes();
  });
  dadosPrograma.addEventListener('input', botoes);
  const etapas = { I: 'Etapa I · Formação em Rede', II: 'Etapa II · Encontros por escola', III: 'Etapa III · Palestras e seminários', P: 'Programas · Alfabetiza MT e ProLEEI' };
  function opcoesEventos(lista) {
    evento.replaceChildren(new Option('Selecione a etapa, escola ou evento', ''));
    ['I', 'II', 'III', 'P', ''].forEach(etapa => {
      const grupo = lista.filter(x => (etapas[x.etapa] ? x.etapa : '') === etapa);
      if (!grupo.length) return;
      const alvo = etapa ? document.createElement('optgroup') : evento;
      if (etapa) { alvo.label = etapas[etapa]; evento.append(alvo); }
      grupo.forEach(x => alvo.append(new Option([x.nome, x.data].filter(Boolean).join(' · '), x.aba)));
    });
  }
  const marcas = () => Array.from(campos.querySelectorAll('input[type="checkbox"]'), x => x.checked ? '1' : '0').join('');
  const temMarca = () => campos.hidden || marcas().includes('1');
  const carga = v => v ? v + ' h' : '';
  campos.addEventListener('change', botoes);
  function mostrarEncontros(itens) {
    campos.replaceChildren();
    campos.hidden = !itens.length;
    if (!itens.length) return;
    const legend = document.createElement('legend');
    legend.textContent = 'Encontros com presença comprovada';
    campos.append(legend);
    itens.forEach(x => {
      const label = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.disabled = x.vazio || !(Number(x.horas) > 0);
      label.hidden = input.disabled;
      label.style.display = input.disabled ? 'none' : 'block';
      label.append(input, ' ' + x.rotulo + (x.horas ? ' · ' + carga(x.horas) : ''));
      campos.append(label);
    });
  }
  function opcoes(select, placeholder, lista, id, rotulo) {
    select.replaceChildren(new Option(placeholder, ''));
    lista.forEach(x => select.add(new Option(rotulo(x), id(x))));
  }
  function botoes() {
    conferir.disabled = ocupado || !evento.value || !pessoa.value;
    emitir.disabled = ocupado || !revisado || !temMarca() || !programaPronto() || !pres.checked || motivo.value.trim().length < 5;
  }
  function zerar() {
    revisado = null; pres.checked = false; motivo.value = ''; mostrarEncontros([]); mostrarPrograma(null);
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
      opcoesEventos(eventos);
      g('compDados').hidden = !eventos.length;
      if (!eventos.length) msg('Nenhum evento já emitido com lista compatível foi encontrado.');
    });
  }
  evento.addEventListener('change', () => {
    const e = eventos.find(x => x.aba === evento.value);
    pessoasVazias(); g('compTermo').value = ''; msg('');
    g('compEventoInfo').textContent = e ? [e.titulo !== e.nome ? e.titulo : '', e.data, carga(e.carga), e.local].filter(Boolean).join(' · ') : '';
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
      revisado = Object.assign({}, dados, { versaoFonte: r.versaoFonte || '' });
      mostrarEncontros(r.encontros || []);
      mostrarPrograma(r.inclusaoPrograma);
      g('compResumo').textContent = [r.pessoa, r.evento.etapa === 'II' ? '' : r.unidade, r.evento.nome, r.evento.data, carga(r.evento.carga)].filter(Boolean).join(' · ');
      g('compRevisao').hidden = false;
    });
  });
  emitir.addEventListener('click', () => {
    if (ocupado || !revisado || !temMarca() || !programaPronto() || !pres.checked || motivo.value.trim().length < 5) return;
    if (!window.confirm('Emitir um certificado oficial somente para esta pessoa?')) return;
    const dados = Object.assign({}, revisado, { motivo: motivo.value.trim(), presencaConfirmada: true, marcas: marcas() }, lerPrograma());
    chamarUma('ADM_complementoEmitir', dados, 'Gerando um certificado…', r => {
      zerar();
      msg([r.mensagem || (r.ok ? 'Certificado emitido.' : 'O certificado não foi emitido.'), r.idCertificado].filter(Boolean).join(' '), r.ok ? '' : 'error');
    });
  });
  g('compAbrir').addEventListener('click', abrir);
})();
