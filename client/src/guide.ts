// Guia do Dutchis: Sombra rumo a Assassino, duas adagas, veneno e
// Escuridão (Path of Exile 2 1.0, liga Conquerors of Wraeclast).
// Nomes na localização oficial em português, conferidos no poe2db.tw/pt
// e na conversa de build com o Celso (dez/2026). Sem armadilhas:
// as habilidades da build exigem adaga, então martelo não serve.

export interface GuideStep { key: string; title: string; detail: string; }
export interface Stage {
  id: string; label: string; shortLabel: string; focus: string;
  steps: GuideStep[]; gemPriority: string[];
  gems: { name: string; supports: string; supportsLabel?: string; note: string }[];
  gear: string[]; extra?: { title: string; body: string };
}

export const ROTATION =
  "Grupo: Mortalha para entrar em Furtividade, Lâmina da Noite saindo dela para limpar e acumular Escuridão, Facas Etéreas para empalar. Chefe: repita Mortalha e Facas Etéreas e feche com Golpe da Víbora, que envenena e arranca os empalamentos.";

const CORE_GEMS = [
  { name: "Golpe da Víbora", supports: "Veneno Ascendente · Área Concentrada", note: "Primeira gema lapidada; dano de alvo único e veneno" },
  { name: "Facas Etéreas", supports: "Brutalidade I · Recuo I", note: "Empala e prepara o golpe final" },
  { name: "Lâmina da Noite", supports: "Sintonia com a Eletricidade · Avivamento", note: "Limpeza saindo da Furtividade; acumula Escuridão" },
  { name: "Mortalha", supports: "Ocultar", note: "Entra em Furtividade e reposiciona" },
];
const CORE_PRIORITY = ["Lâmina da Noite", "Golpe da Víbora", "Facas Etéreas", "Mortalha"];
// Atos 1 e 2, na ordem combinada com o Celso: vida máxima e
// resistências primeiro (a prioridade entre elas sai dos valores
// atuais da ficha, via {prioridadeResistencias}), base híbrida na
// campanha, botas com velocidade de movimento em destaque e só
// então as adagas.
const GEAR_EARLY = [
  "Vida máxima e resistências primeiro, com prioridade para {prioridadeResistencias} (hoje: {resistenciasHoje})",
  "Base híbrida na campanha: evasão com escudo de energia ou armadura com escudo de energia. Evasão pura é fraca no início e assume depois, nos mapas; armadura pura não é a defesa do Sombra",
  "Botas com velocidade de movimento, em destaque: é defesa e posicionamento nesta build",
  "Adagas com dano físico alto e velocidade de ataque (as duas mãos)",
  "Dano de ataque / dano com adaga em anéis e luvas",
];

