# Checklist de testes

O que testar em cada versão, para conferir as novidades sem jogar tudo de novo. A versão mais nova fica no topo. Use o modo dev para pular de fase quando precisar.

## 0.22.0 (26/12/2026)

- [ ] Abas do mapa: CAMPANHA, INFINITO e 1x1 trocam certo, e o mapa não fica cortado embaixo das abas no seu celular.
- [ ] O INFINITO não aparece mais na rua do mapa e só abre depois de vencer o 2º chefão (2-5).
- [ ] A MORTE SÚBITA nova (com 7 blocos) fica difícil na medida, e a música acelerando combina.
- [ ] O botão RECOMEÇAR da pausa recomeça a fase do zero.
- [ ] O relógio da fase e o TEMPO na tela LIMPO aparecem certo.
- [ ] A coroa de espinhos do PERFURAR fica bonita e não aumenta muito o disco.
- [ ] A fase CASA (1-2) fica igual à que você desenhou.
- [ ] Atualizador automático: com a 0.21.0 instalada, a tela de atualização do Google aparece e instala a 0.22.0.
- [x] As abas abrem o que devem e FÁCIL começa a partida do 1x1. *(testado pelo Claude)*
- [x] A rua do INFINITO sumiu do mapa e a aba mostra "VENÇA A FASE 2-5 PARA LIBERAR". *(testado pelo Claude)*
- [x] A fileira que A PATENTE e o SENTINELA chamam não encosta mais na faixa de blocos. *(testado pelo Claude)*

## 0.21.0 (10/12/2026)

- [ ] Na qualidade MÉDIA ou ALTA, com o FPS ligado: depois de alguns segundos numa fase, o FPS sobe para perto de 60 e a imagem continua boa.
- [x] Os triângulos novos (ex.: 1-1 QUINTAL, 2-4 CORUJÃO, 5-1 HELLO WORLD) ficam bonitos e desviam o disco direito. *(testado pelo usuário)*
- [x] A resolução baixa um passo por vez quando o jogo fica lento, sem erros. *(testado pelo Claude)*
- [x] As fases com triângulos novos abrem e desenham certo. *(testado pelo Claude)*

## 0.20.1 (08/12/2026)

- [ ] Placar online: termine uma partida do INFINITO (sem modo dev), escolha um apelido e veja seu tempo nas abas GERAL e SEMANA do PLACAR.
- [x] O placar online envia, recusa pontuação impossível e mostra o ranking geral e o da semana. *(testado pelo Claude)*
- [x] Opção FPS nas configurações liga e desliga o contador no canto de baixo, e a lista cabe na tela do celular. *(testado pelo Claude)*
- [ ] A música ficou um pouco mais alta, sem cobrir os efeitos.
- [ ] CURVA no 1x1: a curva ficou forte e divertida, e os arcos em volta do disco aparecem.
- [x] O disco com CURVA desvia o dobro de antes, sem erros. *(testado pelo Claude)*
- [x] BREAKERS: COMETA e os outros itens de estrela não mostram "!" enquanto trancados. *(testado pelo Claude)*
- [x] O triângulo de dentro dos blocos triangulares com 2 e 3 de vida fica centrado. *(testado pelo Claude)*
- [ ] Atualizador automático: com a 0.20.0 instalada, a tela de atualização do Google aparece e instala a 0.20.1.

## 0.20.0 (05/12/2026)

- [x] As músicas novas tocam no menu, em cada capítulo e em cada chefão, e a demo do NEON FIGHTERS toca a dela do começo ao fim. *(testado pelo Claude)*
- [x] A música volta do começo sem pulo quando a faixa acaba (loop), e ao trocar de tela a próxima começa na hora. *(testado pelo Claude)*
- [x] A música para na pausa e no anúncio, e volta ao continuar. *(testado pelo Claude; o anúncio, pelo código)*
- [ ] O brilho da borda pulsa junto com as batidas da música. — *obs. do Claude: a borda segue o relógio da música; falta conferir de ouvido.*
- [x] O botão de música do menu inicial liga e desliga a música, e a escolha fica salva. *(testado pelo Claude)*
- [ ] No app (celular), as músicas tocam sem engasgar e o tamanho do app ficou aceitável.
- [x] Fim da história: o ganso entra 3 s depois do "qua.", vira a nave com as suas cores, e o CONTINUAR só aparece no fim; ao tocar, a nave sai voando e a demo começa. *(testado pelo Claude)*
- [ ] O ACIONISTA: o laser trava o breaker por meio segundo (TRAVADO) e ele foge mais devagar no fim. — *obs. do Claude: o TRAVADO funciona por 0,5 s; falta ver a fuga no fim.*
- [ ] Chips e preços dos perks: a economia continua dando para comprar perks num ritmo bom.
- [x] MORTE SÚBITA: começa mais cedo, o disco acelera e os acertos explodem os vizinhos, sem ficar injusto. *(não vale mais: a regra mudou na 0.21.1)*
- [ ] Capítulo 1 (QUINTAL, LAJE, PONTO FINAL) e 2-1 HORA AVULSA estão no nível certo para o começo do jogo.
- [x] No PC, ESC (ou P) pausa e despausa o 1x1 e a demo do NEON FIGHTERS. *(testado pelo Claude)*
- [x] Na pausa durante a abertura do 1x1 e do NEON FIGHTERS, o título não aparece por trás dos botões. *(testado pelo Claude)*
- [x] CRÉDITOS mostram as músicas como faixas de uma playlist 8-bit de terceiros, nos 8 idiomas. *(testado pelo Claude)*
- [ ] Atualizador automático: com a 0.19.1 instalada, ao abrir o jogo a tela de atualização do Google aparece e instala a 0.20.0.

## 0.19.1 (05/12/2026)

- [x] Os efeitos tocam num canal próprio, mais alto, e a música ficou um pouco mais baixa. *(testado pelo Claude)*
- [x] No 1x1, a nota do bloco sobe a cada bloco acertado e volta ao começo quando uma plataforma rebate. *(testado pelo Claude)*
- [ ] No celular, os efeitos dão para ouvir bem com a música, sem ficar altos demais.
- [x] O bloco no 1x1 soa igual ao da campanha. *(testado pelo Claude)*

## 0.19.0 (05/12/2026)

- [x] A MORTE SÚBITA começa quando o relógio zera: aviso na tela, o relógio vira MORTE SÚBITA piscando e o disco acelera. *(testado pelo Claude)*
- [x] As 4 cápsulas novas do 1x1 funcionam contra a IA: CONGELA, CURVA, APAGÃO e ÍMÃ. *(testado pelo Claude)*
- [x] O chefe do PESADELO começa na fúria com uma barra só, cheia. *(testado pelo Claude)*
- [x] Textos novos nos 8 idiomas. *(testado pelo Claude)*
- [x] O tempo da MORTE SÚBITA está bom: dá para passar a fase com calma, mas aperta quem demora. *(não vale mais: a regra mudou na 0.21.1)*
- [ ] No 1x1, as cápsulas novas são divertidas e justas (ÍMÃ: segure o dedo, mire mexendo e solte).
- [ ] Os sons novos são agradáveis no celular: bloco quebrando, derrota, cápsulas, e cada breaker com o seu som.
- [x] Na pausa e no anúncio o jogo fica mudo, e o som volta ao continuar. *(testado pelo Claude)*
- [x] O chefe do PESADELO tem a vida inteira na barra única. *(testado pelo Claude)*
- [x] BREAKERS: sem a opção tracejada; DETALHES desligado apaga o tracejado do meio e o contorno do emblema. *(testado pelo Claude)*
- [x] Atualizador automático: com a 0.18.1 instalada, ao abrir o jogo a tela de atualização do Google aparece e instala a 0.19.0.

## 0.18.1 (04/12/2026)

- [x] O jogo abre e toca o som novo do bloco sem erro no navegador. *(testado pelo Claude)*
- [ ] No app, o jogo ocupa a tela inteira, sem os botões de navegação; deslizar da borda mostra os botões por um instante, e eles somem de novo.
- [ ] Depois de um anúncio ou de sair e voltar para o app, a tela continua cheia.
- [ ] O som novo do disco batendo no bloco é agradável e ainda sobe de nota no combo.
- [ ] Quando sair a próxima versão na Play Store, a tela de atualização do Google aparece ao abrir o jogo.

## 0.18.0 (03/12/2026)

- [x] O calendário abre em dezembro de 2026 com hoje destacado e os dias futuros apagados. *(testado pelo Claude)*
- [x] Um dia passado abre depois do anúncio e fica aberto; vencer marca o ✓ e volta ao calendário. *(testado pelo Claude)*
- [x] 400 dias seguidos de fases do dia, nenhuma repetida; textos do calendário nos 8 idiomas. *(testado pelo Claude)*
- [x] RESETAR PROGRESSO apaga as estrelas, as fases secretas e os dias vencidos do calendário. (pelo código: apaga estrelas, secretas e dias) *(testado pelo Claude)*
- [ ] O anúncio de um dia passado funciona no celular (AdMob) e, fechado antes do fim, não abre o dia.
- [ ] As fases do dia são divertidas e parecem fases de verdade.

