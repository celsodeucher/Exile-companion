# Exile Companion

Guia pessoal de Path of Exile 2 em português. O perfil original do Dutchis usa o roteiro de Sombra rumo a Assassino, duas adagas, veneno e Escuridão. Outros personagens podem usar esse roteiro ou um checklist geral independente.

## Durante a partida

- **Personagem** mostra um próximo passo, última ficha, alertas de defesa, histórico e diário de mortes. O nível manual pode diferir da última exportação.
- **Build** compara o nível de uma gema bruta de habilidade com os níveis registrados, mostra os reforços e simula uma nova reserva. A ordem usa os níveis e o guia. Confirme acesso, custos, requisitos e compatibilidade na tela de lapidação.
- **Equipamentos** lê textos PT/EN e compara um espaço por vez. DPS físico usa a média dos extremos exibidos multiplicada pelos ataques por segundo. Não representa o DPS do personagem. Efeitos condicionais e linhas numéricas desconhecidas exigem revisão. Nenhuma operação no jogo é executada.
- **Campanha** permite consultar outras etapas sem alterar o progresso. Somente o botão de definir o ato altera a etapa ativa. As recompensas listadas são as do guia, sem cobertura integral.
- **Biblioteca** pesquisa dicas e chefes. Cole notas de patch para encontrar menções às gemas. A conferência é textual, sem sincronização automática.

## Ficha e privacidade

Use o código do poe.ninja ou o XML do PoB2. O serviço privilegiado descompacta o código com limite de 2 MB. O cliente interpreta o XML com DOMParser e apresenta uma prévia. O nome é comparado quando presente. O guia de Sombra também verifica a classe informada. Se a identidade estiver ausente, confira a origem antes de confirmar. A leitura não chama um modelo de IA. São persistidos somente campos estruturados, incluindo o texto das peças. Atributos ausentes aparecem como interrogação.

Cada personagem tem um documento SQLite com revisão para detectar gravações concorrentes. A seleção ativa é compartilhada com o widget. A ficha atual tem até 12 anteriores e o diário retém as últimas 100 mortes. Restaurar recupera o nível e a ficha sem alterar passos, ato e diário. A migração 0005 copia a linha original de ID 1 e mantém intactas as tabelas anteriores. Faça backup antes de migrar. As tabelas antigas não recebem as alterações posteriores.

## Passivas

Em Build, carregue o data.json da [árvore da GGG](https://github.com/grindinggear/poe2-skilltree-export) do mesmo patch. O arquivo fica na memória da página. Selecione a classe em inglês, procure um ID, nome ou efeito e escolha o destino. A busca em largura calcula o caminho com menos nós desde os pontos comuns conectados ao início da classe. A simulação de 5, 10 ou 15 pontos considera custo unitário. Não valida ascendência, custos especiais, conjuntos de armas ou compatibilidade entre versões.

## Validação

Com Node.js 24, execute `node --test tests/companion.test.mjs`. Os testes SQLite usam somente bancos em memória. O projeto completo requer o SDK e o contrato privilegiado gerado pelo ambiente de origem. Use esse ambiente para verificar tipos, interface, widget e migrações antes de publicar.

Antes da liberação, confira uma instalação limpa e uma cópia de dados anteriores, importação com identidade ausente e divergente, troca de perfil com duas janelas, restauração, consulta de ato e legibilidade móvel. Verifique as regras do guia na versão da liga em uso.
