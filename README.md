# Exile Companion

Guia pessoal de Path of Exile 2 em português, feito para o personagem Dutchis:
Sombra rumo a Assassino, duas adagas, veneno e Escuridão, na liga
Conquerors of Wraeclast (1.0).

O app mostra a ficha atual do personagem, um único próximo passo visível,
gemas e suportes por ato, rota de passivas e prioridades de equipamento do
Ato 1 ao endgame, sempre com os nomes oficiais do jogo em português.
A importação de dados do personagem atualiza nível, vida, mana, escudo de
energia, resistências e gemas, mas nunca muda o ato definido pelo jogador
nem marca passos sozinha.

Versão anterior (early access): guia do Lich de dano de caos ao longo do
tempo, substituído em 13 de dezembro de 2026 pela versão do Dutchis.

## Estrutura

- `client/` interface em React e TypeScript
- `server/` ações do servidor e esquema do banco
- `drizzle/` migrações do banco de dados
- `space.json` manifesto do app