## 0.17.1 (03/12/2026)

- [x] A 1-3 abre sem erro, com a caixa d'água, a laje e as colunas. *(testado pelo Claude)*
- [x] A 1-3 (LAJE) não lembra mais a 1-2 (RUA DE TERRA) e é divertida de jogar. *(não vale mais: a 1-2 virou CASA na 0.21.1)*

## 0.17.0 (03/12/2026)

- [x] Na abertura do NEON FIGHTERS, a segunda linha é "o breaker ganhou asas". *(testado pelo Claude)*
- [x] Os ? sorteados nunca caem num bloco de formato. *(testado pelo Claude)*
- [ ] Com tudo numa cor só, o explosivo e os formatos ainda dão para reconhecer.
- [ ] 1x1 contra a IA: FÁCIL, NORMAL e DIFÍCIL parecem diferentes. — *obs. do Claude: com um robô jogando, as vitórias e as vidas que sobram caem a cada nível; falta sentir na mão.*
- [x] BREAKERS na pausa: VOLTAR continua a fase e RECOMEÇAR começa do zero. *(testado pelo Claude)*
- [x] No mapa, a nota e as estrelas da fase na borda não passam por cima do painel. *(testado pelo Claude)*
- [x] O DOURADO bloqueado mostra "★ 13 / 150". *(testado pelo Claude)*
- [x] Os blocos novos não mostram cartão. *(testado pelo Claude, pelo código)*
- [x] PERFURAR acaba em 5 s; no capítulo 1 é 10% das cápsulas boas. *(testado pelo Claude)*
- [x] As 50 fases e as 10 secretas só têm triângulos, hexágonos explosivos e losangos com vírus, sem bloco sobreposto. *(testado pelo Claude)*
- [ ] O hexágono explode os vizinhos e o losango com vírus espalha losangos; dá para reconhecer os dois.
- [x] O capítulo 1 (QUINTAL, RUA DE TERRA, LAJE, PONTO FINAL) está como antes. *(não vale mais: o capítulo mudou de propósito)*
- [x] Na pausa, o aviso do VOLTAR e RECOMEÇAR não passa por cima dos botões dos perks. *(testado pelo Claude)*
- [x] As 50 fases e as 10 secretas carregam sem erro; toda fase do capítulo 3 em diante e a 2-4 têm triângulo; as secretas não têm mais buracos. *(testado pelo Claude)*
- [x] 40 segundos de jogo simulado em 14 fases com triângulos e hexágonos, sem erro. *(testado pelo Claude)*
- [ ] O hexágono com a bomba dá para reconhecer de longe como o bloco que explode.
- [ ] A 3-1 (EXPEDIENTE) não lembra mais a 2-1.
- [ ] Os triângulos nas bordas das fases fazem sentido e desviam o disco de um jeito divertido. — *obs. do Claude: desviam certo; falta dizer se é divertido.*

## 0.16.0 (01/12/2026)

- [x] As 50 fases, as 10 secretas, o PESADELO, 5 dias do DESAFIO DO DIA, o INFINITO, o 1x1 e o FIGHTERS rodam sem erro, e nenhum bloco fica sobreposto. *(testado pelo Claude)*
- [x] Estrelas: 3 passando rápido sem perder vida, 2 perdendo uma vida ou demorando; no chefão também. *(testado pelo Claude)*
- [x] Triângulo desvia o disco para o lado. *(testado pelo Claude)*
- [x] AMPULHETA: no nível 3, PERFURAR dura 12,8 s em vez de 8 e RÁPIDO, 5 s em vez de 10. *(testado pelo Claude)*
- [x] BREAKERS na pausa abre e o VOLTAR volta para a pausa. *(testado pelo Claude)*
- [x] Toque duplo no NEON FIGHTERS solta a onda. *(testado pelo Claude)*
- [ ] As fases do capítulo 4 em diante parecem cheias o bastante.
- [ ] O tempo da 3ª estrela está justo (nem fácil nem impossível). — *obs. do Claude: um robô sem mira nem perks passa do tempo em quase todas; falta saber de um jogador.*
- [ ] Com 12 estrelas num capítulo, o portão abre e a fase secreta é divertida. — *obs. do Claude: o portão abre; falta dizer se a fase é divertida.*
- [x] O DESAFIO DO DIA muda no dia seguinte. *(testado pelo Claude)*
- [x] Depois de zerar, o PESADELO liga no canto do mapa e o chefão já começa na fúria. *(testado pelo Claude)*
- [x] Em inglês, os textos novos aparecem traduzidos. (sem texto faltando) *(testado pelo Claude)*

## 0.15.2 (01/12/2026)

- [x] Nos 10 chefões e nas fases de contágio, 2 minutos simulados em cada: nenhum bloco ? com vírus. *(testado pelo Claude)*
- [x] A lente maior do O CENSOR cabe na barra. *(testado pelo Claude)*
- [ ] O CENSOR passa num tempo razoável e a lente é fácil de acertar quando abre. — *obs. do Claude: um robô levou uns 4 min.*
- [x] As fases dão um pouco mais de moedas e os chefões um pouco menos (o O CENSOR não deve passar de uns 40). *(testado pelo Claude)*
- [x] No O ALGORITMO, nenhum bloco ? aparece com vírus. *(testado pelo Claude)*

## 0.15.1 (30/11/2026)

- [x] Nenhum bloco sobreposto nas 50 fases, com 1 minuto de jogo simulado em cada uma (3 minutos no O ACIONISTA). *(testado pelo Claude)*
- [x] Na 6-3, os blocos que nascem da CONTÁGIO ficam na mesma linha dos outros enquanto deslizam. *(testado pelo Claude)*
- [x] No A PATENTE, a fileira de escudos aparece acima da faixa de blocos, mesmo com a torre baixa. *(testado pelo Claude; 3 de 37 encostavam na faixa, corrigido na 0.21.1)*
- [x] No O ACIONISTA, as velas que caem viram blocos alinhados com a faixa. *(testado pelo Claude)*

## 0.15.0 (30/11/2026)

- [x] O app abre no emulador, com ícone e tela de abertura. *(testado pelo Claude)*
- [x] +3 CORAÇÕES no app mostra o anúncio de teste do Google e, depois de fechar, a fase volta com 3 corações. *(testado pelo Claude)*
- [ ] MOEDAS ×2 no app mostra o anúncio e dobra as moedas; fechar o anúncio antes do fim não dá o prêmio.
- [x] Botão voltar: pausa a fase, continua na pausa, VOLTAR no mapa e, no menu, o jogo vai para segundo plano sem perder nada. *(testado pelo Claude)*
- [x] GitHub e Instagram nos CRÉDITOS abrem o navegador do celular. *(testado pelo Claude)*
- [x] No app, 5 toques na versão não abrem o MODO DEV; no site continua abrindo. *(testado pelo Claude; no app, pelo código)*
- [ ] No celular de verdade, o jogo roda liso (FPS) e o som para ao sair do app.
- [x] A página de privacidade abre no site. *(testado pelo Claude)*
- [ ] Com os ids reais do AdMob, o anúncio carrega no app (cadastre o celular como dispositivo de teste e não toque nos anúncios reais).

## 0.14.0 (30/11/2026)

- [x] OPÇÕES › IDIOMA troca o idioma na hora, com as setas. *(testado pelo Claude)*
- [x] Em inglês, espanhol, alemão e japonês: menu, opções, mapa, fase, chefão, diário, créditos e CONCLUÍDO traduzidos. *(testado pelo Claude)*
- [x] Francês, italiano e chinês: dar uma olhada nas telas principais. (sem texto faltando) *(testado pelo Claude)*
- [x] Num celular em outro idioma (ou depois de limpar os dados do site), o jogo abre no idioma do celular. *(testado pelo Claude)*
- [x] Em português, tudo continua igual. *(testado pelo Claude)*
- [x] Textos longos (alemão) cabem nos botões e cartões. (cabe, até DEUTSCH) *(testado pelo Claude)*
- [x] CRÉDITOS rola com o dedo e o texto some atrás do VOLTAR; GitHub e Instagram embaixo dos AGRADECIMENTOS. *(testado pelo Claude)*
- [x] AGRADECIMENTOS com o nome da irmã (Nubia) nos 8 idiomas. *(testado pelo Claude)*
- [ ] No celular, a rolagem dos CRÉDITOS com o dedo fica suave e tocar num chefão ainda abre o diário.

## 0.13.2 (30/11/2026)

