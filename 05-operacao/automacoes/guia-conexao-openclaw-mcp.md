# Guia — Conectar OpenClaw via MCP (opcional)

Não há conector oficial nativo em todos os clientes. Caminhos possíveis:

## Opção A — Servidor (recomendado se OpenClaw está hospedado)

1. Subir ponte MCP (ex.: `openclaw-mcp`) com OAuth2 + HTTPS
2. Expor endpoint `/mcp`
3. Registrar conector customizado no cliente de IA
4. Validar tools: chat, tasks, status

## Opção B — Local (Mac)

1. OpenClaw rodando local com gateway autenticado
2. Configurar MCP local (`npx openclaw-mcp` ou `openclaw mcp serve`)
3. No Cursor: Settings → MCP → adicionar servidor
4. Testar tool list

## Segurança (obrigatório)

- Autenticação sempre ligada
- Nunca expor gateway sem OAuth2/HTTPS
- Não dar ao OpenClaw acesso irrestrito a conversas com investidores
- Não sincronizar pasta de terapia/pessoal
- Preferir espelho só de: briefings de voz, radars, agent-specs públicos

## Espelho sugerido (Drive ou pasta do repo)

Incluir:
- `02-voz/`
- `05-operacao/pulso/`
- `shared-state/briefings/` (se existir no OpenClaw)

Excluir:
- transcrições raw
- terapia / família
- dados de clientes / contratos

## Uso desejado neste projeto

- Radar semanal de mercado
- Apoio a tarefas operacionais
- **Não** fechar comercial nem falar com investidor sem humano
