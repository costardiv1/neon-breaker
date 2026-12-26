// Builds docs/Neon_Breaker_Documentacao.docx, docs/CHANGELOG.docx and CHANGELOG.md
const fs = require('fs');
const path = require('path');
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, Table, TableRow, TableCell,
  WidthType, ShadingType, BorderStyle, ImageRun, PageBreak, LevelFormat, TableOfContents, Footer, Header,
  PageNumber, TabStopType,
} = require('docx');
const VERSIONS = require('./changelog_data');

const ROOT = process.argv[2];
const DOCS = path.join(ROOT, 'docs');
const IMG = path.join(DOCS, 'img');
const DIA = path.join(DOCS, 'diagramas');
const FONT = 'Segoe UI';
const ACC = '6B3FD6', INK = '1D1B2E', GREY = '6B6880', SOFT = 'F3EFFC';
const CW = 9638; // content width (A4, 2 cm margins)

// ---------- helpers ----------
const run = (t, o = {}) => new TextRun({ text: t, font: FONT, ...o });
function rich(s, base = {}) { // **bold** support
  return s.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map((p) => (p.startsWith('**') ? run(p.slice(2, -2), { ...base, bold: true }) : run(p, base)));
}
const P = (s, o = {}) => new Paragraph({ children: rich(s, o.run || {}), spacing: { after: 120, line: 300 }, alignment: o.align, ...o.p });
const H1 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run(s)] });
const H1pb = (s) => new Paragraph({ heading: HeadingLevel.HEADING_1, pageBreakBefore: true, children: [run(s)] });
const H2 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [run(s)] });
const H3 = (s) => new Paragraph({ heading: HeadingLevel.HEADING_3, children: [run(s)] });
const B = (s, level = 0) => new Paragraph({ numbering: { reference: 'bul', level }, children: rich(s), spacing: { after: 60, line: 290 } });
const N = (s) => new Paragraph({ numbering: { reference: 'num', level: 0 }, children: rich(s), spacing: { after: 60, line: 290 } });
const BR = () => new Paragraph({ children: [new PageBreak()] });
const caption = (s) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 240 }, children: [run(s, { italics: true, size: 18, color: GREY })] });

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
function img(file, widthPx) {
  const { w, h } = pngSize(file);
  return new ImageRun({ type: 'png', data: fs.readFileSync(file), transformation: { width: widthPx, height: Math.round((widthPx * h) / w) } });
}
const figure = (file, widthPx, cap) => [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, children: [img(file, widthPx)] }), caption(cap)];

const border = { style: BorderStyle.SINGLE, size: 4, color: 'D9CFF5' };
const borders = { top: border, bottom: border, left: border, right: border };
const none = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };

function table(headers, rows, widths) {
  const total = widths.reduce((a, b) => a + b, 0);
  const cell = (t, i, head) => new TableCell({
    width: { size: widths[i], type: WidthType.DXA }, borders,
    shading: head ? { fill: ACC, type: ShadingType.CLEAR, color: 'auto' } : undefined,
    margins: { top: 70, bottom: 70, left: 110, right: 110 },
    children: [new Paragraph({ children: rich(String(t), head ? { bold: true, color: 'FFFFFF', size: 19 } : { size: 19 }) })],
  });
  return new Table({
    width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    rows: [new TableRow({ tableHeader: true, children: headers.map((h, i) => cell(h, i, true)) })]
      .concat(rows.map((r, ri) => new TableRow({ children: r.map((t, i) => {
        const c = cell(t, i, false);
        return c;
      }) }))),
  });
}
const gap = () => new Paragraph({ spacing: { after: 160 }, children: [] });

// grid of phone screenshots with captions
function gallery(items, cols = 3) {
  const w = Math.floor(CW / cols);
  const rows = [];
  for (let i = 0; i < items.length; i += cols) {
    const cells = [];
    for (let k = 0; k < cols; k++) {
      const it = items[i + k];
      cells.push(new TableCell({
        width: { size: w, type: WidthType.DXA }, borders: noBorders,
        margins: { top: 60, bottom: 60, left: 60, right: 60 },
        children: it ? [
          new Paragraph({ alignment: AlignmentType.CENTER, children: [img(path.join(IMG, it[0]), 190)] }),
          new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 }, children: [run(it[1], { size: 17, color: GREY, italics: true })] }),
        ] : [new Paragraph({ children: [] })],
      }));
    }
    rows.push(new TableRow({ children: cells }));
  }
  return new Table({ width: { size: w * cols, type: WidthType.DXA }, columnWidths: Array(cols).fill(w), borders: noBorders, rows });
}

const styles = {
  default: { document: { run: { font: FONT, size: 21, color: INK } } },
  paragraphStyles: [
    { id: 'Title', name: 'Title', basedOn: 'Normal', run: { font: FONT, size: 64, bold: true, color: ACC }, paragraph: { spacing: { before: 0, after: 120 }, alignment: AlignmentType.CENTER } },
    { id: 'Heading1', name: 'Heading 1', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 34, bold: true, color: ACC }, paragraph: { spacing: { before: 360, after: 160 }, keepNext: true, outlineLevel: 0 } },
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 26, bold: true, color: INK }, paragraph: { spacing: { before: 260, after: 120 }, keepNext: true, outlineLevel: 1 } },
    { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: FONT, size: 22, bold: true, color: ACC }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
  ],
};
const numbering = {
  config: [
    { reference: 'bul', levels: [
      { level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 270 } } } },
      { level: 1, format: LevelFormat.BULLET, text: '◦', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 1080, hanging: 270 } } } },
    ] },
    { reference: 'num', levels: [{ level: 0, format: LevelFormat.DECIMAL, text: '%1.', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 540, hanging: 330 } } } }] },
  ],
};
const page = { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } };
const footer = (label) => new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [run(label + '  ·  página ', { size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: GREY })] })] });

function cover(title, sub, heroFile) {
  return [
    new Paragraph({ spacing: { before: heroFile ? 900 : 200 }, children: [] }),
    new Paragraph({ style: 'Title', children: [run(title)] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 80 }, children: [run(sub, { size: 28, color: INK })] }),
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 400 }, children: [run('Versão 0.22.0  ·  26 de dezembro de 2026', { size: 22, color: GREY })] }),
    ...(heroFile ? [new Paragraph({ alignment: AlignmentType.CENTER, children: [img(heroFile, 250)] }), BR()] : []),
  ];
}

// =====================================================================
// 1. GAME DOCUMENTATION
// =====================================================================
const doc = [];
doc.push(...cover('NEON BREAKER', 'Documentação do jogo', path.join(IMG, '01_menu.png')));
doc.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run('Sumário')] }));
doc.push(new TableOfContents('Sumário', { hyperlink: true, headingStyleRange: '1-2' }));
doc.push(P('Se o sumário aparecer vazio, clique com o botão direito sobre ele e escolha “Atualizar campo”.', { run: { size: 17, color: GREY, italics: true } }));
doc.push(BR());

// 1 overview
doc.push(H1('1. Visão geral'));
doc.push(P('**Neon Breaker** é um quebra-blocos minimalista em neon, feito para celular em modo retrato e inspirado no clássico brick breaker e na estética de Tron. O jogador controla uma plataforma em forma de arco, rebate um disco que deixa um rastro de luz e atravessa os capítulos de uma cidade cibernética até derrubar O SISTEMA.'));
doc.push(table(['Item', 'Descrição'], [
  ['Gênero', 'Quebra-blocos (brick breaker) com chefões, cápsulas, perks e progressão'],
  ['Plataforma alvo', 'Celular (Android, futuro APK na Play Store); roda em qualquer navegador moderno'],
  ['Orientação', 'Retrato, área lógica de 720 px de largura e 1100 a 1650 px de altura'],
  ['Estilo visual', 'Fundo preto, uma cor de tema, linhas neon com brilho, rastros e partículas'],
  ['Tecnologia', 'HTML5 Canvas 2D, JavaScript (ES modules), Web Audio API; sem bibliotecas externas'],
  ['Idioma', 'Português (Brasil)'],
  ['Versão', '0.22.0 (os 10 capítulos, 3 fases bônus, 10 fases secretas, as estrelas, os modos INFINITO, PESADELO, DESAFIO DO DIA e 1x1, a demo do NEON FIGHTERS, 8 idiomas e o app Android)'],
], [2600, 7038]));
doc.push(gap());
doc.push(H2('1.1 A história'));
doc.push(P('Os nomes dos 10 capítulos contam, em ordem, a história de um jovem da periferia que passa as noites programando um jogo e, com ele, derruba o sistema. A crítica social é propositalmente discreta: ela aparece nos nomes, nos chefões (o supervisor, o relógio de ponto, a patente) e no final, quando O SISTEMA cai e o jogo finge travar.'));
doc.push(P('A cada chefão derrotado, um **terminal** abre e digita, letra por letra, um trecho do diário do protagonista (no mesmo estilo do final, mas sem o travamento). O jogador pode pular o texto. Os 9 primeiros registros contam a história até a TORRE AURUM; o décimo aparece depois do falso travamento e termina carregando o NEON FIGHTERS.'));
doc.push(table(['#', 'Capítulo', 'O que representa'], [
  ['1', 'SUBÚRBIO', 'onde tudo começa'], ['2', 'LAN HOUSE', 'o primeiro contato com os jogos'], ['3', 'HORA EXTRA', 'o trabalho que consome o dia'],
  ['4', 'MADRUGADA', 'as noites programando'], ['5', 'CÓDIGO-FONTE', 'o jogo ganhando forma'], ['6', 'VIRAL', 'o jogo se espalha'],
  ['7', 'CENSURA', 'a reação do sistema'], ['8', 'RESISTÊNCIA', 'os jogadores se unem'], ['9', 'TORRE AURUM', 'a sede da corporação'], ['10', 'O SISTEMA', 'o chefe final'],
], [700, 2600, 6338]));