- [x] FIM DE JOGO na campanha mostra +3 CORAÇÕES; depois do anúncio a fase continua com 3 corações e o disco na plataforma. *(testado pelo Claude)*
- [x] Perdendo de novo na mesma tentativa, o +3 CORAÇÕES não aparece mais. *(testado pelo Claude)*
- [x] No INFINITO e nas fases bônus o +3 CORAÇÕES não aparece. *(testado pelo Claude)*
- [x] O rastro do disco some por igual numa reta longa e nas curvas da gravidade, sem bolinhas. *(testado pelo Claude)*
- [ ] No celular, o rastro perto da SINGULARIDADE (2-5) e depois de bater na parede ficou igual ao resto.
- [ ] Depois de reinstalar o app, a tela de abertura mostra o patinho.
- [x] Matando o chefão com o RELÂMPAGO, a tela CONCLUÍDO fica sem o raio congelado. *(testado pelo Claude)*
- [x] Chefões pagam menos moedas (SINGULARIDADE: 18, ou 36 com o anúncio). *(testado pelo Claude: paga 14, mais as moedas pegas)*

## 0.13.1 (27/11/2026)

- [x] Emblemas GATINHO, PATINHO e PEIXINHO no BREAKERS, animados. *(testado pelo Claude)*
- [ ] O som do pato novo (o quack do vídeo) toca no menu, na fonte do mapa e na nave do NEON FIGHTERS, e ficou bom.
- [x] A tela CRÉDITOS mostra o crédito novo do som do pato (Creative Commons Club), sem sobrepor os botões. *(testado pelo Claude)*
- [x] Menu inicial, OPÇÕES, COR, 1x1, pausa e telas de fim centralizados na altura, num celular alto e num curto. *(testado pelo Claude)*
- [x] No menu inicial, o patinho tem um espaço antes do JOGAR, sem ficar menor. *(testado pelo Claude)*
- [x] No seu celular e no PC, os menus ficaram bem no meio e nada encosta no ícone de cor ou nos ícones da pausa. *(testado pelo Claude)*
- [x] O ícone da aba do navegador virou o patinho. *(testado pelo Claude)*
- [x] Créditos: GitHub e Instagram dos lados do VOLTAR, sem cobrir o texto. *(testado pelo Claude)*
- [x] Patinho neon embaixo do nome na tela inicial e como ícone do app. *(testado pelo Claude)*
- [ ] No celular, o ícone instalado virou o patinho (pode precisar reinstalar).
- [x] 1x1 com blocos 71 × 36 e disco maior; PERFURAR atravessa até a IA rebater. *(testado pelo Claude)*
- [ ] No 1x1, o PERFURAR fica bom de jogar e não limpa a faixa rápido demais.
- [x] Vidas como corações na campanha e no 1x1. *(testado pelo Claude)*
- [x] Capítulo 1 sem mecânica, LAN HOUSE com DESLIZE, TORRE AURUM com GRAVIDADE e nenhuma fase com SEGURANÇA. *(testado pelo Claude)*
- [ ] As fases do capítulo 1 sem deslizar não ficaram fáceis demais.
- [ ] A LAN HOUSE só com DESLIZE e a TORRE AURUM com os núcleos de gravidade ficam boas de jogar.
- [x] Os blocos têm 71 × 36 e cada fase ganhou até 3 fileiras espelhadas embaixo (8 no máximo). *(testado pelo Claude)*
- [x] Cada fase tem de 5 a 9 blocos com ?. *(testado pelo Claude)*
- [x] Ligar o MODO DEV nas OPÇÕES já liga o desbloquear tudo. *(testado pelo Claude)*
- [x] Ligar o modo dev pela senha do menu secreto também libera tudo e os perks. (pelo código) *(testado pelo Claude)*
- [ ] No celular, as fases com mais blocos ficam boas de jogar e não demoram demais.
- [ ] Nas fases de PRESSÃO, os blocos a mais não chegam na linha cedo demais. — *obs. do Claude: um robô sem mira deixou encostar na linha na maioria das tentativas; vale sentir na mão.*
- [ ] No PC, o jogo não fica mais embaçado nem com o brilho estourado. — *obs. do Claude: a tela já desenha em 720 px (nítida); falta você ver o brilho.*
- [ ] O INFINITO e o 1x1 continuam com a cara de antes.
- [x] O DESATIVAR do menu secreto mostra MODO DEV DESATIVADO e volta ao menu; abrindo de novo, a caixa da senha aparece. *(testado pelo Claude)*
- [x] No mapa, nenhum letreiro de capítulo cobre uma fase, um bônus ou o nome de um chefão. *(testado pelo Claude)*
- [x] A linha acesa do caminho sai do prédio do topo do mapa até a 1-1. *(testado pelo Claude)*

## 0.13.0 (26/11/2026)

- [x] Cada fase tem de 4 a 7 blocos com ?, espalhados da frente ao fundo, e só eles soltam cápsulas. *(testado pelo Claude)*
- [x] Jogando a mesma fase de novo, os ? aparecem em outros blocos. *(testado pelo Claude)*
- [x] Num chefão, ficam dois ? na faixa de blocos (três na fúria). *(testado pelo Claude)*
- [ ] Num chefão, um ? quebrado volta em outro lugar depois de alguns segundos, e dois ? deixam a luta com cápsulas suficientes. — *obs. do Claude: a luta rende de 19 a 43 cápsulas na maioria; poucas no O CONSELHO (3, luta curta) e no O BLINDADO (12).*
- [x] No INFINITO, de vez em quando uma fileira nova traz um ?. (60% das fileiras) *(testado pelo Claude)*
- [x] No 1x1, cada leva tem 4 ? e só eles soltam cápsulas; um ? quebrado volta em outro bloco 4 s depois. *(testado pelo Claude)*
- [ ] Numa partida de 1x1 inteira, as cápsulas dos ? vão para quem quebrou e a disputa pelos ? fica equilibrada. — *obs. do Claude: cada cápsula vai para quem quebrou, e a divisão deu 51% a 49%; falta sentir a partida.*
- [x] Com o modo dev destravado, a linha MODO DEV fica nas OPÇÕES: o switch desliga e liga de novo sem a senha. *(testado pelo Claude no PC)*
- [x] O BREAKERS: abas com ícone (a aberta acesa), COMPRAR com a moeda, TRACEJADA e DETALHES com switch, botões dos perks maiores. (TRACEJADA saiu na 0.19) *(testado pelo Claude)*
- [x] No painel dev (aba Jogo): desbloquear tudo e resetar progresso (dois toques). Campo comparado no celular: ficou o NORMAL.
- [x] OPÇÕES › RESETAR PROGRESSO embaixo de CRÉDITOS: CONFIRMAR? no primeiro toque, zera no segundo. *(testado pelo Claude)*
- [x] As OPÇÕES ficam no meio da tela. *(testado pelo Claude)*
- [x] O DESATIVAR do menu secreto tira a linha MODO DEV, e as peças não compradas voltam para as gratuitas. *(testado pelo Claude)*
- [x] No PC, mudar o tamanho do navegador mantém o jogo no mesmo formato de celular, só maior ou menor. *(testado pelo Claude)*
- [x] No BREAKERS, a SISTEMA é a primeira das CORES e as bolinhas acompanham as setas; no RASTRO, o DESLIGADO é o último. *(testado pelo Claude)*
- [x] Com o brilho neon desligado, os rastros PADRÃO, PRISMA e PALETA aparecem fortes durante o jogo. *(testado pelo Claude)*
- [x] NEON FIGHTERS: a nave começa com 1 laser e as cápsulas ? dão LASER +1 até 4, TIRO RÁPIDO, ESCUDO +1 ou ONDA CARREGADA. *(testado pelo Claude)*
- [x] NEON FIGHTERS: o botão da ONDA DE CHOQUE enche com os inimigos derrubados e, tocado, apaga os tiros e acerta os inimigos e a COLMEIA. *(testado pelo Claude)*
- [ ] NEON FIGHTERS: a velocidade da nave e a cadência ficam boas na mão; dá para desviar dos tiros dos drones.
- [ ] NEON FIGHTERS: dá para tocar no botão da onda com outro dedo sem largar a nave.
- [ ] NEON FIGHTERS: a demo inteira fica frenética mas dá para vencer a COLMEIA.
- [x] NEON FIGHTERS: o chão passa de campo para floresta e depois para cidade, e os tiros inimigos voltaram para a cor do tema. *(testado pelo Claude)*
- [ ] NEON FIGHTERS: no celular, os tiros inimigos dão para ver bem em cima do campo, da floresta e da cidade.
- [x] Registro 10 com o texto novo e a abertura da demo com as três linhas digitadas. *(testado pelo Claude)*

## 0.12.4 (23/11/2026)

- [x] As OPÇÕES são uma lista com o ícone à esquerda do nome, switches em EFEITOS, MÚSICA e VIBRAÇÃO e setas em SENSIBILIDADE, QUALIDADE e NEON. *(testado pelo Claude)*
- [x] Tocar na linha da MÚSICA liga e desliga o switch; as setas da SENSIBILIDADE sobem e descem o valor. *(testado pelo Claude)*
- [x] OPÇÕES › TUTORIAL (VER) mostra os cartões sem entrar no jogo, e o VOLTAR volta para as OPÇÕES. *(testado pelo Claude)*
- [x] O cartão do TUTORIAL das OPÇÕES fica no meio da tela, e as setas passam do 1º ao 7º (a da esquerda apagada no primeiro, a da direita no último). *(testado pelo Claude)*
- [x] O botão OPÇÕES do menu inicial está na cor do tema, um pouco esmaecida. *(testado pelo Claude)*
- [x] No 1x1, as cápsulas mostram o ícone do efeito no lugar do nome. *(testado pelo Claude)*
- [x] No 1x1, a plataforma não passa da borda, nem com a cápsula MAIOR encostada na parede. *(testado pelo Claude)*

