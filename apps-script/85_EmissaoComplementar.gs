/**
 * CERTIFICADOS_2026 — emissão complementar em eventos já emitidos.
 * No 83_PortaAdministrador, acrescente a PA.ACOES:
 * 'ADM_complementoEventos', 'ADM_complementoConferir', 'ADM_complementoEmitir',
 * Não cria doGet/doPost novos e não muda as regras do motor.
 */
function ADM_complementoEventos() {
  ADM_exigir_();
  const ss = SpreadsheetApp.openById(CFG.ID_CERTIFICADOS);
  const emitidos = new Set(ADM_lerRegistro_().filter(r => r.status === 'ATIVO').map(r => r.aba));
  return { eventos: ADM_abasCert_().filter(n => emitidos.has(n)).map(n => AC_evento_(ss, n))
    .filter(Boolean).map(e => e.dados).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) };
}

function ADM_complementoConferir(req) {
  ADM_exigir_();
  const st = AC_estado_(req);
  return AC_resumo_(st);
}

function ADM_complementoEmitir(req) {
  const conta = ADM_exigir_();
  if (!req || req.presencaConfirmada !== true) throw new Error('Confirme a presença na fonte oficial.');
  const motivo = ADM_semCpf_(String(req.motivo || '').replace(/\s+/g, ' ').trim().slice(0, 240));
  if (motivo.length < 5) throw new Error('Informe a referência da presença e o motivo.');
  return ADM_lock_(function () {
    // Repete as verificações no servidor; o resultado da conferência da tela não autoriza a emissão.
    const st = AC_estado_(req);
    if (st.ativo) return { ok: false, mensagem: 'Já existe certificado ativo para a pessoa neste evento.', idCertificado: st.ativo.id };
    if (st.bloqueio) return { ok: false, mensagem: st.bloqueio };
    let linha = st.linha;
    const id = st.ids[0];
    if (!linha) {
      const i = st.ident;
      const cpf = U_formatarCpf(st.cpf);
      const juntar = x => (Array.isArray(x) ? x : []).join(' | ');
      const dados = [i.nome, cpf, 'OK_BASE_CPF', i.nome, cpf, id, juntar(i.matriculas), juntar(i.vinculos),
        juntar(i.idsEscolas), juntar(i.escolas), i.nome, cpf, juntar(i.abas), 'COMPLEMENTO_ADMIN',
        'Presença conferida na fonte oficial. ' + motivo];
      linha = st.evento.sh.getLastRow() + 1;
      st.evento.sh.getRange(linha, 1, 1, GEV.CAB.length).setNumberFormat('@').setValues([dados.map(AC_celula_)]);
      SpreadsheetApp.flush();
    }
    // Nunca gera uma linha cuja identidade o próprio motor resolveu para outra pessoa.
    const valida = AC_linhaDoMotor_(st.evento.dados.aba, linha, st.ids);
    if (valida) return { ok: false, mensagem: valida };
    ADM_gravarCorrecao_({ CONTA: conta, ABA: st.evento.dados.aba,
      CHAVE_LINHA: ADM_chaveLinha_(GEV.CAB, st.evento.sh.getRange(linha, 1, 1, GEV.CAB.length).getDisplayValues()[0]),
      NOME_LISTA: st.ident.nome, TIPO: 'EMISSAO_COMPLEMENTAR', BASE_REF: 'ID:' + id, MOTIVO: motivo });
    return CX_gerarLinha_(st.evento.dados.aba, linha);
  });
}

function AC_celula_(v) {
  const s = String(v == null ? '' : v);
  return /^\s*[=+@\u002D]/.test(s) ? "'" + s : s;
}

function AC_evento_(ss, n) {
  if (!/^CERT_[A-Z0-9_]+$/.test(n)) return null;
  const sh = ss.getSheetByName(n);
  if (!sh || sh.getLastRow() < 14 || sh.getLastColumn() < GEV.CAB.length) return null;
  // Aceita só abas reconhecidas pelo motor que usam exatamente o formato do Gerar evento.
  const cab = sh.getRange(13, 1, 1, GEV.CAB.length).getDisplayValues()[0];
  if (!GEV.CAB.every((c, i) => String(cab[i] || '').trim() === c)) return null;
  const meta = {};
  sh.getRange(1, 1, 12, 2).getDisplayValues().forEach(x => { meta[String(x[0]).trim()] = String(x[1]).trim(); });
  const nome = meta.NOME_EVENTO || meta.NOME_PALESTRA_FORMACAO;
  if (!meta.ID_EVENTO || !nome || !meta.CARGA_HORARIA || !meta.DATA_EVENTO) return null;
  return { sh: sh, dados: { aba: n, id: meta.ID_EVENTO, nome: nome, data: meta.DATA_EVENTO,
    carga: meta.CARGA_HORARIA, local: meta.LOCAL || '', titulo: meta.NOME_PALESTRA_FORMACAO || nome } };
}