// 2 how to play
doc.push(H1('2. Como jogar'));
doc.push(P('O objetivo de cada fase é destruir todos os blocos sem deixar o disco cair abaixo da linha tracejada. Cada disco perdido custa uma vida. Nas fases de chefão, o objetivo é acertar o ponto fraco do chefe até esvaziar as duas barras de vida.'));
doc.push(table(['Ação', 'Celular', 'Computador'], [
  ['Mover a plataforma', 'Tocar na tela (ela vai até o dedo) e arrastar', 'Mouse ou setas / A e D'],
  ['Lançar o disco', 'Soltar o dedo (depois de 10 s parado, o disco sai sozinho)', 'Clique, espaço ou seta para cima'],
  ['Usar o perk ativo', 'Toque duplo ou botão redondo no canto', 'Tecla E ou Shift'],
  ['Pausar', 'Botão no canto superior direito. Na pausa, CONTINUAR (grande) fica no meio, com RECOMEÇAR, MAPA, BREAKERS (troca o visual e os perks sem sair da fase) e MENU embaixo; EFEITOS, MÚSICA e GUIA são ícones pequenos no canto de cima', 'Esc ou P'],
  ['Modo dev', '5 toques na versão + senha', '5 cliques na versão + senha (painel: tecla `)'],
], [2900, 3600, 3138]));
doc.push(gap());
doc.push(P('O ponto onde o disco bate na plataforma muda a direção: nas pontas ele sai mais inclinado. Cada formato de plataforma desvia de um jeito diferente.'));

// 3 structure
doc.push(H1('3. Estrutura do jogo'));
doc.push(P('O jogo é dividido em **10 capítulos**. Cada capítulo traz uma mecânica nova e termina com um chefão que guarda o portão para o próximo capítulo. As mecânicas **não se acumulam todas**: cada fase usa a do seu capítulo e, no máximo, uma ou duas antigas escolhidas para ela (o mapa mostra as que aparecem em cada capítulo). O capítulo 10 troca de mecânica no meio da fase (ATUALIZAÇÃO) e o modo INFINITO mistura tudo. Na versão 0.9 os 10 capítulos estão completos, com 4 fases e 1 chefão cada (50 fases no total), e os capítulos 2, 5 e 8 têm uma **fase bônus** cada.'));
doc.push(table(['#', 'Capítulo', 'Mecânica nova', 'Fases', 'Chefão', 'Status'], [
  ['1', 'SUBÚRBIO', 'Nenhuma (só o básico)', 'QUINTAL, CASA, LAJE, PONTO FINAL', 'SENTINELA', 'Jogável'],
  ['2', 'LAN HOUSE', 'DESLIZE', 'HORA AVULSA, PING ALTO, ÚLTIMA PARTIDA, CORUJÃO', 'SINGULARIDADE', 'Jogável'],
  ['3', 'HORA EXTRA', 'PRESSÃO', 'EXPEDIENTE, META DO TRIMESTRE, CORTE DE GASTOS, BANCO DE HORAS', 'O SUPERVISOR', 'Jogável'],
  ['4', 'MADRUGADA', 'FASE', 'INSÔNIA, TELA ACESA, TRÊS DA MANHÃ, CAFÉ FRIO', 'O RELÓGIO DE PONTO', 'Jogável'],
  ['5', 'CÓDIGO-FONTE', 'PORTAIS', 'HELLO WORLD, GOTO, COMMIT, DEPLOY', 'A PATENTE', 'Jogável'],
  ['6', 'VIRAL', 'CONTÁGIO', 'PRIMEIRO SHARE, CORRENTE, TRENDING, MIL CÓPIAS', 'O ALGORITMO', 'Jogável'],
  ['7', 'CENSURA', 'VAZAMENTO', 'FORA DO AR, TARJA PRETA, DENÚNCIA, ESPELHO', 'O CENSOR', 'Jogável'],
  ['8', 'RESISTÊNCIA', 'BLINDAGEM', 'MUTIRÃO, RÁDIO PIRATA, GARAGEM, PONTO DE ENCONTRO', 'O BLINDADO', 'Jogável'],
  ['9', 'TORRE AURUM', 'GRAVIDADE', 'SAGUÃO, ELEVADOR, ANDAR 99, COBERTURA', 'O CONSELHO', 'Jogável'],
  ['10', 'O SISTEMA', 'ATUALIZAÇÃO', 'FIREWALL, BACKUP, KERNEL, ROOT', 'O ACIONISTA', 'Jogável'],
], [600, 1700, 1400, 2700, 1838, 1400]));
doc.push(...figure(path.join(IMG, '02_mapa.png'), 260, 'O mapa: uma cidade isométrica em que o caminho das fases é uma rua.'));
doc.push(P('O mapa é uma cidade isométrica. A rua das fases segue a grade da cidade, **só com retas** que viram em pontos diferentes, e nunca se cruza. Cada capítulo tem **um parque, uma praça com chafariz** e um **marco só dele**: a caixa d\'água do SUBÚRBIO, o telão da LAN HOUSE, o gráfico da META na HORA EXTRA, a torre do relógio da MADRUGADA, a placa </> do CÓDIGO-FONTE, o coração de curtidas do VIRAL, o outdoor CENSURADO da CENSURA, a torre da rádio pirata da RESISTÊNCIA e o banco da TORRE AURUM, o único detalhe dourado. Tudo o mais fica na cor do tema. A fase do chefão é um hexágono com um olho e o **nome do chefão** em cima.'));
doc.push(P('Os capítulos ainda fechados ficam **escuros**. Entre os liberados, o que está **no meio da tela** fica aceso, com a rua mais forte, e os outros ficam apagados. Numa **faixa fixa embaixo do mapa** aparecem o nome, o chefão e as mecânicas do capítulo que está no meio da tela; ela muda conforme o jogador rola (no topo mostra o primeiro capítulo e no fim o último, inclusive os fechados). Quando o jogador libera um capítulo novo, ele **se acende** (como um neon ligando) na próxima vez que o mapa abre. O mapa **guarda a posição da tela** (também depois de fechar o jogo): ao voltar de uma fase ele abre no capítulo dela, e só corre para a fase mais avançada quando uma fase nova é liberada.'));
doc.push(H2('Fases bônus'));
doc.push(P('Nos capítulos 2, 5 e 8 uma rua lateral, também em retas, leva a uma **estrela**: uma fase bônus, liberada depois da segunda fase do capítulo. Ela é uma **chuva de moedas**: não tem a mecânica do capítulo, perks nem cápsulas, e um **escudo** embaixo da plataforma segura o disco, que não cai. São **30 s** (contados a partir do primeiro lançamento) quebrando blocos, que soltam **moedas** para pegar com a plataforma. Um **combo** de até x4 sobe a cada 4 blocos seguidos sem o disco tocar o escudo e aumenta a chance de moeda; quando o disco bate no escudo, o combo volta ao x1. Quando o campo esvazia, uma nova leva de blocos entra por cima. Cada partida solta até 30 moedas na primeira vez e até 10 nas outras.'));
for (const s of ['**LAG** (capítulo 2): a plataforma dispara um míssil a cada 3 s.', '**FORK BOMB** (capítulo 5): cada bloco quebrado solta mais um disco, até 8.', '**BARRICADA** (capítulo 8): só blocos simples, e o disco fica com PERFURAR a fase inteira.']) doc.push(B(s));
doc.push(H2('Blocos de outros formatos'));
doc.push(P('Desde a 0.16, além dos blocos retangulares, as fases têm blocos de outros formatos, cada um mudando a jogada. Eles entram aos poucos, um por capítulo, e na primeira vez um cartão com animação explica cada um. A partir do capítulo 4, as fases também ficaram mais cheias: ganham uma fileira a mais e os buracos isolados das fileiras novas são preenchidos (menos nas fases com PRESSÃO, em que a parede desce).'));
doc.push(table(['Bloco', 'Desde', 'Como funciona'], [
  ['MEIO BLOCO', 'capítulo 2', 'Metade da largura, 1 batida. Pequeno e mais difícil de acertar.'],
  ['BARRA', 'capítulo 3', 'Ocupa duas casas e aguenta 3 batidas.'],
  ['TRIÂNGULO', 'capítulo 4', 'Pendurado no topo da casa, com a face inclinada para baixo: o disco que bate nela sai para o lado. 2 batidas.'],
  ['PINO', 'capítulo 5', 'Redondo: rebate o disco como um fliperama, com um pequeno desvio aleatório. 2 batidas.'],
], [1800, 1500, 6338]));
doc.push(H2('Estrelas e fases secretas'));
doc.push(P('Cada fase e cada chefão dá até **3 estrelas**: uma por passar, uma por passar **sem perder vida** e uma por passar **dentro do tempo** (30 s mais 1,4 s por bloco, arredondado; nos chefões, 100 s mais 12 s por capítulo). A tela LIMPO mostra as estrelas e o que cada uma pede, o mapa mostra as estrelas embaixo de cada fase, e o total (até 150) fica ao lado do VOLTAR. Fica valendo a melhor marca de cada fase. Na atualização, as fases já vencidas começaram com 1 estrela.'));
doc.push(P('Com **12 das 15 estrelas** de um capítulo, abre a **fase secreta** dele, no portão ao lado do VOLTAR (antes disso o portão mostra quantas estrelas faltam). São 10 fases secretas, uma por capítulo, com a mecânica do capítulo levada ao extremo; a primeira vitória em cada uma vale 30 moedas. Depois dela, o jogo volta ao mapa.'));
doc.push(table(['Capítulo', 'Fase secreta', 'O extremo'], [
  ['1', 'MURO ALTO', 'Uma parede cheia de blocos fortes.'], ['2', 'LAG TOTAL', 'Todas as fileiras deslizam, com FASE junto.'], ['3', 'VIRADA DE TURNO', 'Uma parede alta descendo enquanto desliza.'],
  ['4', 'SONÂMBULO', 'Fileiras inteiras tracejadas, deslizando.'], ['5', 'ESPAGUETE', 'Três pares de portais.'], ['6', 'PANDEMIA', 'Vírus por todo lado.'],
  ['7', 'APAGÃO GERAL', 'Três tarjas e três vazamentos.'], ['8', 'LINHA DE FRENTE', 'Quase tudo blindado, descendo.'], ['9', 'BURACO NEGRO', 'Três núcleos de gravidade com órbita.'],
  ['10', 'TELA AZUL', 'A ATUALIZAÇÃO troca entre sete mecânicas.'],
], [1300, 2300, 6038]));
doc.push(P('Os cosméticos de estrela não se compram: o rastro **COMETA** abre com 50 estrelas, o emblema **ESTRELA** com 100 e o disco **DOURADO** com as 150.'));
doc.push(P('**Tutoriais:** cada cartão de tutorial, de mecânica nova e de perk tem um texto curto e uma **animação** que mostra como a coisa funciona. O cartão da mecânica nova também mostra as cápsulas que chegam no capítulo. O primeiro cartão do tutorial mostra só CONTINUAR; a partir do segundo, e no tutorial dos perks, botões redondos ‹ e › voltam e passam as dicas, e PULAR fica no meio. Os blocos perdem o brilho a cada batida, conforme a vida que tinham no começo.'));

