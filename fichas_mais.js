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
    'MX-006': {
      origem: 'Criaturas subterrâneas da Ilha da Caveira, vindas do mundo oco. Elas aparecem em Kong: Skull Island (2017).',
      local: 'Subsolo da Ilha da Caveira, de onde saem para caçar na superfície.',
      aliados: ['Atuam em grupo, mas o Kong e a Monarch os tratam como inimigos.'],
      poderes: ['Mordida forte e ataque rápido.', 'Predador do subsolo que caça outras criaturas da ilha.']
    },
    'MX-015': {
      origem: 'Máquina de guerra criada pela empresa Apex Cybernetics em Godzilla vs. Kong (2021), usando a cabeça do King Ghidorah.',
      aliados: ['Apex Cybernetics, que a construiu.', 'Walter Simmons, dono da empresa.', 'Ren Serizawa, que ajuda no controle.'],
      local: 'Construída em instalações da Apex e ativada em Hong Kong durante a luta de 2021.',
      poderes: ['Armadura de alta resistência.', 'Armas de energia e raios disparados do corpo.', 'Controlada por ligação neural com a cabeça do Ghidorah.']
    },
    'MX-093': {
      origem: 'Kaiju da Categoria III, criado pelos Precursores e enviado à Terra pela Fenda no fundo do Pacífico. Ele ataca em Pacific Rim (2013).',
      local: 'Chega pela Fenda, no fundo do oceano Pacífico, e ataca Hong Kong.',
      aliados: ['Precursores, os criadores dos kaijus.'],
      poderes: ['Cabeça em forma de lâmina, usada como arma.', 'Força e resistência de kaiju da Categoria III.']
    },
    'MX-094': {
      origem: 'Kaiju da Categoria IV, criado pelos Precursores e enviado pela Fenda. Ele aparece em Pacific Rim (2013).',
      local: 'Sai da Fenda no Pacífico e luta em Hong Kong.',
      aliados: ['Precursores, os criadores dos kaijus.'],
      poderes: ['Asas membranosas que permitem voar.', 'Cuspe ácido que corrói metal.']
    },
    'MX-095': {
      origem: 'Kaiju da Categoria IV, criado pelos Precursores e enviado pela Fenda. Ele aparece em Pacific Rim (2013).',
      local: 'Sai da Fenda no Pacífico e ataca Hong Kong.',
      aliados: ['Precursores, os criadores dos kaijus.'],
      poderes: ['Pulso eletromagnético que desliga máquinas.', 'Força e resistência de kaiju da Categoria IV.']
    },
    'MX-096': {
      origem: 'Kaiju da Categoria V, o primeiro dessa classe, criado pelos Precursores e enviado pela Fenda em Pacific Rim (2013).',
      local: 'Sai da Fenda no Pacífico e ataca Hong Kong.',
      aliados: ['Precursores, os criadores dos kaijus.'],
      poderes: ['Tamanho e força acima dos kaijus anteriores.', 'Resistência extrema aos ataques dos Jaegers.']
    },
    // Toho e Gamera: só aliados, origem e poderes já mostrados nos filmes
    'MX-019': { origem: 'Réptil pré-histórico gigante despertado e mutado pelos testes de bomba de hidrogênio no Pacífico, em Godzilla (1954).', poderes: ['Sopro radioativo.', 'Resistência extrema a armas comuns.', 'Força e tamanho colossais.'] },
    'MX-020': { origem: 'O Godzilla da era Showa, que volta em vários filmes a partir de 1955, passando de ameaça a defensor do Japão.', aliados: ['Minilla, o filho dele.', 'Anguirus, Rodan e Mothra, em vários filmes.', 'Jet Jaguar, em Godzilla vs. Megalon.'], poderes: ['Sopro atômico.', 'Resistência e força enormes.'] },
    'MX-021': { origem: 'Godzilla de O Retorno de Godzilla (1984), que reaparece décadas depois do primeiro ataque.', poderes: ['Sopro radioativo.', 'Alimenta-se de energia nuclear, como a dos reatores.'] },
    'MX-022': { origem: 'Godzillasaurus pré-histórico que sofre mutação por radiação, na era Heisei (Godzilla vs. King Ghidorah, 1991).', aliados: ['Godzilla Junior, tratado como filho dele.'], poderes: ['Sopro atômico.', 'Regeneração e resistência altas.'] },
    'MX-023': { origem: 'Forma do Godzilla Heisei em fusão nuclear, em Godzilla vs. Destoroyah (1995).', poderes: ['Sopro térmico muito mais forte.', 'Corpo em superaquecimento e brilho vermelho.'] },
    'MX-028': { origem: 'Criatura marinha mutada por rejeitos radioativos, que evolui por fases, em Shin Godzilla (2016).', poderes: ['Raio atômico pela boca e pelo dorso.', 'Evolução rápida de forma.', 'Regeneração e resistência a armas.'] },
    'MX-031': { origem: 'Sobrevivente de uma criatura na ilha de Odo, ampliada pela radiação do teste nuclear de Bikini, em Godzilla Minus One (2023).', poderes: ['Sopro atômico muito destrutivo.', 'Regeneração rápida.'] },
    'MX-033': { origem: 'Anquilossauro pré-histórico gigante, que aparece em Godzilla Raids Again (1955).', aliados: ['Godzilla, em vários filmes da era Showa.'], poderes: ['Espinhos pelo corpo que servem de armadura.', 'Mordida forte.'] },
    'MX-034': { origem: 'Pteranodonte gigante despertado por escavações em minas, em Rodan (1956).', aliados: ['Godzilla e Mothra, em filmes da era Showa.'], poderes: ['Voo supersônico com ondas de choque.', 'Bico e garras fortes.'] },
    'MX-037': { origem: 'Guardiã da Ilha Infant, ligada ao povo da ilha, em Mothra (1961).', aliados: ['Shobijin, as fadas gêmeas que falam com ela.', 'Godzilla, em vários filmes.'], poderes: ['Voo e ventos fortes das asas.', 'Seda e casulo na fase de larva.'] },
    'MX-041': { origem: 'Monstro de três cabeças vindo do espaço, em Ghidorah, o Monstro de Três Cabeças (1964).', poderes: ['Raios de gravidade pelas três bocas.', 'Voo e asas enormes.'] },
    'MX-050': { origem: 'Filho do Godzilla, que nasce de um ovo em O Filho de Godzilla (1967).', aliados: ['Godzilla, que o protege.'], poderes: ['Anéis de fumaça radioativa, em vez de sopro atômico completo.'] },
    'MX-057': { origem: 'Monstro nascido de um girino alienígena que cresce se alimentando da poluição, em Godzilla vs. Hedorah (1971).', poderes: ['Lama tóxica e ácido.', 'Voo na forma final.', 'Muda de forma ao crescer.'] },
    'MX-058': { origem: 'Ciborgue alienígena vindo da Nebulosa M, em Godzilla vs. Gigan (1972).', aliados: ['King Ghidorah, em Godzilla vs. Gigan.', 'Os alienígenas invasores que o controlam.'], poderes: ['Foice nas mãos e serra no corpo.', 'Raio no olho e voo.'] },
    'MX-060': { origem: 'Robô gigante criado por um inventor e que ganha consciência própria, em Godzilla vs. Megalon (1973).', aliados: ['Godzilla, com quem ele luta contra Megalon e Gigan.'], poderes: ['Cresce de tamanho.', 'Voo e luta corpo a corpo.'] },
    'MX-061': { origem: 'Robô criado por alienígenas e disfarçado de Godzilla, em Godzilla vs. Mechagodzilla (1974).', aliados: ['Os alienígenas invasores, que o controlam.'], poderes: ['Mísseis nos dedos e nos pés.', 'Raios dos olhos e escudo de energia.'] },
    'MX-068': { origem: 'Máquina de guerra construída por humanos a partir de peças do Mecha-King Ghidorah, em Godzilla vs. Mechagodzilla II (1993).', aliados: ['Os humanos da equipe G-Force.'], poderes: ['Mísseis e canhões.', 'Granada de plasma e voo com o Garuda.'] },
    'MX-070': { origem: 'Filho adotivo do Godzilla Heisei, nascido de um ovo de Godzillasaurus, em Godzilla vs. Mechagodzilla II (1993).', aliados: ['Godzilla, que o cuida.'], poderes: ['Sopro atômico fraco, que cresce com o tempo.'] },
    'MX-072': { origem: 'Criatura formada a partir do Oxygen Destroyer, a arma de 1954, em Godzilla vs. Destoroyah (1995).', poderes: ['Raio Micro-oxigênio.', 'Várias formas, inclusive uma com asas.', 'Voo e garras fortes.'] },
    'MX-078': { origem: 'Mechagodzilla construído sobre o esqueleto do Godzilla de 1954, em Godzilla Against Mechagodzilla (2002).', aliados: ['Os humanos da equipe da JSDF.'], poderes: ['Canhão que congela alvos.', 'Mísseis e armas pesadas.'] },
    'MX-085': { origem: 'Tartaruga gigante pré-histórica despertada por um ataque aéreo, em Gamera (1965).', aliados: ['As crianças, a quem ele protege.'], poderes: ['Voo girando dentro do casco.', 'Sopra bolas de fogo.', 'Come fogo e energia.'] },
    'MX-086': { origem: 'Monstros voadores despertados no Japão, em Gamera vs. Gyaos (1967).', poderes: ['Raio supersônico.', 'Voo rápido.'] },
    'MX-087': { origem: 'Monstro nascido de um ovo trazido da Nova Guiné, em Gamera vs. Barugon (1966).', poderes: ['Língua que congela alvos.', 'Raio arco-íris.'] },
    'MX-088': { origem: 'Alienígena insetoide que chega à Terra em Gamera 2: Attack of Legion (1996).', poderes: ['Raio de energia disparado do corno.', 'Exército de insetos e novas formas.'] },
    // Quadrinhos Godzilla: Rulers of Earth (IDW): só o que a ficha já conta
    'MX-167': { origem: 'Mutação de três Dorats irradiados, em Godzilla vs. King Ghidorah (1991).', aliados: ['Futurianos, que o controlam.'], poderes: ['Raios de gravidade pelas três bocas.', 'Voo e asas enormes.'] },
    'MX-168': { origem: 'Monstro guardião do Japão em Godzilla, Mothra e King Ghidorah: Ataque Total dos Monstros (2001).', aliados: ['Baragon e Mothra, os outros monstros guardiões.'], local: 'Dorme na região do monte Fuji, no Japão.', poderes: ['Raios de gravidade.', 'Transformação em King Ghidorah ao receber a energia de Mothra e Baragon.'] },
    'MX-169': { origem: 'Monstro espacial de O Renascimento de Mothra 3 (1998).', poderes: ['Raios de gravidade.', 'Duas formas: Cretáceo e moderna.'] },
    'MX-170': { origem: 'Ser de energia de outra dimensão, na trilogia animada de GODZILLA.' },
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