export const STAGES: Stage[] = [
  {
    id: "act1", label: "Ato 1", shortLabel: "Ato 1",
    focus: "Dutchis, Sombra nível {nivel} no Acampamento Clearfell, rumo a Assassino: duas adagas, veneno e Escuridão. Monte o núcleo de quatro gemas, pegue Mãos Ágeis nas passivas e priorize vida máxima e suas resistências mais fracas hoje, com prioridade para {prioridadeResistencias} ({resistenciasHoje}).",
    gemPriority: CORE_PRIORITY,
    steps: [
      { key: "d1-viper", title: "Golpe da Víbora é sua primeira gema", detail: "Já lapidada primeiro, como combinado. Suportes alvo: Veneno Ascendente e Área Concentrada. É o golpe de alvo único: envenena e arranca os empalamentos das Facas Etéreas." },
      { key: "d1-shroud", title: "Mortalha com Ocultar: o botão da Furtividade", detail: "A Mortalha te coloca em Furtividade e reposiciona. Toda emboscada começa nela: entre escondido, saia atacando. Suporte alvo: Ocultar." },
      { key: "d1-knives", title: "Facas Etéreas com Brutalidade I e Recuo I", detail: "Arremessa o leque de adagas e empala os inimigos. Em Furtividade, prepara o terreno sem se expor; depois o Golpe da Víbora colhe o empalamento." },
      { key: "d1-blade", title: "Lâmina da Noite vira sua limpeza", detail: "Suportes alvo: Sintonia com a Eletricidade e Avivamento. Saindo da Furtividade ela avança e corta a área inteira, espalha Escuridão e, nas mortes, acumula Escuridão para a próxima emboscada." },
      { key: "d1-passives", title: "Passivas: Mãos Ágeis primeiro, pelo lado da Sombra", detail: "Comece pelo lado da Sombra até o notável Mãos Ágeis (8% de velocidade de habilidades, +5 de Destreza e Inteligência). Depois Pontos Fracos e Ataque de Concussão. Prioridade da campanha: dano de ataque e de adaga, velocidade de habilidades e de ataque, empalamento e veneno; defesa logo depois." },
      { key: "d1-daggers", title: "Duas adagas com dano físico e velocidade", detail: "Arma é o maior ganho de dano agora: adaga nas duas mãos, dano físico e velocidade de ataque acima de tudo. Martelo não serve nesta build, porque as habilidades exigem adaga." },
      { key: "d1-resist", title: "Suba suas resistências mais fracas", detail: "Suas resistências hoje: {resistenciasHoje}. Prioridade agora: {prioridadeResistencias}. Procure essas resistências em peças e encaixes, sem perder vida máxima, e prefira base híbrida de evasão com escudo de energia ou armadura com escudo de energia." },
      { key: "d1-geonor", title: "Antes do Conde Geonor: resistência a gelo", detail: "A chefe opcional Beira, em Clearfell, dá +10% de resistência a gelo permanente. Pegue antes da Mansão de Ogham e entre na luta com frascos cheios; detalhes na aba Chefes." },
    ],
    gems: CORE_GEMS, gear: GEAR_EARLY,
    extra: { title: "Busca no vendedor (cliente em português)", body: "Vida Máxima|Resistência|Velocidade de Movimento|Dano Físico|Velocidade de Ataque" },
  },
  {
    id: "act2", label: "Ato 2", shortLabel: "Ato 2",
    focus: "Nível {nivel}: o núcleo de quatro gemas segue igual. O salto vem de adagas melhores, suportes novos nos encaixes que abrirem e da primeira ascendência rumo a Assassino.",
    gemPriority: CORE_PRIORITY,
    steps: [
      { key: "d2-daggers", title: "Troque as adagas a cada base nova", detail: "Confira vendedores e quedas sempre: dano físico e velocidade de ataque nas duas adagas valem mais que qualquer outro afixo neste ponto." },
      { key: "d2-sockets", title: "Encaixe novo vai para a Lâmina da Noite e o Golpe da Víbora", detail: "Quando abrir encaixe de suporte, priorize suas duas habilidades de dano. Mantenha os suportes alvo do Ato 1 e suba o tier quando o jogo oferecer." },
      { key: "d2-passives", title: "Passivas: dano, velocidade, empalamento e veneno", detail: "Depois de Mãos Ágeis, Pontos Fracos e Ataque de Concussão, siga dano de ataque e de adaga, velocidade de habilidades e de ataque, empalamento e veneno. Defesa entra logo depois, sem deixar a vida para trás." },
      { key: "d2-ascendancy", title: "Primeira ascendência: Assassino", detail: "Na primeira provação, escolha a ascendência Assassino e os pontos que reforçam Furtividade, emboscada, Escuridão e veneno, na ordem que a tela apresentar. Sem armadilhas: a rota é adaga na mão." },
      { key: "d2-resist", title: "Resistências: confira depois da troca de ato", detail: "Suas resistências hoje: Fogo {fogo}%, Frio {gelo}%, Elétrica {raio}% e Caos {caos}%. A penalidade do ato novo derruba os números; reponha primeiro a mais fraca. O santuário das Irmãs de Garukhan, nas Torres de Deshar, dá +10% de resistência elétrica permanente, ótimo antes da Jamanra." },
      { key: "d2-boots", title: "Botas com velocidade de movimento", detail: "Velocidade de movimento é defesa nesta build: entrar, emboscar e sair antes da resposta. Um par com 20% ou mais muda o ato." },
    ],
    gems: CORE_GEMS, gear: GEAR_EARLY,
  },
  {
    id: "act3", label: "Ato 3", shortLabel: "Ato 3",
    focus: "Nível {nivel}: mesmo núcleo, dano maior. Adagas e suportes acompanham o nível, resistências equilibradas e a segunda ascendência do Assassino.",
    gemPriority: CORE_PRIORITY,
    steps: [
      { key: "d3-gems", title: "Suba os suportes de tier", detail: "Troque os suportes do núcleo pelas versões de tier maior quando aparecerem, começando por Lâmina da Noite e Golpe da Víbora. Nível de gema principal também é dano direto: mantenha as quatro no teto que seu nível permite." },
      { key: "d3-daggers", title: "Adagas: dano físico, velocidade e crítico", detail: "Além de dano físico e velocidade de ataque, chance e dano crítico começam a pesar. Dano de ataque em anéis e luvas acompanha." },
      { key: "d3-resist", title: "Equilibre as três resistências elementais", detail: "Suas resistências hoje: {resistenciasHoje}. Mire as três elementais altas e equilibradas, com prioridade para {prioridadeResistencias}, e mantenha o caos positivo." },
      { key: "d3-ascendancy", title: "Segunda ascendência do Assassino", detail: "Reforce o que a build já faz: Furtividade, Escuridão, veneno e emboscada. Se um ponto oferecer defesa sem custar o núcleo, ele vale mais que dano marginal." },
      { key: "d3-defense", title: "Defesa: vida, evasão e escudo de energia", detail: "Você luta de perto: vida máxima em todas as peças que der, evasão e escudo de energia nas bases. Frasco de vida no tier atual, sempre." },
    ],
    gems: CORE_GEMS,
    gear: ["Adagas com dano físico, velocidade de ataque e crítico", "Resistências elementais equilibradas e caos positivo", "Vida máxima", "Velocidade de movimento nas botas", "Dano de ataque / dano com adaga em anéis e luvas", "Evasão e escudo de energia nas bases"],
  },
  {
    id: "act4", label: "Ato 4", shortLabel: "Ato 4",
    focus: "Nível {nivel}: reta final da campanha. Núcleo fechado, resistências mirando o teto e adagas no melhor dano físico que aparecer.",
    gemPriority: CORE_PRIORITY,
    steps: [
      { key: "d4-resist", title: "Resistências mirando o teto de 75%", detail: "Suas resistências hoje: Fogo {fogo}%, Frio {gelo}%, Elétrica {raio}% e Caos {caos}%. Com a penalidade do ato, reponha o que caiu antes de avançar." },
      { key: "d4-daggers", title: "Melhores adagas da campanha", detail: "Dano físico e velocidade de ataque nas duas mãos, crítico em seguida. É o investimento que atravessa para os mapas." },
      { key: "d4-ascendancy", title: "Terceira ascendência do Assassino", detail: "Complete a rota de Furtividade, Escuridão e veneno. A última provação fecha a ascendência já pensando nos mapas." },
      { key: "d4-maps-prep", title: "Prepare a entrada nos mapas", detail: "Frascos no tier atual, resistências altas, vida sólida e o combo ensaiado: Mortalha, Lâmina da Noite, Facas Etéreas, Golpe da Víbora." },
    ],
    gems: CORE_GEMS,
    gear: ["Adagas com dano físico alto, velocidade e crítico", "Resistências elementais perto do teto de 75%", "Vida máxima", "Velocidade de movimento nas botas", "Dano de ataque e crítico em anéis, luvas e amuleto"],
  },
  {
    id: "endgame", label: "Endgame", shortLabel: "Endgame",
    focus: "Nível {nivel}: mapas com o mesmo núcleo. O refinamento é adaga, crítico, veneno e defesa, sem trocar a identidade da build.",
    gemPriority: CORE_PRIORITY,
    steps: [
      { key: "d5-ascendancy", title: "Feche a ascendência do Assassino", detail: "Última provação: complete os pontos de Furtividade, Escuridão, veneno e emboscada." },
      { key: "d5-daggers", title: "Adagas de endgame", detail: "Dano físico, velocidade de ataque e crítico nas duas mãos. Cada troca de adaga é o maior salto de dano disponível." },
      { key: "d5-defense", title: "Defesa para mapear sem cair", detail: "Resistências no teto, caos positivo, vida alta e camadas de evasão e escudo de energia. Morte em mapa custa o mapa e a experiência." },
      { key: "d5-refine", title: "Refine veneno, empalamento e Escuridão", detail: "Com a base fechada, o ganho vem de magnitude de veneno, empalamento e dos nós que alimentam a emboscada saindo da Furtividade." },
    ],
    gems: CORE_GEMS,
    gear: ["Adagas com dano físico, velocidade e crítico altos", "Resistências no teto e caos positivo", "Vida máxima e camadas de evasão / escudo de energia", "Magnitude de veneno e empalamento", "Velocidade de movimento nas botas"],
  },
];

