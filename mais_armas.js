// MONSTRY X — mais mechas e robôs de filmes, animes e séries para a aba "Arma dos Humanos".
(() => {
  const OBS = 'Ficha do arquivo MONSTRY X, com dados das obras indicadas. Detalhes técnicos podem variar entre versões.';
  const M = [
    {id: 'MX-131', name: 'Gipsy Avenger', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Porte de Jaeger (cerca de 80 m)',
      d: 'Jaeger Mark-6 de Jake Pentecost e Nate Lambert, sucessor do Gipsy Danger.',
      p: 'Gipsy Avenger é um Jaeger Mark-6 apresentado em Pacific Rim: Uprising (2018). Ele é pilotado por Jake Pentecost e Nate Lambert e herda o nome do Gipsy Danger.\n\nA máquina é a base da defesa na nova fase do programa Jaeger, quando novas ameaças surgem.',
      e: 'Corpo de Jaeger de nova geração, mais moderno e ágil que o Gipsy Danger.', c: 'Armas modernas de combate corpo a corpo e à distância, de uma geração mais avançada. Sem detalhes confirmados de cada arma.', b: 'Pilotado em dupla, com ligação pela mente.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Defesa contra o Jaeger rebelde', 'Batalhas em Tóquio', 'Luta contra os kaijus'], st: 'Destino final não detalhado nesta ficha.', l: ['Obsidian Fury (2018)', 'Kaijus de Pacific Rim: Uprising'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-132', name: 'Saber Athena', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Porte de Jaeger (cerca de 80 m)',
      d: 'Jaeger Mark-6 do programa de cadetes, pilotado por Amara Namani e Jake Pentecost.',
      p: 'Saber Athena é um Jaeger que aparece em Pacific Rim: Uprising (2018). Ele é usado por cadetes e é pilotado, em alguns momentos, por Amara Namani e Jake Pentecost.\n\nA máquina participa das principais batalhas do filme, sempre ao lado dos Jaegers veteranos.',
      e: 'Corpo de Jaeger mais novo, com cabine na cabeça.', c: 'Armas padrão de sua geração. Sem detalhes confirmados de cada arma.', b: 'Pilotado por dupla de cadetes e veteranos.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Treinamento dos cadetes', 'Combate contra os kaijus'], st: 'Destino final não detalhado nesta ficha.', l: ['Obsidian Fury (2018)', 'Kaijus de Pacific Rim: Uprising'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-133', name: 'Bracer Phoenix', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Porte de Jaeger',
      d: 'Jaeger da nova geração que aparece na defesa de cidades em Pacific Rim: Uprising.',
      p: 'Bracer Phoenix é um dos Jaegers de nova geração apresentados em Pacific Rim: Uprising (2018). Ele atua nas batalhas contra o Jaeger rebelde e os kaijus.\n\nA ficha reúne só o que é amplamente conhecido do filme, sem detalhes inventados.',
      e: 'Corpo de Jaeger moderno, mais compacto e ágil.', c: 'Armas padrão de sua geração. Sem detalhes confirmados.', b: 'Pilotado em dupla, com ligação pela mente.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Defesa de cidades', 'Combate contra o Jaeger rebelde'], st: 'Destino final não detalhado nesta ficha.', l: ['Obsidian Fury (2018)'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-134', name: 'Guardian Bravo', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Porte de Jaeger',
      d: 'Jaeger de nova geração que luta nas batalhas de Pacific Rim: Uprising.',
      p: 'Guardian Bravo é outro Jaeger de nova geração do filme Pacific Rim: Uprising (2018). Ele participa das batalhas finais, ao lado dos outros Jaegers do programa.\n\nA ficha traz só o que é conhecido do filme, sem inventar dados técnicos.',
      e: 'Corpo de Jaeger moderno, com cabine na cabeça.', c: 'Armas padrão de sua geração. Sem detalhes confirmados.', b: 'Pilotado em dupla.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Defesa de cidades', 'Batalha final'], st: 'Destino final não detalhado nesta ficha.', l: ['Kaijus de Pacific Rim: Uprising'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-135', name: 'Titan Redeemer', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Porte de Jaeger',
      d: 'Jaeger de nova geração do programa que aparece nas batalhas de Pacific Rim: Uprising.',
      p: 'Titan Redeemer é um Jaeger de nova geração do filme Pacific Rim: Uprising (2018). Ele participa das batalhas finais contra os kaijus.\n\nA ficha traz só dados gerais do filme, sem inventar medidas.',
      e: 'Corpo pesado e largo, de aparência robusta.', c: 'Armas padrão de sua geração. Sem detalhes confirmados.', b: 'Pilotado em dupla.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Defesa de cidades', 'Batalha final'], st: 'Destino final não detalhado nesta ficha.', l: ['Kaijus de Pacific Rim: Uprising'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-136', name: 'Obsidian Fury', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-NOITE', h: 'Porte de Jaeger',
      d: 'Jaeger independente e escuro, construído fora do programa, que aparece em Pacific Rim: Uprising.',
      p: 'Obsidian Fury é um Jaeger rebelde e misterioso que aparece em Pacific Rim: Uprising (2018). Ele não faz parte do programa oficial e age de forma independente.\n\nA aparição do Jaeger muda o rumo da história e levanta dúvidas sobre quem o construiu.',
      e: 'Corpo escuro, de aparência mais agressiva e menos padronizada que a dos Jaegers do programa.', c: 'Armas e capacidades de combate fortes. Sem detalhes confirmados de cada arma.', b: 'Pilotado por uma ou mais pessoas fora do programa oficial.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Primeira aparição', 'Luta contra os Jaegers do programa', 'Papel na batalha final'], st: 'Destino final não detalhado nesta ficha.', l: ['Gipsy Avenger (2018)', 'Saber Athena (2018)', 'Kaijus de Pacific Rim: Uprising'], x: ['Sem registro confirmado nesta ficha.']},
    {id: 'MX-137', name: 'Scrapper', fr: 'Pacific Rim: Uprising', y: '2018', sc: 'CID-DIA', h: 'Menor que os Jaegers do programa',
      d: 'Jaeger montado com peças de sucata pela cadete Amara Namani.',
      p: 'Scrapper é um pequeno Jaeger montado com peças encontradas por Amara Namani, antes de ela entrar para o programa. A máquina é mais baixa e leve que os Jaegers oficiais.\n\nAparece em Pacific Rim: Uprising (2018) e mostra como a ligação com os Jaegers atingiu as pessoas comuns.',
      e: 'Corpo pequeno, montado com peças variadas.', c: 'Poucos recursos de combate, em comparação aos Jaegers de guerra.', b: 'Pilotado por uma só pessoa.',
      ap: ['Pacific Rim: Uprising (2018)'], tl: ['Montagem da máquina', 'Uso em fuga'], st: 'Destino final não detalhado nesta ficha.', l: ['Sem registro confirmado nesta ficha.'], x: ['Sem registro confirmado nesta ficha.']}
  ];
  // Mechas e robôs de outros arquivos do site que também pertencem a esta aba.
  const refs = [];
  for (const n of M) {
    if (creatures.armas.some(c => c.id === n.id)) continue;
    window.mxSetScene?.(n.id, n.sc, 4 + (+n.id.slice(3) % 5));
    if (n.alt) (window.mxScale ||= {})[n.id] = {altura: n.alt};
    dossier[n.id] = {...dossier[n.id], height: n.h, debut: n.y, profile: n.p, ...(n.w ? {weight: n.w} : {})};
    creatures.armas.push({id: n.id, name: n.name, type: 'Mecha', franchise: n.fr, year: n.y, description: n.d,
      abilities: undefined, appearances: n.ap, timeline: n.tl, status: n.st, note: OBS,
      extraSections: [['Estrutura e projeto', n.e], ['Armas e capacidades', n.c], ['Pilotagem e operação', n.b], ['Lutou contra', n.l], ['Destruída ou derrotada por', n.x]]});
  }
  for (const id of refs) { const item = creatures.official.find(c => c.id === id); if (item && !creatures.armas.includes(item)) creatures.armas.push(item); }
  renderCatalog();
})();
