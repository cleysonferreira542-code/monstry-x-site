// MONSTRY X — mais criaturas: não oficiais (jogos, anime e quadrinhos) e mais kaijus de outras franquias.
(() => {
  const ANJO = 'Neon Genesis Evangelion';
  const NAO = [
    {id: 'NO-021', name: 'Yetrigar', type: 'Terrestre', franchise: 'Godzilla (Marvel)', year: '1977', scene: 'MX-006', h: 'Não informado',
      desc: 'Monstro com ar de yeti das revistas de Godzilla da Marvel, dos anos 1970.', ab: ['Força física', 'Resistência ao frio', 'Ataques corpo a corpo'],
      p: 'Yetrigar é um monstro das revistas de Godzilla publicadas pela Marvel nos anos 1970. Ele não vem de filme e é um dos adversários que aparecem na série em quadrinhos, em que Godzilla percorre os Estados Unidos.\n\nComo a série é independente dos filmes, a história de Yetrigar não faz parte do cânone da Toho.',
      an: 'Criatura peluda, de aparência de yeti gigante.', ec: 'Vive em regiões frias nos quadrinhos.',
      ca: 'Força, resistência ao frio e golpes corporais.', be: 'Age de forma agressiva, como adversário de Godzilla.',
      ap: ['Godzilla, King of the Monsters (Marvel, 1977)'], tl: ['Aparição nas revistas da Marvel'], st: 'Personagem de quadrinhos licenciados; fora do cânone dos filmes.',
      l: ['Godzilla (quadrinhos Marvel)'], d: ['Sem registro confirmado nesta ficha.']},
    {id: 'NO-023', name: 'Servum', type: 'Misto', franchise: 'Godzilla (anime)', year: '2017', scene: 'MX-008', h: 'Variável',
      desc: 'Fauna nativa da Terra do futuro em Godzilla: Planeta dos Monstros.', ab: ['Voo (em algumas espécies)', 'Ataque em grupo', 'Adaptação ao ambiente'],
      p: 'Servum é o nome dado à fauna que vive na Terra do futuro em Godzilla: Planeta dos Monstros (2017), a primeira parte da trilogia animada da Netflix. Os humanos voltam depois de vinte mil anos e encontram um planeta cheio de animais mutantes.\n\nOs Servum são as criaturas que atacam os exploradores, e a história mostra como Godzilla se tornou o centro desse ecossistema.',
      an: 'Variam de formas aladas a terrestres, parecidas com animais atuais, mas bem maiores.', ec: 'Vivem em uma Terra dominada por Godzilla.',
      ca: 'Adaptação ao ambiente, ataque em grupo e voo em algumas espécies.', be: 'Agem por instinto, atacando intrusos.',
      ap: ['Godzilla: Planeta dos Monstros (2017)'], tl: ['Retorno dos humanos à Terra', 'Ataques aos exploradores'], st: 'Fauna de anime; fora do cânone dos filmes live-action.',
      l: ['Exploradores humanos'], d: ['Muitos indivíduos mortos pelos humanos no anime.']}
  ];
  const OUTRAS = [
    {id: 'MX-122', name: 'Guiron', type: 'Terrestre', franchise: 'Gamera (Daiei)', year: '1969', scene: 'MX-008', h: 'Grande (não definido)',
      desc: 'Monstro de cabeça em forma de faca, vindo de outro planeta, rival de Gamera.', ab: ['Cabeça em forma de lâmina', 'Estrelas ninja', 'Velocidade'],
      p: 'Guiron é um monstro de cabeça em forma de faca, que aparece em Gamera vs. Guiron (1969). Ele vive em outro planeta e é usado por alienígenas para ameaçar a Terra.\n\nO filme é um dos mais estranhos e mais lembrados da série clássica, por mostrar a luta entre Gamera e um monstro com ataques cortantes.',
      an: 'Corpo de quadrúpede, com uma cabeça longa e afiada, como uma faca.', ec: 'Vem de um planeta distante.',
      ca: 'Cabeça cortante e estrelas que atira. É um monstro veloz.', be: 'Obedece aos alienígenas que o controlam.',
      ap: ['Gamera vs. Guiron (1969)'], tl: ['Chegada à Terra', 'Luta contra Gamera'], st: 'Morto por Gamera no filme.',
      l: ['Gamera (1969)'], d: ['Derrotado por Gamera (1969).']},
    {id: 'MX-123', name: 'Jiger', type: 'Terrestre', franchise: 'Gamera (Daiei)', year: '1970', scene: 'MX-008', h: 'Grande (não definido)',
      desc: 'Monstro de espinhos que coloca um ovo dentro de Gamera.', ab: ['Espinhos', 'Raio de energia', 'Ovo parasita'],
      p: 'Jiger é um monstro de espinhos que aparece em Gamera vs. Jiger (1970). A luta mostra Gamera em um momento de fraqueza, quando um ovo é colocado dentro do corpo dele e passa a ameaçar sua vida.\n\nO filme tem a participação de crianças, que ajudam a salvar a tartaruga gigante e a derrotar Jiger.',
      an: 'Corpo coberto de espinhos, com chifre e cauda longa.', ec: 'Foi despertado por humanos em uma expedição.',
      ca: 'Espinhos, raio de energia e um ovo parasita que ele coloca em Gamera.', be: 'Age de forma agressiva contra Gamera.',
      ap: ['Gamera vs. Jiger (1970)'], tl: ['Despertar', 'Ataque a Gamera', 'Derrota com a ajuda das crianças'], st: 'Morto por Gamera no filme.',
      l: ['Gamera (1970)'], d: ['Derrotado por Gamera (1970).']},
    {id: 'MX-124', name: 'Zigra', type: 'Marinho', franchise: 'Gamera (Daiei)', year: '1971', scene: 'MX-001', h: 'Grande (não definido)',
      desc: 'Monstro de aparência de tubarão, vindo do espaço, que ataca a Terra em Gamera vs. Zigra.', ab: ['Poder de paralisia', 'Crescimento', 'Natação'],
      p: 'Zigra é um monstro de aparência de tubarão que aparece em Gamera vs. Zigra (1971). Ele vem do espaço e tenta dominar a Terra.\n\nO monstro tem poderes de paralisia e cresce de tamanho, o que o torna um dos rivais mais perigosos da série clássica.',
      an: 'Corpo de peixe, com dentes grandes e pele resistente.', ec: 'Vem do espaço e ataca em áreas costeiras.',
      ca: 'Paralisia, crescimento rápido e natação.', be: 'Agressivo e determinado.',
      ap: ['Gamera vs. Zigra (1971)'], tl: ['Chegada à Terra', 'Luta contra Gamera'], st: 'Morto por Gamera no filme.',
      l: ['Gamera (1971)'], d: ['Derrotado por Gamera (1971).']}
  ];
  const monta = (n, outra) => {
    if (creatures.official.some(c => c.id === n.id) || creatures.unofficial.some(c => c.id === n.id)) return null;
    window.mxSetScene?.(n.id, n.scene, 4 + (+n.id.slice(3) % 5));
    if (n.altura) (window.mxScale ||= {})[n.id] = {altura: n.altura};
    dossier[n.id] = {...dossier[n.id], height: n.h, debut: n.year, profile: n.p, behavior: n.be};
    encyclopedia[n.id] = {anatomy: n.an, ecology: n.ec, capabilities: n.ca};
    return {id: n.id, name: n.name, type: n.type, franchise: n.franchise, year: n.year, description: n.desc, abilities: n.ab, appearances: n.ap, timeline: n.tl, status: n.st,
      note: outra ? 'Ficha detalhada do arquivo MONSTRY X, com dados das obras indicadas.' : 'Criatura de jogo, anime ou quadrinhos; não faz parte do cânone dos filmes.',
      extraSections: [['Lutou contra', n.l], ['Derrotado ou morto por', n.d]], ...(outra ? {grupos: ['outras']} : {})};
  };
  for (const n of NAO) { const item = monta(n, false); if (item) creatures.unofficial.push(item); }
  for (const n of OUTRAS) { const item = monta(n, true); if (item) creatures.official.push(item); }
  renderCatalog();
})();