function AC_estado_(req) {
  const n = String(req && req.aba || '');
  const ref = String(req && req.ref || '');
  if (!/^ID:SRV-\d+$/.test(ref)) throw new Error('Selecione um servidor com ID no cadastro.');
  if (!ADM_abasCert_().includes(n)) throw new Error('Evento não encontrado.');
  const evento = AC_evento_(SpreadsheetApp.openById(CFG.ID_CERTIFICADOS), n);
  if (!evento) throw new Error('A lista deste evento tem outro formato e precisa do fluxo original.');
  B_invalidar();
  const ident = ADM_identidadePorRef_(ref);
  const cpf = ident && U_digitos(ident.cpf);
  if (!ident || !U_cpfValido(cpf)) throw new Error('O cadastro desta pessoa está incompleto.');
  const ids = String(ident.idSrv || '').split(' / ').filter(Boolean);
  if (!ids.includes(ref.slice(3))) throw new Error('O cadastro mudou. Pesquise de novo.');
  const ativos = ADM_lerRegistro_().filter(r => r.aba === n && r.status === 'ATIVO');
  if (!ativos.length) throw new Error('Não há emissão anterior confirmada para esse evento.');
  const ativo = ativos.find(r => ids.includes(r.idSrv));
  let linha = 0;
  let bloqueio = '';
  if (!ativo) {
    const iguais = [];
    let ambigua = false;
    evento.sh.getRange(14, 1, evento.sh.getLastRow() - 13, GEV.CAB.length).getDisplayValues().forEach((v, i) => {
      const srv = String(v[5] || '').trim();
      const cpfLista = [v[1], v[4], v[11]].map(U_digitos).filter(x => x.length === 11);
      const mesmoId = ids.includes(srv), mesmoCpf = cpfLista.includes(cpf);
      if (mesmoId || mesmoCpf) {
        if ((srv && !mesmoId) || cpfLista.some(x => x !== cpf)) ambigua = true;
        else iguais.push(i + 14);
      } else if ([v[0], v[3], v[10]].some(x => U_norm(x || '') === U_norm(ident.nome))) ambigua = true;
    });
    if (ambigua || iguais.length > 1) bloqueio = 'Há presença com cadastro divergente ou repetido. Resolva pela lista original antes de emitir.';
    else if (iguais.length === 1) {
      linha = iguais[0];
      bloqueio = AC_linhaDoMotor_(n, linha, ids);
    }
  }
  return { evento: evento, ident: ident, cpf: cpf, ids: ids, ativo: ativo, linha: linha, bloqueio: bloqueio };
}

function AC_linhaDoMotor_(aba, linha, ids) {
  const l = F_analisar(aba, {}).linhas.find(x => x.linha === linha);
  const p = l && l.pessoa;
  if (!l || l.acao !== 'GERAR') return ADM_semCpf_(String(l && l.motivo || 'A linha não está pronta no motor.'));
  if (!p || !ids.includes(p.idSrv)) return 'O motor não confirmou o vínculo desta linha com o servidor escolhido.';
  return '';
}

function AC_resumo_(s) {
  return { evento: s.evento.dados, pessoa: U_formatarNomePessoa(s.ident.nome),
    unidade: (s.ident.escolas || []).join(' · '), podeEmitir: !s.ativo && !s.bloqueio,
    idCertificado: s.ativo ? s.ativo.id : '',
    mensagem: s.ativo ? 'Já existe certificado ativo neste evento.' : (s.bloqueio || (s.linha
      ? 'A pessoa está na lista de emissão. Confira a presença oficial.'
      : 'A pessoa ainda não está na lista de emissão. Só inclua se a presença constar na fonte oficial.')) };
}