doc.push(H2('3.1 Mecânicas'));
doc.push(table(['Mecânica', 'Origem', 'Como funciona'], [
  ['DESLIZE', 'Capítulo 2', 'As fileiras de blocos deslizam de um lado para o outro.'],
  ['PRESSÃO', 'Capítulo 3', 'Os blocos descem sem parar; se um bloco quebrável tocar a linha de alerta, o jogador perde uma vida. Os que não quebram (MURALHA e a gota do VAZAMENTO) se desfazem um pouco antes da linha, sem tirar vida, para dar tempo de rebater o disco.'],
  ['FASE', 'Capítulo 4', 'Em fileiras alternadas, metade dos blocos fica tracejada e fora de fase: o disco atravessa. Os grupos trocam a cada 2,8 s e piscam antes da troca.'],
  ['PORTAIS', 'Capítulo 5', 'O disco que entra em um portal sai pelo outro do par, na mesma direção. Os dois portais de um par têm a mesma cor; com dois pares na fase, cada par tem a sua.'],
  ['CONTÁGIO', 'Capítulo 6', 'Blocos com o símbolo de vírus criam, a cada 4,2 s, um bloco novo numa casa vazia ao lado. Parar o contágio exige destruir os infectados.'],
  ['VAZAMENTO', 'Capítulo 7', 'Tarjas pretas com a palavra CENSURADO deslizam de um lado para o outro sobre os blocos e rebatem o disco e o laser. Acertar o bloco com a gota (o vazamento) derruba todas as tarjas por 6 s; elas piscam antes de voltar.'],
  ['BLINDAGEM', 'Capítulo 8', 'Blocos com uma placa clara embaixo são blindados por baixo: o disco e o laser que vêm de baixo só batem. Eles quebram quando acertados por cima ou pelos lados.'],
  ['GRAVIDADE', 'Capítulo 9', 'Núcleos de gravidade puxam o disco e curvam a trajetória.'],
  ['ATUALIZAÇÃO', 'Capítulo 10', 'A cada 15 s O SISTEMA troca a mecânica da fase pela próxima da lista daquela fase (portais, gravidade, deslize, fase, contágio, vazamento, blindagem ou pressão). Nos 3 s antes da troca, uma barra BAIXANDO ATUALIZAÇÃO enche no topo com o ícone e o nome da próxima; o relógio começa no primeiro lançamento.'],
  ['MURALHA e REAÇÃO', 'Blocos especiais', 'Blocos riscados são indestrutíveis; blocos explosivos, marcados com um X, danificam os vizinhos.'],
], [1900, 1700, 6038]));
doc.push(gap(), gallery([['05_pressao.png', 'PRESSÃO (capítulo 3)'], ['07_fase.png', 'FASE (capítulo 4)'], ['09_portais.png', 'PORTAIS (capítulo 5)'], ['20_contagio.png', 'CONTÁGIO (capítulo 6)'], ['21_tarja.png', 'VAZAMENTO (capítulo 7)'], ['24_blindagem.png', 'BLINDAGEM (capítulo 8)']]));

// 4 powers
doc.push(H1('4. Cápsulas: poderes e desvantagens'));
doc.push(P('Os blocos medem 71 × 36, em 9 colunas. Cada fase tem até 8 fileiras: o desenho original e, embaixo, até 3 fileiras espelhadas dele, só com blocos comuns de 1 ou 2 toques.'));
doc.push(P('As cápsulas caem dos **blocos com ?**. Cada fase tem de 5 a 9 (um a cada 6 blocos), espalhados da fileira da frente até a do fundo e em lugares diferentes cada vez que a fase começa. Um ? solta uma cápsula boa, ou uma ruim 1 vez em cada 4 (menos com o perk SORTE); cada cápsula boa seguida aumenta essa chance (25%, 38%, 51%, 64%) e uma ruim a zera. As arredondadas ajudam; as hexagonais que piscam atrapalham. Pegue com a plataforma ou desvie. Nas lutas com chefão há sempre dois ? na faixa de blocos (três na fúria): quebrado, outro aparece em outro bloco depois de 5 s, e um ? que ninguém pega pula de bloco a cada 12 s; ali, laser e míssil são bem mais comuns. No INFINITO, cada fileira nova tem 60% de chance de trazer um ?; no PESADELO, cada fase tem 1 ? a menos. As fases bônus não têm cápsulas.'));
doc.push(P('**Sorteio com memória:** a cápsula que acabou de cair fica bem menos provável no próximo sorteio, e nas cápsulas sorteadas sem um ? (só no modo dev), depois de duas ruins seguidas a próxima é sempre boa; assim não aparecem sequências longas da mesma cápsula. O MULTI não cai quando já há 4 discos ou mais em campo, e a PLATAFORMA + vem em dobro em 20% das vezes.'));
doc.push(P('São **13 cápsulas** (8 boas e 5 ruins). Elas entram aos poucos e **todas já aparecem até o capítulo 6**; dali em diante a novidade fica com as mecânicas e os chefões. O cartão da mecânica nova de cada capítulo avisa quais cápsulas chegaram. No modo INFINITO todas valem desde o começo; o **GUIA**, na pausa, explica cada uma.'));
doc.push(P('Saíram na 0.6: LENTO (o perk CÂMERA LENTA faz o mesmo), FANTASMA (o PERFURAR ficou com o que ela fazia), INSTÁVEL, PLATAFORMA LENTA, REPULSÃO e DISCO SUMIDO.'));
doc.push(table(['Capítulo', 'Cápsula', 'Tipo', 'Efeito'], [
  ['1', 'PLATAFORMA +', 'boa', 'Plataforma maior; acumula até 4 níveis e às vezes vem em dobro.'],
  ['1', 'MULTI', 'boa', 'Cada disco se divide em três.'],
  ['1', 'PLATAFORMA −', 'ruim', 'Plataforma menor; acumula até 4 níveis.'],
  ['2', 'LASER', 'boa', 'Duas armas na plataforma disparam 7 tiros.'],
  ['2', 'RÁPIDO', 'ruim', 'Disco mais rápido por 10 s.'],
  ['3', '+1 VIDA', 'boa', 'Uma vida extra (máximo 6). Vem com o dobro da chance quando o jogador está com 1 vida.'],
  ['3', 'MINI DISCO', 'ruim', 'Disco menor com 0,5x de dano.'],
  ['4', 'MÍSSIL', 'boa', 'Vai direto no chefão quando não há bloco na frente; senão, busca o bloco mais próximo. Atravessa a MURALHA. Explode em área.'],
  ['4', 'APAGÃO', 'ruim', 'O campo escurece por 8 s; só o disco e a plataforma ficam acesos.'],
  ['1', 'PERFURAR', 'boa', 'Por 8 s (3 s no INFINITO) o disco atravessa os blocos que quebram. Muralhas, blindagens, vazamentos e as defesas dos chefões ainda rebatem.'],
  ['5', 'INVERTIDO', 'ruim', 'Os controles ficam espelhados por 8 s.'],
  ['6', 'MEGA DISCO', 'boa', 'Disco maior com 2x de dano.'],
  ['6', 'BOMBA', 'boa', 'O próximo bloco que o disco acertar (em até 15 s) explode em área, como um míssil. Um anel laranja em volta do disco mostra que ela está armada.'],
], [900, 1800, 900, 6038]));