## 0.11.3 (23/11/2026)

- [x] O menu inicial não tem mais o sino nem o troféu; no canto superior direito fica só a paleta, que abre a COR. O VOLTAR da COR volta ao menu. *(testado pelo Claude)*
- [x] As OPÇÕES não têm mais o COR; EFEITOS, MÚSICA, VIBRAÇÃO, TUTORIAL e CRÉDITOS são retângulos com o ícone em cima do nome. *(testado pelo Claude)*
- [x] A pausa, o fim de jogo e o capítulo concluído mostram a lista de retângulos, com o primeiro um pouco maior. *(testado pelo Claude)*
- [x] O VOLTAR do rodapé tem ícone (mapa, BREAKERS, placar, OPÇÕES, COR, 1x1). *(testado pelo Claude)*
- [x] A pausa do 1x1 e do FIGHTERS e as telas finais deles mostram a lista nova, e os botões funcionam. *(testado pelo Claude)*
- [x] Na história, o PULAR e o CONTINUAR têm ícone e não ficam em cima do texto. *(testado pelo Claude)*
- [x] Na queda do sistema (depois de O SISTEMA), o CONTINUAR aparece no novo formato. *(testado pelo Claude)*

## 0.11.2 (23/11/2026)

- [x] No 1x1, limpando a faixa, a contagem NOVA LEVA EM 3, 2, 1 toca um bipe bem audível em cada número, mais agudo no 1, e um pulso quando os blocos voltam. *(testado pelo usuário)*
- [x] ~~O menu inicial tem JOGAR e, embaixo, BREAKERS e 1x1. O 1x1 abre a escolha CONTRA A IA ou 2 JOGADORES, e o VOLTAR de lá volta ao menu.~~ *(desatualizado: o menu virou uma lista logo depois)*
- [x] O menu inicial é uma lista, cada botão com o ícone em cima e o nome embaixo: JOGAR (um pouco maior), BREAKERS, 1x1 e OPÇÕES em branco acinzentado. Cada um abre a sua tela, e o 1x1 abre a escolha CONTRA A IA ou 2 JOGADORES. *(testado pelo Claude)*
- [x] ~~A engrenagem saiu do canto; o troféu e o sino continuam em cima.~~ *(desatualizado: na 0.11.3 o troféu e o sino saíram)*
- [x] Com outra cor de tema, o OPÇÕES continua branco acinzentado e os outros botões mudam de cor. *(conferido no código pelo Claude)*
- [x] No mapa ficou só o VOLTAR, sem o botão 1x1. *(testado pelo Claude)*
- [x] No fim e na pausa do 1x1, o botão MENU volta ao menu inicial. *(conferido no código pelo Claude)*
- [x] No 1x1, segurando o disco sem soltar o dedo, ele sai sozinho depois de 6 s, embaixo e em cima, contra a IA e com 2 jogadores. *(testado pelo Claude)*
- [x] A cápsula MINI DISCO tem um anel pequeno com um ponto no meio, da mesma família do MEGA DISCO. *(testado pelo Claude)*

## 0.11.1 (21/11/2026)

### 1x1 com o disco da campanha
- [x] No 1x1, os discos têm o desenho e o rastro escolhidos no BREAKERS, cada um na cor de quem tocou por último. *(testado pelo Claude)*
- [x] Rebatendo, a plataforma acende no ponto da batida e saem faíscas, como na campanha. *(testado pelo Claude)*
- [x] Os blocos soltam faíscas quando levam batida e se desfazem em quadradinhos quando quebram. *(testado pelo Claude)*
- [x] Com o rastro PALETA, o rastro do seu disco usa as cores da sua plataforma. *(testado pelo Claude)*

### INFINITO depois da 2-1
- [x] No mapa, a rua do INFINITO sai entre a 2-1 e a 2-2. *(testado pelo Claude)*
- [x] Antes de vencer a 2-1 ela fica com cadeado e mostra VENÇA A FASE 2-1 PARA LIBERAR. Depois de vencer, acende e abre o INFINITO. *(testado pelo Claude)*

## 0.11.0 (21/11/2026)

### 1x1 com 2 jogadores
- [x] No mapa, o 1x1 abre a escolha: CONTRA A IA ou 2 JOGADORES (NO MESMO CELULAR). VOLTAR volta ao mapa. *(testado pelo Claude)*
- [x] Com 2 jogadores, cada um arrasta na sua metade da tela, os dois ao mesmo tempo, sem um mexer na plataforma do outro. *(testado pelo usuário)*
- [x] Cada um solta o dedo para lançar o seu disco. O de cima sai sozinho se ninguém lançar em 6 s. *(testado pelo Claude; o lançamento automático em 6 s foi conferido no código)*
- [x] Os textos do jogador de cima (cápsulas, -1 VIDA, SOLTE PARA LANÇAR) aparecem virados para ele. *(testado pelo Claude)*
- [x] O HUD mostra J1 embaixo (à esquerda) e J2 em cima (à direita). *(testado pelo Claude)*
- [x] No fim aparece J1 VENCEU ou J2 VENCEU, também virado para quem está em cima. JOGAR DE NOVO repete com 2 jogadores. *(testado pelo Claude; JOGAR DE NOVO conferido no código)*
- [x] As vitórias e derrotas contra a IA não mudam depois de uma partida de 2 jogadores. *(testado pelo Claude)*
- [x] CONTRA A IA continua igual. *(testado pelo Claude)*

## 0.10.1 (21/11/2026)

### Visual do 1x1
- [x] Os blocos são os mesmos da campanha, e os de 2 batidas apagam um pouco depois da primeira. *(testado pelo Claude)*
- [x] O campo tem o quadriculado e a moldura arredondada das fases, a metade de cima na cor da IA e a de baixo na sua. *(testado pelo Claude)*
- [x] Luzes correm pelas bordas, e a borda brilha quando um disco bate nela. *(testado pelo Claude; o brilho na batida foi conferido no código)*

### Nova leva
- [x] ~~Limpando a faixa, aparece NOVA LEVA EM 3, 2, 1, com um som a cada número.~~ *(desatualizado: o clique era sutil demais; na 0.11.2 virou um bipe)*
- [x] Depois os blocos acendem um de cada vez, e o disco passa pelos que ainda não apareceram. *(testado pelo Claude)*

### Correção
- [x] Com VELOZ, o disco que você rebate vai rápido para a IA, mas volta de um bloco na velocidade normal. *(testado pelo Claude)*

## 0.10.0 (21/11/2026)

### Dois discos
- [x] A partida começa com dois discos: um na sua plataforma (solte para lançar) e um na da IA, que ela lança sozinha. *(testado pelo Claude)*
- [x] Os dois ficam em jogo ao mesmo tempo, e sempre tem um vindo na sua direção. *(testado pelo Claude)*
- [x] Deixar um passar tira uma vida (são 7 losangos) e o disco volta para quem deixou passar. Se você já estiver segurando um, o outro vem logo depois de lançar. *(testado pelo Claude)*

### Cápsulas
- [x] Às vezes um bloco quebrado solta uma cápsula com o nome, na cor de quem quebrou, indo para o lado dessa pessoa. *(testado pelo Claude)*
- [x] Pegando com a plataforma, aparece o efeito escrito, e os efeitos com tempo ficam perto da plataforma com a contagem. *(testado pelo Claude)*
- [x] MAIOR aumenta a sua plataforma; MENOR encolhe a da IA. *(testado pelo Claude)*
- [x] VELOZ: os discos que você rebate saem bem mais rápidos. *(testado pelo Claude)*
- [x] ESCUDO: aparece uma barra no fim do seu lado, que devolve um disco uma vez e some. *(testado pelo Claude)*
- [x] +1 DISCO: sai mais um disco da sua plataforma na hora. *(testado pelo Claude)*
- [x] INVERTE: a IA vai para o lado errado por 4 s. Quando a IA pega, é o seu controle que inverte. *(testado pelo Claude; o seu controle invertido foi conferido no código)*
- [x] A IA também vai atrás das cápsulas dela. *(testado pelo Claude: ela vai quando nenhum disco está para chegar)*

### Ritmo
- [x] Os discos começam mais lentos que antes e dá para acompanhar os dois. *(testado pelo usuário)*
- [x] A partida não fica fácil nem impossível. *(testado pelo usuário)*

## 0.9.9 (21/11/2026)

