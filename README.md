# Exile Companion

Assistente pessoal de Path of Exile 2 para a build Chaos DoT Lich (Essence Drain + Contagion), baseado no guia Mobalytics "[0.5.5] ED Contagion Lich League Starter (Deadrabbit)".

O app mostra o próximo passo ao abrir, o que upar, quais magias melhorar, e acompanha o personagem importado via código do poe.ninja. Tem abas de Guia, Dicas de gameplay e Chefes, com os nomes oficiais do jogo em português.

## Personagem atual

- Bruxa Lich, nível 36, início do Ato 3
- Dreno de Essência e Contágio nível 9, Efígie Sombria nível 9
- Escudo de energia 421, vida 615, mana 419
- Resistências: fogo 18%, gelo -7%, raio -19%, caos 13%

O ato só muda quando o jogador define. A importação atualiza nível, vida, mana, escudo, espírito, resistências e gemas, e nunca marca ou desmarca passos sozinha.

## Estrutura

- `client/` — interface (React + TypeScript)
- `server/` — ações e banco de dados (Drizzle)
- `drizzle/` — migrações do banco

## Notas

Este repositório guarda o código-fonte do app. Os dados do personagem ficam no banco do app e não são versionados aqui.