// 5 platform
doc.push(H1('5. A plataforma'));
doc.push(P('O menu **BREAKERS** reúne tudo o que o jogador personaliza ou evolui na plataforma, em seis abas organizadas em duas linhas, retângulos com o ícone em cima do nome (a aberta fica acesa): FORMATO, CORES, EMBLEMA, DISCO, RASTRO e PERKS. Um **!** amarelo aparece no botão BREAKERS, na aba e no item quando há um formato novo liberado ou algo que dá para comprar. O mesmo botão aparece na tela de capítulo concluído.'));
doc.push(H2('5.1 Formatos'));
doc.push(P('Cada chefão derrotado, menos o do capítulo 10, libera um formato novo. Na aba FORMATO também há duas linhas com switch: **TRACEJADA** (linha tracejada na parte principal) e **DETALHES** (detalhes extras de cada formato).'));
doc.push(table(['Formato', 'Estilo', 'Liberação', 'Animação ao bater', 'Moldura do emblema'], [
  ['ARCO', 'Equilibrado', 'Desde o início', 'Dá um salto', 'Dois arcos'],
  ['LÂMINA', 'Preciso', 'Derrotar a SENTINELA', 'Pisca em branco', 'Colchetes retos'],
  ['PONTA', 'Agressivo', 'Derrotar a SINGULARIDADE', 'Fica um pouco mais pontuda', 'Losango'],
  ['FERRADURA', 'Curva forte', 'Derrotar O SUPERVISOR', 'Balança', 'Ferradura com rebites'],
  ['ASA', 'Pontas devolvem', 'Derrotar O RELÓGIO DE PONTO', 'Bate as asas', 'Duas asas'],
  ['ONDA', 'Ondulado', 'Derrotar A PATENTE', 'Ondula de ponta a ponta', 'Duas ondas'],
  ['FUNIL', 'Centraliza', 'Derrotar O ALGORITMO', 'Afunda e volta', 'Funil aberto em cima'],
  ['DEGRAU', 'Três ângulos', 'Derrotar O CENSOR', 'Desce um degrau', 'Colchetes em degraus'],
  ['ESCUDO', 'Mais largo (14%), ângulos suaves', 'Derrotar O BLINDADO', 'Absorve a batida', 'Escudo'],
  ['COROA', 'Imprevisível (três pontas)', 'Derrotar O CONSELHO', 'Inclina as pontas', 'Coroa'],
], [1500, 1600, 2600, 1900, 2038]));
doc.push(H2('5.2 Perks'));
doc.push(P('Os perks são comprados e evoluídos (3 níveis) com **chips** na aba PERKS, que mostra **uma carta por vez**: o jogador desliza ou usa as setas para ver o próximo. Não há pré-requisito. Eles se dividem em **ATIVOS** e **PASSIVOS**, e o jogador equipa **um de cada**. O ativo carrega com os blocos quebrados pelo disco, pelo laser e pelo míssil (+7,5% por bloco, +20% por acerto no chefão); blocos destruídos pelo próprio perk não carregam e é usado com toque duplo, com o botão na tela ou com a tecla E. O passivo vale o tempo todo. Na primeira vez que o jogador abre a aba PERKS, um tutorial explica como eles funcionam, e o botão ? da aba mostra o tutorial de novo. Depois do primeiro chefão, um cartão pergunta se ele quer personalizar a plataforma. Cores, emblemas, discos, rastros e perks aparecem em ordem de preço.'));
doc.push(table(['Perk ativo', 'Efeito', 'Nível 1', 'Nível 2', 'Nível 3'], [
  ['MEGA LASER', 'Carrega 0,4 s no centro da plataforma e dispara um feixe que destrói tudo em linha reta. A plataforma fica travada enquanto dispara.', '230', '460', '790'],
  ['ONDA DE CHOQUE', 'Sai de onde a plataforma está (não acompanha o dedo), danifica os 4, 6 ou 8 blocos mais próximos e desvia para cima o disco que estiver perto da plataforma.', '70', '155', '280'],
  ['ESCUDO', 'Barreira embaixo da plataforma que rebate o disco por alguns segundos.', '55', '125', '240'],
  ['ÍMÃ', 'Puxa de leve o disco para a plataforma e o segura a cada toque; soltar mira e lança.', '55', '125', '240'],
  ['CÂMERA LENTA', 'O disco anda na metade da velocidade por 5,5 a 8,5 s.', '155', '310', '530'],
  ['RELÂMPAGO', 'Um raio sai do disco e salta por 5 a 9 blocos, danificando cada um (dano 2 no nível 3); também acerta o chefão.', '180', '365', '630'],
], [2000, 4438, 1066, 1067, 1067]));
doc.push(gap());
doc.push(table(['Perk passivo', 'Efeito', 'Nível 1', 'Nível 2', 'Nível 3'], [
  ['PLATAFORMA LARGA', 'Plataforma +8%, +16% e +24% mais larga.', '195', '390', '670'],
  ['GRANA', 'Mais moedas caem dos blocos: +30%, +60% e o dobro.', '110', '225', '420'],
  ['RECARGA', 'O perk ativo carrega +25%, +50% e +80% mais rápido.', '140', '280', '505'],
  ['SORTE', 'Caem 30%, 55% e 75% menos cápsulas de desvantagem.', '125', '250', '450'],
  ['VIDA EXTRA', 'Ganha 1 vida no começo de cada fase, até 4, 5 e 6 vidas.', '210', '420', '730'],
  ['DISCO PESADO', 'Depois de cada lançamento, o 1º, os 2 ou os 3 primeiros acertos dão dano dobrado. Com o ÍMÃ, cada relançamento conta: um combo mortal de propósito.', '170', '335', '590'],
  ['AMPULHETA', 'Os poderes duram +20%, +40% e +60% e as desvantagens −20%, −35% e −50%.', '150', '300', '540'],
], [2000, 4438, 1066, 1067, 1067]));
doc.push(H2('5.3 Itens comprados com moedas'));
doc.push(table(['Categoria', 'Itens (preço em moedas)'], [
  ['Cores', 'SISTEMA (grátis e padrão, segue a cor do jogo), PULSO 10, BRASA 15, VENENO 20, AURORA 25, SOLAR 30, PRISMA 55, GELO 35'],
  ['Emblemas', 'NENHUM e MIRA (grátis), NÚCLEO 90, TRIÂNGULO 110, HEXÁGONO 130, RAIO 160, COROA 270, SETAS 190, GATINHO 220, PATINHO 250, PEIXINHO 220'],
  ['Discos', 'NÚCLEO (grátis), ANEL 25, ESTRELA 35, HÉLICE 50, HEXA 60, ÁTOMO 90, PLASMA 120'],
  ['Rastros', 'PADRÃO e DESLIGADO (grátis), FAÍSCAS 30, PRISMA 50, PALETA 60, HÉLICE DUPLA 70, ECO 95'],
], [1800, 7838]));
doc.push(gap(), gallery([['12_plataforma.png', 'Aba FORMATO'], ['13_discos.png', 'Aba DISCO'], ['14_perks.png', 'Aba PERKS']]));

