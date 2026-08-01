# Higiene de dados — obrigatório

## Proibido neste repo e em qualquer pipeline de conteúdo

- Sessões de terapia / psicanálise
- Conversas de família, casamento, filhos em contexto íntimo
- Dados pessoais sensíveis de terceiros
- Contratos, preços fechados, dados de clientes
- Transcrições raw completas de reuniões (usar só agregados / trechos de negócio já sanitizados)

## Permitido

- Agregados de voz (`02-voz/data/`)
- Briefings e arquiteturas públicas
- Radars com fonte pública
- Roteiros e playbooks
- Métricas de redes (sem dados pessoais de seguidores)

## Regra operacional

Se um arquivo parece pessoal/sensível e não é claramente de negócio público → **não versionar**, não resumir para marketing, não usar como exemplo de voz.

## Ação recomendada no OpenClaw / Atlas

Filtrar exports por participante e título antes de processar. Excluir qualquer arquivo com psicanalista / terapia / temas familiares íntimos.
