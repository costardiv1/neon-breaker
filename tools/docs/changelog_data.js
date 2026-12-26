// Version history of Neon Breaker. Shared by the Word changelog and CHANGELOG.md.
module.exports = [
  {
    v: '0.22.0', date: '26/12/2026', title: 'Abas no mapa e morte súbita nova',
    added: [
      'Abas no topo do mapa: CAMPANHA (a cidade com as fases), INFINITO (jogar e placar) e 1x1 (os três níveis da IA, com as suas vitórias e derrotas, e 2 jogadores). O botão 1x1 do menu abre o mapa já nessa aba.',
      'Botão RECOMEÇAR na pausa das fases.',
      'Relógio da fase na linha de baixo do placar, e o TEMPO da fase na tela LIMPO.',
      'Fase nova no capítulo 1: CASA (1-2), no lugar da RUA DE TERRA.',
      'Cartão que explica a MORTE SÚBITA na primeira vez que ela entra; a explicação também fica no GUIA da pausa.',
    ],
    changed: [
      'MORTE SÚBITA nova: entra quando faltam 7 blocos na fase. O disco começa a 1,1x e vai acelerando até 2,5x, e a música acelera junto. O disco não explode mais os blocos vizinhos.',
      'O INFINITO saiu da rua do mapa e fica só na aba INFINITO. Agora ele é liberado depois do 2º chefão (fase 2-5).',
      'MULTI cai com metade da chance de antes.',
      'PERFURAR: o disco não fica mais branco; agora uma coroa de espinhos gira em volta dele.',
      'MEGA LASER mais caro: 230, 460 e 790 moedas (quem já comprou fica com o nível que tem).',
    ],
    fixed: [
      'A PATENTE e SENTINELA: a fileira que o chefão chama não nasce mais encostada na faixa de blocos.',
    ],
  },
  {
    v: '0.21.0', date: '10/12/2026', title: 'Mais triângulos e FPS estável',
    added: [
      'Resolução automática: se a fase ou o 1x1 ficar abaixo de 50 FPS, o jogo diminui a resolução aos poucos até rodar liso (nunca abaixo da qualidade BAIXA). Escolher a qualidade de novo volta ao normal.',
    ],
    changed: [
      'Mais blocos triangulares: quase todas as fases ganharam um par novo de triângulos, inclusive o capítulo 1 (onde eles quebram com um golpe).',
    ],
    fixed: [],
  },
  {
    v: '0.20.1', date: '08/12/2026', title: 'Placar online e ajustes',
    added: [
      'Placar online do INFINITO ligado: o tempo das suas melhores partidas entra no ranking geral e no da semana, com o apelido que você escolher.',
      'Opção FPS nas configurações: mostra os quadros por segundo no canto de baixo da tela.',
    ],
    changed: [
      'Música um pouco mais alta.',
      'CURVA no 1x1: o disco faz uma curva bem mais forte e mais longa, e dois arcos giram em volta dele enquanto ele curva.',
    ],
    fixed: [
      'BREAKERS: os itens que se liberam com estrelas não mostram mais o "!" enquanto estão trancados.',
      'O triângulo de dentro dos blocos triangulares com mais vida agora fica centrado e paralelo à borda.',
    ],
  },
  {
    v: '0.20.0', date: '05/12/2026', title: 'Trilha sonora nova',
    added: [
      'Trilha sonora nova: 22 músicas 8-bit no lugar das feitas por código. O menu tem a sua, cada capítulo e cada chefão têm a deles, e elas ficam mais rápidas conforme o jogo avança. A demo do NEON FIGHTERS inteira toca a mais rápida de todas.',
      'O brilho da borda pulsa junto com as batidas da música, em todos os capítulos.',
      'Botão para ligar e desligar a música no menu inicial, ao lado do botão de cor.',
      'Fim da história: 3 s depois do "qua.", um ganso branco entra pulando, chega no breaker e, num clarão, os dois viram a nave do NEON FIGHTERS com as suas cores. Ao tocar em CONTINUAR, a nave dá uma abaixadinha e sai voando até sumir da tela, e aí começa a demo.',
      'O ACIONISTA: o laser dos olhos agora trava o breaker por meio segundo (com faíscas e o aviso TRAVADO).',
      'No PC, ESC (ou P) pausa e despausa a demo do NEON FIGHTERS e o 1x1.',
    ],
    changed: [
      'As músicas tocam em loop, param na pausa e nos anúncios, e ao trocar de tela a próxima começa na hora.',
      'Chips: 1 a cada 2 blocos (era 1 por bloco), 3 por acerto no chefão (era 5) e 45 por chefão derrotado (era 60); a fase continua dando 10. Os perks ficaram 35% mais caros.',
      'MORTE SÚBITA: começa mais cedo, o disco vai acelerando com o tempo e cada acerto explode os blocos vizinhos.',
      'Cápsulas: cada cápsula boa seguida aumenta um pouco a chance da próxima ser ruim, e uma ruim zera essa conta.',
      'PESADELO: 1 ? a menos em cada fase. No INFINITO, mais fileiras trazem ?, e no 1x1 cada leva tem 5 ?.',
      'Capítulo 1 mais leve: a 1-1 QUINTAL ganhou uma fileira, as fileiras de baixo da 1-1, 1-3 e 1-4 têm 1 de vida, e a 1-3 LAJE não tem mais blocos de 3 vidas. Na 2-1 HORA AVULSA, as fileiras da frente só têm blocos fortes nas pontas.',
      'Breakers: o segundo tracejado saiu; fica só o tracejado do meio.',
      'O ACIONISTA foge mais devagar no fim da luta, e dá para ver ele correndo com a maleta.',
      'CRÉDITOS: as músicas agora são faixas chiptune de uma playlist 8-bit de terceiros.',
      'A numeração das versões mudou: como o jogo ainda não foi lançado oficialmente, tudo virou 0.x.x (a 1.19.1 virou 0.19.1).',
    ],
    fixed: [
      'Na pausa do 1x1 e do NEON FIGHTERS durante a abertura, o título não aparece mais por trás dos botões.',
    ],
  },
  {
    v: '0.19.1', date: '05/12/2026', title: 'Efeitos mais altos',
    added: [],
    changed: [
      'Os efeitos sonoros novos estavam baixos demais e sumiam por baixo da música. Agora eles têm mais volume, e a música ficou um pouco mais baixa.',
      'No 1x1, o som do bloco é o mesmo da campanha: a nota sobe a cada bloco que o disco acerta antes de voltar a uma plataforma.',
    ],
    fixed: [],
  },
  {
    v: '0.19.0', date: '05/12/2026', title: 'Morte súbita e sons novos',
    added: [
      'MORTE SÚBITA (sugestão do Wesley): toda fase normal tem um relógio no topo. Quando ele zera, aparece o aviso na tela e o disco fica mais rápido a cada bloco quebrado. Chefes, fases bônus e o INFINITO ficam de fora.',
      'Quatro cápsulas novas no 1x1 (sugestão do Wesley): CONGELA trava o breaker do outro por 1,2 s, piscando antes; CURVA faz o seu próximo disco sair em curva; APAGÃO escurece o lado do outro por 3 s, só o rastro do disco aparece; ÍMÃ segura o próximo disco no seu breaker por até 2 s para você mirar.',
    ],
    changed: [
      'Todos os efeitos sonoros foram refeitos, mais macios e combinando entre si (as músicas ficaram como estavam). O bloco quebrando agora também é de vidro, e a derrota ficou mais grave e bonita.',
      'Cada breaker tem o seu som: a batida do disco e o zumbido de quando ele se mexe mudam de um formato para o outro.',
      'O jogo fica todo mudo na pausa e durante os anúncios, e o som volta ao continuar.',
      'No modo PESADELO, o chefe começa na fúria com uma barra só, com a vida inteira dele e mais 20%.',
      'BREAKERS: a opção de linha tracejada saiu, e DETALHES agora também apaga o tracejado do meio e o contorno do emblema.',
    ],
    fixed: [
      'No modo PESADELO, o chefe vinha só com metade da vida.',
      'No app, a música tocava por baixo do anúncio.',
    ],
  },
  {
    v: '0.18.1', date: '04/12/2026', title: 'Tela cheia e som de vidro',
    added: [
      'No app, quando sai uma versão nova na Play Store, a tela de atualização do Google abre sozinha logo depois de abrir o jogo. Ela baixa e reinicia o jogo, sem precisar ir até a loja.',
    ],
    changed: [
      'O app agora ocupa a tela inteira: os botões de navegação do Android e a barra de cima somem durante o jogo e voltam por um instante com um deslize da borda.',
      'Som novo do disco batendo no bloco: no lugar do bipe curto e áspero, um toque macio de vidro neon, que continua subindo de nota no combo.',
    ],
    fixed: [],
  },
  {
    v: '0.18.0', date: '03/12/2026', title: 'O calendário do desafio',
    added: [
      'O DESAFIO DO DIA virou um calendário do mês. Hoje é de graça e vale 20 moedas; um dia passado abre com um anúncio (uma vez, depois fica aberto) e vale 10 moedas. Os dias vencidos ganham um ✓, e as setas mostram os meses anteriores.',
    ],
    changed: [
      'A fase do dia agora é criada do zero, com faixas de formatos diferentes, triângulos nos cantos, hexágonos, vírus e duas mecânicas sorteadas. Ela nunca se repete e é igual para todo mundo.',
    ],
    fixed: [
      'RESETAR PROGRESSO agora também apaga as estrelas, as fases secretas, o desafio do dia e o modo pesadelo.',
    ],
  },
  {
    v: '0.17.1', date: '03/12/2026', title: 'A laje',
    added: [],
    changed: [
      'A fase 1-3 (LAJE) foi redesenhada: caixa d\'água em cima, a laje inteira, colunas embaixo e outra laje. Antes ela era um zigue-zague quase igual ao da 1-2.',
    ],
    fixed: [],
  },
  {
    v: '0.17.0', date: '03/12/2026', title: 'Blocos com função',
    added: [
      'Cada formato de bloco tem uma função: o TRIÂNGULO desvia o disco para o lado (2 batidas, 1 no capítulo 1), o HEXÁGONO é o bloco que explode, com o desenho de uma bomba, e o LOSANGO é o vírus, que espalha losangos em volta.',
      'Triângulos nas fases: 2 na 2-4 (CORUJÃO) e pelo menos um par em cada fase do capítulo 3 em diante. Na META DO TRIMESTRE eles formam a linha do gráfico subindo.',
      '1x1 contra a IA com 3 níveis, FÁCIL, NORMAL e DIFÍCIL, cada um com o seu recorde.',
    ],
    changed: [
      'MEIO BLOCO, BARRA e PINO saíram do jogo, e o bloco com X virou o HEXÁGONO.',
      'Todos os blocos, formatos e explosivos na cor do tema.',
      'Os blocos de formato não têm mais cartão de tutorial.',
      'A fase 3-1 (EXPEDIENTE) foi redesenhada, com colunas de baias e corredores, para não ficar parecida com a 2-1.',
      'Na parte de baixo das fases, que repete a de cima espelhada, os triângulos também ficam espelhados.',
      'PERFURAR dura 5 s em vez de 8, e no capítulo 1 aparece bem menos.',
      'Itens bloqueados por estrelas mostram quantas você tem e quantas pede, como "★ 36 / 150".',
      'BREAKERS na pausa: VOLTAR desfaz as trocas e a fase continua; RECOMEÇAR usa as trocas e a fase começa do zero.',
      'NEON FIGHTERS: na abertura, a linha "o breaker virou nave" agora é "o breaker ganhou asas".',
    ],
    fixed: [
      'O bloco ? não cai mais em triângulo ou outro formato, onde o ? ficava para fora do bloco.',
      'No mapa, a pontuação e as estrelas das fases não passam mais por cima do painel do capítulo.',
      'Algumas fases secretas tinham buracos no lugar de blocos antigos; agora eles são blocos normais e hexágonos.',
      'Na pausa, o aviso do VOLTAR e do RECOMEÇAR não passa mais por cima dos botões dos perks.',
    ],
  },
  {
    v: '0.16.0', date: '01/12/2026', title: 'Estrelas, segredos e pesadelos',
    added: [
      'Estrelas: cada fase e cada chefão dá até 3, uma por passar, uma por passar sem perder vida e uma por passar dentro do tempo. A tela LIMPO mostra o que cada uma pede, o mapa mostra as estrelas de cada fase e o total (até 150). As fases já vencidas começam com 1 estrela.',
      '10 fases secretas, uma por capítulo, com a mecânica do capítulo levada ao extremo. Abrem com 12 das 15 estrelas do capítulo, no portão ao lado do VOLTAR do mapa. A primeira vitória vale 30 moedas.',
      'Cosméticos de estrela: o rastro COMETA (50 estrelas), o emblema ESTRELA (100) e o disco DOURADO (150).',
      'MODO PESADELO, depois de zerar: as 50 fases com uma mecânica a mais, blocos mais fortes e chefões que já começam na fúria. O botão fica no canto do mapa, e o progresso é separado.',
      'DESAFIO DO DIA: uma fase nova a cada dia, igual para todo mundo, com duas mecânicas sorteadas. A primeira vitória do dia vale 20 moedas.',
      'Blocos de outros formatos: MEIO BLOCO, BARRA (duas casas, 3 batidas), TRIÂNGULO (desvia o disco para o lado) e PINO (rebate como fliperama), cada um com um cartão na primeira vez.',
      'Perk passivo AMPULHETA: os poderes duram até 60% mais e as desvantagens até 50% menos.',
      'Botão BREAKERS na pausa: troca o visual e os perks sem sair da fase.',
      'NEON FIGHTERS: toque duplo em qualquer lugar solta a ONDA DE CHOQUE.',
    ],
    changed: [
      'A partir do capítulo 4, as fases têm uma fileira a mais e menos buracos.',
      'PERFURAR já aparece desde o capítulo 1.',
    ],
    fixed: [],
  },
  {
    v: '0.15.2', date: '01/12/2026', title: 'O CENSOR e as moedas',
    added: [],
    changed: [
      'O CENSOR ficou mais justo: a lente é maior, ele anda mais devagar enquanto ela está aberta e fica aberto mais tempo (4,2 s em vez de 3,6 s; 2,9 s em vez de 2,6 s na fúria).',
      'Moedas: as fases soltam um pouco mais (8% por bloco em vez de 7%) e os chefões um pouco menos (os blocos da faixa soltam 40% menos e o prêmio por derrotar caiu de 15 + 3 por capítulo para 12 + 2 por capítulo).',
    ],
    fixed: [
      'Nos chefões que infectam blocos, o bloco ? não fica mais com um vírus por cima: o vírus não pega no ? e o ? não pula para bloco infectado.',
    ],
  },
  {
    v: '0.15.1', date: '30/11/2026', title: 'Blocos no lugar',
    added: [],
    changed: [],
    fixed: [
      'Blocos sobrepostos: nas fases com CONTÁGIO e DESLIZE (como a 6-3), quando um bloco novo completava uma fileira, os blocos dela ficavam parados fora do lugar e o novo nascia por cima.',
      'O chefão A PATENTE chamava a fileira de escudos em cima da faixa de blocos quando a torre afundava.',
      'As velas do O ACIONISTA viravam blocos fora da grade, meio por cima dos outros.',
    ],
  },
  {
    v: '0.15.0', date: '30/11/2026', title: 'O app Android',
    added: [
      'Versão Android do jogo para a Google Play, com o ícone do pato e tela de abertura em preto.',
      'No app, MOEDAS ×2 e +3 CORAÇÕES mostram um anúncio premiado de verdade (AdMob). Se não houver anúncio, aparece o de teste do jogo e o prêmio vem do mesmo jeito. No site nada muda.',
      'Botão voltar do Android: pausa a fase, continua na tela de pausa, faz o VOLTAR das outras telas e, no menu, deixa o jogo em segundo plano.',
      'Política de privacidade, em português e inglês, numa página do site.',
    ],
    changed: [
      'No app da loja não existe MODO DEV.',
      'Os anúncios do app passam a ser os reais, da conta AdMob do jogo.',
    ],
    fixed: [],
  },
  {
    v: '0.14.0', date: '30/11/2026', title: 'Neon Breaker em 8 idiomas',
    added: [
      'O jogo inteiro em inglês, espanhol, francês, alemão, italiano, japonês e chinês, além do português: menus, fases, chefões, cápsulas, perks, o diário, os anúncios, o 1x1, o NEON FIGHTERS e os créditos.',
      'OPÇÕES › IDIOMA, com as setas para trocar na hora. Na primeira vez o jogo abre no idioma do celular (em inglês se ele não estiver na lista).',
      'CRÉDITOS: seção AGRADECIMENTOS.',
      'AGRADECIMENTOS: agora com o nome da irmã, Nubia.',
    ],
    changed: [
      'CRÉDITOS: a tela rola e o texto some atrás do VOLTAR; os botões do GitHub e do Instagram ficam embaixo do texto.',
    ],
    fixed: [],
  },
  {
    v: '0.13.2', date: '30/11/2026', title: 'Corações de volta e rastro uniforme',
    added: [
      'FIM DE JOGO na campanha: o botão +3 CORAÇÕES mostra um anúncio e, no fim, a fase continua de onde parou, com 3 corações. Vale uma vez por tentativa (não aparece no INFINITO nem nos bônus).',
    ],
    changed: [
      'Chefões pagam menos moedas: 15 + 3 por capítulo (antes 20 + 5); no INFINITO, 8 (antes 10).',
    ],
    fixed: [
      'O raio do RELÂMPAGO que dava o golpe final no chefão não fica mais congelado atrás da tela CONCLUÍDO.',
      'O rastro do disco some por igual em qualquer caminho: uma reta longa não fica mais com um tom só, e as curvas (perto da gravidade e da SINGULARIDADE) não formam mais bolinhas.',
    ],
  },
  {
    v: '0.13.1', date: '27/11/2026', title: 'Blocos maiores e fases mais cheias',
    added: [
      'Três emblemas novos no BREAKERS, animados: GATINHO (220 moedas), PATINHO (250) e PEIXINHO (220).',
      'Nova logo: um patinho neon, no ícone do app e na tela inicial, embaixo do nome do jogo.',
      '1x1: nova cápsula PERFURAR. O disco de quem pega atravessa os blocos até o adversário rebater (ou o escudo dele devolver); sem disco indo para o outro lado, ela vale para a próxima rebatida ou o próximo lançamento.',
      'Toda fase ganhou até 3 fileiras novas embaixo (8 no máximo), espelhadas do próprio desenho. As novas só têm blocos comuns de 1 ou 2 toques, sem vírus nem gota. A 1-1 foi de 19 para 31 blocos e as fases mais cheias chegam a 60.',
    ],
    changed: [
      'Os blocos ficaram maiores: 71 × 36 (eram 66 × 28), com menos borda nos lados, e a parede começa um pouco mais abaixo. O ? dentro do bloco também cresceu.',
      'Cada fase tem de 5 a 9 blocos com ? (um a cada 6 blocos).',
      'Ligar o modo dev já liga o desbloquear tudo, com os perks no máximo; o painel dev ainda pode desligar.',
      'Mecânicas: o capítulo 1 ficou sem mecânica, só o básico. O DESLIZE passou para o capítulo 2 (LAN HOUSE), a GRAVIDADE para o capítulo 9 (TORRE AURUM), e os núcleos de gravidade saíram das fases dos capítulos 3 a 8 (TELA ACESA e TRENDING ganharam DESLIZE no lugar).',
      'O som do pato agora é uma gravação de verdade: um quack curto, de um efeito livre de direitos, com crédito na tela CRÉDITOS.',
      'O menu inicial e os outros menus (OPÇÕES, COR, 1x1, pausas, FIM DE JOGO, CONCLUÍDO e LIMPO) ficam centralizados na altura da tela; o VOLTAR e os ícones dos cantos continuam no lugar.',
      'Menu inicial: mais espaço entre o patinho e o botão JOGAR.',
      'As vidas viraram coraçõezinhos na cor do tema, na campanha e no 1x1 (cada lado na sua cor); a cápsula de vida também mostra um coração.',
      'A mecânica SEGURANÇA saiu do jogo: as fases da TORRE AURUM trocaram os feixes por núcleos de gravidade, e o INFINITO e a ATUALIZAÇÃO não sorteiam mais ela (na BACKUP entrou a BLINDAGEM e na ROOT a GRAVIDADE).',
    ],
    fixed: [
      'O ícone do navegador às vezes continuava o antigo por causa do cache; agora troca para o patinho.',
      'Créditos: em telas baixas, os botões do GitHub e do Instagram cobriam o texto; agora ficam dos lados do VOLTAR.',
      '1x1: os blocos tinham ficado menores que os da campanha; agora têm 71 × 36 como lá, e o disco cresceu um pouco (raio 14, era 12).',
      'No PC, o jogo ficava embaçado e com o brilho estourado quando aparecia pequeno na tela: agora ele é desenhado com pelo menos 720 pixels de largura e reduzido, e o brilho fica mais suave numa janela pequena.',
      'Menu secreto do modo dev: depois do DESATIVAR, a tela ficava pedindo a senha sem a caixa para digitar. Agora aparece MODO DEV DESATIVADO e o jogo volta ao menu.',
      'Mapa: o letreiro de um capítulo não fica mais em cima de uma fase, de um bônus, do INFINITO ou do nome de um chefão (o CENSURADO cobria a 7-1).',
      'Mapa: a linha acesa do caminho começa no prédio do topo, de onde a rua entra no mapa, e não mais no meio da rua antes da 1-1.',
    ],
  },
  {
    v: '0.13.0', date: '26/11/2026', title: 'Blocos com ?: as cápsulas saem só deles',
    added: [
      'Blocos com ?: agora as cápsulas só caem deles. Cada fase tem de 4 a 7 (um a cada 6 blocos), espalhados da fileira da frente até a do fundo, e em lugares diferentes cada vez que a fase começa. Um ? solta um power-up, ou um debuff 1 vez em cada 4 (menos com o perk SORTE). Nas lutas com chefão há sempre dois ? na faixa de blocos (três na fúria): quebrado, outro aparece em outro bloco depois de 5 s, e um ? que ninguém pega pula para outro bloco a cada 12 s. No INFINITO, cada fileira nova tem 35% de chance de trazer um ?.',
      '1x1 com blocos de ?: cada leva tem 4 (um na fileira de cada jogador e dois nas do meio), e só eles soltam cápsulas, que vão na direção de quem quebrou. Um ? quebrado volta em outro bloco 4 s depois.',
      'NEON FIGHTERS: botão da ONDA DE CHOQUE no canto inferior direito. Ele carrega com os inimigos derrubados (drone 5%, dardo 8%, tanque 20% e um pouco a cada acerto na COLMEIA); cheio, a onda sai da nave, apaga os tiros inimigos e tira 3 de vida dos inimigos (18 da COLMEIA). No PC, a tecla espaço também solta a onda.',
      'NEON FIGHTERS: cápsulas ? que atravessam a tela a cada 8 a 12 s (e caem dos tanques) e dão LASER +1, TIRO RÁPIDO, ESCUDO +1 ou ONDA CARREGADA. Elas substituem a cápsula P.',
      'Modo dev: o painel flutuante ganhou desbloquear tudo (e perks) e resetar progresso (com um segundo toque para confirmar).',
      'OPÇÕES › RESETAR PROGRESSO, embaixo de CRÉDITOS: o primeiro toque mostra CONFIRMAR? por 3 s e o segundo zera fases, recorde, chips, moedas, perks e itens.',
    ],
    changed: [
      'O menu BREAKERS segue o estilo dos outros menus: as abas são retângulos com ícone em cima do nome (a aberta fica acesa), o COMPRAR tem o ícone da moeda, TRACEJADA e DETALHES viraram linhas com switch, e os botões dos perks (COMPRAR/EVOLUIR e EQUIPAR) ficaram maiores, com ícone.',
      'A tela CONFIG. DEV saiu das OPÇÕES: o que só existia nela foi para o painel flutuante do modo dev.',
      'A linha MODO DEV continua nas OPÇÕES depois de desligada, com o switch apagado, e liga de novo com um toque, sem precisar da senha. O DESATIVAR do menu secreto (5 toques na versão) tranca o modo dev de novo e tira a linha.',
      'As OPÇÕES ficam centralizadas na tela, entre o título e o VOLTAR.',
      'Os blocos comuns não soltam mais cápsulas ao acaso (eram 13%), e acertar o chefão também não (eram 20%): toda cápsula vem de um ?. No painel dev, o controle Cápsulas aleatórias começa em só ? e ainda liga a queda aleatória para testes.',
      'NEON FIGHTERS: a nave começa com 1 laser e chega a 4 (um dano tira um); o tiro sai a cada 0,18 s, 0,14 s ou 0,09 s com TIRO RÁPIDO; a nave tem velocidade máxima e uma aceleração curta, em vez de ir direto ao dedo.',
      'NEON FIGHTERS: todos os drones atiram, o canhão do tanque pisca em vermelho antes do leque, e os drones viraram quadricópteros com hélices girando.',
      'NEON FIGHTERS: o fundo deixou de ser o espaço. A nave sobrevoa um chão neon que rola: primeiro um campo de lavouras com casinhas, depois uma floresta e, a partir de 1 min 35, a cidade onde chega a COLMEIA.',
      'NEON FIGHTERS: a abertura digita três linhas da história antes da primeira horda, e o registro 10 do diário conta que, sem O SISTEMA, as máquinas acordaram sozinhas e escolheram o outro lado.',
      'No PC (sem toque), o jogo tem sempre o formato de um celular, 720 × 1560: mudar o tamanho do navegador só aumenta ou diminui o jogo, com faixas escuras em volta. No celular ele continua enchendo a tela.',
    ],
    fixed: [
      'Ao desligar o modo dev (ou o desbloquear tudo), as peças da plataforma que o jogador não comprou nem liberou voltam para as gratuitas.',
      'BREAKERS: as bolinhas embaixo do nome seguem a ordem das setas, então a SISTEMA aparece em primeiro nas CORES; no RASTRO a ordem é PADRÃO, FAÍSCAS, PRISMA, PALETA, HÉLICE DUPLA, ECO e, por último, DESLIGADO.',
      'Os rastros PADRÃO, PRISMA e PALETA ficavam fracos com o brilho neon desligado ou baixo: agora ficam mais grossos e fortes nesse caso.',
    ],
  },
  {
    v: '0.12.4', date: '23/11/2026', title: 'OPÇÕES em lista e cápsulas com ícone no 1x1',
    added: [
      'OPÇÕES › TUTORIAL agora diz VER e mostra só os cartões do tutorial, no meio da tela, sem entrar no jogo: as setas ‹ › passam os 7 cartões e o VOLTAR volta para as OPÇÕES.',
    ],
    changed: [
      'A numeração das versões foi corrigida daqui para frente: o segundo número muda quando entra algo grande e novo (modo, chefão, capítulo) e o terceiro nos ajustes. Recontando desde a 0.9, a 0.11.3 seria a 0.12.3, por isso esta versão é a 0.12.4.',
      'OPÇÕES em lista, uma linha embaixo da outra, com o ícone à esquerda do nome: EFEITOS, MÚSICA e VIBRAÇÃO têm um switch à direita; SENSIBILIDADE, QUALIDADE e NEON mostram o valor entre as setas ‹ ›; TUTORIAL e CRÉDITOS têm uma seta ›. SENSIBILIDADE, QUALIDADE, NEON e o modo dev ganharam ícones.',
      'O botão OPÇÕES do menu inicial voltou para a cor do tema, um pouco esmaecida.',
      '1x1: as cápsulas mostram um ícone no lugar do nome, como as da campanha (MAIOR, MENOR, VELOZ, ESCUDO, +1 DISCO e INVERTE).',
    ],
    fixed: [
      '1x1: as plataformas não atravessam mais a borda do campo, nem quando crescem encostadas na parede.',
    ],
  },
  {
    v: '0.11.3', date: '23/11/2026', title: 'Todos os menus no estilo do menu inicial',
    added: [],
    changed: [
      'Todos os menus seguem o estilo do menu inicial: retângulos com o ícone em cima e o nome embaixo. As pausas (fases, 1x1 e FIGHTERS), o fim de jogo, o capítulo concluído, a recompensa e as telas finais do 1x1 e do FIGHTERS viraram uma lista, um botão embaixo do outro, com o primeiro um pouco maior.',
      'Os botões do rodapé (VOLTAR, CANCELAR, CONTINUAR e PULAR) ganharam ícone e o mesmo formato, em todas as telas.',
      'O sino (NOVIDADES) e o troféu (PLACAR) saíram do menu inicial. O placar do INFINITO continua no fim de jogo do INFINITO.',
      'A cor do tema saiu das OPÇÕES e virou um ícone redondo de paleta no canto superior direito do menu inicial. As OPÇÕES ficaram com EFEITOS, MÚSICA, VIBRAÇÃO, TUTORIAL e CRÉDITOS, também em retângulos.',
    ],
    fixed: [],
  },
  {
    v: '0.11.2', date: '23/11/2026', title: 'Bipe da contagem no 1x1 e ícone do MINI DISCO',
    added: [],
    changed: [
      '1x1: a contagem NOVA LEVA EM 3, 2, 1 ganhou um bipe próprio, bem mais audível que o clique dos botões: um bipe em cada número (inclusive no 3), mais agudo no 1, e o pulso quando os blocos voltam.',
      'Cápsula MINI DISCO com o ícone da mesma família do MEGA DISCO: um anel com um ponto no meio, só que pequeno.',
      'O 1x1 voltou para o menu inicial, ao lado do BREAKERS, e saiu do mapa (lá fica só o VOLTAR). No fim e na pausa do 1x1, o botão MAPA virou MENU.',
      'Menu inicial em lista: botões retangulares um embaixo do outro, cada um com o ícone em cima e o nome embaixo: JOGAR (um pouco maior), BREAKERS, 1x1 e OPÇÕES, este numa cor fixa (branco acinzentado) que não muda com o tema. A engrenagem saiu do canto; o troféu e o sino continuaram em cima.',
      '1x1: o mesmo tempo para lançar dos dois lados. Quem está embaixo também tem 6 s para soltar o dedo; depois disso o disco sai sozinho, como já era com o jogador de cima no modo 2 jogadores. Vale também contra a IA.',
    ],
    fixed: [],
  },
  {
    v: '0.11.1', date: '21/11/2026', title: 'O disco da campanha no 1x1 e o INFINITO depois da 2-1',
    added: [],
    changed: [
      '1x1 com o disco e o rastro do resto do jogo: os discos usam o desenho e o rastro escolhidos no BREAKERS, com os mesmos efeitos de batida da campanha (a luz na plataforma, as faíscas, os blocos se desfazendo em quadradinhos e os anéis). Cada disco continua na cor de quem tocou nele por último.',
      'Mapa: a rua do INFINITO agora sai depois da fase 2-1, e não logo depois do SENTINELA, para combinar com o caminho. O INFINITO é liberado ao vencer a 2-1.',
    ],
    fixed: [],
  },
  {
    v: '0.11.0', date: '21/11/2026', title: '1x1 com 2 jogadores no mesmo celular',
    added: [
      '1x1 com 2 jogadores: ao tocar no 1x1 no mapa, o jogador escolhe CONTRA A IA ou 2 JOGADORES. Com 2 jogadores, o celular fica deitado entre os dois e cada um arrasta na sua metade da tela; os dois podem mexer ao mesmo tempo, e cada um solta o dedo para lançar o seu disco. Os textos de quem está em cima (cápsulas, -1 VIDA, SOLTE PARA LANÇAR e quem venceu) aparecem virados para ele. No HUD os lados viram J1 (embaixo) e J2 (em cima). As partidas de 2 jogadores não contam nas vitórias e derrotas contra a IA.',
    ],
    changed: [],
    fixed: [],
  },
  {
    v: '0.10.1', date: '21/11/2026', title: '1x1 com o visual da campanha',
    added: [
      'Contagem regressiva antes da NOVA LEVA no 1x1: quando a faixa é limpa, aparece NOVA LEVA EM 3, 2, 1 no meio do campo, e depois os blocos acendem um de cada vez, em ordem aleatória. Os discos só batem nos blocos que já apareceram.',
    ],
    changed: [
      'O 1x1 ganhou o visual da campanha: os mesmos blocos das fases (com os detalhes de batidas e o brilho apagando a cada batida), o quadriculado do fundo e a moldura com os cantos arredondados. Cada metade do campo fica na cor do seu lado, com luzes correndo pelas bordas e um brilho quando um disco bate nelas.',
    ],
    fixed: [
      'A cápsula VELOZ deixava o disco rápido nas duas direções. Agora ele só fica mais rápido indo para o lado do adversário; voltando de um bloco ou do escudo, retoma a velocidade normal.',
    ],
  },
  {
    v: '0.10.0', date: '21/11/2026', title: '1x1 com dois discos e cápsulas',
    added: [
      '1x1 com dois discos: cada lado saca o seu, então sempre tem um vindo na sua direção. Deixar qualquer um passar tira uma vida, e o disco perdido volta para quem o deixou passar. São 7 vidas para cada um.',
      'Cápsulas no 1x1: às vezes um bloco quebrado solta uma cápsula, que vai na direção de quem quebrou o bloco. Quem pega fica com o efeito: MAIOR (plataforma maior), MENOR (a do outro encolhe), VELOZ (os discos que você rebate saem mais rápidos), ESCUDO (uma barreira que devolve um disco uma vez), +1 DISCO (sai mais um disco da sua plataforma) e INVERTE (o controle do outro fica invertido por 4 s). A IA também vai atrás das cápsulas dela. Os efeitos ativos aparecem perto de cada plataforma, com o tempo que falta.',
    ],
    changed: [
      'No 1x1, os discos começam mais lentos (500) e chegam no máximo a 740, para dar tempo de cuidar dos dois. A IA acompanha o próprio disco depois de rebater e reage mais rápido quando ele volta dos blocos.',
    ],
    fixed: [],
  },
  {
    v: '0.9.9', date: '21/11/2026', title: 'Uma IA mais humana no 1x1',
    added: [],
    changed: [
      'A IA do 1x1 joga como uma pessoa: demora um pouco para reagir depois da sua rebatida (às vezes demora mais), acelera e freia em vez de deslizar reto, passa um pouco do ponto e corrige, e só acerta a leitura conforme o disco chega perto. De vez em quando ela vai para o lado errado quando o disco vai bater na parede, e erra mais com o disco rápido e em ângulo fechado. Com o disco longe, ela volta para o meio sem pressa. Ficou mais fácil de ganhar: nos testes, um jogador médio passou a vencer cerca de 6 em cada 10 partidas (antes eram 3 ou 4).',
    ],
    fixed: [],
  },
  {
    v: '0.9.8', date: '21/11/2026', title: 'Os modos no mapa, blocos que apagam a cada batida',
    added: [
      'Os blocos perdem o brilho a cada batida, como no 1x1: o brilho cai conforme a vida que o bloco tinha no começo, e os detalhes por dentro continuam mostrando quantas batidas faltam.',
    ],
    changed: [
      'Os modos saíram do menu inicial e foram para o mapa, onde são liberados. O INFINITO fica numa rua lateral logo depois do portão do SENTINELA, com cadeado até ele ser derrotado. O NEON FIGHTERS virou um easter egg: depois de zerar, uma nave pousada aparece escondida depois da torre, no fim do mapa. O 1x1 fica num ícone ao lado do VOLTAR. O menu inicial ficou só com JOGAR e BREAKERS. No fim do 1x1 e na pausa, MAPA leva de volta ao mapa.',
      'Tutorial: o primeiro cartão, que aparece sozinho, mostra só CONTINUAR. A partir do segundo aparecem as setas ‹ › e PULAR TUTORIAL.',
      'NEON FIGHTERS: tocar na tela leva a nave até o dedo (um pouco acima dele), e depois ela segue o arrasto. No PC, a nave segue o mouse sem precisar segurar o clique.',
    ],
    fixed: [],
  },
  {
    v: '0.9.7', date: '19/11/2026', title: 'Modo 1x1 contra a IA e os mega lasers do ACIONISTA',
    added: [
      'Modo 1x1 no menu inicial: frente a frente contra a IA. A sua plataforma fica embaixo, a da IA em cima e uma faixa de blocos no meio. Quem deixa o disco passar perde uma vida (3 para cada um). O disco fica na cor de quem tocou nele por último, os blocos dão pontos para essa pessoa e a faixa volta quando é limpa. Vitórias e derrotas ficam salvas.',
      'Tutoriais com setas: os cartões do tutorial e do tutorial dos perks têm botões redondos ‹ e › para voltar e passar as dicas, com PULAR no meio.',
    ],
    changed: [
      'O ACIONISTA: os lasers em zigue-zague viraram dois mega lasers que saem dos olhos. Antes, uma linha tracejada pisca mostrando onde eles vão cair, e dá tempo de sair da frente. Na fúria são duas rajadas seguidas.',
      'O disco acelera mais devagar ao longo da campanha: começa em 600 e ganha 5 por fase (845 na última). Antes chegava a 900 já no capítulo 4.',
      'O sino de novidades fica na cor do tema, como os outros ícones.',
    ],
    fixed: [
      'O INFINITO mostrava o tutorial BEM-VINDO toda vez, e CONTINUAR fechava tudo.',
      'O pisca-pisca dos capítulos no mapa quase não aparecia. Agora o neon pisca de verdade, com um clarão e um estalo.',
      'A ponta da mesa do ACIONISTA passava da moldura do campo quando ele ia para o canto.',
    ],
  },
  {
    v: '0.9.6', date: '16/11/2026', title: 'Menus com ícones, créditos com os chefões e INFINITO mais justo',
    added: [
      'CRÉDITOS: os arquivos dos chefões viraram quadrados com o desenho de cada chefão (5 por linha), e os links do repositório e do Instagram viraram os ícones do GitHub e do Instagram.',
      'A aba PERKS ganhou um botão ? que mostra o tutorial dos perks a qualquer hora.',
    ],
    changed: [
      'O tutorial dos perks agora aparece na primeira vez que o jogador abre a aba PERKS, mesmo antes do SENTINELA. Depois do SENTINELA vem só um cartão perguntando se ele quer personalizar a plataforma.',
      'FIM DE JOGO, capítulo concluído e a tela de moedas ganharam ícones no lugar dos botões de texto, como a pausa. Os botões entram com uma animação e a pontuação conta até o total.',
      'OPÇÕES: efeitos, música, vibração, cor, tutorial e créditos viraram ícones; as configurações com valor continuam em linhas.',
      'BREAKERS: cores, emblemas, discos, rastros e perks aparecem em ordem de preço, do mais barato ao mais caro.',
      'O bonequinho que foge no final do ACIONISTA agora é um mini ACIONISTA: a mesma cabeça (cabelo, olhos de cifrão, cara de susto), terno, gravata e uma maleta.',
      'A mesa do ACIONISTA é mais curta e anda junto com ele, então o disco que passa por cima dela volta a descer rápido.',
      'INFINITO mais justo sem perks: os chefões vêm com 60% da vida (mais a cada volta), e a velocidade do disco, a descida dos blocos e a quantidade de blocos sobem mais devagar.',
      'O texto do diário está maior.',
    ],
    fixed: [
      'Com o disco esperando na plataforma, os blocos continuavam descendo e passavam da linha sem tirar vida. Agora eles esperam o lançamento (INFINITO e fases com PRESSÃO).',
      'Depois de resetar o progresso, o mapa não fazia de novo a animação de neon dos capítulos que já tinham acendido antes. Agora o reset zera isso também.',
    ],
  },
  {
    v: '0.9.5', date: '16/11/2026', title: 'PERFURAR na medida e a torre no lugar',
    added: [],
    changed: [
      'PERFURAR agora atravessa só os blocos que quebram (comuns, de várias vidas e explosivos). Muralhas, blocos blindados, vazamentos e as armaduras e escudos dos chefões voltam a rebater o disco.',
    ],
    fixed: [
      'No mapa, a torre do capítulo 10 aparecia por cima de um dos prédios da frente. Agora ela é desenhada na ordem certa, e os prédios logo à frente ficam mais baixos para mostrar a base.',
    ],
  },
  {
    v: '0.9.4', date: '16/11/2026', title: 'O ACIONISTA, o chefão final atrás da mesa',
    added: [
      'Chefão final novo, O ACIONISTA: um executivo grande atrás de uma mesa larga que ocupa o topo da tela, com cabelo penteado, olhos de cifrão, terno com ombros largos, gravata e os punhos na mesa. A mesa rebate o disco. Quando ele se inclina por cima dela para falar, a cabeça vem para a frente e a boca aberta é o ponto fraco.',
      'O ACIONISTA dá murros na mesa: a tela treme e velas de gráfico pulam dela e caem como blocos (acertar a vela antes faz ela estourar: VENDIDO!). Na fúria, o cabelo se desmancha e ele sua.',
    ],
    changed: [
      'O rosto de pixels saiu. As frases de mercado, as velas, os lasers em linha de gráfico, a respiração que puxa o disco e o bonequinho que foge no final continuam. No crash, a mesa racha ao meio antes de ele encolher e sair correndo.',
      'O capítulo 10 continua se chamando O SISTEMA; o chefão agora é O ACIONISTA.',
      'A barra BAIXANDO ATUALIZAÇÃO ganhou um fundo escuro, para dar para ler por cima do chefão.',
    ],
    fixed: [],
  },
  {
    v: '0.9.3', date: '16/11/2026', title: 'Pendências: fonte embutida, documentação nova e moedas do final',
    added: [
      'A fonte Orbitron agora vem dentro do jogo (www/fonts, licença SIL OFL), então o texto não muda de fonte sem internet e o jogo não depende mais do Google Fonts.',
    ],
    changed: [
      'Documentação: capturas de tela novas (menu, mapa, fases, chefões, BREAKERS, final e o crash da bolsa) e diagramas de casos de uso, módulos e áudio atualizados.',
      'Removido o código dos capítulos "EM BREVE", que não era mais usado desde que o capítulo 10 ficou pronto.',
    ],
    fixed: [
      'Depois do chefão final, as moedas entravam na conta, mas a tela de dobrar com anúncio não aparecia. Agora ela aparece (DERROTADO) antes do falso travamento.',
    ],
  },
  {
    v: '0.9.2', date: '16/11/2026', title: 'O SISTEMA do mercado financeiro',
    added: [
      'Ao ser derrotado, O SISTEMA tem um crash da bolsa: o gráfico despenca, as velas tombam e caem, um letreiro corre com PÂNICO NA BOLSA e -99,9%, e o chefão encolhe até virar um bonequinho de terno que sai correndo da tela ("NÃO FOI CULPA MINHA!"). Depois vem o falso travamento.',
    ],
    changed: [
      'O SISTEMA virou um executivo do mercado financeiro: terno com ombros e lapelas, gravata torta e cifrões no lugar das pupilas. Os balões têm frases de mercado (COMPRE!, O MERCADO SE AUTORREGULA, LUCRO RECORDE, RISCO ZERO; na fúria, VENDAM TUDO!, CIRCUIT BREAKER!...), em duas linhas quando são longas. Eles caem como velas de gráfico antes de virar blocos, e os lasers dos olhos voam em zigue-zague, como uma linha de gráfico.',
      'Fase bônus BARRICADA: só blocos simples, de uma batida, sem as muralhas.',
    ],
    fixed: [],
  },
  {
    v: '0.9.1', date: '16/11/2026', title: 'BARRICADA perfurante e mapa que lembra a posição',
    added: [],
    changed: [
      'Fase bônus BARRICADA: em vez da explosão que corria pela fileira a cada duas batidas, o disco fica com PERFURAR a fase inteira e atravessa todos os blocos (e as muralhas).',
      'Mapa: guarda a posição da tela, também depois de fechar o jogo. Ao voltar de uma fase, ele abre no capítulo da fase jogada; só vai para a fase mais avançada quando uma fase nova é liberada.',
    ],
    fixed: [],
  },
  {
    v: '0.9', date: '16/11/2026', title: 'O jogo completo: capítulo 10, o chefão final e o NEON FIGHTERS',
    added: [
      'Capítulo 10, O SISTEMA, no topo da Torre AURUM: 4 fases (FIREWALL, BACKUP, KERNEL e ROOT) e música própria, uma musiquinha de espera alegre que vive dando defeito.',
      'Mecânica ATUALIZAÇÃO (capítulo 10): a cada 15 s O SISTEMA troca a mecânica da fase no meio da partida, entre as de cada fase (portais, gravidade, deslize, fase, segurança, contágio, vazamento, blindagem e pressão). Antes de trocar, uma barra "BAIXANDO ATUALIZAÇÃO" enche no topo por 3 s com o ícone e o nome da próxima.',
      'Chefão final novo, O SISTEMA: um rosto gigante de pixels, o "mascote" sorridente da empresa. O ponto fraco é a boca, entre as bochechas, quando ela abre. Ele fala frases corporativas em balões que caem e viram blocos (acertar o balão antes faz ele estourar), dispara lasers pelos olhos e respira fundo para puxar o disco e cuspi-lo de volta. Cada acerto arranca pixels do rosto; na fúria ele dá defeito, muda as frases e começa a soltar atualizações que trocam a mecânica do campo.',
      'Registro 10 do diário, depois do falso travamento.',
      'NEON FIGHTERS: depois de zerar, o terminal carrega a primeira fase do próximo jogo. É uma nave vista de cima, com as asas na curva do breaker ARCO e as cores e o emblema do jogador. O tiro é automático e o jogador arrasta para mover. São uns 2 min 30 de hordas (drones, dardos que mergulham e tanques que atiram), cápsulas P de tiro triplo e tiro rápido, e no fim a nave-mãe A COLMEIA. O jogador tem 3 escudos, e o recorde fica salvo.',
      'Menu inicial: botão FIGHTERS ao lado de BREAKERS e INFINITO, depois de zerar.',
      '3 formatos de breaker novos, liberados pelos chefões dos capítulos 7, 8 e 9: DEGRAU (três ângulos), ESCUDO (mais largo, com ângulos mais suaves) e COROA (três pontas, imprevisível). O chefão final não libera formato.',
    ],
    changed: [
      'Fases bônus viraram uma chuva de moedas. Sai a mesa de pinball: um escudo embaixo da plataforma segura o disco, que não cai mais. São 30 s quebrando blocos, que soltam moedas para pegar com a plataforma. Um combo de até x4 sobe a cada 4 blocos seguidos sem o disco tocar o escudo e aumenta a chance de moeda. O campo se enche de novo quando esvazia. São até 30 moedas na primeira vez e até 10 nas outras. LAG, FORK BOMB e BARRICADA continuam com o míssil, os discos e a explosão.',
      'Mapa: o capítulo 10 tem fases, e a rua corre reta até a torre no fim, que fica ao lado das últimas fases.',
      'INFINITO: O SISTEMA entra no rodízio dos chefões, depois do CONSELHO.',
      'O SUPERVISOR (capítulo 3) ficou com a pirâmide só para ele.',
    ],
    fixed: [],
  },
  {
    v: '0.8.3', date: '13/11/2026', title: 'Fases bônus de pinball e modo dev compacto',
    added: [
      'Fases bônus viraram uma mesa de pinball: 3 bumpers que chutam o disco mais rápido e 5 alvos com as letras B-Ô-N-U-S, que acendem quando atingidos; com as cinco acesas o pote ganha 3 moedas e elas apagam de novo.',
      'Fases bônus: pote de moedas no topo da tela. Cada bumper soma moeda no pote, vezes um combo (x2 a x5) que sobe a cada batida na mesa e zera quando o disco toca a plataforma. O pote enche até 12 moedas e é pago no final: quem limpa a fase recebe o pote e o prêmio; quem falha recebe só o pote.',
    ],
    changed: [
      'Fases bônus sem perks (o ativo e o passivo ficam desligados), sem cápsulas e sem moedas caindo dos blocos.',
      'Modo dev compacto: painel com cerca de um terço da tela e meio transparente, com uma fileira de abas com ícones no topo (uma seção por vez); dá para arrastar pela barra de cima e recolher num botão pequeno, e ele lembra a posição, a aba e se estava recolhido.',
      'Ícone do BREAKERS no menu: só a curva do breaker ARCO, sem o disco e sem o brilho.',
      'Mapa: o coração de curtidas do capítulo 6 ficou na cor do tema (era vermelho).',
      'Com o neon desligado (padrão no celular), textos e contornos neon são desenhados uma vez só, em vez de duas ou três, sem mudar o visual.',
      'Revisão do código: removidos uma função sem uso, um botão que nunca aparecia, restos das cores antigas do mapa e comentários desatualizados.',
    ],
    fixed: [
      'O bônus do capítulo 8 (BARRICADA) ficava fora da tela, à esquerda do mapa. Agora a rua dele sai de um ponto do capítulo com espaço livre, ao lado da 8-3, e o nome não encosta em nenhuma fase.',
      'O banco AURUM do mapa misturava a cor do tema com o dourado (ficava esverdeado no tema verde); agora é dourado puro.',
      'A ONDA DE CHOQUE era desenhada seguindo a plataforma, mas acertava os blocos de onde tinha começado; agora o desenho fica parado no lugar certo.',
      'O brilho de carga do MEGA LASER começava já meio aceso.',
      'Modo dev: "Limpar blocos" contava o bloco do VAZAMENTO e deixava a contagem de blocos errada.',
    ],
  },
  {
    v: '0.8.2', date: '13/11/2026', title: 'Fases bônus de verdade e INFINITO sem empurrão',
    added: [
      'INFINITO: quando os blocos chegam na linha, um feixe sobe da linha e destrói as três fileiras de baixo (o jogador continua perdendo uma vida). Antes os blocos eram empurrados para cima.',
      'Fases bônus: relógio de 40 s no topo, que começa no primeiro lançamento e pisca nos últimos 10 s.',
      'Créditos: linha "© 2026 Vinícius Costardi. Todos os direitos reservados."',
    ],
    changed: [
      'Fases bônus rebalanceadas: uma chance só (se o disco cair, a fase acaba sem tirar vida e o jogador fica com as moedas que pegou) e 40 s para limpar; prêmio de 15, 20 e 25 moedas na primeira vez (eram 40, 60 e 80) e 3 nas outras (eram 10); os blocos soltam 1,5x moedas (era 3x); as cápsulas ruins voltaram.',
      'LAG: um míssil a cada 3 s (era 1,5 s). FORK BOMB: até 8 discos (eram 20). BARRICADA: a cada duas batidas, uma explosão corre pela fileira e destrói os blocos dos lados (antes toda batida explodia em volta).',
      'Fases bônus com blocos mais duros (de 3 e 4 batidas) e fileiras deslizando.',
      'INFINITO: a chegada do chefão tem um estrondo grave e um chiado curto de estilhaços no lugar do som de bloco quebrado repetido.',
      'Menu inicial: JOGAR, BREAKERS e INFINITO viraram ícones com o nome embaixo, como na pausa; o BREAKERS ganhou um ícone novo (a plataforma com o disco e um brilho).',
      'Mapa: a rua agora começa atrás de um prédio, no topo do mapa.',
    ],
    fixed: [
      'Os portões dos capítulos caíam nas esquinas e ficavam ao longo da rua. Agora a rua tem um trecho reto entre o chefão e o capítulo seguinte e o portão atravessa esse trecho; a torre do SISTEMA ficou mais longe do último portão.',
    ],
  },
  {
    v: '0.8.1', date: '13/11/2026', title: 'Capítulos, mapa em retas e menus mais leves',
    added: [
      'Mapa: faixa fixa embaixo com o nome, o chefão e as mecânicas do capítulo no meio da tela; ela muda conforme a rolagem (no topo mostra o primeiro e no fim o último).',
      'INFINITO: quando o chefão chega, os blocos estouram em sequência, o disco volta sozinho para a plataforma e o chefão entra numa explosão.',
    ],
    changed: [
      'DISTRITO passa a se chamar CAPÍTULO em todo o jogo.',
      'Mapa: a rua das fases e as ruas das fases bônus voltaram a ser só retas, seguindo a grade da cidade, e só na cor do tema (sem dourado). Os parques também ficaram na cor do tema; só o banco da TORRE AURUM continua dourado.',
      'Mapa: o olho voltou na fase do chefão, com o nome dele em cima.',
      'Menu inicial: só JOGAR, BREAKERS e INFINITO no meio; OPÇÕES e PLACAR viraram ícones redondos nos cantos de cima, junto do sino, e COR e CRÉDITOS foram para dentro das OPÇÕES.',
      'Pausa: CONTINUAR grande com MAPA (ou RECOMEÇAR) e MENU embaixo; EFEITOS, MÚSICA e GUIA viraram ícones pequenos no canto de cima.',
      'INFINITO: depois de derrotar o chefão não aparece aviso, e as fileiras voltam com poucos blocos, enchendo de novo com o tempo.',
      'BARRICADA sem as muralhas do meio, que escondiam blocos.',
    ],
    fixed: [
      'A bolinha do ícone do GUIA era branca; agora é da cor do tema.',
    ],
  },
  {
    v: '0.8', date: '13/11/2026', title: 'Cidade nova, fases bônus e ícones',
    added: [
      'Fases bônus nos distritos 2, 5 e 8, numa rua que se bifurca no mapa: LAG (míssil a cada 1,5 s), FORK BOMB (cada bloco quebrado solta mais um disco) e BARRICADA (toda batida explode). Só cápsulas boas, o triplo de moedas e 40, 60 e 80 moedas por limpar (10 nas outras vezes).',
      'Mapa refeito: rua com curvas e voltas, um parque e uma praça com chafariz em cada distrito e um marco próprio em cada um (caixa d\'água, telão, gráfico da META, torre do relógio, placa </>, coração de curtidas, outdoor CENSURADO, torre de rádio e banco dourado).',
      'Mapa: miniatura do chefão no lugar do ícone de olho.',
      'INFINITO: contagem grande nos últimos 5 s antes do chefão.',
    ],
    changed: [
      'Pausa e menu inicial só com ícones, cada um com o nome pequeno embaixo; JOGAR e CONTINUAR são os maiores, e EFEITOS, MÚSICA e GUIA ficam numa fileira só.',
      'Mapa: só o distrito em foco mostra a caixa de informações, num canto que não cobre fases; os liberados fora de foco ficam mais apagados; com o mapa no topo, o foco é o distrito 1.',
      'INFINITO: chefão a cada 2 min (era 3 min 30 s), em ordem; depois do último eles voltam com o dobro de vida.',
      'INFINITO: o começo tem poucos blocos por fileira e elas vão enchendo nos primeiros 3 minutos.',
      'INFINITO: PERFURAR dura 3 s, sem limite de blocos.',
      'Chefões soltam menos cápsulas: os blocos da luta voltaram aos 13% normais (eram 30%), cada acerto no chefão solta 20% (eram 35%) e LASER e MÍSSIL vêm 2 vezes mais (eram 3,5).',
      'MEGA LASER trava a plataforma por menos tempo.',
      'A MURALHA se desfaz um pouco antes da linha da PRESSÃO.',
      'MÍSSIL atravessa a MURALHA.',
      '+1 VIDA vem com o dobro da chance quando o jogador está com 1 vida.',
    ],
    fixed: [
      'A tela tremia sem parar no FIM DE JOGO.',
      'Uma partida do INFINITO podia entrar duas vezes no PLACAR quando a vida acabava duas vezes no mesmo instante.',
      'No INFINITO, o SENTINELA nunca aparecia como chefão (quando era sorteado, a luta não começava).',
    ],
  },
  {
    v: '0.7.2', date: '12/11/2026', title: 'GUIA na pausa e mapa com foco',
    added: [
      'GUIA na pausa (botão GUIA ?): as mecânicas em jogo e as cápsulas, cada uma com animação; as que o jogador ainda não conhece vêm primeiro, marcadas como NOVO.',
      'INFINITO: um cartão só, na primeira partida, explicando o modo.',
    ],
    changed: [
      'INFINITO: sem cartões de mecânica ou cápsula no meio da partida.',
      'INFINITO começa com 2 fileiras de blocos (eram 4).',
      'PERFURAR no INFINITO: 4 s e no máximo 10 blocos (na campanha continua 8 s).',
      'Mapa: os distritos liberados voltaram a ficar acesos; o que está no meio da tela fica em destaque, com a rua mais forte, e os outros um pouco apagados. Os fechados continuam escuros e o distrito novo continua acendendo.',
    ],
    fixed: [],
  },
  {
    v: '0.7.1', date: '12/11/2026', title: 'Correções do INFINITO e da PRESSÃO',
    added: [],
    changed: [],
    fixed: [
      'INFINITO travava sem blocos novos quando o jogador quebrava todos: agora as fileiras entram bem mais rápido com o campo vazio.',
      'Com a PRESSÃO, a MURALHA e o bloco da gota do VAZAMENTO chegavam à linha de alerta e tiravam vida sem ter como quebrá-los (no INFINITO, para sempre; na campanha, nas fases 3-3, 3-4, 4-3, 5-3 e 6-4). Agora eles se desfazem ao chegar na linha.',
      'O bloco da REAÇÃO ganhou o X que o cartão da mecânica descreve.',
    ],
  },
  {
    v: '0.7', date: '12/11/2026', title: 'Tutoriais animados, mapa aceso e INFINITO revisto',
    added: [
      'Tutoriais com texto curto e uma animação em cada cartão: tutorial inicial, mecânicas novas, perks (no tutorial e na aba PERKS) e cápsulas.',
      'O mapa deixa escuros os distritos fechados e acende cada um quando ele é liberado.',
      'INFINITO: pontos da partida embaixo do relógio, na tela de fim de jogo e na aba AQUI do placar.',
      'INFINITO: cartão na primeira vez que cai uma cápsula que o jogador ainda não conhece.',
      'Chips ganhos na fase, embaixo das moedas, nas telas de fase limpa e de distrito concluído; chips da conta ao lado das moedas durante a partida.',
      'Arquivo CHECKLIST.md com o que testar em cada versão.',
    ],
    changed: [
      'INFINITO dá bem menos moedas: 30% da chance normal nos blocos e 10 por chefão.',
      'Sorteio das cápsulas com memória: a que acabou de cair fica menos provável, nunca 3 ruins seguidas, MULTI não cai com 4 discos ou mais em campo; MULTI e PLATAFORMA + um pouco mais raras e PLATAFORMA + em dobro só em 20% das vezes.',
    ],
    fixed: [
      'Quando a barra de status do celular aparecia ou sumia no meio da fase, a moldura mudava de lugar e os blocos não: a primeira fileira encostava na borda.',
      'A caixa de alguns distritos no mapa (4, 6 e 8) ficava em cima das fases.',
    ],
  },
  {
    v: '0.6.1', date: '12/11/2026', title: 'Pontos x10, botões limpos e bola de demolição',
    added: [],
    changed: [
      'Os pontos voltaram à escala antiga (x10); os recordes das fases salvos na 0.6 foram convertidos.',
      'Os risquinhos soltos em volta dos botões saíram.',
      'Anúncio de teste do QUEBRABLOCO: uma bola de demolição presa num guindaste balança e abre um buraco no muro de tijolos.',
    ],
    fixed: [],
  },
  {
    v: '0.6', date: '11/11/2026', title: 'Modo INFINITO, VAZAMENTO e cápsulas revistas',
    added: [
      'Modo INFINITO: uma fase só, com blocos descendo sem parar, mecânicas que entram a cada 40 s e se revezam (no máximo 4 ao mesmo tempo) e um chefão aleatório a cada 3 min 30 s. O placar passa a ser deste modo, pelo tempo sobrevivido.',
      'Mecânica VAZAMENTO no lugar da TARJA (distrito 7): as tarjas rebatem o disco, e acertar o bloco com a gota derruba todas por 6 s. O CENSOR também usa.',
      'Cápsula BOMBA: o próximo bloco acertado explode em área.',
      'Recorde de pontos de cada fase, mostrado embaixo dela no mapa.',
      'Links do Instagram nos créditos e do Quebrabloco no anúncio de teste.',
    ],
    changed: [
      'As mecânicas não se acumulam mais todas: cada fase usa a do distrito e, no máximo, uma ou duas antigas.',
      'Cápsulas de 18 para 13, todas até o distrito 6. Saíram LENTO, FANTASMA, INSTÁVEL, PLATAFORMA LENTA, REPULSÃO e DISCO SUMIDO; o PERFURAR agora também atravessa muralhas, blindagens e escudos de chefão.',
      'A pontuação da campanha voltou a ser por fase.',
      'O ! de novidade ficou menor e sem brilho.',
    ],
    fixed: [],
  },
  {
    v: '0.5', date: '10/11/2026', title: 'Menu com ícones, placar e modo dev novo',
    added: [
      'Botão PLACAR (troféu) no menu, com as abas AQUI (melhores partidas no aparelho), GERAL e SEMANA (placar online) e a escolha de um apelido.',
      'Placar online pronto no código (Supabase), ainda desligado: partidas com modo dev não entram e o servidor recusa pontuações impossíveis.',
      'Tela de créditos com os arquivos dos chefões: toque num chefão derrotado para reler o diário. Links para o repositório e, em breve, o Instagram.',
      'Modo dev: tocar numa cápsula faz ela cair em cima da plataforma, para ver qual é.',
    ],
    changed: [
      'Menu inicial: COR e OPÇÕES viraram botões quadrados com ícones (paleta e engrenagem), ao lado dos novos PLACAR (troféu) e CRÉDITOS (estrela).',
      'Os pontos acumulam de fase em fase e de distrito em distrito até o fim de jogo, quando zeram.',
      'Pontos divididos por 10 (o recorde salvo foi convertido).',
      'Modo dev refeito no estilo do Quebrabloco: painel flutuante com seções, controles deslizantes e ícones.',
      'ONDA DE CHOQUE mais fraca: sai de onde a plataforma estava e não acompanha o dedo, acerta 4, 6 ou 8 blocos (eram 6, 8 e 10) e só desvia o disco perto da plataforma.',
      'Anúncio de teste do QUEBRABLOCO com cara de obra: faixas zebradas, muro de tijolos e escavadeira.',
    ],
    fixed: [],
  },
  {
    v: '0.4', date: '10/11/2026', title: 'Distritos 8 e 9, anúncios e preços novos',
    added: [
      'Distrito 8, RESISTÊNCIA: mecânica BLINDAGEM (blocos blindados por baixo), 4 fases e o chefão O BLINDADO, cujo escudo gira para encarar o disco.',
      'Distrito 9, TORRE AURUM: mecânica SEGURANÇA (feixes que ligam e desligam e rebatem o disco), 4 fases e o chefão O CONSELHO, em que só a cadeira com a coroa leva dano.',
      'Cápsulas ruins novas: REPULSÃO (distrito 8) e DISCO SUMIDO (distrito 9).',
      'Anúncio opcional para dobrar as moedas da fase vencida ou do chefão. Até a Play Store, os anúncios são de teste: QUEBRABLOCO, AURUM BANK e CAFÉ DA MADRUGADA.',
      'Chefões dão moedas ao serem derrotados: 20, mais 5 por distrito.',
      'Músicas dos distritos 8 e 9.',
    ],
    changed: [
      'Itens comprados com moedas cerca de 40% mais baratos; perks comprados com chips cerca de 40% mais caros.',
      'Ícone novo do vírus (CONTÁGIO) nos blocos e no mapa.',
      'A cápsula LENTO agora tem um relógio, para não se confundir com o LASER.',
      'Texto do diário 1 pt maior.',
      'No mapa, distritos com 8 mecânicas ou mais mostram os ícones em duas linhas.',
    ],
    fixed: [
      'O disco podia ficar preso pulando entre portais alinhados (por exemplo, na fase 5-2 GOTO). Agora, no 3º pulo seguido sem bater em nada, ele sai um pouco de lado.',
    ],
  },
  {
    v: '0.3.1', date: '10/11/2026', title: 'MEGA LASER com a plataforma travada',
    added: [],
    changed: [
      'MEGA LASER: a plataforma fica travada enquanto o perk carrega e dispara, e o feixe não varre mais a tela inteira.',
    ],
    fixed: [],
  },
  {
    v: '0.3', date: '10/11/2026', title: 'Distritos 6 e 7, cápsulas por distrito e ícone',
    added: [
      'Distrito 6, VIRAL: mecânica CONTÁGIO (blocos infectados criam blocos novos), 4 fases e o chefão O ALGORITMO.',
      'Distrito 7, CENSURA: mecânica TARJA (barras pretas escondem parte do campo), 4 fases e o chefão O CENSOR.',
      'Uma quarta fase em cada um dos distritos 1 a 5: PONTO FINAL, CORUJÃO, BANCO DE HORAS, CAFÉ FRIO e DEPLOY. O progresso salvo é convertido para a numeração nova.',
      'Progressão de cápsulas: cada distrito traz uma cápsula boa e uma ruim. Quatro cápsulas ruins novas: APAGÃO, INVERTIDO, INSTÁVEL e PLATAFORMA LENTA.',
      'Ícone do jogo (o disco com rastro) na aba do navegador e na tela inicial do celular, e manifesto para instalar o jogo como app.',
      'O disco é lançado sozinho depois de 10 s parado na plataforma, com contagem nos últimos 5 s.',
      'Músicas dos distritos 6 e 7.',
    ],
    changed: [
      'Portais: os dois portais de um par têm a mesma cor, e cada par tem a sua.',
      'O brilho da plataforma quando o disco rebate acompanha a linha e a animação de todos os formatos.',
      'Blocos destruídos pelos perks ativos (MEGA LASER, ONDA DE CHOQUE, RELÂMPAGO) não recarregam mais o perk.',
      'O formato FUNIL passa a ser liberado por O ALGORITMO.',
    ],
    fixed: [
      'Vencer um chefão com míssil, laser ou perk tirava uma vida; na última vida, o jogo ia para FIM DE JOGO sem a história e sem o botão PRÓXIMO DISTRITO.',
      'MEGA LASER e ONDA DE CHOQUE acertavam blocos da mecânica FASE quando estavam fora de fase.',
    ],
  },
  {
    v: '0.2.1', date: '09/11/2026', title: 'Revisão e limpeza do código',
    added: [],
    changed: [
      'Código revisado: removidas constantes, importações e exportações sem uso, e renomeados os restos da antiga loja e da árvore de habilidades.',
      'Removidos do repositório um PDF antigo da documentação e uma captura de tela sem uso.',
      'Documentação e diagramas atualizados com os perks ativos e passivos.',
    ],
    fixed: [],
  },
  {
    v: '0.2', date: '06/11/2026', title: 'BREAKERS, perks ativos e passivos e novidades',
    added: [
      'Perks passivos: GRANA, RECARGA, SORTE, VIDA EXTRA e DISCO PESADO, além da PLATAFORMA LARGA. O jogador equipa 1 ativo e 1 passivo.',
      'Aba PERKS em cartas (uma por vez, com setas ou deslizando), dividida em ATIVOS e PASSIVOS, sem pré-requisito.',
      'Aviso (!) no botão BREAKERS, nas abas e nos itens quando há formato novo ou algo que dá para comprar.',
      'Sino de NOVIDADES no menu, com tudo o que está disponível.',
      'Botão BREAKERS na tela de distrito concluído.',
      'Botões EFEITOS e MÚSICA no menu de pausa; efeitos e música agora são independentes.',
      'Tutorial dos perks depois do primeiro chefão.',
      'Modo dev: DESBLOQUEAR TUDO libera todos os perks no nível 3; o painel da partida troca o perk ativo e o passivo.',
    ],
    changed: [
      'Menu PLATAFORMA renomeado para BREAKERS e PODERES para PERKS.',
      'ÍMÃ também puxa de leve o disco para a plataforma.',
      'MÍSSIL vai direto no chefão quando não há bloco na frente.',
      'O disco acelera 1% por distrito, em vez de 2%.',
    ],
    fixed: [
      'Modo dev: os botões de formato, cor e emblema do painel da partida não funcionavam.',
      'Modo dev: o formato escolhido voltava ao padrão ao abrir o jogo com DESBLOQUEAR TUDO.',
      'Laser e míssil acertavam blocos da mecânica FASE quando estavam fora de fase.',
    ],
  },
  {
    v: '0.1', date: '05/11/2026', title: 'História, árvore de poderes e novos formatos',
    added: [
      'História contada aos poucos: a cada chefão derrotado, um terminal digita um trecho do diário do protagonista (com botão PULAR).',
      'Formatos de plataforma ONDA (ondulado, liberado pela PATENTE) e FUNIL (centraliza o disco, liberado pelo chefão do distrito 6).',
      'Poderes CÂMERA LENTA (o disco anda na metade da velocidade) e RELÂMPAGO (raio que salta de bloco em bloco).',
      'Aba PODERES em forma de árvore de habilidades: cada poder exige o anterior no nível 1.',
      'Nomes das fases dos distritos 1 (QUINTAL, RUA DE TERRA, LAJE) e 2 (HORA AVULSA, PING ALTO, ÚLTIMA PARTIDA).',
      'Moedas que ainda estão caindo quando a fase termina entram direto na conta do jogador.',
      'Botão TESTAR HISTÓRIA no painel dev.',
      'Link para jogar no navegador pelo GitHub Pages.',
    ],
    changed: [
      'Distrito 1 renomeado de PERIFERIA para SUBÚRBIO.',
      'Animação da PONTA ao bater mais discreta.',
      'Abas do menu PLATAFORMA em duas linhas.',
      'Paleta padrão da plataforma agora é SISTEMA; PULSO passa a custar 20 moedas.',
      'PLATAFORMA LARGA mais cara (140, 280 e 480 chips).',
      'Ícones de mecânica no mapa em ordem invertida: a mais nova primeiro.',
    ],
    fixed: [
      'O áudio continuava tocando com o jogo fora da tela (tela bloqueada, outro app ou outra aba).',
    ],
  },
  {
    v: '0.0.10', date: '04/11/2026', title: 'Primeira versão completa',
    added: [
      'Distrito 4 MADRUGADA: mecânica FASE (blocos tracejados fora de fase que o disco atravessa, alternando a cada 2,8 s), fases INSÔNIA, TELA ACESA e TRÊS DA MANHÃ.',
      'Chefão O RELÓGIO DE PONTO: ponteiros giratórios que rebatem o disco, aro tracejado atravessável, 4 marcadores das horas, ataques ALARME, BATEU O PONTO e onda de desvio.',
      'Distrito 5 CÓDIGO-FONTE: mecânica PORTAIS (o disco entra num portal e sai pelo par, na mesma direção), fases HELLO WORLD, GOTO e COMMIT.',
      'Chefão A PATENTE: cadeado com fechadura como ponto fraco, ataques © REGISTRADO (blocos viram indestrutíveis por 6 s), PORTAL PRIVADO (devolve o disco) e PROCESSADO (captura).',
      'Trilhas novas: MADRUGADA (breakbeat com tique-taque, 152/160 BPM) e CÓDIGO-FONTE (onda quadrada e arpejo glitch, 154/162 BPM).',
      'Opção de linha principal tracejada e opção de ligar/desligar os detalhes de cada formato (aba FORMATO).',
      'Moldura ao redor do emblema no estilo de cada formato (arcos, colchetes, losango, ferradura, asas).',
      'Rastro DESLIGADO (grátis).',
      'Contador de moedas abaixo das vidas durante a partida.',
      'Número da versão no canto do menu principal.',
      'Documentação do jogo, changelog e repositório no GitHub.',
      'Tela CRÉDITOS nas opções, com autoria e assets de terceiros.',
      'Acesso secreto ao modo dev: tocar 5 vezes na versão, no canto do menu, e digitar a senha.',
      'Confirmação em dois toques e mensagem PROGRESSO RESETADO ao resetar o progresso.',
      'Uma última linha no final do jogo.',
    ],
    changed: [
      'Animação da PONTA ao bater invertida: ela fica mais pontuda e volta.',
      'Botão DEV movido para a direita, embaixo da pausa, para dar lugar às moedas.',
      'Ícones de mecânica no mapa ficam mais compactos quando o distrito acumula muitas mecânicas.',
      'Animações da plataforma mais suaves e mais longas; emblemas com movimento mais calmo e prévia a cada 3,2 s.',
      'Textos de mecânica nova e de chefão reduzidos a uma frase.',
      'Resetar o progresso agora também zera chips, moedas, poderes e itens comprados.',
      'O botão MODO DEV saiu das opções (só aparece para desligar, quando ativo).',
    ],
    fixed: [],
  },
  {
    v: '0.0.9', date: '04/11/2026', title: 'alpha · Toque, animações e fantasma',
    added: [
      'Tocar na tela leva a plataforma rapidamente até o dedo; depois o arrasto continua como antes.',
      'Animação ao bater o disco, diferente por formato: ARCO salta, LÂMINA pisca, PONTA amassa, FERRADURA balança, ASA bate as asas.',
      'Detalhes tracejados próprios em cada formato (arco extra, aberturas, eco em V, chifres, penas).',
      'Prévia da animação de batida na aba FORMATO.',
    ],
    changed: [
      'Tutorial reescrito com uma frase curta por cartão.',
      'FANTASMA: o disco também some ao se aproximar dos blocos e reaparece ao voltar para o jogador.',
    ],
    fixed: [],
  },
  {
    v: '0.0.8', date: '04/11/2026', title: 'alpha · Desempenho, gráficos e menu PLATAFORMA',
    added: [
      'Ícones das mecânicas embaixo do nome de cada distrito no mapa.',
      'Configurações gráficas: brilho do neon, resolução, partículas, rastro e textura da grade.',
      'Aba VISUAL no painel dev e controles deslizantes no lugar dos botões + e −.',
      'Opções QUALIDADE (ALTA, MÉDIA, BAIXA) e NEON (DESLIGADO a ALTO) no menu de opções.',
      'Padrões automáticos: PC com tudo no máximo; celular com tudo no máximo, neon desligado e textura em 150%.',
      'Moedas: caem de 7% dos blocos e precisam ser pegas com a plataforma.',
      'Cores e emblemas comprados com moedas; emblemas são os itens mais caros.',
      '7 discos (NÚCLEO, ANEL, ESTRELA, HÉLICE, HEXA, ÁTOMO, PLASMA) e 6 rastros (PADRÃO, FAÍSCAS, PRISMA, PALETA, HÉLICE DUPLA, ECO).',
      'Formatos de plataforma liberados por progressão: cada chefão derrotado libera um formato.',
    ],
    changed: [
      'A oficina saiu do menu principal: o menu PLATAFORMA ganhou abas (FORMATO, CORES, EMBLEMA, DISCO, RASTRO, PODERES) e é onde se compra e equipa tudo.',
      'Curva de BPM achatada: as músicas param de acelerar a partir do distrito 4 (o distrito 10 fica em 165 BPM).',
      'Borda neon do campo pré-desenhada e rastro sem gradientes por segmento: bem menos travamento no celular.',
      'Carros de luz do mapa passam por trás dos prédios.',
    ],
    fixed: [
      'Brilho excessivo e travamentos no celular.',
    ],
  },
  {
    v: '0.0.7', date: '04/11/2026', title: 'alpha · Evolução da plataforma e a história dos distritos',
    added: [
      'Oficina EVOLUIR com chips ganhos jogando: MEGA LASER, ONDA DE CHOQUE, ESCUDO e ÍMÃ (3 níveis cada) e PLATAFORMA LARGA.',
      'Energia do poder carregada quebrando blocos; uso com toque duplo, botão na tela ou tecla E.',
      '10 distritos cujos nomes contam a história de um jovem que derrubou o sistema com o próprio jogo.',
      'Distrito 3 HORA EXTRA com 3 fases, a mecânica PRESSÃO (blocos descem até a linha de alerta) e o chefão O SUPERVISOR.',
      'Trilha da HORA EXTRA: quatro por quatro frenético com baixo ácido (150/158 BPM).',
    ],
    changed: [
      '“Bairro” passou a se chamar “distrito” em todo o jogo.',
    ],
    fixed: [],
  },
  {
    v: '0.0.6', date: '04/11/2026', title: 'alpha · Cidade isométrica e O SISTEMA',
    added: [
      'Mapa em cidade 3D isométrica: o caminho das fases é uma rua, com cercas de neon nos portões guardados pelos chefões e a torre AURUM no fim.',
      'Chefe final O SISTEMA e o falso travamento do jogo como final, com uma crítica anticapitalista escondida.',
      'Músicas mais rápidas e frenéticas a cada mundo.',
      'Velocidade do disco +2% por mundo.',
    ],
    changed: [
      'MEGA DISCO causa 2x de dano e MINI DISCO 0,5x.',
      'Experimento de mapa como placa-mãe com chefões de computador, substituído pela cidade isométrica.',
      'SENTINELA e SINGULARIDADE restaurados.',
    ],
    fixed: [
      'Nomes de distrito sobrepostos às linhas do mapa.',
    ],
  },
  {
    v: '0.0.5', date: '04/11/2026', title: 'alpha · Ajustes de poderes e cidade cibernética',
    added: [
      'Poder FANTASMA: o disco atravessa blocos indestrutíveis.',
      'Míssil teleguiado que busca o bloco mais próximo.',
      'Mapa como cidade cibernética com carros de luz e fronteiras guardadas pelos chefões.',
      'O som é silenciado quando a janela perde o foco.',
    ],
    changed: [
      'LASER com 7 tiros.',
      'PLATAFORMA + e − acumulam até 4 níveis e às vezes caem em dobro.',
      'Chefões mais fáceis, com mais blocos comuns na arena e mais chance de laser e míssil.',
    ],
    fixed: [],
  },
  {
    v: '0.0.4', date: '04/11/2026', title: 'alpha · Mundos, chefões e poderes',
    added: [
      'Mapa de mundos; cada mundo tem uma mecânica própria, acumulada nos mundos seguintes.',
      'Mundo 1 (DESLIZE) e mundo 2 (GRAVIDADE), com 4 fases cada, borda e música próprias.',
      'Chefões SENTINELA e SINGULARIDADE: ponto fraco, poderes que desviam e capturam o disco, 2 vidas e MODO FÚRIA.',
      'Poderes LASER, MÍSSIL, MEGA DISCO e MINI DISCO; pulso translúcido onde o disco toca a plataforma.',
      'Painel dev dentro da partida, separado por categorias.',
      'Botão PULAR TUTORIAL.',
    ],
    changed: [
      'Mais chance de cair poderes.',
    ],
    fixed: [],
  },
  {
    v: '0.0.3', date: '04/11/2026', title: 'alpha · Tutorial, personalização e modo dev',
    added: [
      'Tutorial em etapas na primeira partida, pausando até o jogador tocar em continuar.',
      'Personalização da plataforma: formato, cores que transitam e emblema.',
      'Formatos diferentes mudam o ângulo do disco.',
      'Modo dev: vidas infinitas, todos os mapas, poderes, velocidade e sensibilidade.',
    ],
    changed: [
      'Borda do campo pulsa quando o disco bate.',
      'Plataformas redesenhadas.',
    ],
    fixed: [],
  },
  {
    v: '0.0.2', date: '04/11/2026', title: 'alpha · Estilo Tron',
    added: [
      'Menu COR para escolher a cor única do jogo.',
      'Símbolos e mais linhas nas plataformas, com neon em movimento.',
      'Efeitos sonoros sintetizados inspirados em Tron.',
    ],
    changed: [
      'Visual com uma cor só e borda de cantos arredondados ao redor do campo.',
      'Disco maior e rastro reto mais longo.',
    ],
    fixed: [],
  },
  {
    v: '0.0.1', date: '04/11/2026', title: 'alpha · Protótipo',
    added: [
      'Brick breaker em modo retrato para celular, com servidor local para testes.',
      'Visual minimalista: fundo preto e linhas neon com cores complementares.',
      'Disco com rastro, plataforma em arco, blocos retangulares que pedem várias batidas.',
      'Poderes e desvantagens raros que caem dos blocos.',
    ],
    changed: [],
    fixed: [],
  },
];
