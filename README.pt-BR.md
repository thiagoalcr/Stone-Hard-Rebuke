# 🪨 Stone Hard Rebuke (Repreensão dura como pedra)

**Trava de escopo para agentes de IA.** Impede que os modelos fujam do tema, enfiem coisas que ninguém pediu e inventem contexto, e corrige automaticamente quando isso acontece.

> [🇺🇸 Read in English](README.md)

## O problema

Você pede X. O modelo entrega X, mais dicas "relacionadas" sobre Y, um Z que você nunca citou, muda o formato e termina com "quer que eu também…?". Avisar uma vez não resolve: três mensagens depois ele foge de novo.

## Como resolve

Regras num prompt perdem força conforme a conversa cresce. Este plugin **reinjeta as regras em toda mensagem**, então elas nunca saem de foco:

| Camada | O que faz |
|---|---|
| **Hook SessionStart** | Carrega as regras completas uma vez por sessão (e de novo após `/clear` ou compactação). |
| **Hook UserPromptSubmit** | Adiciona um lembrete de escopo de uma linha em **toda** mensagem enviada. |
| **Qualquer idioma** | Sem lista de palavras-chave: o próprio modelo reconhece "você fugiu do tema" em qualquer língua e aplica o protocolo de correção. |
| **Skill** | O conjunto completo: ancorar → regras de escopo → checagem antes de enviar → protocolo de correção. |
| **Comando `/stone`** | Martelo manual: remove da última resposta tudo o que não foi pedido e entrega de novo. |
| **Arquivos universais** | As mesmas regras para qualquer outra ferramenta: ChatGPT, Gemini, Cursor, Codex, agentes próprios. |

## Instalação (Claude Code)

```
/plugin marketplace add thiagoalcr/Stone-Hard-Rebuke
/plugin install stone-hard-rebuke@stone-hard-rebuke
```

Reinicie o Claude Code depois de instalar. Os hooks rodam com `node`, então o Node.js 18 ou mais novo precisa estar no PATH (o instalador nativo do Claude Code não traz o Node). Nenhuma outra dependência.

Para testar sem instalar, clone o repositório e rode `claude --plugin-dir ./stone-hard-rebuke`.

### Uso

Não precisa fazer nada: roda em toda mensagem. Se mesmo assim uma resposta fugir:

```
/stone
/stone a parte de preços não foi pedida
```

Se outro plugin também tiver um comando `/stone`, use o nome completo `/stone-hard-rebuke:stone`.

## Usar com qualquer outra IA

- **ChatGPT, Gemini, Claude.ai, agentes próprios, chamadas de API** → cole [`universal/SYSTEM_PROMPT.md`](universal/SYSTEM_PROMPT.md) no prompt de sistema / instruções personalizadas.
- **Codex, Cursor, Jules, Amp e agentes de código** → copie [`universal/AGENTS.md`](universal/AGENTS.md) para a raiz do repositório (ou para o `CLAUDE.md`).

Fora do Claude Code, o efeito é maior com as regras no **prompt de sistema** do agente, não numa mensagem do chat.

## Estrutura do repositório

```
.claude-plugin/
  plugin.json          manifesto do plugin
  marketplace.json     permite instalar direto deste repositório
skills/stone-hard-rebuke/SKILL.md
hooks/
  hooks.json           SessionStart + UserPromptSubmit
  scope-guard.js       script do hook, sem dependências
commands/stone.md      /stone
universal/
  SYSTEM_PROMPT.md     para qualquer ferramenta de IA
  AGENTS.md            para agentes de código
tests/scope-guard.test.js
```

## Desenvolvimento

```
node tests/scope-guard.test.js
```

O teste também controla o orçamento de tokens, então as regras não crescem sem ninguém perceber.

## Custo de tokens

Mantido pequeno de propósito (estimativa, 1 token ≈ 4 caracteres):

- ~30 tokens a mais por mensagem
- ~135 tokens uma vez por sessão, mais ~80 das entradas da skill e do `/stone` no menu
- Corpo da skill e do comando (~150–210 tokens): só carrega quando é chamado

## Testado

Conferido no Claude Code 2.1.353: os manifestos do plugin e do marketplace passam no `claude plugin validate`, o plugin instala pelo marketplace, os dois hooks disparam e devolvem o contexto (inclusive com mensagens em português, japonês e russo), e a skill e o comando `/stone` aparecem registrados.

## Limites, com honestidade

Isso torna os desvios bem mais raros e a correção imediata, mas nenhum prompt ou plugin garante que um modelo nunca vai errar. Os hooks nunca bloqueiam sua mensagem: se algo falhar, o prompt passa intacto.

## Licença

MIT