// ── Dicas de gameplay ─────────────────────────────────────────────
// Coisas práticas que o jogo não explica na tela. Fontes verificadas em
// dez/2026: guia de iniciantes do Guides Factory (dodge roll, corrida,
// frascos, checkpoints, aviso vermelho de chefe) e guia de chefes de ato
// do RaidDex (campanha). Ver DATA-PLAN.md.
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
// ato do RaidDex (campanha), com nomes e lugares na localização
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
      "Na fase final, lute pelo meio da arena e saia do chão queimando na hora, sem terminar a habilidade.",
      "Marcador vermelho no chão é onde o próximo impacto cai: anda para fora antes de atacar de novo.",
    ],
    prep: "Nos Salões dos Mortos, os três testes dão atributo ou +5% numa resistência à sua escolha. Chegue perto do nível 53, com os frascos no tier atual.",
  },
];


// ── Textos que citam números do personagem ────────────────────────
export interface CharacterNumbers {
  spiritFree: number; resFire: number; resCold: number;
  resLightning: number; resChaos: number;
}
// Ficha inicial do Dutchis (captura de 13/dez/2026), usada só como
// reserva enquanto nenhum snapshot foi importado.
const DEFAULT_NUMBERS: CharacterNumbers = {
  spiritFree: 0, resFire: 10, resCold: 10, resLightning: 0, resChaos: 0,
};

