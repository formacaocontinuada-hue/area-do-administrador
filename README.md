# Área do Administrador — Portal SEMEC

Área de administração da formação continuada da Rede Municipal de Ensino de Tangará da Serra.
Acompanha **toda a rede**: ilhas formativas, equipes e permissões, formações, eventos,
pedidos de material, presenças a conferir, certificados, correções, regras e modelos,
histórico de alterações e abertura do novo ano. Tem atalhos para as outras áreas
(Formador, Escola, Quadro de servidores e Central de Certificados).

Mesmo padrão das outras áreas: menu ☰ do Portal, cartões no Início, caminho
"Início › ..." com Voltar em toda tela, e a mesma entrada (código no e-mail
institucional da administração → "Quem está usando?").

## Situação

- **Só telas, em modo teste.** `js/config.js` está com `API: ''`: os dados são
  inventados (`js/exemplo.js`) e as ações mudam só a memória da página. Nada vai para a planilha.
- Com o endereço do Apps Script preenchido, a área fica **fechada** até o Apps Script
  ganhar as funções administrativas abaixo.

## O que o Apps Script vai precisar (próxima etapa)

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
