// MONSTRY X — mais informações nas fichas: Aliados, Origem, Onde vive e Poderes.
// Só entram fatos já exibidos nos filmes e quadrinhos citados; o que não é confirmado fica de fora.
(() => {
  'use strict';
  const D = {
    'MX-001': {
      aliados: ['Kong: lutam lado a lado contra o Mechagodzilla (2021) e contra o Rei Skar e o Shimo (2024).', 'Mothra: a rainha dos Titãs apoia o Godzilla na batalha contra o King Ghidorah (2019).', 'Monarch: a organização estuda e acompanha o Godzilla, sem controlá-lo.'],
      origem: 'Titã da espécie Titanus Gojira, uma das criaturas ancestrais que a Monarch chama de Titãs. No MonsterVerse, o Godzilla é um único indivíduo acompanhado ao longo dos filmes.',
      local: 'Vive nos oceanos e retorna às profundezas para se recuperar. Em 2024, aparece também em batalhas na superfície, como no Egito e na Itália.',
      poderes: ['Sopro atômico: raio de energia térmica e radioativa.', 'Absorve energia atômica e radiação para se recuperar e se fortalecer.', 'Resistência e força física extraordinárias.', 'Percepção de outros Titãs e comando sobre vários deles como Titã alfa.']
    },
    'MX-002': {
      aliados: ['Jia: menina da tribo Iwi, que se comunica com o Kong por gestos.', 'Monarch: protege a Ilha da Caveira e acompanha o Kong.', 'Godzilla: aliança temporária contra o Mechagodzilla (2021) e contra o Rei Skar (2024).'],
      origem: 'Último Titã conhecido da espécie Titanus Kong, criado na Ilha da Caveira e ligado ao mundo oco, o reino subterrâneo dos Titãs.',
      local: 'Ilha da Caveira, no Pacífico, e o Mundo Oco, o grande espaço sob a superfície da Terra, onde o Kong encontra os da espécie dele.',
      poderes: ['Força física e agilidade enormes.', 'Inteligência alta: usa ferramentas, como o machado que ele recebe no mundo oco.', 'Luta corpo a corpo e usa o ambiente a favor dele.']
    },
    'MX-003': {
      aliados: ['Godzilla: a rainha dos Titãs se une a ele contra o King Ghidorah (2019).', 'Dra. Ling Chen e os que cuidam da Mothra na Monarch: a ligação com ela vem de uma tradição antiga.'],
      origem: 'Titã da espécie Titanus Mosura, conhecida como a rainha dos monstros. Nasce de uma larva guardada num templo da China, o Posto 61 da Monarch.',
      local: 'Templo no sul da China, onde ela fica em casulo, e voa por regiões diferentes depois de ressurgir.',
      poderes: ['Voo e asas bioluminescentes.', 'Na fase de larva, produz seda e se fecha em casulo.', 'Em 2019, ela se sacrifica e dá energia ao Godzilla.']
    },
    'MX-004': {
      aliados: ['King Ghidorah: o Rodan se submete a ele em 2019, como seguidor.', 'Godzilla: em 2019 acompanha o Godzilla depois da derrota do King Ghidorah.'],
      origem: 'Titã da espécie Titanus Rodan, o Titã de fogo. Ele é encontrado dentro de um vulcão na Ilha de Mara, no México.',
      local: 'Vulcões e regiões quentes, como o vulcão da Ilha de Mara.',
      poderes: ['Voo supersônico com ondas de choque.', 'Calor e fogo gerados pelo próprio corpo.', 'Resistência a calor extremo.']
    },
    'MX-005': {
      aliados: ['Rodan: passa a segui-lo em 2019.', 'Alan Jonah e o grupo dele: usam um aparelho para despertá-lo.'],
      origem: 'Titã de origem não terrestre, que a Monarch chama de Monstro Zero. Ele é encontrado congelado sob o gelo da Antártida, no Posto 32.',
      local: 'Antártida, onde estava congelado, e depois vários pontos do mundo durante a destruição de 2019.',
      poderes: ['Raios de gravidade pelas três cabeças.', 'Asas que geram vento destruidor.', 'Regeneração de cabeças perdidas.', 'Domina outros Titãs como alfa rival.']
    },
    'MX-007': {
      aliados: ['O macho e a fêmea agem em dupla: eles se procuram para acasalar.'],
      origem: 'Organismos terrestres gigantes não identificados. Um nasce dentro da usina de Janjira, no Japão, e a outra é encontrada nas Filipinas, numa mina, em 1999.',
      local: 'Os dois se alimentam de energia nuclear e se deslocam por Japão, Havaí, Nevada e a costa oeste dos Estados Unidos.',
      poderes: ['Pulso eletromagnético que desliga aparelhos.', 'O macho voa; a fêmea é maior e mais pesada.', 'Alimentam-se de radiação.']
    },
    'MX-011': {
      aliados: ['Shimo: o Rei Skar usa o Shimo como arma e como comandado.'],
      origem: 'Líder tirano dos Titãs do Mundo Oco. Ele é inimigo do Kong e do povo dele.',
      local: 'Mundo Oco, o reino subterrâneo, e depois a superfície, quando o Rei Skar tenta tomar o mundo.',
      poderes: ['Força e crueldade para comandar outros Titãs.', 'Usa o Shimo, que congela alvos com o sopro gélido.']
    },
    'MX-012': {
      aliados: ['O Rei Skar o comanda à força.'],
      origem: 'Titã de gelo prisioneiro do Rei Skar, usado como arma no Mundo Oco.',
      local: 'Mundo Oco, em regiões congeladas, e depois a superfície.',
      poderes: ['Sopro congelante que cria gelo e geada.', 'Força de Titã e resistência ao frio extremo.']
    },
    // Quadrinhos Godzilla: Rulers of Earth (IDW): só o que a ficha já conta
    'MX-161': { origem: 'Criados pelos Cryogs como a arma definitiva, a partir da edição 19 de Godzilla: Rulers of Earth.', aliados: ['Cryogs: criadores e comandantes dos Trilopods.', 'Magita: a rainha dos Trilopods.'] },
    'MX-162': { origem: 'Rainha dos Trilopods, solta pelo Imperador Karkaro na edição 25 de Godzilla: Rulers of Earth.', aliados: ['Imperador Karkaro, que a solta.', 'Trilopods, a quem ela comanda.'] },
    'MX-163': { origem: 'Híbrido criado quando os Trilopods absorveram os poderes do SpaceGodzilla, na edição 20 de Godzilla: Rulers of Earth.', aliados: ['Trilopods, que o criaram.'] },
    'MX-164': { origem: 'Nascem quando três Trilopods Beta absorvem o sangue do Godzilla, na edição 22 de Godzilla: Rulers of Earth.', aliados: ['Trilopods, de onde eles surgem.'] },
    'MX-165': { origem: 'Raça alienígena mutável que invade a Terra em Godzilla: Rulers of Earth, liderada por Rhizon.', aliados: ['Imperador Karkaro.', 'Gigan, o braço direito deles.', 'Devonianos, no começo.'], poderes: ['Mudar de forma.', 'Comandar os Trilopods.'] },
    'MX-166': { origem: 'Civilização aquática que aparece em Godzilla: Rulers of Earth, ligada ao Destoroyah, o braço direito deles.', aliados: ['Cryogs, no começo.', 'Destoroyah, braço direito dos Devonianos.'], local: 'Capital submarina, sob o mar, onde o Godzilla fica preso antes de voltar na edição 13.' }
  };
  const lista = t => (Array.isArray(t) ? t : [t]).filter(Boolean);
  const aplica = () => {
    let total = 0;
    for (const k of Object.keys(creatures)) for (const item of creatures[k] || []) {
      const d = D[item.id]; if (!d || item.__mais) continue; item.__mais = true;
      item.extraSections = item.extraSections || [];
      const ja = t => item.extraSections.some(s => s[0] === t);
      if (d.aliados && !ja('Relações e aliados')) item.extraSections.push(['Relações e aliados', lista(d.aliados)]);
      if (d.origem && !ja('Origem')) item.extraSections.push(['Origem', lista(d.origem)]);
      if (d.local && !ja('Onde vive (habitat)')) item.extraSections.push(['Onde vive (habitat)', lista(d.local)]);
      if (d.poderes && !ja('Poderes e como funcionam')) item.extraSections.push(['Poderes e como funcionam', lista(d.poderes)]);
      total += 1;
    }
    return total;
  };
  try { aplica(); } catch { /* sem dados ainda */ }
  document.addEventListener('DOMContentLoaded', () => { try { aplica(); } catch { /* ignora */ } });
})();