### IA do 1x1
- [x] A plataforma da IA acelera e freia, em vez de deslizar reto. Às vezes passa um pouco do ponto e volta. *(testado pelo Claude em partidas simuladas)*
- [x] Logo depois da sua rebatida, ela demora um instante para sair do lugar. *(conferido no código pelo Claude)*
- [x] Quando o disco vai bater na parede, às vezes ela começa indo para o lado errado e corrige. *(conferido no código pelo Claude)*
- [x] ~~Com o disco indo para o seu lado, ela volta devagar para o meio.~~ *(desatualizado: desde a 0.10.0 ela acompanha o próprio disco ou volta para o meio)*
- [x] Dá para ganhar dela jogando bem, mas ela ainda pega a maioria das bolas. *(testado pelo usuário)*

## 0.9.8 (21/11/2026)

### Menu e mapa
- [x] O menu inicial tem só JOGAR e BREAKERS. *(testado pelo Claude)*
- [x] No mapa, o INFINITO fica numa rua lateral logo depois do portão do SENTINELA. Com cadeado antes de derrotar o SENTINELA (tocar mostra DERROTE O SENTINELA PARA LIBERAR); depois a rua acende e ele abre a partida. *(testado pelo Claude; a rua acesa depois do SENTINELA foi conferida no código)*
- [x] Depois de zerar, uma nave pousada (NEON FIGHTERS) aparece no fim do mapa, depois da torre, e abre o FIGHTERS. Antes de zerar, ela não aparece. *(testado pelo Claude)*
- [x] O 1x1 fica ao lado do VOLTAR. *(testado pelo Claude)*
- [x] No fim do 1x1 e na pausa dele, MAPA volta para o mapa. *(conferido no código pelo Claude)*

### Blocos
- [x] Os blocos de várias batidas perdem o brilho a cada batida, e os detalhes por dentro continuam mostrando quantas faltam. Os de 1 batida não mudam. *(testado pelo Claude)*

### Tutorial
- [x] O primeiro cartão (BEM-VINDO) mostra só CONTINUAR. A partir do segundo aparecem ‹ PULAR TUTORIAL ›. *(testado pelo Claude)*

### NEON FIGHTERS
- [x] Tocar na tela leva a nave até o dedo, e depois ela segue o arrasto. *(testado pelo Claude)*
- [x] No PC, a nave segue o mouse sem segurar o clique. *(testado pelo Claude)*

## 0.9.7 (19/11/2026)

### Modo 1x1
- [x] ~~No menu, o ícone 1x1 (duas plataformas frente a frente) abre a partida. Você fica embaixo, a IA em cima, numa cor diferente, e os blocos no meio.~~ *(desatualizado: desde a 0.9.8 o 1x1 fica no mapa)*
- [x] ~~Arraste para mover e solte para lançar. Quando a IA saca, ela lança sozinha depois de um segundo.~~ *(desatualizado: desde a 0.10.0 são dois discos, um de cada lado)*
- [x] O disco fica na cor de quem tocou por último, e os pontos de cada um aparecem embaixo do 1 × 1. *(testado pelo Claude)*
- [x] ~~Deixar o disco passar tira uma vida sua (os losangos à esquerda); fazer passar pela IA tira uma dela (à direita). Quem perdeu o ponto saca.~~ *(desatualizado: desde a 0.10.0 são 7 vidas e dois discos)*
- [x] ~~A IA erra de vez em quando, mais quando o disco está rápido. A partida não fica fácil nem impossível.~~ *(desatualizado: a IA foi refeita na 0.9.9 e na 0.10.0)*
- [x] ~~Limpando todos os blocos, aparece NOVA LEVA e a faixa volta.~~ *(desatualizado: desde a 0.10.1 tem a contagem 3, 2, 1)*
- [x] ~~No fim, VITÓRIA ou DERROTA, com o placar de vidas e o total de vitórias e derrotas. JOGAR DE NOVO e MENU funcionam.~~ *(desatualizado: desde a 0.9.8 o botão MENU virou MAPA)*
- [x] A pausa (canto de cima à direita) tem CONTINUAR, RECOMEÇAR e MENU. *(conferido no código pelo Claude; desde a 0.9.8 o MENU virou MAPA)*

### O ACIONISTA
- [x] Os olhos brilham, e uma linha tracejada piscando mostra onde os dois mega lasers vão cair. Dá tempo de sair da frente. *(testado pelo Claude)*
- [x] Ficando no lugar, o laser acerta e a plataforma encolhe (ATINGIDO). Saindo da frente, não acontece nada. *(testado pelo Claude)*
- [x] Na fúria vêm duas rajadas seguidas, a segunda mirando onde você está. *(conferido no código pelo Claude)*
- [x] Indo para o canto, a mesa para na moldura. *(conferido no código pelo Claude)*

### Tutoriais
- [x] No tutorial do começo, ‹ e › passam as dicas para frente e para trás, e PULAR TUTORIAL fica no meio. A seta ‹ fica apagada na primeira dica. *(testado pelo Claude; desde a 0.9.8 a primeira dica mostra só CONTINUAR)*
- [x] No tutorial dos perks, ‹ PULAR ›; na última dica, ENTENDI. *(testado pelo Claude)*
- [x] O INFINITO não mostra mais o tutorial BEM-VINDO. *(conferido no código pelo Claude)*

### Outros
- [x] O sino de novidades está na cor do tema. *(testado pelo Claude)*
- [x] O disco acelera mais devagar: no capítulo 4 ainda está bem controlável. *(testado pelo usuário)*
- [x] No mapa, o capítulo novo pisca como neon antes de acender, com um clarão. *(testado pelo usuário)*

## 0.9.6 (16/11/2026)

### O ACIONISTA
- [x] No final, quem sai correndo é um mini ACIONISTA: cabelo penteado, olhos de cifrão, cara de susto, terno, gravata e maleta. *(testado pelo Claude)*
- [x] A mesa é mais curta e anda junto com ele. Quando o disco passa por cima dela, ele volta a descer em poucos segundos. *(testado pelo Claude)*

### Menus com ícones
- [x] FIM DE JOGO (campanha e INFINITO): TENTAR DE NOVO é um ícone grande, com MAPA ou PLACAR e MENU menores embaixo. Os ícones entram com animação e a pontuação sobe até o total. *(testado pelo Claude)*
- [x] Capítulo concluído: PRÓXIMO CAPÍTULO grande, com MOEDAS ×2 (quando dá), BREAKERS e MAPA embaixo. *(testado pelo Claude)*
- [x] Tela de moedas (LIMPO, DERROTADO, FIM DO BÔNUS): CONTINUAR e MOEDAS ×2 viraram ícones. *(testado pelo Claude)*
- [x] OPÇÕES: EFEITOS, MÚSICA, VIBRAÇÃO, COR, TUTORIAL e CRÉDITOS são ícones; os três primeiros ligam e desligam (o ícone fica riscado e apagado). *(testado pelo Claude)*

### Créditos
- [x] Os arquivos dos chefões são quadrados com o desenho de cada chefão (5 por linha) e o nome embaixo. Os que você não derrotou mostram ?. Tocar num derrotado abre o diário. *(testado pelo Claude)*
- [x] Nada fica por cima do "Feito por". Os ícones do GitHub e do Instagram abrem os links. *(testado pelo Claude)*

### Perks e BREAKERS
- [x] Com o progresso resetado, abra BREAKERS > PERKS antes de derrotar o SENTINELA: o tutorial dos perks aparece e, no fim, ENTENDI volta para a aba. *(testado pelo Claude)*
- [x] O botão ? no canto da carta de perk mostra o tutorial de novo. *(testado pelo Claude)*
- [x] Depois de derrotar o SENTINELA (e ler o diário), aparece só um cartão PERKS LIBERADOS, com DEPOIS e PERSONALIZAR. *(conferido no código pelo Claude)*
- [x] Cores, emblemas, discos, rastros e perks estão em ordem de preço, do mais barato ao mais caro. *(conferido no código pelo Claude)*

### Diário
- [x] No celular, o texto do diário está maior e nenhuma linha passa da borda. *(testado pelo usuário)*

### INFINITO
- [x] Sem perks, o primeiro chefão cai bem mais rápido, e dá para passar dos 7 minutos. *(testado pelo usuário)*
- [x] Segure o disco na plataforma sem lançar: os blocos não descem. Ao lançar, voltam a descer. *(testado pelo Claude)*

### Mapa
- [x] Resete o progresso e derrote o SENTINELA: no mapa, o capítulo 2 acende piscando como neon. *(testado pelo Claude)*

## 0.9.5 (16/11/2026)

### PERFURAR
- [x] Com PERFURAR, o disco atravessa e quebra blocos comuns, de várias vidas e explosivos. *(testado pelo Claude)*
- [x] Muralhas (que não quebram), blocos blindados e vazamentos rebatem o disco mesmo com PERFURAR. *(testado pelo Claude)*
- [x] Nos chefões, a armadura e os escudos rebatem o disco mesmo com PERFURAR (o ponto fraco continua tirando vida). *(conferido no código pelo Claude)*
- [x] Na BARRICADA, o disco continua atravessando os blocos a fase inteira. *(testado pelo Claude)*