// 6 economy
doc.push(H1('6. Economia'));
doc.push(table(['Moeda', 'Como ganhar', 'Para que serve'], [
  ['Chips', '1 a cada 2 blocos, 10 por fase concluída, 3 por acerto no chefão, 45 por chefão derrotado', 'Comprar e evoluir os perks'],
  ['Moedas', 'Caem de 8% dos blocos destruídos e precisam ser pegas com a plataforma; as que ainda estão caindo quando a fase termina entram direto na conta. Nas lutas com chefão, os blocos da faixa soltam 40% menos, e cada chefão derrotado dá 12 moedas, mais 2 por capítulo (26 no capítulo 8). A primeira vitória numa fase secreta dá 30 e a primeira vitória do dia no DESAFIO DO DIA dá 20. No INFINITO as moedas caem bem menos (30% da chance normal) e cada chefão dá 8', 'Comprar cores, emblemas, discos e rastros'],
], [1500, 4700, 3438]));
doc.push(P('A tela de fase limpa e a de capítulo concluído mostram as moedas e, embaixo, os **chips** ganhos. Durante a partida, os chips da conta aparecem ao lado das moedas, no canto de cima.'));
doc.push(P('**Anúncio opcional:** ao vencer uma fase em que pegou moedas, o jogador pode assistir a um anúncio para dobrar as moedas daquela fase. Depois de um chefão, o botão DOBRAR MOEDAS aparece na tela de capítulo concluído. Até o jogo chegar à Play Store os anúncios são de teste, desenhados no próprio jogo: QUEBRABLOCO (o projeto que deu origem ao Neon Breaker), AURUM BANK e CAFÉ DA MADRUGADA. Cada um dura 5 s antes de poder ser fechado.'));
doc.push(...figure(path.join(IMG, '26_anuncio.png'), 200, 'O anúncio de teste do QUEBRABLOCO: uma bola de demolição abre um buraco no muro.'));
doc.push(H2('6.1 Pontos e placar'));
doc.push(P('Na campanha os pontos contam **por fase**: cada fase guarda o seu recorde, que aparece embaixo dela no mapa (e na tela de fim de jogo). Bater o recorde mostra NOVO RECORDE DA FASE.'));
doc.push(P('Um **relógio** na linha de baixo do placar mostra há quanto tempo a fase está rolando, e a tela LIMPO mostra o **TEMPO** da fase. Quando faltam **7 blocos** (nas fases normais que começam com mais de 7), entra a **MORTE SÚBITA**: o disco começa a 1,1x e acelera 2,5% por segundo até 2,5x, e a música acelera junto, na metade desse ritmo. Um cartão explica a regra na primeira vez, e ela também fica no GUIA da pausa.'));
doc.push(table(['Ação', 'Pontos'], [
  ['Acerto em bloco', '10 por acerto do combo (até 200)'], ['Bloco destruído', '50 por nível do bloco'], ['Fase concluída', '100 × número da fase'],
  ['Cápsula boa pega', '100'], ['Acerto no chefão', '250 (60 com laser ou míssil)'], ['Chefão derrotado', '5000'],
], [4000, 5638]));
doc.push(P('O **PLACAR** (troféu), aberto no fim de jogo do INFINITO, é do modo **INFINITO** e mede o **tempo sobrevivido**. Ele tem três abas: **AQUI** (as 10 melhores partidas neste aparelho, com o número de chefões derrotados), **GERAL** e **SEMANA** (placar online, top 100 e a posição do jogador). O jogador escolhe um **apelido** de 3 a 10 letras ou números, sem criar conta.'));
doc.push(H2('6.2 Modo INFINITO'));
doc.push(P('Fica na aba INFINITO do mapa e é liberado depois de vencer o 2º chefão (fase 2-5). O INFINITO é **uma fase só**: os blocos descem sem parar (como na PRESSÃO) e fileiras novas entram por cima; começa com 2 fileiras com poucos blocos, que vão enchendo em uns 3 minutos (e recomeçam vazias depois de cada chefão), e, se o campo esvaziar, elas entram bem mais rápido. Quando os blocos chegam na linha, um feixe sobe e destrói as três fileiras de baixo, e o jogador perde uma vida. O relógio no topo é a pontuação do placar; embaixo dele aparecem os **pontos** da partida, que também ficam na tela de fim de jogo e nas partidas da aba AQUI. Os blocos ficam mais resistentes e o disco mais rápido com o tempo.'));
for (const s of ['**Mecânicas que se misturam:** aos 25 s entra a primeira e, depois, uma nova a cada 40 s, com um cartão na primeira vez que o jogador a vê. Ficam no máximo 4 ao mesmo tempo: quando entra uma quinta, a mais antiga sai, então as combinações vivem mudando.', '**Um chefão a cada 2 min, em ordem:** primeiro o SENTINELA, depois a SINGULARIDADE e assim por diante; nos últimos 5 s uma contagem grande aparece na tela. Quando ele chega, os blocos estouram um atrás do outro, o disco volta sozinho para a plataforma e o chefão entra numa explosão. Aqui os chefões vêm com 60% da vida da campanha; depois do último, eles voltam do começo com o dobro disso (e o triplo na volta seguinte). Derrotar um chefão dá 10 moedas e os blocos voltam a descer, sem aviso na tela.', '**Todas as 13 cápsulas** valem desde o começo. O PERFURAR é mais curto aqui: 3 s.', '**Sem cartões no meio da partida:** um cartão só explica o modo na primeira partida. As mecânicas novas aparecem com o nome no topo, e o botão **GUIA ?** da pausa mostra, com animação, as mecânicas em jogo e as cápsulas (as que o jogador ainda não conhece vêm primeiro, marcadas como NOVO; um ! no botão avisa que há novidade).']) doc.push(B(s));
doc.push(...figure(path.join(IMG, '28_infinito.png'), 200, 'O modo INFINITO: o relógio é a pontuação.'));
doc.push(P('**Placar online (Supabase):** no fim de uma partida do INFINITO ela vai para uma fila e é enviada quando há internet e apelido. Partidas em que o modo dev foi usado não entram. O servidor só aceita a pontuação por funções do banco (supabase/schema.sql), que recusam apelidos inválidos, partidas impossíveis (blocos demais ou chefões demais para o tempo) e mais de um envio a cada 20 s. O placar fica desligado até o endereço do projeto e a chave pública serem colocados em www/js/online.js.'));

// 7 bosses
doc.push(H2('6.3 MODO PESADELO'));
doc.push(P('Depois de zerar, o botão **PESADELO** aparece no canto de cima do mapa e liga e desliga o modo. Com ele ligado, o mapa vira PESADELO e as mesmas 50 fases ficam mais difíceis: cada fase ganha uma mecânica a mais (duas no capítulo 1), escolhida entre DESLIZE, FASE, PORTAIS e GRAVIDADE, todo bloco aguenta uma batida a mais e os chefões já começam no MODO FÚRIA, com 50% mais vida. O progresso e os recordes são separados da campanha, as fases precisam ser vencidas em ordem de novo, não há estrelas, diário nem o falso travamento do final.'));
doc.push(H2('6.4 DESAFIO DO DIA'));
doc.push(P('O botão **DESAFIO**, no canto de cima do mapa, abre a fase do dia: ela é gerada a partir da data, então é igual para todo mundo naquele dia. Tem de 6 a 8 fileiras simétricas, com explosivos, pinos e meios blocos, e duas mecânicas sorteadas. A primeira vitória do dia vale 20 moedas, e o botão mostra ✓ depois dela; dá para jogar de novo quantas vezes quiser, e o jogo guarda o melhor resultado do dia neste aparelho.'));
doc.push(H1('7. Chefões'));
doc.push(P('Todo chefão tem um ponto fraco, ataques que atrapalham o disco e **duas barras de vida**. Ao perder a primeira, entra em **MODO FÚRIA**: fica mais rápido e agressivo e a música acelera 8%.'));
doc.push(table(['Chefão', 'Capítulo', 'Ponto fraco', 'Ataques'], [
  ['SENTINELA', '1', 'Núcleo embaixo do casco, quando a íris está aberta', 'Onda que desvia, captura e lança o disco, fileira de blocos, disparos (fúria)'],
  ['SINGULARIDADE', '2', 'Núcleo dentro do anel, pela abertura', 'Puxa, repele, prende o disco em órbita'],
  ['O SUPERVISOR', '3', 'Olho no topo da pirâmide, quando aberto', 'Onda “lobby”, ADQUIRIDO (captura), fileira, disparos; a pirâmide afunda na fúria'],
  ['O RELÓGIO DE PONTO', '4', 'Centro do relógio, entre os ponteiros', 'ALARME (disparos), BATEU O PONTO (captura), onda de desvio, fileira'],
  ['A PATENTE', '5', 'Fechadura embaixo do cadeado, quando aberta', '© REGISTRADO, PORTAL PRIVADO, PROCESSADO, fileira, disparos (fúria)'],
  ['O ALGORITMO', '6', 'Núcleo no centro, entre os satélites que giram em volta (3, ou 5 na fúria)', 'Onda de desvio, SPAM (blocos novos), VIRAL (infecta um bloco), disparos (fúria)'],
  ['O CENSOR', '7', 'Lente no meio da barra, quando as duas placas se afastam', 'Onda de desvio, VAZAMENTO (tarja que rebate o disco, com um bloco de vazamento na faixa de blocos), APAGÃO, disparos (fúria)'],
  ['O BLINDADO', '8', 'Núcleo atrás de um escudo curvo que gira para encarar o disco mais próximo; a abertura fica sempre do outro lado', 'Onda de desvio, BLINDAGEM (blinda blocos da faixa), disparos (fúria)'],
  ['O CONSELHO', '9', 'Das três cadeiras, só a que tem a coroa leva dano; a coroa troca de lugar a cada 3,2 s (2,2 s na fúria)', 'Onda de desvio, ALARME (feixe de segurança temporário), troca da coroa, disparos (fúria)'],
  ['O ACIONISTA', '10', 'Um executivo atrás de uma mesa larga: a boca, quando ele se inclina por cima da mesa para falar', 'Murros na mesa (velas de gráfico pulam e caem como blocos), frases de mercado em balões que também viram velas (estouram se acertados antes), dois mega lasers que saem dos olhos (uma linha tracejada avisa onde vão cair; na fúria, duas rajadas), respiração que puxa o disco e o cospe de volta; na fúria solta ATUALIZAÇÕES (portais, gravidade, segurança). Derrotado, a bolsa quebra (gráfico despencando, PÂNICO NA BOLSA, -99,9%), a mesa racha ao meio e ele vira um mini ACIONISTA que sai correndo com a maleta'],
], [2100, 900, 3000, 3638]));
doc.push(gap(), gallery([['04_sentinela.png', 'SENTINELA'], ['06_supervisor.png', 'O SUPERVISOR'], ['08_relogio.png', 'O RELÓGIO DE PONTO'], ['10_patente.png', 'A PATENTE'], ['18_algoritmo.png', 'O ALGORITMO'], ['19_censor.png', 'O CENSOR'], ['22_blindado.png', 'O BLINDADO'], ['23_conselho.png', 'O CONSELHO'], ['31_sistema_boca.png', 'O ACIONISTA, inclinado sobre a mesa'], ['29_sistema.png', 'O ACIONISTA na fúria'], ['32_crash_bolsa.png', 'O crash da bolsa'], ['11_megalaser.png', 'MEGA LASER em ação'], ['16_crash_terminal.png', 'O falso travamento']]));

