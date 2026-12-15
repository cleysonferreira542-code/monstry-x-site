// MONSTRY X — mais criaturas: não oficiais (jogos, anime e quadrinhos) e mais kaijus de outras franquias.
(() => {
  const ANJO = 'Neon Genesis Evangelion';
  const NAO = [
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