### Mapa
- [x] No mapa, a torre do capítulo 10 aparece inteira, sem nenhum prédio desenhado por cima dela. *(testado pelo Claude)*

## 0.9.4 (16/11/2026)

### O ACIONISTA (chefão final)
- [x] No mapa e na barra de vida, o chefão do capítulo 10 se chama O ACIONISTA, e o cartão dele fala da mesa. *(testado pelo Claude)*
- [x] Ele fica atrás de uma mesa larga (com a plaquinha O ACIONISTA), de cabelo penteado, olhos de cifrão, terno, gravata e punhos na mesa. Os olhos seguem o disco. *(testado pelo Claude)*
- [x] A mesa e o corpo rebatem o disco. Quando ele se inclina por cima da mesa, a boca abre com dentes e uma luz: acertar a boca tira vida. *(testado pelo Claude)*
- [x] Murro na mesa: a tela treme e velas pulam da mesa e caem como blocos. Acertada antes, a vela estoura (VENDIDO!). *(testado pelo Claude)*
- [x] Balões de frases de mercado, lasers em zigue-zague e a respiração que puxa o disco continuam. *(testado pelo Claude)*
- [x] Na fúria, o cabelo se desmancha, ele sua e solta atualizações. A barra BAIXANDO ATUALIZAÇÃO tem fundo escuro e dá para ler. *(testado pelo Claude)*
- [x] Ao derrotá-lo: o gráfico despenca, a mesa racha ao meio, ele encolhe e o bonequinho foge. Depois vem a tela DERROTADO e o falso travamento. *(testado pelo Claude)*

## 0.9.3 (16/11/2026)

### Fonte
- [x] Com o celular em modo avião, abra o jogo já instalado: os textos continuam na fonte Orbitron. *(testado pelo usuário)*

### Final
- [x] Derrote O SISTEMA: depois do crash da bolsa aparece DERROTADO com as moedas e o botão de dobrar com anúncio. CONTINUAR leva ao falso travamento. *(testado pelo Claude)*

### Mapa e modo dev
- [x] O mapa continua igual, com o capítulo 10 e a torre no fim. *(testado pelo Claude)*
- [x] Modo dev, aba Capítulo e fase: os botões de 1 a 10 aparecem em duas linhas, e o 10 leva ao capítulo 10. *(testado pelo Claude)*

## 0.9.2 (16/11/2026)

### O SISTEMA (chefão final)
- [x] ~~O rosto está de terno: ombros com lapelas dos lados, uma gravata torta e cifrões nos olhos, que seguem o disco.~~ *(desatualizado: o rosto virou O ACIONISTA na 0.9.4)*
- [x] ~~Os ombros também rebatem o disco.~~ *(desatualizado: o rosto virou O ACIONISTA na 0.9.4)*
- [x] Os balões têm frases de mercado (COMPRE!, O MERCADO SE AUTORREGULA...), em duas linhas quando são longas e sem o texto sair do balão. *(testado pelo Claude)*
- [x] Quando o balão cai, ele vira três velas de gráfico (cheias e só com contorno) e depois blocos. *(testado pelo Claude)*
- [x] Os lasers dos olhos voam em zigue-zague, deixando uma linha de gráfico. *(conferido no código pelo Claude)*
- [x] Na fúria, as frases mudam (VENDAM TUDO!, CIRCUIT BREAKER!...). *(testado pelo Claude)*
- [x] Ao derrotá-lo: o gráfico sobe e despenca, as velas caem, o letreiro corre (PÂNICO NA BOLSA, -99,9%) e ele encolhe até virar um bonequinho que corre para fora da tela ("NÃO FOI CULPA MINHA!"). Depois vem o falso travamento. *(testado pelo Claude)*
- [x] No INFINITO, depois desse crash, o jogo continua normalmente. *(testado pelo Claude)*

### BARRICADA
- [x] Só blocos simples, sem as muralhas nas pontas. *(testado pelo Claude)*

## 0.9.1 (16/11/2026)

### BARRICADA
- [x] O cartão fala do PERFURAR. Na fase, o disco fica claro e atravessa os blocos e as muralhas desde o primeiro lançamento até o fim dos 30 s. *(testado pelo Claude; desde a 0.9.2 a BARRICADA não tem muralhas)*
- [x] Não há mais explosões correndo pela fileira. *(testado pelo Claude)*

### Mapa
- [x] Jogue uma fase de um capítulo antigo (por exemplo o 8) e volte: o mapa abre nesse capítulo. *(conferido no código pelo Claude)*
- [x] Role o mapa, volte ao menu e entre de novo: ele está onde você deixou. Feche e abra o jogo: continua lá. *(conferido no código pelo Claude)*
- [x] Libere uma fase nova: o mapa vai até ela. *(conferido no código pelo Claude)*

## 0.9 (16/11/2026)

### Fases bônus (chuva de moedas)
- [x] Entre numa fase bônus: não há mesa de pinball, e uma linha tracejada (o escudo) fica embaixo da plataforma. *(testado pelo Claude)*
- [x] Deixe o disco passar da plataforma: ele bate no escudo e volta. Se havia combo, aparece COMBO PERDIDO. *(testado pelo Claude)*
- [x] Quebre blocos sem deixar o disco tocar o escudo: o combo sobe (x2, x3, x4, com um som), aparece no topo e mais moedas caem. *(testado pelo Claude)*
- [x] Pegue as moedas com a plataforma. Quando o campo esvazia, aparece NOVA LEVA e os blocos voltam. *(testado pelo Claude)*
- [x] Depois de 30 s: FIM DO BÔNUS com o total de moedas, e o anúncio dobra as moedas. *(testado pelo Claude)*
- [x] Jogue de novo a mesma fase: caem bem menos moedas (até 10). *(conferido no código pelo Claude)*

### Capítulo 10 e ATUALIZAÇÃO
- [x] No mapa, o capítulo 10 tem as fases 10-1 a 10-4 e o chefão. A rua vai reta até a torre, que fica ao lado das últimas fases. *(testado pelo Claude)*
- [x] Na 10-1, o cartão da ATUALIZAÇÃO mostra a animação da barra. *(conferido no código pelo Claude)*
- [x] Depois do lançamento, aparece PRÓXIMA ATUALIZAÇÃO EM N s. Nos últimos 3 s, a barra BAIXANDO ATUALIZAÇÃO enche com o ícone e o nome. Então aparece ATUALIZADO e a mecânica troca (portais somem, entra a gravidade...). *(testado pelo Claude)*
- [x] KERNEL: com o VAZAMENTO, um bloco vira gota. Quando a mecânica troca, a gota volta a ser um bloco comum e a fase ainda pode ser limpa. *(testado pelo Claude)*
- [x] A música do capítulo 10 é alegre e "engasga" no fim. *(testado pelo usuário)*

### Chefão final: O SISTEMA
- [x] ~~Um rosto de pixels sorrindo, que olha para o disco e pisca.~~ *(desatualizado: O SISTEMA virou O ACIONISTA na 0.9.4)*
- [x] ~~Quando a boca abre (dentes e uma luz branca), acertar entre as bochechas tira vida. Fechada, ela só rebate.~~ *(desatualizado: O SISTEMA virou O ACIONISTA na 0.9.4)*
- [x] ~~Ele fala em balões ("ACEITE OS TERMOS"...). O balão cai e vira blocos; acertado antes, estoura (CALADO!).~~ *(desatualizado: as frases viraram frases de mercado na 0.9.2; o CALADO! continua)*
- [x] Os olhos se acendem e disparam lasers. A boca vira um O e puxa o disco (ENGOLIDO), depois cospe de volta. *(conferido no código pelo Claude)*
- [x] ~~A cada acerto, pixels voam do rosto. Na fúria, ele dá defeito, fica bravo, muda as frases e solta atualizações (barra embaixo da vida).~~ *(desatualizado: O SISTEMA virou O ACIONISTA na 0.9.4)*
- [x] Ao derrotá-lo: falso travamento → CONTINUAR → registro 10 → "carregando NEON FIGHTERS..." → CONTINUAR. *(testado pelo Claude)*

### NEON FIGHTERS
- [x] Título NEON FIGHTERS, depois HORDA 1. A nave tem as cores e o emblema do seu breaker. *(testado pelo Claude)*
- [x] ~~Arraste: a nave segue o dedo sem ficar embaixo dele, e o tiro é automático.~~ *(desatualizado: desde a 0.9.8 o toque leva a nave até o dedo)*
- [x] Os dardos miram e mergulham, e os tanques atiram em leque. A cápsula P dá TIRO TRIPLO e depois TIRO RÁPIDO. *(conferido no código pelo Claude)*
- [x] Ao levar dano, a nave pisca e perde um escudo (são 3 no topo, à esquerda). *(conferido no código pelo Claude)*
- [x] Aos 2 min 30: ALERTA, e a nave-mãe A COLMEIA (barra de vida no topo, FÚRIA na metade). *(testado pelo Claude)*
- [x] Vencendo: NAVE-MÃE DERRUBADA · NEON FIGHTERS · EM BREVE, com pontos e recorde. Perdendo: FIM DA DEMO. *(testado pelo Claude)*
- [x] O pause (II) e trocar de app pausam a demo. No menu inicial aparece o botão FIGHTERS. *(conferido no código pelo Claude)*