// 8 audio
doc.push(H1('8. Música e som'));
doc.push(P('Os efeitos são sintetizados em tempo real com a Web Audio API; o único efeito gravado é o de um pato (www/sfx/quack.wav, um efeito divulgado como livre de direitos). Desde a 0.20, as **músicas** são 22 faixas chiptune gravadas, de uma playlist 8-bit de terceiros, em www/music (mp3 mono, uns 23 MB). Cada capítulo tem a sua faixa e cada chefão a dele, ordenadas por BPM: o jogo fica mais rápido conforme avança. As faixas tocam em loop, com um crossfade curto na volta; ao trocar de tela a música troca na hora, sem crossfade. A borda do campo pulsa nas batidas da música (o BPM e a primeira batida de cada faixa foram medidos). Na fúria, a faixa do chefão toca 8% mais rápida. A música para na pausa e nos anúncios, e o botão de nota musical no menu inicial (ao lado da paleta) liga e desliga a música. O som é silenciado quando o jogo sai da tela (outra aba, outro app ou tela bloqueada).'));
doc.push(table(['Trilha', 'Faixa (fase / chefão)', 'BPM (fase / chefão)'], [
  ['Mapa e menus','Neon One','121'],
  ['SUBÚRBIO','July! / Powermonger','86 / 107'],
  ['LAN HOUSE','Fully Charged / After Doom','90 / 111'],
  ['HORA EXTRA','Two and a Half Days / Hidden Path','92 / 113'],
  ['MADRUGADA','Throwback / The Sequence','96 / 125'],
  ['CÓDIGO-FONTE','ChromaBob / Kick Flip','100 / 130'],
  ['VIRAL','Fun Rate / Darkspawn','102 / 131'],
  ['CENSURA','Macho Variant / Titanium','104 / 135'],
  ['RESISTÊNCIA','Tabletop / Disco X','106 / 136'],
  ['TORRE AURUM','You Bleed / Airlock','108 / 140'],
  ['O SISTEMA','Operation Meh / What is Blue','122 / 154'],
  ['NEON FIGHTERS','Rock, Horse and Gunpowder (a demo inteira)','184'],
], [2300, 5000, 2338]));

// 9 graphics
doc.push(H1('9. Gráficos e desempenho'));
doc.push(P('O brilho do neon (sombra desfocada do canvas) é o efeito mais pesado. Por isso o jogo tem padrões diferentes para PC e celular, e o jogador escolhe a qualidade no menu de opções.'));
doc.push(table(['Ajuste', 'PC (padrão)', 'Celular (padrão)', 'Qualidade BAIXA', 'Qualidade MÉDIA', 'Qualidade ALTA'], [
  ['Brilho do neon', '150%', 'desligado', 'opção NEON', 'opção NEON', 'opção NEON'],
  ['Resolução', '100%', '100%', '60%', '80%', '100%'],
  ['Partículas', '150%', '150%', '50%', '100%', '150%'],
  ['Rastro', '100%', '100%', '60%', '100%', '100%'],
  ['Textura (grade)', '200%', '150%', '80%', '120%', '150% / 200%'],
], [1900, 1400, 1600, 1580, 1580, 1578]));
doc.push(P('Outras otimizações: a parte fixa da borda neon é pré-desenhada uma vez; blocos, discos e cápsulas são sprites guardados em cache; o rastro usa uma cor sólida por segmento; o mapa é desenhado em duas camadas guardadas (chão e prédios), com os carros de luz entre elas.'));

