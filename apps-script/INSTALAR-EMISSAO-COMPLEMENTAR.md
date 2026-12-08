# Certificado complementar em evento já emitido

- A tela fica em **Certificado complementar** na Área do Administrador. A Área do Formador não muda.
- A lista usa o registro oficial de emissões ativas, cruzado com abas reconhecidas pelo motor. A inclusão suporta as abas com o layout do **Gerar evento**. Eventos antigos com outro layout não são alterados.
- Usa servidor identificado na Base, data/carga/modelo do evento original e uma referência de presença conferida pelo administrador. Não envia e-mail, não substitui certificados e não inicia lote. Se a pessoa já tem certificado ativo, não emite outro.

## Instalação no CERTIFICADOS_2026

1. Crie **85_EmissaoComplementar** no mesmo projeto da Área do Administrador. Cole o [arquivo .gs](85_EmissaoComplementar.gs).
2. No **83_PortaAdministrador**, acrescente à lista existente `PA.ACOES`, sem remover nada:
   `'ADM_complementoEventos', 'ADM_complementoConferir', 'ADM_complementoEmitir',`
3. Salve; execute **PA_conferirInstalacao** no editor. O teste não emite.
4. Em **Implantar → Gerenciar implantações**, edite só a implantação **atual da Área do Administrador**, selecione **Nova versão** e mantenha o mesmo /exec. Não reative a tela antiga. Não execute `ADM_complementoEmitir` no editor.
5. Publique a tela pelo GitHub. No primeiro teste, abra **Certificado complementar**, confira o catálogo, escolha evento e servidor, e pare em **Conferir**. Teste um servidor que já tem certificado para confirmar o bloqueio. Não use uma emissão real como teste.

Após confirmação da presença, a ação emite um certificado por vez pela mesma função do motor que já gera uma linha isolada. A auditoria fica em CORRECOES_ADMIN. Se a lista tem identidade divergente, resolva a origem primeiro. Se um evento não aparece, confira o formato da aba antes de tentar incluí-lo.