### Breakers
- [x] Derrotar O CENSOR, O BLINDADO e O CONSELHO libera DEGRAU, ESCUDO e COROA. O ESCUDO fica mais largo na partida. *(conferido no código pelo Claude)*
- [x] Cada um tem a sua animação ao bater e a sua moldura do emblema. *(conferido no código pelo Claude)*

### INFINITO
- [x] Depois do CONSELHO, o próximo chefão é O SISTEMA. Ao derrotá-lo, o jogo continua normalmente. *(testado pelo Claude)*

## 0.8.3 (13/11/2026)

### Fases bônus (mesa de pinball)
- [x] Entre numa fase bônus com um perk equipado: o botão do perk não aparece e o toque duplo não faz nada. *(testado pelo Claude)*
- [x] ~~Nenhum bloco solta cápsula nem moeda.~~ *(desatualizado: a chuva de moedas da 0.9 solta moedas)*
- [x] ~~Há 3 bumpers redondos no meio do campo: o disco bate, sai mais rápido e o bumper pisca com um "plim".~~ *(desatualizado: a mesa de pinball saiu na 0.9)*
- [x] ~~As letras B-Ô-N-U-S embaixo dos blocos acendem quando o disco bate. Com as cinco acesas: "BÔNUS! +3 NO POTE", elas piscam e apagam de novo.~~ *(desatualizado: a mesa de pinball saiu na 0.9)*
- [x] ~~No topo aparece "POTE N" e o combo (x2, x3...) sobe a cada batida na mesa; quando o disco toca a plataforma, o combo some. O pote para em 12 (CHEIO).~~ *(desatualizado: a mesa de pinball saiu na 0.9)*
- [x] ~~Limpe a fase: aparece "POTE +N MOEDAS" e o prêmio do bônus. Na tela de recompensa, o anúncio dobra tudo.~~ *(desatualizado: a mesa de pinball saiu na 0.9)*
- [x] ~~Deixe o disco cair com o pote cheio: FIM DO BÔNUS (O DISCO CAIU · FICA O POTE) e você recebe o pote. Com o pote vazio aparece SEM PRÊMIO.~~ *(desatualizado: a mesa de pinball saiu na 0.9)*
- [x] ~~Os textos dos cartões das três fases falam dos bumpers e das letras.~~ *(desatualizado: a mesa de pinball saiu na 0.9)*

### Modo dev
- [x] Abra o painel DEV: ele ocupa cerca de um terço da tela, é meio transparente e tem abas com ícones no topo (Jogo, Gráficos, Capítulo e fase, Breaker, Cápsulas), com uma seção por vez. *(testado pelo Claude)*
- [x] Arraste o painel pela barra de cima para outro canto; feche e abra o jogo de novo: ele volta no mesmo lugar e na mesma aba. *(conferido no código pelo Claude)*
- [x] O botão – recolhe o painel num botão pequeno 🛠️, que abre de novo. *(testado pelo Claude)*

### Menu e mapa
- [x] Menu inicial: o ícone do BREAKERS é só a curva do breaker ARCO. *(testado pelo Claude)*
- [x] Mapa, capítulo 8: a estrela BÔNUS · BARRICADA aparece ao lado da 8-3, dentro da tela, com o nome livre. *(testado pelo Claude)*
- [x] Mapa, capítulo 6: o coração de curtidas está na cor do tema. As luzinhas da CENSURA e da rádio da RESISTÊNCIA continuam vermelhas. *(testado pelo Claude)*
- [x] Mapa, capítulo 9: o banco AURUM é dourado em qualquer tema (teste no verde). *(testado pelo Claude)*

### Correções
- [x] ONDA DE CHOQUE: dispare e mova a plataforma; o arco fica parado onde começou. *(conferido no código pelo Claude)*
- [x] MEGA LASER: o brilho de carga começa apagado e acende. *(testado pelo usuário)*
- [x] Celular com o neon desligado: textos, botões e blocos com a mesma cara de antes. *(testado pelo usuário)*

## 0.8.2 (13/11/2026)

### Fases bônus
- [x] ~~Entre numa fase bônus: o relógio no topo marca 0:40 e só começa a correr quando você lança o disco. Nos últimos 10 s ele pisca.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Deixe o disco cair: aparece FIM DO BÔNUS (O DISCO CAIU · SEM PRÊMIO), você não perde vida, fica com as moedas que pegou e volta para o mapa.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Deixe o tempo acabar: FIM DO BÔNUS (TEMPO ESGOTADO · SEM PRÊMIO).~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Limpe uma fase bônus pela primeira vez: o prêmio é 15 (LAG), 20 (FORK BOMB) ou 25 (BARRICADA). Na segunda vez é 3.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~LAG: um míssil a cada 3 s. FORK BOMB: no máximo 8 discos. BARRICADA: a cada duas batidas, uma explosão corre pela fileira e destrói os blocos dos lados.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Os blocos são mais duros, algumas fileiras deslizam e as cápsulas ruins também caem.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*

### INFINITO
- [x] Deixe os blocos chegarem na linha tracejada: um feixe sobe da linha e destrói as três fileiras de baixo, você perde uma vida e o disco volta para a plataforma. *(testado pelo Claude)*
- [x] Aos 2:00, na chegada do chefão: um estrondo grave e um chiado curto, sem a sequência de sons de bloco quebrando. *(testado pelo usuário)*

### Menu, mapa e créditos
- [x] ~~Menu inicial: JOGAR (grande), BREAKERS e INFINITO são ícones com o nome embaixo. O BREAKERS tem o ícone novo (plataforma, disco e brilho).~~ *(desatualizado: o ícone do BREAKERS virou a curva do ARCO na 0.8.3)*
- [x] Mapa no topo: a rua sai de trás de um prédio. *(testado pelo Claude)*
- [x] Os portões dos capítulos atravessam um trecho reto da rua, longe das esquinas. *(testado pelo Claude)*
- [x] OPÇÕES > CRÉDITOS: aparece "© 2026 Vinícius Costardi. Todos os direitos reservados." *(testado pelo Claude)*

## 0.8.1 (13/11/2026)

### Mapa
- [x] A rua das fases é feita só de retas e não se cruza. As ruas das fases bônus também são retas e não passam por cima dos prédios. *(testado pelo Claude)*
- [x] Nada dourado nas ruas, nas estrelas das bônus nem nos parques (tudo na cor do tema). Só o banco AU do capítulo 9 é dourado. *(testado pelo Claude)*
- [x] A fase do chefão tem o olho e o nome do chefão em cima. *(testado pelo Claude)*
- [x] Embaixo do mapa há uma faixa fixa com CAPÍTULO, nome, chefão e mecânicas. Role o mapa: ela muda de capítulo. No topo mostra o capítulo 1 e no fim o capítulo 10 (O SISTEMA, EM BREVE). Os fechados aparecem como BLOQUEADO. *(testado pelo Claude; o capítulo 10 é jogável desde a 0.9, sem EM BREVE)*

### Capítulos
- [x] Em lugar nenhum aparece mais DISTRITO: cartões de mecânica e chefão, tela de capítulo concluído (PRÓXIMO CAPÍTULO), diário dos chefões e mapa. *(conferido no código pelo Claude)*

### Menu e pausa
- [x] Menu inicial: JOGAR, BREAKERS e INFINITO no meio; engrenagem e troféu nos cantos de cima, junto do sino. *(testado pelo Claude)*
- [x] OPÇÕES tem COR DO JOGO e CRÉDITOS. O VOLTAR dessas duas telas volta para as OPÇÕES. *(testado pelo Claude)*
- [x] Pausa: CONTINUAR grande, MAPA (ou RECOMEÇAR) e MENU embaixo; EFEITOS, MÚSICA e GUIA pequenos no canto de cima. A bolinha do ? do GUIA é da cor do tema. *(testado pelo Claude)*

### INFINITO
- [x] Aos 2:00 os blocos estouram um atrás do outro, o disco volta sozinho para a plataforma (não dá para lançar durante isso) e o chefão entra com uma explosão. *(testado pelo Claude)*
- [x] Depois de derrotar o chefão não aparece aviso; os blocos voltam com poucos por fileira e vão enchendo. *(conferido no código pelo Claude)*

## 0.8 (13/11/2026)