// 10 dev
doc.push(H1('10. Modo desenvolvedor'));
doc.push(P('O modo dev é secreto: toque **5 vezes no número da versão**, no canto inferior direito do menu, e digite a senha. Ao ligar o modo dev, o desbloquear tudo já vem ligado (com os perks no máximo). Depois de ativado, a linha **MODO DEV** fica nas opções, com um switch que desliga e liga de novo sem a senha; o **DESATIVAR** do menu secreto tranca o modo dev e tira a linha. Ao desligar, tudo volta ao normal, e as peças da plataforma que o jogador não tem voltam para as gratuitas. Dentro da partida aparece o botão DEV, que abre um **painel flutuante** compacto (cerca de um terço da tela, meio transparente) sem pausar o jogo. No topo há uma fileira de **abas com ícones** e o painel mostra uma seção por vez, com controles deslizantes com o valor em destaque e botões com ícones. Ele é arrastado pela barra de cima, recolhe num botão pequeno e lembra a posição, a aba e se estava recolhido. As seções são:'));
for (const s of ['**🎮 Jogo:** velocidade do disco, sensibilidade e cápsulas aleatórias (normalmente só os ? soltam cápsulas); vidas infinitas, congelar, FPS e desbloquear tudo (inclusive todos os perks no nível 3); +1 vida, energia cheia, +500 chips, +100 moedas; resetar progresso.', '**🖥️ Gráficos:** brilho do neon, resolução, partículas, rastro e textura, mais os padrões PC e celular.', '**🗺️ Capítulo e fase:** pular para qualquer capítulo e fase (a atual fica destacada), pular, reiniciar, limpar blocos ou matar o chefão, ir ao chefão, tirar vida do chefão, MODO FÚRIA, testar o diário e o final, ir ao mapa.', '**🛸 Breaker:** troca formato, paleta, emblema, disco, rastro e os perks ativo e passivo (no nível 3).', '**💊 Cápsulas:** cada botão mostra o desenho da cápsula; ao tocar, ela **cai em cima da plataforma** para o jogador ver qual é (ou é aplicada na hora, com a opção marcada). Também +1 disco, lançar, resetar o disco e tirar os efeitos.']) doc.push(B(s));
doc.push(P('O reset pede um segundo toque para confirmar e zera tudo: fases, recorde, chips, moedas, perks e itens comprados. O mesmo reset também fica nas OPÇÕES, para qualquer jogador.'));
doc.push(H2('10.1 Modo 1x1'));
doc.push(P('No **1x1** o jogador enfrenta a IA frente a frente: a plataforma dele fica embaixo, a da IA (virada para baixo, em outra cor) em cima, e uma faixa de blocos no meio. São **dois discos**, um sacado por cada lado, então ninguém fica esperando. Quem deixa um disco passar pelo seu lado perde uma vida (cada um tem 7, mostradas como corações) e saca aquele disco de novo; se já estiver segurando outro, o próximo espera na fila. Os discos começam em 500, ganham 10 a cada rebatida (até 740) e ficam na cor de quem tocou neles por último, com o desenho e o rastro escolhidos no BREAKERS e os mesmos efeitos de batida da campanha; os blocos quebrados dão 10 pontos para essa pessoa, e, quando a faixa é limpa, uma contagem NOVA LEVA EM 3, 2, 1 aparece no meio, com um bipe em cada número, e os blocos novos acendem um de cada vez. O campo tem o visual da campanha: os mesmos blocos (71 × 36), o quadriculado e a moldura arredondada, com cada metade na cor do seu lado. A IA joga como uma pessoa: vai atrás do disco que vai chegar primeiro, demora de 0,12 a 0,24 s para reagir quando um disco vira para o lado dela (bem menos quando é o próprio disco voltando dos blocos), acelera e freia até no máximo 700 px/s, passa um pouco do ponto e corrige, e olha de novo para o disco em intervalos irregulares. A leitura de onde o disco vai cruzar a linha dela começa errada e melhora conforme ele chega perto; o erro cresce com a velocidade e com o ângulo, e quando o disco vai bater na parede, ela às vezes começa indo para o lado errado. Ela mira numa das pontas para devolver com ângulo e, sem disco vindo, acompanha o próprio disco ou volta para o meio. As vitórias e derrotas ficam salvas no aparelho.'));
doc.push(P('**Cápsulas do 1x1:** só os **blocos com ?** soltam cápsulas. Cada leva tem 4: um na fileira mais perto de cada jogador e dois nas fileiras do meio, em colunas diferentes; quando um é quebrado, outro aparece num bloco diferente 4 s depois. A cápsula vai na direção de quem quebrou o bloco. **MAIOR** aumenta a plataforma por 8 s, **MENOR** encolhe a do outro por 8 s, **VELOZ** deixa os discos rebatidos 30% mais rápidos por 7 s (só indo para o lado do adversário), **ESCUDO** põe uma barreira no fim do campo que devolve um disco uma vez, **+1 DISCO** lança mais um disco na hora (até 3 no campo) **INVERTE** inverte o controle do outro por 4 s e **PERFURAR** faz o disco de quem pegou atravessar os blocos até o adversário rebater (sem disco indo para o outro lado, vale para a próxima rebatida ou o próximo lançamento). Cada cápsula mostra o ícone do efeito, como as da campanha. A IA vai atrás das cápsulas dela quando nenhum disco está para chegar.'));
doc.push(P('**2 jogadores:** ao tocar no 1x1, o jogador escolhe **CONTRA A IA** ou **2 JOGADORES**. Com 2 jogadores, o celular fica deitado entre os dois: cada toque move a plataforma da metade da tela em que começou, então os dois podem mexer ao mesmo tempo, e cada um solta o dedo para lançar o seu disco (se não lançar em 6 s, ele sai sozinho; o mesmo vale para quem joga contra a IA). Os textos do jogador de cima aparecem virados para ele, o HUD mostra J1 (embaixo) e J2 (em cima), e o fim mostra quem venceu para os dois lados. Essas partidas não contam nas vitórias e derrotas contra a IA.'));
doc.push(H2('10.2 NEON FIGHTERS (demo)'));
doc.push(P('Depois do falso travamento e do registro 10, o terminal carrega a **primeira fase do NEON FIGHTERS**, o próximo jogo: uma nave vista de cima que dispara lasers sozinha enquanto o jogador a arrasta (a nave vai até o dedo com uma aceleração curta e uma velocidade máxima; no PC ela segue o mouse sem clicar). A nave da demo é a do **ARCO** (as asas são a curva dele), com as **cores e o emblema** escolhidos no BREAKERS. São cerca de 2 min 30 de hordas, em cinco ondas: **drones** (quadricópteros com hélices) em fileiras, em V e em cobra, que atiram para baixo, **dardos** que miram e mergulham e **tanques** que piscam em vermelho e atiram em leque. Embaixo deles passa o chão: um **campo** de lavouras, depois uma **floresta** e, no fim, a **cidade** onde chega a nave-mãe. A nave começa com **1 laser** e chega a 4. **Cápsulas ?** atravessam a tela a cada 8 a 12 s (e caem dos tanques) e dão LASER +1, TIRO RÁPIDO, ESCUDO +1 ou ONDA CARREGADA; um dano tira um laser. O botão da **ONDA DE CHOQUE**, no canto inferior direito, carrega com os inimigos derrubados e, cheio (com um toque nele ou um toque duplo em qualquer lugar), solta uma onda que apaga os tiros inimigos e acerta tudo em volta (no PC, a tecla espaço). Aos 2 min 30 chega a nave-mãe **A COLMEIA**, que atira em leque, solta anéis de tiros e drones e fica mais rápida na metade da vida. O jogador tem 3 escudos; vencendo, aparece NEON FIGHTERS · EM BREVE, e o recorde fica salvo. Depois disso, a nave pousada no fim do mapa, depois da torre, deixa jogar de novo.'));
doc.push(...figure(path.join(IMG, '30_fighters.png'), 200, 'NEON FIGHTERS: a nave do ARCO contra as hordas.'));
doc.push(H1('11. Créditos'));
doc.push(P('A logo do jogo é um **patinho neon**, na cor do tema, embaixo do nome NEON BREAKER na tela inicial; o mesmo patinho é o ícone do app.'));
doc.push(P('O menu inicial é uma lista de botões retangulares, um embaixo do outro, cada um com o ícone em cima e o nome embaixo: **JOGAR** (um pouco maior), **BREAKERS**, **1x1** e **OPÇÕES**, este na cor do tema, um pouco esmaecida; os outros modos ficam no mapa, que tem três abas no topo: **CAMPANHA** (a cidade com as fases), **INFINITO** (JOGAR, com cadeado até vencer o 2º chefão, e PLACAR) e **1x1** (FÁCIL, NORMAL e DIFÍCIL contra a IA, com as vitórias e derrotas de cada nível, e 2 JOGADORES no mesmo celular); o botão 1x1 do menu abre o mapa já nessa aba. O **NEON FIGHTERS** é um easter egg, uma nave pousada que aparece depois da torre, no fim do mapa, só depois de zerar. No canto superior direito fica um ícone redondo de **paleta**, que abre a cor do jogo. As OPÇÕES são uma lista com o ícone à esquerda do nome: **EFEITOS**, **MÚSICA** e **VIBRAÇÃO** com um switch, **SENSIBILIDADE**, **QUALIDADE** e **NEON** com o valor entre setas, **TUTORIAL** (VER: mostra só os cartões do tutorial, sem jogar, com um VOLTAR), **CRÉDITOS** e **RESETAR PROGRESSO** (dois toques), centralizadas na tela. No PC o jogo tem sempre o formato de um celular (720 × 1560) e o tamanho da janela só muda a escala (numa janela pequena ele é desenhado em 720 pixels de largura e reduzido, com o brilho mais suave, para não embaçar); no celular ele enche a tela. Todos os outros menus (pausas, fim de jogo, capítulo concluído, recompensa) seguem o mesmo estilo: uma lista de retângulos com o ícone em cima e o nome embaixo, e o VOLTAR do rodapé também tem ícone. A tela CRÉDITOS tem, em cima, os **arquivos dos chefões**: um quadrado com o desenho de cada chefão; o jogador toca num chefão já derrotado para reler o registro do diário. Embaixo ficam os créditos, e os ícones do GitHub e do Instagram ficam dos lados do VOLTAR.'));
doc.push(table(['Item', 'Detalhe'], [
  ['Autoria', 'Feito por Vinícius Costardi e Claude Code, desenvolvido em vibe code'],
  ['Fonte', 'Orbitron (Matt McInerney), embutida em www/fonts, licença SIL Open Font License 1.1'],
  ['Textos do jogo', 'Fonte do sistema (Segoe UI, Roboto ou Helvetica)'],
  ['Som do pato', 'Trecho do efeito "Duck Quack sound effect | No Copyright", do canal Creative Commons Club (YouTube), divulgado como livre de direitos'],
  ['Gráficos, efeitos e o resto dos sons', 'Gerados por código no próprio jogo'],
  ['Músicas', 'Faixas chiptune de uma playlist 8-bit de terceiros'],
  ['Inspiração', 'Os quebra-blocos clássicos e a estética neon de Tron'],
], [3000, 6638]));