// As duas resistências mais fracas abaixo de 25%, da mais fraca para
// a menos fraca: é a prioridade de gear de hoje, derivada da ficha
// importada. Quando uma importação subir essas resistências, a
// prioridade muda sozinha; sem nenhuma abaixo de 25%, vira manter o
// equilíbrio. Nenhum texto do guia fixa uma resistência como zerada.
function resistancePriority(c: CharacterNumbers): string {
  const entries: [string, number][] = [
    ["fogo", c.resFire],
    ["frio", c.resCold],
    ["elétrica", c.resLightning],
    ["caos", c.resChaos],
  ];
  const weakest = entries
    .filter(([, value]) => value < 25)
    .sort((a, b) => a[1] - b[1])
    .slice(0, 2);
  if (weakest.length === 0) return "manter as quatro resistências equilibradas";
  return weakest.map(([label, value]) => `${label} (${value}%)`).join(" e ");
}

export function dynamicStepDetail(_key: string, detail: string, character: CharacterNumbers | null): string {
  const c = character ?? DEFAULT_NUMBERS;
  return detail
    .replaceAll("{resistenciasHoje}", `Fogo ${c.resFire}%, Frio ${c.resCold}%, Elétrica ${c.resLightning}% e Caos ${c.resChaos}%`)
    .replaceAll("{prioridadeResistencias}", resistancePriority(c))
    .replaceAll("{fogo}", String(c.resFire))
    .replaceAll("{gelo}", String(c.resCold))
    .replaceAll("{raio}", String(c.resLightning))
    .replaceAll("{caos}", String(c.resChaos))
    .replaceAll("{espirito}", String(c.spiritFree));
}
export function dynamicFocus(focus: string, charLevel: number | null, character?: CharacterNumbers | null): string {
  return dynamicStepDetail("", focus, character ?? null)
    .replace("{nivel}", charLevel != null ? String(charLevel) : "7");
}
export function dynamicGear(item: string, character: CharacterNumbers | null): string {
  return dynamicStepDetail("", item, character);
}
export function stageById(id: string): Stage { return STAGES.find((s) => s.id === id) ?? STAGES[0]!; }
export function nextStage(id: string): Stage | null {
  const idx = STAGES.findIndex((s) => s.id === id);
  if (idx < 0 || idx >= STAGES.length - 1) return null;
  return STAGES[idx + 1]!;
}