### Mapa
- [x] ~~A rua das fases faz curvas e voltas e não se cruza. Role o mapa inteiro.~~ *(desatualizado: a rua é só de retas desde a 0.8.1)*
- [x] Cada distrito tem um parque (árvores verdes), uma praça com chafariz (a água se mexe) e um marco: caixa d'água (1), telão com um bichinho de pixel (2), gráfico da META (3), torre do relógio com o ponteiro andando (4), placa </> piscando (5), coração batendo com contador (6), outdoor CENSURADO (7), torre de rádio com ondas (8) e banco dourado AU (9, com o distrito todo dourado). *(testado pelo Claude)*
- [x] ~~O hexágono de cada chefão mostra a miniatura dele no lugar do olho.~~ *(desatualizado: desde a 0.8.1 o chefão tem o olho e o nome em cima)*
- [x] ~~Só o distrito em foco mostra a caixa com o nome e as mecânicas, num canto que não cobre nenhuma fase. Ela some e volta quando o foco muda de distrito.~~ *(desatualizado: virou a faixa fixa embaixo do mapa na 0.8.1)*
- [x] Com o mapa no topo, o distrito 1 fica em foco. Os liberados fora de foco estão mais apagados que antes. *(testado pelo Claude)*
- [x] Nos distritos 2, 5 e 8 sai uma rua lateral até uma estrela dourada (BÔNUS). Ela fica tracejada até você passar da 2ª fase do distrito. *(testado pelo Claude; a estrela é da cor do tema desde a 0.8.1)*

### Fases bônus
- [x] Na primeira vez, um cartão explica a fase. *(conferido no código pelo Claude)*
- [x] ~~LAG (distrito 2): a plataforma solta um míssil a cada 1,5 s enquanto o disco está em jogo.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~FORK BOMB (distrito 5): cada bloco quebrado solta mais um disco (até 20).~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~BARRICADA (distrito 8): toda batida do disco explode os blocos em volta.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Só caem cápsulas boas e caem mais moedas.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Limpe a fase: aparece "BÔNUS +40/60/80 MOEDAS", a tela de moedas e depois o mapa, com a estrela marcada. Na segunda vez o prêmio é 10.~~ *(desatualizado: as fases bônus viraram chuva de moedas na 0.9)*
- [x] ~~Perca todas as vidas numa fase bônus: TENTAR DE NOVO recomeça a mesma fase bônus.~~ *(desatualizado: na chuva de moedas o escudo segura o disco)*

### Pausa e menu
- [x] ~~Menu inicial: BREAKERS, JOGAR (maior) e INFINITO são ícones com o nome pequeno embaixo; o INFINITO fica apagado até derrotar o SENTINELA.~~ *(desatualizado: o menu mudou na 0.8.1)*
- [x] ~~Pausa: MAPA (ou RECOMEÇAR no INFINITO), CONTINUAR (maior) e MENU em cima; EFEITOS, MÚSICA e GUIA numa fileira embaixo. Desligar efeitos ou música risca o ícone.~~ *(desatualizado: a pausa mudou na 0.8.1)*

### INFINITO
- [x] O começo tem poucos blocos por fileira e elas vão enchendo com o tempo. *(conferido no código pelo Claude)*
- [x] O primeiro chefão vem aos 2:00 e é o SENTINELA; depois vêm em ordem, um a cada 2 minutos. *(testado pelo Claude)*
- [x] Nos últimos 5 s antes do chefão aparece uma contagem grande na tela. *(testado pelo Claude)*
- [x] PERFURAR dura uns 3 s e atravessa quantos blocos der. *(você testou na 0.7.2)*

### Jogo
- [x] Lute com o SENTINELA: caem bem menos cápsulas que antes. *(testado pelo usuário)*
- [x] MEGA LASER: a plataforma fica travada um pouco menos. *(conferido no código pelo Claude)*
- [x] Com PRESSÃO (fase 3-3 ou INFINITO), a MURALHA se desfaz um pouco antes de chegar na linha tracejada. *(testado pelo Claude)*
- [x] MÍSSIL: ele passa pela MURALHA e acerta os blocos atrás dela. *(conferido no código pelo Claude)*
- [x] Perca vidas até ficar com 1: o +1 VIDA aparece com mais frequência. *(conferido no código pelo Claude)*
- [x] Perca a última vida: a tela de FIM DE JOGO fica parada (sem tremer) e a partida do INFINITO aparece uma vez só no PLACAR. *(conferido no código pelo Claude)*

## 0.7.2 (12/11/2026)

### INFINITO
- [x] Na primeira partida do INFINITO aparece um cartão só, explicando o modo. Na segunda partida ele não aparece.
- [x] Durante a partida não aparece nenhum cartão: quando entra uma mecânica, só o nome aparece no topo.
- [x] O começo tem só 2 fileiras de blocos.
- [x] Pegue um PERFURAR: ele dura uns 3 s e atravessa os blocos comuns, sem limite de blocos (desde a 0.8). Muralhas e blocos blindados ainda rebatem o disco (desde a 0.9.5).
- [x] Na pausa, o botão GUIA ? tem um ! quando há coisa nova. Ele abre as mecânicas em jogo e as cápsulas com animação, e as setas passam de uma para outra. As novas vêm primeiro, com NOVO. VOLTAR volta para a pausa.
- [x] O GUIA também funciona na pausa da campanha (as mecânicas da fase e as cápsulas do distrito).

### Mapa
- [x] Os distritos liberados estão acesos como antes. Role o mapa: o distrito do meio da tela fica mais claro, com a rua mais forte, e os outros liberados ficam um pouco apagados. *(testado pelo Claude)*
- [x] Os fechados continuam escuros e o distrito novo ainda acende quando você derrota um chefão. *(testado pelo Claude)*

## 0.7.1 (12/11/2026)

- [x] INFINITO: quebre todos os blocos (ou use LIMPAR BLOCOS no modo dev): fileiras novas entram rápido e o jogo segue.
- [x] INFINITO: espere aparecer a MURALHA (blocos riscados) e deixe ela descer até a linha tracejada: ela se desfaz e você não perde vida.
- [x] Campanha, fase 3-3 (CORTE DE GASTOS): deixe as muralhas chegarem na linha: elas se desfazem sem tirar vida; os blocos normais na linha continuam tirando. *(testado pelo Claude)*
- [x] Os blocos da REAÇÃO têm um X (no INFINITO, depois que a REAÇÃO entra; ou com o modo dev).

## 0.7 (12/11/2026)

### Mapa
- [x] Os distritos fechados aparecem escuros e o distrito 10 (O SISTEMA) também.
- [x] Derrote um chefão e abra o mapa: o distrito novo acende em uns 2 segundos, piscando como um neon ligando. *(testado pelo Claude)*
- [x] Abra o mapa de novo: o distrito continua aceso e não acende outra vez. *(testado pelo Claude)*
- [x] Role o mapa inteiro: nenhuma caixa de distrito fica em cima de uma fase. Olhe com atenção os distritos 4, 6 e 8.

### Tutoriais
- [x] Reset de progresso (OPÇÕES) e comece do zero: os cartões BEM-VINDO, MOVER, LANÇAR, BLOCOS, ÂNGULO e CÁPSULAS têm texto curto e uma animação.
- [x] Entre na primeira fase do distrito 2: o cartão da GRAVIDADE tem animação e mostra as cápsulas novas (LASER e RÁPIDO) com o desenho de cada uma.
- [x] Depois do SENTINELA, o tutorial dos perks tem 5 cartões curtos, cada um com animação.
- [x] BREAKERS > PERKS: cada carta mostra o perk em ação no lugar do ícone grande (ativos e passivos).
- [x] Os textos não passam da borda dos cartões.

### INFINITO
- [x] Embaixo do relógio aparece "N PONTOS · CHEFÃO EM m:ss".
- [x] No fim de jogo aparecem o tempo, os pontos e o recorde.
- [x] PLACAR > AQUI: as partidas novas mostram os pontos.
- [x] Jogue uns 3 minutos e compare com antes: caem bem menos moedas, e o chefão dá 10.
- [x] Com o progresso só até o distrito 2 ou 3, jogue até cair uma cápsula de um distrito mais adiante (APAGÃO, INVERTIDO, BOMBA...): aparece um cartão "CÁPSULA NOVA" explicando. Na segunda vez que ela cai, não aparece mais.

### Cápsulas
- [x] Jogue umas 3 ou 4 fases do distrito 1 sem modo dev: a mesma cápsula não cai muitas vezes seguidas e não vêm 3 ruins seguidas.
- [x] Com 4 discos ou mais em campo, o MULTI não cai.

### Chips
- [x] Durante a partida, os chips da conta aparecem ao lado das moedas, no canto de cima à esquerda.
- [x] Na tela LIMPO (fase com moedas), embaixo das moedas aparece "+N CHIPS".
- [x] Na tela de distrito concluído também aparecem os chips.

### Barra de status do celular
- [x] No celular, comece uma fase e faça a barra de status aparecer e sumir (puxe de cima, ou saia e volte para o jogo): os blocos acompanham a moldura e a primeira fileira não encosta na borda.
- [x] Repita no meio de uma fase com GRAVIDADE, PORTAIS ou VAZAMENTO: os núcleos, os portais e as tarjas também acompanham.
