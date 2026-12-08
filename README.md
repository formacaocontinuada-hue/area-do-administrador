# Área do Administrador — Portal SEMEC

Área de administração da formação continuada da Rede Municipal de Ensino de Tangará da Serra.
Acompanha **toda a rede**: ilhas formativas, equipes e permissões, formações, eventos,
pedidos de material, presenças a conferir, certificados, correções, regras e modelos,
histórico de alterações e abertura do novo ano. Tem atalhos para as outras áreas
(Formador, Escola, Quadro de servidores e Central de Certificados).

Mesmo padrão das outras áreas: menu ☰ do Portal, cartões no Início, caminho
"Início › ..." com Voltar em toda tela, e a mesma entrada (código no e-mail
institucional da administração → "Quem está usando?").

## Situação (07/12/2026)

- **`index.html` — a Área do Administrador de verdade.** É a tela que antes ficava no
  Apps Script (Caixa de entrada, Visão geral e fila, Gerar evento, Não gerados, Emitidos e
  reemissão, Histórico de pedidos, Equipes, Atividade, Relatório da escola), agora no GitHub.
  Os dados vêm do motor (CERTIFICADOS_2026) pelo arquivo `83_PortaAdministrador.gs`, com as
  mesmas funções `ADM_*` de antes. Entrada por código no e-mail da administração do Portal.
  Enquanto `ADM_CONFIG.API` (em `js/config.js`) estiver vazio, a página mostra "em preparação".
  - **Gerar evento** virou um passo a passo com o Tangará: 1. Lista → 2. Evento → 3. Conferir → 4. Gerar
    (com resumo antes de gerar). As funções do motor são as mesmas.
  - **Ateliê dos Colegas** (só a administração): ficha de cada colega para as artes, fotos da pessoa,
    fotos em grupo e artes prontas no Drive, prompt do chibi pronto para copiar, pedidos de arte e
    aniversariantes do mês. Dados no motor pelo `84_Atelie.gs` (funções `ATL_*`, já na lista do 83).
- **`previa.html` — próximas funções (modo teste).** Ilhas, materiais, presenças a conferir,
  regras e modelos, abertura do ano: telas com dados inventados (`js/exemplo.js`), sem planilha.

## O que o Apps Script vai precisar para a prévia (próxima etapa)

Cada chamada confere no servidor quem está entrando e a permissão; o nome escolhido
no aparelho não serve de prova. Toda mudança grava quem, quando, motivo, antes e depois
numa aba de histórico que não se apaga.

| Função | Para quê |
| --- | --- |
| `admin.autorizacao` | Dizer se a sessão pode abrir a área |
| `admin.inicio` | Números e pendências do Início |
| `admin.ilhas.listar` / `admin.ilha.salvar` | Ilhas (desativar não apaga) |
| `admin.equipe.listar` / `admin.papel.salvar` | Equipe e papéis, com motivo |
| `admin.presenca.conferir` | Presente, ausente ou manter "a conferir", com motivo e documento |
| `admin.correcao.decidir` / `admin.correcao.devolver` | Correções da administração |
| `admin.modelo.salvar` / `admin.encontro.reabrir` | Modelo do relatório (vale para encontros novos) e reabertura com motivo |
| `admin.materiais.listar` / `admin.material.decidir` / `admin.material.entrega.salvar` | Pedidos de material, decisão e entrega item a item |
| `admin.ano.abrir` | Novo ano copiando só a estrutura |
| `admin.auditoria.listar` | Histórico |

## Origem

As telas vieram da branch local `area-administrativa`, feita no repositório da Área do
Formador, e foram trazidas para cá porque cada área tem o seu repositório.

## Arquivos

- `index.html` — menu ☰ e carga dos scripts
- `js/base.js` — peças comuns (as mesmas da Área do Formador)
- `js/telas-entrada.js` — entrada com código e "Quem está usando?"
- `js/telas-admin.js` — Início e telas da administração
- `js/telas-admin-materiais.js` — pedidos de material da rede
- `js/app.js` — rotas, menu e cliques
- `js/exemplo.js` — dados inventados do modo teste
- `css/area.css` — estilos (com os tokens do Portal)