// 11 architecture
doc.push(H1('12. Arquitetura técnica'));
doc.push(table(['Arquivo', 'Responsabilidade'], [
  ['www/index.html', 'Página única com o canvas e a área segura do celular'],
  ['www/js/main.js', 'Aplicativo: cenas (menu, mapa, BREAKERS, novidades, opções, placar, créditos, partida, história, tutorial de perks, anúncios, final), entrada, layout, persistência, mapa isométrico'],
  ['www/js/devpanel.js', 'Painel do modo dev em HTML, por cima do canvas'],
  ['www/js/online.js', 'Placar online: fila de envio e leitura do top 100 no Supabase'],
  ['supabase/schema.sql', 'Tabela e funções do placar online no Supabase'],
  ['www/js/demo.js', 'Animações curtas dos cartões de tutorial, mecânica, cápsula e perk'],
  ['www/js/game.js', 'Classe Game: física, colisões, blocos, cápsulas, moedas, perks ativos e passivos, mecânicas, HUD; sprites e rastros'],
  ['www/js/boss.js', 'Classe abstrata Boss e os 10 chefões (Sentinel, Singularity, Supervisor, Clock, Patent, Algorithm, Censor, Armored, Council e Face, O SISTEMA)'],
  ['www/js/fighters.js', 'NEON FIGHTERS: a demo do próximo jogo (nave, hordas, nave-mãe e HUD)'],
  ['www/js/versus.js', 'Modo 1x1: as duas plataformas, a IA, a faixa de blocos, as vidas e o HUD'],
  ['www/js/levels.js', 'Dados: mecânicas, os 10 capítulos, fases e funções de navegação entre fases'],
  ['www/js/platform.js', 'Formatos, paletas e emblemas; desenho da plataforma, animações e detalhes'],
  ['www/js/audio.js', 'Sfx (efeitos sintetizados) e Music (as faixas de www/music em loop, com o BPM de cada uma)'],
  ['www/js/render.js', 'Utilitários de desenho neon, texto com brilho e sprites'],
  ['www/js/themes.js', 'As 8 cores do jogo'],
  ['server.js', 'Servidor estático para testes (localhost e celular na mesma rede)'],
], [2400, 7238]));
doc.push(gap());
doc.push(H2('12.1 Laço do jogo'));
doc.push(P('A física roda em passo fixo de 120 Hz (com acúmulo de tempo), independente da taxa de quadros; o desenho acontece a cada quadro do navegador. Todo o desenho é feito em coordenadas lógicas de 720 px de largura, escaladas para a resolução real da tela.'));
doc.push(H2('12.2 Dados salvos (localStorage)'));
doc.push(table(['Chave', 'Conteúdo'], [
  ['nb_prog', 'Quantidade de fases concluídas'], ['nb_sbest / nb_scoreV', 'Recorde de pontos de cada fase; versão da escala dos pontos (3 = x10 de novo, na 0.6.1)'], ['nb_bestT / nb_eruns', 'Recorde de tempo no INFINITO; as 10 melhores partidas do aparelho'], ['nb_name / nb_player / nb_queue', 'Apelido, id aleatório do aparelho e partidas esperando envio ao placar online'], ['nb_seen / nb_tutDone', 'Cartões de mecânica, chefão e cápsula já vistos; tutorial concluído'], ['nb_litD', 'Quantos capítulos o mapa já mostrou acesos'], ['nb_stars / nb_starsV', 'Estrelas de cada fase; marca de que as fases já vencidas ganharam 1 estrela (0.16)'], ['nb_secret', 'Fases secretas vencidas'], ['nb_nprog / nb_nbest / nb_nightOn', 'MODO PESADELO: progresso, recordes e se está ligado'], ['nb_daily', 'DESAFIO DO DIA: o dia, o melhor resultado e se já venceu'],
  ['nb_chips / nb_upg / nb_equip / nb_equipP', 'Chips, níveis dos perks, perk ativo e perk passivo equipados'], ['nb_seenShape', 'Último formato liberado que o jogador já viu (aviso !)'], ['nb_layout', 'Versão da numeração das fases (2 = 4 fases por capítulo); serve para converter progresso antigo'], ['nb_coins / nb_owned', 'Moedas e itens comprados'],
  ['nb_plat / nb_color', 'Formato, cores, emblema, disco, rastro, linha tracejada, detalhes; cor do jogo'], ['nb_bonus', 'Fases bônus já jogadas (as próximas partidas soltam menos moedas)'], ['nb_nf / nb_nfBest', 'NEON FIGHTERS liberado; recorde de pontos na demo'], ['nb_vsRec', 'Vitórias e derrotas no modo 1x1'], ['nb_opts / nb_sound / nb_music', 'Opções, gráficos e áudio'],
], [3200, 6438]));

// 12 use case
doc.push(H1pb('13. Diagrama de casos de uso'));
doc.push(...figure(path.join(DIA, 'uc_resumido.png'), 620, 'Figura 1. Casos de uso resumidos.'));
doc.push(P('**Atores:** o **Jogador** e o **Desenvolvedor**, que é um jogador com o modo dev ativado.'));
for (const s of ['**Jogar fase** inclui coletar cápsulas e moedas; pode ser estendido por ver o tutorial, enfrentar um chefão e usar o perk ativo.', '**Personalizar plataforma** e **Comprar / evoluir itens** acontecem no menu BREAKERS.', '**Testar com o modo dev** estende Configurar opções e inclui ajustar os gráficos (seção Gráficos do painel).']) doc.push(B(s));

// 13 class diagrams
doc.push(H1pb('14. Diagramas de classe'));
doc.push(P('O código é organizado em módulos ES. As classes são Game, Boss (e subclasses), Sfx e Music; as demais entidades são objetos simples criados pelo Game.'));
doc.push(...figure(path.join(DIA, 'classes_modulos.png'), 620, 'Figura 2. Visão geral dos módulos e dependências.'));
doc.push(...figure(path.join(DIA, 'classes_game.png'), 620, 'Figura 3. Game e as entidades da partida.'));
doc.push(...figure(path.join(DIA, 'classes_chefoes.png'), 620, 'Figura 4. Hierarquia dos chefões.'));
doc.push(...figure(path.join(DIA, 'classes_audio.png'), 560, 'Figura 5. Áudio.'));

// 14 run
doc.push(H1('15. Como executar'));
for (const s of ['Instale o Node.js.', 'Na pasta do projeto, rode **npm start** (ou node server.js).', 'Abra http://localhost:5173 no navegador.', 'Para jogar no celular, conecte-o à mesma rede Wi-Fi e abra o endereço “no celular” que o servidor mostra ao iniciar.']) doc.push(N(s));
doc.push(H1('16. Próximos passos'));
for (const s of ['O NEON FIGHTERS completo, com uma nave para cada breaker.', 'Ligar o placar online (criar o projeto no Supabase).', 'Empacotar como APK com Capacitor e publicar na Play Store.', 'Remover o atalho de depuração window.__nb antes da publicação.', 'Definir idiomas (PT e EN) e monetização.']) doc.push(B(s));

const docFile = new Document({
  creator: 'Neon Breaker', title: 'Neon Breaker · Documentação', styles, numbering, features: { updateFields: true },
  sections: [{ properties: { page }, footers: { default: footer('Neon Breaker · Documentação 0.22.0') }, children: doc }],
});

// =====================================================================
// 2. CHANGELOG
// =====================================================================
const cl = [];
cl.push(...cover('CHANGELOG', 'Histórico de versões do Neon Breaker', null));
cl.push(P('Cada bloco de alterações do desenvolvimento virou uma versão. As versões 0.0.1 a 0.0.9 foram alphas e a **0.0.10** foi a primeira versão completa. O jogo ainda não foi lançado oficialmente, por isso tudo fica em 0.x.x; a **0.22.0** é a versão atual. Desde a 0.12.4, o segundo número muda quando entra algo grande e novo e o terceiro nos ajustes (por isso a versão pulou da 0.11.3 para a 0.12.4).'));
cl.push(table(['Versão', 'Data', 'Resumo'], VERSIONS.map((x) => [x.v + (x.title.startsWith('alpha · ') ? ' alpha' : ''), x.date, x.title.replace(/^alpha · /, '')]), [1500, 1700, 6438]));
for (const x of VERSIONS) {
  cl.push(new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run('Versão ' + x.v + (x.title.startsWith('alpha · ') ? ' alpha' : ''))] }));
  cl.push(P(x.date + '  ·  ' + x.title.replace(/^alpha · /, ''), { run: { color: GREY } }));
  for (const [k, label] of [['added', 'Adicionado'], ['changed', 'Alterado'], ['fixed', 'Corrigido']]) {
    if (!x[k].length) continue;
    cl.push(H3(label));
    for (const s of x[k]) cl.push(B(s));
  }
}
const clFile = new Document({
  creator: 'Neon Breaker', title: 'Neon Breaker · Changelog', styles, numbering,
  sections: [{ properties: { page }, footers: { default: footer('Neon Breaker · Changelog') }, children: cl }],
});

// markdown changelog for GitHub
let md = '# Changelog\n\nTodas as mudanças do **Neon Breaker**. As versões 0.0.1 a 0.0.9 foram alphas e a 0.0.10 foi a primeira versão completa. O jogo ainda não foi lançado oficialmente, por isso tudo fica em 0.x.x.\n';
for (const x of VERSIONS) {
  md += `\n## [${x.v}${x.title.startsWith('alpha · ') ? '-alpha' : ''}] · ${x.date} · ${x.title.replace(/^alpha · /, '')}\n`;
  for (const [k, label] of [['added', 'Adicionado'], ['changed', 'Alterado'], ['fixed', 'Corrigido']]) {
    if (!x[k].length) continue;
    md += `\n### ${label}\n\n` + x[k].map((s) => '- ' + s).join('\n') + '\n';
  }
}

(async () => {
  fs.writeFileSync(path.join(DOCS, 'Neon_Breaker_Documentacao.docx'), await Packer.toBuffer(docFile));
  fs.writeFileSync(path.join(DOCS, 'CHANGELOG.docx'), await Packer.toBuffer(clFile));
  fs.writeFileSync(path.join(ROOT, 'CHANGELOG.md'), md);
  console.log('ok');
})();
