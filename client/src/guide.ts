// Build guide reference data for the ED Contagion Lich build, from the
// Mobalytics guide by DEADRABB1T (updated Dec 3, 2026):
// https://mobalytics.gg/poe-2/builds/chaos-dot-lich-starter-deadrabbit
// Gem setups, supports, ascendancy order and quest picks below are the
// verified per-act data for this build. Copy is written in pt-BR, short.
// Skill, support, item and place names use the official pt-BR localization
// of Path of Exile 2, verified on poe2db.tw/pt (game files), Dec 5, 2026.

export interface GuideStep {
  key: string;
  title: string;
  detail: string;
}

export interface Stage {
  id: string;
  label: string;
  shortLabel: string;
  focus: string;
  steps: GuideStep[];
  gemPriority: string[];
  gems: { name: string; supports: string; note: string }[];
  gear: string[];
  extra?: { title: string; body: string };
}

export const GUIDE_URL =
  "https://mobalytics.gg/poe-2/builds/chaos-dot-lich-starter-deadrabbit";

export const ROTATION =
  "Grupo de monstros: Contágio, depois Dreno de Essência, e o efeito se espalha sozinho. Chefe: Desespero e Efígie Sombria, com Atrofia acumulada.";

export const STAGES: Stage[] = [
  {
    id: "act1",
    label: "Ato 1",
    shortLabel: "Ato 1",
    focus: "Montar o combo Dreno de Essência + Contágio e pegar dano nas passivas.",
    gemPriority: ["Dreno de Essência", "Contágio", "Tormenta Óssea"],
    steps: [
      {
        key: "a1-unearth",
        title: "Comece com Desenterrar",
        detail:
          "É a primeira magia do setup do Ato 1. Segura os primeiros níveis até o combo principal montar.",
      },
      {
        key: "a1-contagion",
        title: "Pegue Contágio e limpe com ele",
        detail: "Suportes: Desencadeamento e Área Amplificada I. É sua limpeza no começo do jogo.",
      },
      {
        key: "a1-volcano",
        title: "Use Vulcão no alvo único",
        detail: "Suporte: Germinar I. O Vulcão segura os chefes até o Dreno de Essência chegar.",
      },
      {
        key: "a1-essence-drain",
        title: "Monte o Dreno de Essência (nível 3)",
        detail:
          "Sua magia principal da build inteira. Suportes: Aflição Rápida I e Zênite I.",
      },
      {
        key: "a1-bonestorm",
        title: "Adicione Tormenta Óssea (nível 5)",
        detail: "Suportes: Germinar I e Zênite I. Entra como segundo dano forte.",
      },
      {
        key: "a1-swarm",
        title: "Enxame Voraz com Corrosão",
        detail: "Magia de apoio do setup do Ato 1, com o suporte Corrosão.",
      },
      {
        key: "a1-passives",
        title: "Passivas: dano primeiro",
        detail:
          "Priorize os nós de dano de caos e de magia. Escudo de Energia vem depois, quando o equipamento tiver escudo de energia.",
      },
      {
        key: "a1-vendors",
        title: "Cheque os vendedores sempre",
        detail:
          "Procure varinha com +nível de magias de caos e botas com velocidade de movimento. A regex do vendedor está nos detalhes da etapa.",
      },
      {
        key: "a1-rewards",
        title: "Pegue as recompensas boas do ato",
        detail:
          "Orbe Real no Cemitério dos Eternos, amuleto na Tumba da Consorte, gema de habilidade nível 5 nas Muralhas da Mansão e Orbe da Alquimia na Mansão de Ogham.",
      },
    ],
    gems: [
      { name: "Desenterrar", supports: "", note: "Utilidade do setup inicial" },
      { name: "Contágio", supports: "Desencadeamento · Área Amplificada I", note: "Sua limpeza" },
      { name: "Vulcão", supports: "Germinar I", note: "Alvo único no começo" },
      { name: "Dreno de Essência", supports: "Aflição Rápida I · Zênite I", note: "Libera no nível 3, magia principal" },
      { name: "Enxame Voraz", supports: "Corrosão", note: "Apoio" },
      { name: "Tormenta Óssea", supports: "Germinar I · Zênite I", note: "Libera no nível 5" },
    ],
    gear: [
      "+Nível de magias de caos",
      "Dano de magia / Dano de caos",
      "Vida máxima",
      "Resistência a gelo",
    ],
    extra: {
      title: "Regex do vendedor (Ato 1, cliente em português)",
      body: "Vida Máxima|Velocidade de Movimento|Dano de Caos|Dano de Magia|Escudo de Energia",
    },
  },
  {
    id: "act2",
    label: "Ato 2",
    shortLabel: "Ato 2",
    focus: "Fortalecer a Tormenta Óssea, abrir encaixe com Orbe do Joalheiro e pegar a primeira ascendência.",
    gemPriority: ["Dreno de Essência", "Tormenta Óssea", "Contágio"],
    steps: [
      {
        key: "a2-medallion",
        title: "Medalhão: escolha cargas de patuá",
        detail:
          "No Vale dos Titãs, a recompensa certa para esta build é o ganho de cargas de patuá aumentado.",
      },
      {
        key: "a2-jeweller-bonestorm",
        title: "Orbe do Joalheiro Menor na Tormenta Óssea",
        detail: "O orbe do Sertão dos Mastodontes vai na Tormenta Óssea, abrindo espaço para mais um suporte.",
      },
      {
        key: "a2-living-lightning",
        title: "Tormenta Óssea ganha Relâmpago Vivo",
        detail: "É o novo suporte da Tormenta Óssea neste ato.",
      },
      {
        key: "a2-chain",
        title: "Propagação II no Dreno de Essência",
        detail: "Outro Orbe do Joalheiro Menor adiciona Propagação II ao Dreno de Essência.",
      },
      {
        key: "a2-swarm",
        title: "Enxame Voraz segue com Corrosão",
        detail: "Sem mudança aqui: o enxame continua de apoio com Corrosão.",
      },
      {
        key: "a2-ascendancy",
        title: "Ascendência Lich: Forma Desalmada primeiro",
        detail: "Na primeira provação, o primeiro ponto da Lich é Forma Desalmada.",
      },
      {
        key: "a2-jeweller-reward",
        title: "Pegue o Orbe do Joalheiro Menor dos Santuários Enterrados",
        detail: "Recompensa importante do ato, junto do item único aleatório do Vale dos Titãs.",
      },
    ],
    gems: [
      { name: "Dreno de Essência", supports: "Aflição Rápida I · Zênite I · Propagação II", note: "Magia principal" },
      { name: "Contágio", supports: "Desencadeamento · Área Amplificada I", note: "Igual ao Ato 1" },
      { name: "Tormenta Óssea", supports: "Germinar I · Zênite I · Relâmpago Vivo", note: "Ganha força neste ato" },
      { name: "Enxame Voraz", supports: "Corrosão", note: "Apoio" },
    ],
    gear: [
      "+Nível de magias de caos",
      "Dano de magia / Dano de caos",
      "Vida máxima",
      "Resistência a gelo",
    ],
  },
  {
    id: "act3",
    label: "Ato 3",
    shortLabel: "Ato 3",
    focus: "Início do Ato 3, nível 36: Efígie Sombria já está no nível 9. A virada agora é completar o setup de caos puro, aposentar o kit de transição e corrigir as resistências negativas.",
    gemPriority: [
      "Dreno de Essência",
      "Efígie Sombria",
      "Desespero",
      "Blasfêmia",
      "Grilhões Temporais",
      "Contágio",
    ],
    steps: [
      {
        key: "a3-effigy",
        title: "Gema nível 9: Efígie Sombria e Desespero",
        detail:
          "É a virada do Ato 3. Efígie Sombria já está no nível 9. Agora pegue o Desespero e aposente o kit de transição: Desenterrar, Enfraquecer e os esqueletos do cetro. Efígie Sombria: Excesso I, Totens Emergenciais I e Envenenamento I. Desespero: Maldição Intensificada e Feitiço Decadente.",
      },
      {
        key: "a3-resist",
        title: "Corrija as resistências de Raio e Gelo",
        detail:
          "Hoje Raio está em -19% e Gelo em -7%. Troque peças, use runas ou encaixes até as duas ficarem positivas. Fogo em 18% e Caos em 13% seguram por enquanto.",
      },
      {
        key: "a3-chaos-levels",
        title: "Busque +nível de magias de caos",
        detail:
          "Nenhum item seu traz esse modificador hoje. Varinha ou foco e amuleto com +nível de magias de caos são o maior ganho de dano disponível agora.",
      },
      {
        key: "a3-boots",
        title: "Botas com velocidade de movimento",
        detail:
          "Suas botas atuais não têm velocidade de movimento. Um par com 20% ou mais muda o ritmo do ato inteiro.",
      },
      {
        key: "a3-tier2",
        title: "Suba os suportes para o tier II",
        detail:
          "Dreno de Essência: Aflição Rápida II, Zênite II e Propagação II. Contágio: Área Amplificada II e Congelamento Caótico, mantendo Desencadeamento.",
      },
      {
        key: "a3-blasphemy",
        title: "Blasfêmia com Grilhões Temporais",
        detail: "A maldição vira aura: Grilhões Temporais rodando o tempo todo via Blasfêmia. Seu Espírito tem só 8 livre, então confira o custo de reserva ao montar: pode ser preciso liberar espírito aposentando os esqueletos antes.",
      },
      {
        key: "a3-venom",
        title: "Tônico Venenoso: escolha resistência a atordoamento",
        detail: "Nas Criptas Venenosas, a recompensa certa para esta build é a resistência-limite a atordoamento aumentada.",
      },
      {
        key: "a3-flask",
        title: "Frasco: recuperação do frasco de vida por enquanto",
        detail: "Pegue a recuperação do frasco de vida agora. A troca para mana fica para o endgame.",
      },
      {
        key: "a3-ascendancy",
        title: "Segunda ascendência: Vida Eterna",
        detail: "O segundo ponto da Lich é Vida Eterna, o coração da defesa da build.",
      },
    ],
    gems: [
      { name: "Dreno de Essência", supports: "Aflição Rápida II · Zênite II · Propagação II", note: "Magia principal" },
      { name: "Contágio", supports: "Desencadeamento · Área Amplificada II · Congelamento Caótico", note: "Espalha o efeito" },
      { name: "Efígie Sombria", supports: "Excesso I · Totens Emergenciais I · Envenenamento I", note: "Já está no nível 9" },
      { name: "Desespero", supports: "Maldição Intensificada · Feitiço Decadente", note: "Entra no nível 31" },
      { name: "Blasfêmia", supports: "Grilhões Temporais", note: "Maldição em forma de aura" },
    ],
    gear: [
      "Resistência a raio e a gelo (negativas hoje)",
      "+Nível de magias de caos na varinha ou foco e no amuleto",
      "Velocidade de movimento nas botas",
      "Vida máxima",
      "Dano de magia / Dano de caos",
    ],
  },
  {
    id: "act4",
    label: "Ato 4 ao Endgame",
    shortLabel: "Ato 4+",
    focus: "Mesmo setup do Ato 3, com Conjuração Calculada e equipamento de escudo de energia alto entrando.",
    gemPriority: [
      "Dreno de Essência",
      "Efígie Sombria",
      "Desespero",
      "Blasfêmia",
      "Grilhões Temporais",
      "Contágio",
    ],
    steps: [
      {
        key: "a4-resist",
        title: "Recompensas do Ato 4: resistências",
        detail: "A escolha certa para esta build neste ato é resistências.",
      },
      {
        key: "a4-considered",
        title: "Conjuração Calculada no Dreno de Essência",
        detail:
          "O Orbe do Joalheiro Maior de Ngakanu abre o encaixe para Conjuração Calculada no Dreno de Essência.",
      },
      {
        key: "a4-keep",
        title: "Mantenha o setup do Ato 3",
        detail:
          "Nada muda nas gemas: Dreno de Essência, Contágio, Efígie Sombria, Blasfêmia com Grilhões Temporais e Desespero seguem iguais.",
      },
      {
        key: "a4-esgear",
        title: "Equipamento de escudo de energia alto entra na prioridade",
        detail:
          "Depois de resistência a gelo, peças com escudo de energia alto sobem na lista de compras e trocas.",
      },
      {
        key: "a4-maps",
        title: "Entre nos mapas",
        detail: "Com o setup fechado, a progressão segue para os mapas e o endgame de vida cheia.",
      },
    ],
    gems: [
      { name: "Dreno de Essência", supports: "Aflição Rápida II · Zênite II · Propagação II · Conjuração Calculada", note: "Magia principal" },
      { name: "Contágio", supports: "Desencadeamento · Área Amplificada II · Congelamento Caótico", note: "Espalha o efeito" },
      { name: "Efígie Sombria", supports: "Excesso I · Totens Emergenciais I · Envenenamento I", note: "Alvo único" },
      { name: "Desespero", supports: "Maldição Intensificada · Feitiço Decadente", note: "Maldição de chefe" },
      { name: "Blasfêmia", supports: "Grilhões Temporais", note: "Maldição em forma de aura" },
    ],
    gear: [
      "+Nível de magias de caos",
      "Dano de magia / Dano de caos",
      "Vida máxima",
      "Resistência a gelo",
      "Equipamento com escudo de energia alto",
    ],
  },
  {
    id: "endgame",
    label: "Endgame Vida Cheia",
    shortLabel: "Endgame",
    focus: "Setup completo em volta do Desdém de Atziri, com a ascendência fechada por fases.",
    gemPriority: [
      "Dreno de Essência",
      "Efígie Sombria",
      "Desespero",
      "Blasfêmia",
      "Grilhões Temporais",
      "Contágio",
    ],
    steps: [
      {
        key: "eg-setup",
        title: "Monte o setup completo de magias",
        detail:
          "Dreno de Essência, Seta Caótica, Contágio, Efígie Sombria, Blasfêmia com Grilhões Temporais, Desespero, Presença Atrofiante, Signo do Poder e Convalescença.",
      },
      {
        key: "eg-atziri",
        title: "Item central: Desdém de Atziri",
        detail: "É a peça em volta da qual a defesa do endgame de vida cheia se organiza.",
      },
      {
        key: "eg-asc-maps",
        title: "Ascendência: Romper a Alma nos mapas iniciais",
        detail:
          "A ordem completa é Forma Desalmada, Vida Eterna, Potencialização Sobrenatural e Romper a Alma no início dos mapas.",
      },
      {
        key: "eg-asc-late",
        title: "Endgame tardio: Filactério Cristalino",
        detail: "O último ajuste da ascendência, Filactério Cristalino, fica para o endgame tardio.",
      },
      {
        key: "eg-flask",
        title: "Troque o frasco para mana",
        detail: "No endgame, a recompensa de frasco muda de recuperação do frasco de vida para mana.",
      },
      {
        key: "eg-es",
        title: "Meta: 10 mil ou mais de escudo de energia",
        detail:
          "Bases de escudo de energia alto e os nós de escudo de energia máximo levam a build para 10 mil de escudo de energia ou mais, com recarga rápida.",
      },
    ],
    gems: [
      { name: "Dreno de Essência", supports: "", note: "Dano principal" },
      { name: "Seta Caótica", supports: "", note: "Parte do setup final" },
      { name: "Contágio", supports: "", note: "Espalha o efeito" },
      { name: "Efígie Sombria", supports: "", note: "Alvo único" },
      { name: "Blasfêmia", supports: "Grilhões Temporais", note: "Maldição em forma de aura" },
      { name: "Desespero", supports: "", note: "Maldição de chefe" },
      { name: "Presença Atrofiante", supports: "", note: "Aplica Atrofia por presença" },
      { name: "Signo do Poder", supports: "", note: "Parte do setup final" },
      { name: "Convalescença", supports: "", note: "Recuperação de escudo de energia" },
    ],
    gear: [
      "Desdém de Atziri (item central)",
      "Escudo de energia alto em todas as peças",
      "+Nível de magias de caos",
      "Dano de magia / Dano de caos",
      "Taxa de recarga do escudo de energia",
    ],
  },
  {
    id: "lowlife",
    label: "Endgame Vida Baixa (opcional)",
    shortLabel: "Vida Baixa",
    focus: "Variante de alto investimento. Só entre aqui se quiser gastar bastante na build.",
    gemPriority: ["Dreno de Essência", "Efígie Sombria", "Desespero", "Contágio"],
    steps: [
      {
        key: "ll-variant",
        title: "Entenda a variante antes de trocar",
        detail:
          "Vida Baixa é a versão de alto investimento da build. O padrão recomendado continua sendo o de vida cheia.",
      },
      {
        key: "ll-trick",
        title: "O truque da Vida Baixa",
        detail:
          "A variante aproveita bônus de vida baixa de itens e suportes como Execução III, Olhar de Tecrod e o ungido Rajada Final.",
      },
      {
        key: "ll-cast",
        title: "Velocidade de conjuração e recarga bem altas",
        detail:
          "Mesmo na variante de vida baixa, a base continua sendo escudo de energia alto com recarga rápida.",
      },
    ],
    gems: [
      { name: "Dreno de Essência", supports: "", note: "Dano principal" },
      { name: "Contágio", supports: "", note: "Espalha o efeito" },
      { name: "Efígie Sombria", supports: "", note: "Alvo único com Desespero" },
      { name: "Desespero", supports: "", note: "Maldição de chefe" },
    ],
    gear: [
      "Olhar de Tecrod",
      "Escudo de energia alto",
      "Velocidade de conjuração",
      "Taxa de recarga do escudo de energia",
    ],
  },
];

