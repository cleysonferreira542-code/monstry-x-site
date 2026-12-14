// MONSTRY X — arquivo ampliado: versões do Godzilla, kaijus da Toho e mais registros.
// Cada linha: [id, nome, tipo, ano, cenário, altura em metros (0 = sem dado confirmado), descrição, onde aparece]
(() => {
  const oficiais = {
    monsterverse: [
      ['MX-015','Mechagodzilla (MonsterVerse)','Nanotecnológico','2021','CID-NOITE',0,'Máquina gigante construída pela Apex Cybernetics para enfrentar os Titãs.','Godzilla vs. Kong (2021)'],
      ['MX-016','Warbat','Voador','2021','MX-011',0,'Criatura alada e serpentina da Terra Oca, que ataca enrolando o corpo na presa.','Godzilla vs. Kong (2021)'],
      ['MX-017','Sker Buffalo','Terrestre','2017','MX-002',0,'Búfalo gigante da Ilha da Caveira, grande mas pacífico quando não é ameaçado.','Kong: A Ilha da Caveira (2017)'],
      ['MX-018','Mother Longlegs','Terrestre','2017','MX-003',0,'Aranha gigante da Ilha da Caveira, com pernas que se confundem com bambus.','Kong: A Ilha da Caveira (2017)']
    ],
    godzilla: [
      ['MX-019','Godzilla (1954)','Marinho','1954','CID-FOGO',50,'A primeira versão: criatura pré-histórica despertada por testes nucleares, símbolo do medo atômico no Japão.','Godzilla (1954)'],
      ['MX-020','Godzilla (Showa)','Misto','1955','MX-004',50,'A fase clássica: começa como ameaça e aos poucos vira defensor da Terra contra monstros invasores.','Filmes de Godzilla Contra-Ataca (1955) até O Terror de Mechagodzilla (1975)'],
      ['MX-021','Godzilla (1984)','Marinho','1984','CID-NOITE',80,'Recomeço da história, que volta a tratar Godzilla como uma ameaça séria.','O Retorno de Godzilla (1984) e Godzilla vs. Biollante (1989)'],
      ['MX-022','Godzilla (Heisei)','Marinho','1991','MX-001',100,'Maior e mais poderoso, depois da transformação mostrada em Godzilla vs. King Ghidorah.','Filmes de 1991 a 1994'],
      ['MX-023','Burning Godzilla','Terrestre','1995','CID-FOGO',100,'Godzilla superaquecido, com o corpo brilhando em vermelho, à beira do colapso.','Godzilla vs. Destoroyah (1995)'],
      ['MX-024','Godzilla (1998)','Terrestre','1998','CID-DIA',70,'Versão americana, mais ágil e com cara de lagarto. A Toho passou depois a chamá-la de Zilla.','Godzilla (1998, TriStar)','TriStar'],
      ['MX-025','Godzilla (Millennium)','Marinho','1999','CID-DIA',55,'Versão da era Millennium, com espinhos grandes e pontiagudos nas costas.','Godzilla 2000 (1999) até Godzilla: Tokyo S.O.S. (2003)'],
      ['MX-026','Godzilla (GMK)','Terrestre','2001','CID-NOITE',60,'Versão sombria, de olhos brancos, ligada às almas das vítimas da guerra.','Godzilla, Mothra e King Ghidorah: Ataque Total (2001)'],
      ['MX-027','Godzilla (Final Wars)','Terrestre','2004','MX-009',100,'Versão rápida e agressiva, que enfrenta vários monstros no filme de 50 anos da série.','Godzilla: Final Wars (2004)'],
      ['MX-028','Shin Godzilla','Misto','2016','CID-FOGO',118.5,'Criatura que muda de forma e evolui durante o desastre, até virar um gigante quase impossível de parar.','Shin Godzilla (2016)'],
      ['MX-029','Godzilla Earth','Terrestre','2017','MX-008',300,'Godzilla colossal que dominou o planeta por milhares de anos na trilogia em anime.','Trilogia anime (2017–2018)'],
      ['MX-030','Godzilla Ultima','Misto','2021','MX-010',0,'Versão do anime Singular Point, que passa por várias formas.','Godzilla Singular Point (2021)'],
      ['MX-031','Godzilla Minus One','Marinho','2023','MX-001',50,'Ataca o Japão logo após a guerra; os espinhos das costas se erguem antes do sopro atômico.','Godzilla Minus One (2023)'],
      ['MX-032','Godzilla Minus Zero','Marinho','2026','CID-DIA',0,'A versão da continuação de Minus One, lançada em novembro de 2026. Ficha sem spoilers.','Godzilla Minus Zero (2026)'],
      ['MX-080','Godzilla Evolved','Misto','2024','MX-012',119.8,'A forma evoluída do Godzilla do MonsterVerse: mais magro e ágil, com espinhos e energia cor-de-rosa.','Godzilla x Kong: O Novo Império (2024)','MonsterVerse']
    ],
    toho: [
      ['MX-033','Anguirus','Terrestre','1955','MX-008',0,'Anquilossauro gigante de carapaça com espinhos. Começa como rival e vira aliado de Godzilla.','Godzilla Contra-Ataca (1955)'],
      ['MX-034','Rodan (Toho)','Voador','1956','MX-004',0,'O pteranodonte gigante original, antes da versão MonsterVerse.','Rodan (1956)'],
      ['MX-035','Mogera','Nanotecnológico','1957','MX-007',0,'Robô gigante dos alienígenas Mysterians.','Os Bárbaros Invadem a Terra (1957)'],
      ['MX-036','Varan','Voador','1958','MX-008',0,'Réptil gigante de um vale isolado, capaz de planar com membranas.','Varan (1958)'],
      ['MX-037','Mothra (Toho)','Voador','1961','MX-003',0,'A guardiã da Ilha Infant, ligada às pequenas gêmeas conhecidas como Shobijin.','Mothra (1961)'],
      ['MX-038','King Kong (Toho)','Terrestre','1962','MX-002',0,'A versão japonesa de Kong, que enfrenta Godzilla e ganha força com eletricidade.','King Kong vs. Godzilla (1962)'],
      ['MX-039','Maguma','Marinho','1962','MX-012',0,'Morsa gigante despertada no gelo do polo.','Gorath (1962)'],
      ['MX-040','Manda','Marinho','1963','MX-010',0,'Serpente-dragão marinha, guardiã do império submerso de Mu.','Atragon (1963)'],
      ['MX-041','King Ghidorah (Toho)','Cósmico','1964','MX-005',0,'Dragão dourado de três cabeças vindo do espaço, grande inimigo de Godzilla.','Ghidorah, o Monstro Tricéfalo (1964)'],
      ['MX-042','Dogora','Cósmico','1964','MX-014',0,'Ser do espaço parecido com uma água-viva, que se alimenta de carbono.','Dogora (1964)'],
      ['MX-043','Baragon','Terrestre','1965','MX-006',0,'Monstro escavador de orelhas grandes e um chifre.','Frankenstein Conquista o Mundo (1965)'],
      ['MX-044','Frankenstein (Toho)','Terrestre','1965','MX-013',0,'Gigante de forma humana que cresce sem parar.','Frankenstein Conquista o Mundo (1965)'],
      ['MX-045','Sanda','Terrestre','1966','MX-008',0,'O gargântua marrom, pacífico e protetor das pessoas.','A Guerra dos Gargântuas (1966)'],
      ['MX-046','Gaira','Marinho','1966','MX-001',0,'O gargântua verde que vive no mar e é violento.','A Guerra dos Gargântuas (1966)'],
      ['MX-047','Ebirah','Marinho','1966','MX-010',0,'Camarão-lagosta gigante de pinças enormes.','Ebirah, Terror do Abismo (1966)'],
      ['MX-048','Kamacuras','Voador','1967','MX-002',0,'Louva-a-deus gigante.','O Filho de Godzilla (1967)'],
      ['MX-049','Kumonga','Terrestre','1967','MX-006',0,'Aranha gigante que prende os inimigos com teia.','O Filho de Godzilla (1967)'],
      ['MX-050','Minilla','Terrestre','1967','NO-003',0,'O filhote de Godzilla da era Showa, que solta anéis de fumaça.','O Filho de Godzilla (1967)'],
      ['MX-051','Gorosaurus','Terrestre','1967','MX-002',0,'Dinossauro carnívoro famoso pelo chute com as duas pernas.','A Fuga de King Kong (1967)'],
      ['MX-052','Mechani-Kong','Nanotecnológico','1967','MX-007',0,'Réplica robótica de King Kong.','A Fuga de King Kong (1967)'],
      ['MX-053','Gabara','Terrestre','1969','MX-009',0,'Monstro de choque elétrico do sonho do menino Ichiro.','All Monsters Attack (1969)'],
      ['MX-054','Gezora','Marinho','1970','NO-003',0,'Lula gigante controlada por um ser do espaço.','Yog, o Monstro do Espaço (1970)'],
      ['MX-055','Ganimes','Marinho','1970','NO-003',0,'Caranguejo gigante criado por um ser do espaço.','Yog, o Monstro do Espaço (1970)'],
      ['MX-056','Kamoebas','Marinho','1970','NO-003',0,'Tartaruga gigante de pescoço comprido.','Yog, o Monstro do Espaço (1970)'],
      ['MX-057','Hedorah','Misto','1971','CID-DIA',0,'Monstro formado pela poluição, que muda de forma.','Godzilla vs. Hedorah (1971)'],
      ['MX-058','Gigan','Cósmico','1972','MX-014',0,'Ciborgue espacial com lâminas, ganchos e um visor vermelho.','Godzilla vs. Gigan (1972)'],
      ['MX-059','Megalon','Terrestre','1973','MX-009',0,'Inseto gigante com brocas no lugar das mãos.','Godzilla vs. Megalon (1973)'],
      ['MX-060','Jet Jaguar','Nanotecnológico','1973','CID-DIA',0,'Robô herói que consegue mudar de tamanho.','Godzilla vs. Megalon (1973)'],
      ['MX-061','Mechagodzilla (Showa)','Nanotecnológico','1974','CID-NOITE',0,'O primeiro Godzilla mecânico, arma de invasores alienígenas.','Godzilla vs. Mechagodzilla (1974)'],
      ['MX-062','King Caesar','Terrestre','1974','MX-009',0,'Guardião de Okinawa inspirado nos leões shisa.','Godzilla vs. Mechagodzilla (1974)'],
      ['MX-063','Titanosaurus','Marinho','1975','MX-010',0,'Dinossauro marinho que cria ventanias com a cauda.','O Terror de Mechagodzilla (1975)'],
      ['MX-064','Biollante','Misto','1989','MX-003',0,'Mistura de células de Godzilla, rosa e ser humano, que vira uma planta colossal.','Godzilla vs. Biollante (1989)'],
      ['MX-065','Dorats','Voador','1991','MX-005',0,'Três criaturinhas do futuro que dão origem ao King Ghidorah daquela história.','Godzilla vs. King Ghidorah (1991)'],
      ['MX-066','Mecha-King Ghidorah','Nanotecnológico','1991','CID-NOITE',0,'King Ghidorah reconstruído com partes mecânicas.','Godzilla vs. King Ghidorah (1991)'],
      ['MX-067','Battra','Voador','1992','MX-004',0,'A contraparte sombria de Mothra.','Godzilla vs. Mothra (1992)'],
      ['MX-068','Mechagodzilla (Heisei)','Nanotecnológico','1993','CID-DIA',0,'Arma construída pela humanidade para deter Godzilla.','Godzilla vs. Mechagodzilla II (1993)'],
      ['MX-069','Fire Rodan','Voador','1993','MX-011',0,'Rodan fortalecido, com um sopro de energia vermelha.','Godzilla vs. Mechagodzilla II (1993)'],
      ['MX-070','Godzilla Junior','Terrestre','1993','MX-002',0,'O filhote adotado da era Heisei, que cresce ao longo dos filmes.','Filmes de 1993 a 1995'],
      ['MX-071','Moguera','Nanotecnológico','1994','MX-014',0,'Robô de combate que se divide em duas máquinas.','Godzilla vs. SpaceGodzilla (1994)'],
      ['MX-072','Destoroyah','Misto','1995','CID-FOGO',0,'Criatura nascida dos efeitos do Destruidor de Oxigênio, com várias formas.','Godzilla vs. Destoroyah (1995)'],
      ['MX-073','Desghidorah','Voador','1996','MX-004',0,'Dragão de três cabeças que drena a vida da Terra.','O Renascimento de Mothra (1996)'],
      ['MX-074','Mothra Leo','Voador','1996','MX-003',0,'Filho de Mothra, que ganha novas formas para lutar.','O Renascimento de Mothra (1996)'],
      ['MX-075','Dagahra','Marinho','1997','MX-001',0,'Dragão marinho criado por uma antiga civilização.','O Renascimento de Mothra II (1997)'],
      ['MX-076','Orga','Cósmico','1999','MX-014',0,'Ser alienígena que copia células de Godzilla e vira um monstro.','Godzilla 2000 (1999)'],
      ['MX-077','Megaguirus','Voador','2000','CID-NOITE',0,'Libélula gigante, rainha dos insetos Meganulon.','Godzilla vs. Megaguirus (2000)'],
      ['MX-078','Kiryu','Nanotecnológico','2002','CID-DIA',0,'Mechagodzilla construído sobre o esqueleto do primeiro Godzilla.','Godzilla Contra Mechagodzilla (2002)'],
      ['MX-079','Monster X','Cósmico','2004','MX-014',0,'Misterioso monstro do espaço que se transforma em Keizer Ghidorah.','Godzilla: Final Wars (2004)']
    ]
  };

  const naoOficiais = [
    ['NO-004','Godzilla (Hanna-Barbera)','Marinho','1978','MX-001',0,'Godzilla do desenho animado, que ajuda a tripulação de um navio de pesquisa.','Godzilla (série animada, 1978)','Desenho Hanna-Barbera'],
    ['NO-005','Zilla Junior','Terrestre','1998','CID-DIA',0,'O filhote do Godzilla de 1998, aliado dos humanos no desenho.','Godzilla: A Série (desenho, 1998)','Godzilla: A Série'],
    ['NO-006','Super Godzilla','Terrestre','1993','NO-001',0,'Forma turbinada de Godzilla criada para o videogame.','Super Godzilla (jogo, 1993)','Super Godzilla (jogo)'],
    ['NO-007','Bagan','Misto','1993','NO-002',0,'Monstro chefe do jogo Super Godzilla, vindo de ideias de filmes que não foram feitos.','Super Godzilla (jogo, 1993)','Super Godzilla (jogo)']
  ];

  const grupoExtra = {'MX-080': ['godzilla', 'monsterverse']};
  const grupoDe = {'MX-001': ['monsterverse', 'godzilla'], 'MX-014': ['toho']};
  creatures.official.forEach(item => { item.grupos = grupoDe[item.id] || ['monsterverse']; });

  const escala = {};
  const uso = {};
  function registro([id, name, type, year, scene, altura, description, onde, outraFranquia], grupo) {
    const franchise = outraFranquia || (grupo === 'monsterverse' ? 'MonsterVerse' : 'Toho');
    uso[scene] = (uso[scene] || 0) + 1;
    window.mxSetScene?.(id, scene, uso[scene]); // mesmo cenário, com detalhes diferentes em cada ficha
    if (altura) {
      escala[id] = {altura};
      dossier[id] = {height: `${altura.toLocaleString('pt-BR')} m`, debut: year};
    }
    return {id, name, type, franchise, year, description, appearances: [onde], grupos: grupoExtra[id] || (grupo ? [grupo] : []),
      note: grupo ? 'Registro resumido, com dados das obras indicadas.' : 'Criatura de jogo ou desenho; não faz parte do cânone dos filmes.'};
  }
  for (const [grupo, linhas] of Object.entries(oficiais)) creatures.official.push(...linhas.map(l => registro(l, grupo)));
  creatures.unofficial.push(...naoOficiais.map(l => registro(l, '')));
  window.mxScale = Object.assign(escala, window.mxScale);

  // Fotos e cartazes do Wikimedia Commons. O autor e a licença estão na página de cada arquivo.
  // Se alguma não carregar, o cartão continua com o cenário desenhado.
  const fotos = {
    'MX-019': 'Godzilla (1954).jpg',
    'MX-020': 'Godzilla Raids Again (1955) Godzilla vs Anguirus.jpg',
    'MX-028': 'Godzilla Square 2018.jpg',
    'MX-033': 'Godzilla Raids Again (1955) Anguirus.jpg',
    'MX-034': 'Rodan poster.jpg',
    'MX-036': 'Varan the unbelievable poster.jpg',
    'MX-037': 'Mosura trailer - Mothra flying.png',
    'MX-038': 'King Kong vs. Godzilla US poster.jpg',
    'MX-043': 'Frankenstein vs. Baragon Japanese Theatrical poster.jpg',
    'MX-044': 'Frankenstein vs. Baragon Japanese Theatrical poster.jpg'
  };
  for (const [id, arquivo] of Object.entries(fotos)) {
    const nome = encodeURIComponent(arquivo.replace(/ /g, '_')).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
    dossier[id] = {...dossier[id], photo: `https://commons.wikimedia.org/wiki/Special:FilePath/${nome}?width=800`,
      credit: 'Imagem do Wikimedia Commons.', creditUrl: `https://commons.wikimedia.org/wiki/File:${nome}`};
  }

  // Botões para separar o arquivo oficial.
  const barra = document.createElement('div');
  barra.className = 'mx-grupos'; barra.id = 'mxGrupos'; barra.setAttribute('role', 'group'); barra.setAttribute('aria-label', 'Separar kaijus oficiais');
  for (const [valor, texto] of [['', 'Todos'], ['monsterverse', 'MonsterVerse'], ['godzilla', 'Versões do Godzilla'], ['toho', 'Kaijus da Toho']]) {
    const botao = document.createElement('button');
    botao.type = 'button'; botao.textContent = texto; botao.dataset.grupo = valor;
    botao.className = `chip${valor ? '' : ' selected'}`; botao.setAttribute('aria-pressed', String(!valor));
    botao.addEventListener('click', () => {
      window.mxGrupo = valor;
      barra.querySelectorAll('button').forEach(b => { b.classList.toggle('selected', b === botao); b.setAttribute('aria-pressed', String(b === botao)); });
      renderCatalog();
    });
    barra.append(botao);
  }
  document.querySelector('.catalog-tools').before(barra);
  renderCatalog();
})();