// ── Dicas de gameplay ─────────────────────────────────────────────
// Coisas práticas que o jogo não explica na tela. Fontes verificadas em
// dez/2026: guia de iniciantes do Guides Factory (dodge roll, corrida,
// frascos, checkpoints, aviso vermelho de chefe) e guia de chefes de ato
// do RaidDex (patch 0.5.5). Ver DATA-PLAN.md.
export interface GameplayTip {
  key: string;
  category: string;
  title: string;
  body: string;
  action: string;
}

export const GAMEPLAY_TIPS: GameplayTip[] = [
  {
    key: "wasd",
    category: "Movimento",
    title: "Ande com WASD, mire com o mouse",
    body: "Com WASD você anda para um lado e mira para o outro ao mesmo tempo: dá para recuar atirando, contornar o chefe e sair de área no chão sem parar de causar dano. Com clique para mover, andar e mirar brigam pelo mesmo botão.",
    action: "Opções → Entrada → Movimento: WASD. Dá para trocar a qualquer hora, sem custo.",
  },
  {
    key: "dodge-roll",
    category: "Movimento",
    title: "Rolamento no Espaço: sem cooldown, mas sem invencibilidade total",
    body: "O rolamento não tem cooldown nem custo, então pode usar sempre. Mas ele só evita golpes no começo da animação: se você rolar e continuar dentro da área quando a pancada cai, toma o dano do mesmo jeito. Para explosão grande, sair da área vale mais que rolar dentro dela.",
    action: "Espaço para rolar. Use no aviso do ataque forte, e para atravessar fileiras de projéteis.",
  },
  {
    key: "sprint",
    category: "Movimento",
    title: "Segurar Espaço vira corrida, e corrida derruba",
    body: "Segurar o botão depois do rolamento entra em corrida, bem mais rápida. O risco: se algo te acertar correndo, você cai no chão com atordoamento pesado e fica sem agir por alguns segundos, no meio dos monstros.",
    action: "Corra entre uma luta e outra, nunca para dentro de um grupo que você ainda não viu.",
  },
  {
    key: "flask-mouse",
    category: "Controles",
    title: "Frasco de vida no botão do mouse",
    body: "Na hora do aperto, tirar a mão do WASD para apertar a tecla do frasco custa o passo que te salvaria. Colocar o frasco de vida num botão lateral do mouse deixa a cura na mão que já está mirando, sem largar o movimento.",
    action: "Opções → Entrada: vincule o frasco de vida a um botão lateral do mouse.",
  },
  {
    key: "boss-telegraph",
    category: "Chefes",
    title: "Brilho vermelho + som = ataque forte vindo",
    body: "Todo chefe avisa o golpe que mata: ele brilha em vermelho e toca um som cerca de um segundo antes. Esse é o sinal para rolar ou sair da área, não para tentar terminar de conjurar mais uma magia.",
    action: "Viu o brilho e ouviu o som? Rola na hora, para o lado, e só depois volta a atacar.",
  },
  {
    key: "checkpoint",
    category: "Campanha",
    title: "Checkpoint recarrega vida, mana e frascos",
    body: "Encostar num checkpoint enche sua vida, sua mana e as cargas dos frascos, e você renasce nele se morrer. Também dá para viajar entre checkpoints da mesma zona. Antes de um chefe, vale voltar no checkpoint mais próximo e entrar na luta cheio.",
    action: "Toque no checkpoint antes do chefe. Se morrer, os monstros da área voltam junto.",
  },
  {
    key: "flask-tier",
    category: "Equipamento",
    title: "Troque o frasco a cada tier novo",
    body: "O frasco do começo do jogo cura muito pouco. Cada tier novo de frasco de vida que aparece no seu nível cura várias vezes mais, então ficar com o frasco antigo é jogar sobrevivência fora sem perceber.",
    action: "Achou um frasco de tier maior que o seu nível permite? Troca na hora, mesmo sem afixos bons.",
  },
  {
    key: "resist-penalty",
    category: "Defesa",
    title: "Suas resistências caem a cada ato",
    body: "Terminar um ato derruba suas resistências elementais: cerca de -10% no Ato 2, -20% no Ato 3 e -30% no Ato 4. É por isso que um personagem que estava tranquilo começa a morrer do nada: confira o painel de personagem a cada troca de ato.",
    action: "Abriu um ato novo? Abre o personagem e confere Fogo, Gelo e Raio antes de avançar.",
  },
];

// ── Chefes finais de ato ──────────────────────────────────────────
// Um cartão por chefe final: dano principal, resistência que ajuda, a
// mecânica que mata e o que fazer na hora. Dados do guia de chefes de
// ato do RaidDex (patch 0.5.5), com nomes e lugares na localização
// oficial em português verificados no poe2db.tw/pt. Ver DATA-PLAN.md.
export interface ActBoss {
  key: string;
  stageId: string;
  actLabel: string;
  name: string;
  area: string;
  areaLevel: number;
  damage: string;
  resistanceHelp: string;
  resistanceDetail: string;
  killerMechanic: string;
  killerDetail: string;
  whatToDo: string[];
  prep: string;
}

export const ACT_BOSSES: ActBoss[] = [
  {
    key: "geonor",
    stageId: "act1",
    actLabel: "Ato 1",
    name: "Conde Geonor",
    area: "Mansão de Ogham",
    areaLevel: 15,
    damage: "Físico e Gelo",
    resistanceHelp: "Gelo",
    resistanceDetail:
      "Os ataques de gelo dele têm acúmulo de congelamento alto: sem resistência a gelo, você congela no meio do combo e toma o resto parado.",
    killerMechanic: "Círculos de gelo na forma de lobo",
    killerDetail:
      "Na forma de lobo (Geonor, o Lobo Pútrido), círculos de gelo se formam em volta da espada cravada no chão e congelam quem pisar neles. Na fase 2, feixes lunares caem na arena inteira e, abaixo de 25% de vida, ficam vermelhos.",
    whatToDo: [
      "Desvie para o lado, não para trás: se a investida dele errar, ele gira com um corte grande nas costas.",
      "Saiu círculo de gelo no chão? Sai dele na hora e não luta em cima dele.",
      "Quando ele some na névoa e fica invulnerável, continue andando e mate os lobisomens até ele voltar.",
    ],
    prep: "Antes da luta, a chefe opcional Beira, em Clearfell, dá +10% de resistência a gelo permanente. Chegue pelo menos no nível 15.",
  },
  {
    key: "jamanra",
    stageId: "act2",
    actLabel: "Ato 2",
    name: "Jamanra, a Abominação",
    area: "Couraçado",
    areaLevel: 31,
    damage: "Raio e Físico",
    resistanceHelp: "Raio",
    resistanceDetail:
      "A maior parte do dano que mata aqui é raio: pilares, orbes e raios na fase 2. Resistência a raio positiva muda a luta inteira.",
    killerMechanic: "Tempestade de areia e pilares ligados",
    killerDetail:
      "Na tempestade de areia, fora da proteção você toma dano contínuo e fica lento. Na fase 1, ele crava pilares que explodem ou se ligam com um feixe de raio: andar entre dois pilares é morte quase certa.",
    whatToDo: [
      "Começou a tempestade? Corre para a zona segura atrás da Sekhema Asala e fica lá até a tempestade acabar, matando o que se aproximar.",
      "Nunca ande entre dois pilares. Contorna por fora, mesmo que demore mais.",
      "Na fase 2, deixe espaço livre para desviar dos tornados de areia e da fileira de orbes de raio, sem se encurralar na borda.",
    ],
    prep: "O santuário das Irmãs de Garukhan, nas Torres de Deshar, dá +10% de resistência a raio permanente. Um ou dois níveis acima do 31 e botas com velocidade de movimento ajudam muito.",
  },
  {
    key: "doryani",
    stageId: "act3",
    actLabel: "Ato 3",
    name: "Doryani, o Taumaturgo Real",
    area: "As Câmaras Sombrias",
    areaLevel: 45,
    damage: "Fogo, Raio, Gelo e Físico",
    resistanceHelp: "Fogo e Raio primeiro, Gelo logo atrás",
    resistanceDetail:
      "É o único chefe final que usa os quatro tipos de dano. Não adianta fechar só uma resistência: as três elementais precisam estar equilibradas e altas.",
    killerMechanic: "O Triunfo de Doryani, a máquina da fase 2",
    killerDetail:
      "Aos 50% de vida, ele entra na máquina de guerra Triunfo de Doryani e volta com vida cheia. Os golpes de impacto dela são o que mais mata, e no fim ela se enrola, persegue você e cai com um impacto enorme, depois de uma explosão de raio.",
    whatToDo: [
      "Na fase 1, fique em distância média: saia dos círculos laranja antes de explodirem e não chegue perto dos cristais vermelhos no chão.",
      "Na fase 2, fique atrás da máquina, mas não colado nela: a maioria dos impactos erra quem está atrás.",
      "Quando os lasers girarem saindo da traseira, fique perto da máquina e corra em círculo atrás do feixe.",
      "No impacto final, guarde o rolamento e a velocidade de movimento: é a hora de sair da área, não de rolar dentro dela.",
    ],
    prep: "No Maquinário de Jiquani você pega +10% de resistência a fogo permanente, que ajuda direto aqui. Botas com velocidade de movimento fazem diferença real no fim da luta.",
  },
  {
    key: "tavakai",
    stageId: "act4",
    actLabel: "Ato 4",
    name: "Tavakai, o Caudilho",
    area: "Coração da Tribo",
    areaLevel: 53,
    damage: "Físico, Fogo e Gelo",
    resistanceHelp: "Todas equilibradas, mirando o teto de 75%",
    resistanceDetail:
      "O dano principal é físico, mas na fase final a arena soma fogo e gelo ao mesmo tempo. Chegar com as três resistências elementais altas é o que separa uma luta longa de uma luta impossível.",
    killerMechanic: "O chão da fase final",
    killerDetail:
      "São três formas numa luta só: o Caudilho, o Caído e o Consumido. Na forma final, campos de espinhos ficam no chão, um orbe solar incendeia o solo e um feixe lunar causa dano de gelo contínuo, enquanto ele encadeia golpes de impacto várias vezes seguidas.",
    whatToDo: [
      "Fique atrás dele: a maioria dos golpes grandes acerta só a frente.",
      "Ele fugiu para a arena redonda de pedra? A luta não acabou: segue ele e continua.",
      "Na fase final, lute pelo meio da arena e saia do chão queimando na hora, sem terminar a conjuração.",
      "Marcador vermelho no chão é onde o próximo impacto cai: anda para fora antes de atacar de novo.",
    ],
    prep: "Nos Salões dos Mortos, os três testes dão atributo ou +5% numa resistência à sua escolha. Chegue perto do nível 53, com os frascos no tier atual.",
  },
];

export function stageById(id: string): Stage {
  return STAGES.find((s) => s.id === id) ?? STAGES[0]!;
}

export function nextStage(id: string): Stage | null {
  const idx = STAGES.findIndex((s) => s.id === id);
  if (idx < 0 || idx >= STAGES.length - 1) return null;
  return STAGES[idx + 1]!;
}
