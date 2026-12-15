// MONSTRY X — aba "Arma dos Humanos": mechas gigantes e máquinas de combate criadas pelos humanos.
(() => {
  const M = [
    {id: 'MX-100', name: 'Gipsy Danger', franchise: 'Pacific Rim', year: '2013', scene: 'CID-DIA', altura: 79, h: 'Cerca de 79 m (260 pés)',
      desc: 'Jaeger Mark-3 dos Estados Unidos, o herói de Pacific Rim, com espada de corrente e canhão de plasma.',
      ab: ['Espada de corrente', 'Canhão de plasma no braço', 'Reator nuclear', 'Pilotagem em dupla ligada pela mente'],
      p: 'Gipsy Danger é um Jaeger Mark-3 americano e o protagonista de Pacific Rim (2013). Os Jaegers são robôs gigantes construídos pelo programa Jaeger para combater os kaijus que saem do Portal no fundo do Pacífico.\n\nA máquina é pilotada por duas pessoas, ligadas pela mente em um processo chamado Drift, e é movida por um reator nuclear. Ela é a última do seu modelo em operação quando a história começa, e acaba sendo a peça central do plano final.',
      an: 'Corpo largo e azul, de aparência clássica, com cabine na cabeça e braços com armas. O modelo é de geração mais antiga, mas muito robusto.',
      ca: 'Espada de corrente e canhão de plasma no braço. A máquina é movida por um reator nuclear, o que dá muita força nos golpes.',
      be: 'Pilotada por dois Rangers que dividem os movimentos pela mente. Em Pacific Rim, os pilotos são Raleigh Becket e Mako Mori.',
      ap: ['Pacific Rim (2013)'], tl: ['Perda de um dos pilotos em combate no Alasca', 'Reconstrução e volta à ativa', 'Batalha de Hong Kong', 'Missão final no Portal'], st: 'Usada no ataque final ao Portal, no fim do filme.',
      l: ['Knifehead (2013)', 'Otachi (2013)', 'Kaijus da batalha de Hong Kong (2013)'], d: ['Nenhuma destruição definitiva registrada; é usada em uma missão final.']},
    {id: 'MX-101', name: 'Striker Eureka', franchise: 'Pacific Rim', year: '2013', scene: 'CID-DIA', altura: 76, h: 'Cerca de 76 m (referência)',
      desc: 'Jaeger Mark-5 da Austrália, o mais moderno e veloz do filme, pilotado pelos Hansen.',
      ab: ['Velocidade e agilidade', 'Armas de curta distância', 'Reator nuclear', 'Resistência de última geração'],
      p: 'Striker Eureka é um Jaeger australiano de geração Mark-5, apresentado em Pacific Rim (2013) como a máquina mais moderna e rápida do programa. Ele é pilotado por uma dupla de pai e filho, os Hansen.\n\nPor ser de uma geração mais nova, tem armas e mobilidade melhores que as de modelos antigos, e sua entrada na luta de Hong Kong muda o rumo da batalha.',
      an: 'Corpo escuro, de forma mais esguia e angulosa que a de Jaegers antigos. Cabine na cabeça e braços reforçados.',
      ca: 'Velocidade, agilidade e armas de curta distância. É um dos poucos Jaegers capazes de lutar de igual para igual com kaijus de categoria alta.',
      be: 'Pilotado pela dupla australiana, que trabalha com precisão e coordenação.',
      ap: ['Pacific Rim (2013)'], tl: ['Chegada a Hong Kong', 'Combate contra kaijus na cidade', 'Batalha final'], st: 'Destino final não detalhado nesta ficha.',
      l: ['Kaijus da batalha de Hong Kong (2013)'], d: ['Sem registro confirmado de destruição nesta ficha.']},
    {id: 'MX-102', name: 'Cherno Alpha', franchise: 'Pacific Rim', year: '2013', scene: 'CID-DIA', altura: 85, h: 'Cerca de 85 m (referência)',
      desc: 'Jaeger Mark-1 da Rússia, largo e pesado, pilotado por dois Rangers russos.',
      ab: ['Golpes pesados', 'Armadura grossa', 'Reator nuclear'],
      p: 'Cherno Alpha é um Jaeger russo de geração Mark-1, o primeiro modelo do programa. É o mais velho do grupo que defende Hong Kong, mas continua perigoso por causa da armadura grossa.\n\nO desenho é pesado e simples, com poucos sistemas de arma e muita força bruta. É pilotado por dois russos, que formam uma das duplas mais famosas do filme.',
      an: 'Corpo largo, quadrado e pesado, com cabine redonda e braços fortes. Parece uma máquina de guerra mais simples.',
      ca: 'Golpes pesados e armadura espessa. Falta mobilidade em relação a modelos mais novos.',
      be: 'Pilotado por dois Rangers russos em sintonia.',
      ap: ['Pacific Rim (2013)'], tl: ['Defesa de Hong Kong', 'Combate contra kaijus na cidade'], st: 'Destruído na batalha de Hong Kong, no filme.',
      l: ['Kaijus da batalha de Hong Kong (2013)'], d: ['Destruído na batalha de Hong Kong (2013).']},
    {id: 'MX-103', name: 'Crimson Typhoon', franchise: 'Pacific Rim', year: '2013', scene: 'CID-DIA', altura: 80, h: 'Cerca de 80 m (referência)',
      desc: 'Jaeger Mark-4 da China, de três pilotos e três braços, famoso pela agilidade.',
      ab: ['Pilotagem em trio', 'Três braços', 'Agilidade e velocidade', 'Reator nuclear'],
      p: 'Crimson Typhoon é um Jaeger chinês de geração Mark-4, pilotado por um trio de irmãos, os Tripletas. Ele é um dos mais ágeis do programa, graças ao desenho esguio e ao terceiro braço.\n\nO modelo aparece na batalha de Hong Kong, em Pacific Rim (2013), onde mostra a velocidade que o diferencia dos Jaegers mais pesados.',
      an: 'Corpo vermelho, esguio, com três braços e cabine na cabeça. Parece um lutador de artes marciais.',
      ca: 'Agilidade e golpes rápidos, com ataques que giram. Três pilotos controlam as partes do corpo.',
      be: 'Pilotado por três irmãos, que se movem em perfeita sincronia.',
      ap: ['Pacific Rim (2013)'], tl: ['Defesa de Hong Kong', 'Combate contra kaijus na cidade'], st: 'Destruído na batalha de Hong Kong, no filme.',
      l: ['Kaijus da batalha de Hong Kong (2013)'], d: ['Destruído na batalha de Hong Kong (2013).']},
    {id: 'MX-107', name: 'Hollow Earth Aerial Vehicle (HEAV)', franchise: 'MonsterVerse', year: '2021', scene: 'MX-002', h: 'Veículo aéreo de transporte',
      desc: 'Veículo da Monarch usado para descer à Terra Oca em Godzilla vs. Kong.',
      ab: ['Viagem à Terra Oca', 'Voo em ambiente de gravidade diferente', 'Transporte de equipe e cargas'],
      p: 'O HEAV é um veículo aéreo da Monarch, criado para viajar até a Terra Oca em Godzilla vs. Kong (2021). Ele leva uma equipe de cientistas e militares com a missão de levar Kong até a origem dos Titãs.\n\nA viagem mostra um ambiente onde a gravidade funciona de outra forma, e o veículo precisa ser pilotado com cuidado.',
      an: 'Veículo de formato aerodinâmico, com cabine ampla e motores laterais.',
      ca: 'Voo estável em ambiente de gravidade diferente e capacidade de carregar equipe e equipamentos.',
      be: 'Pilotado pelas equipes envolvidas na missão.',
      ap: ['Godzilla vs. Kong (2021)'], tl: ['Preparação da missão', 'Viagem à Terra Oca', 'Chegada e exploração'], st: 'Usado na missão do filme de 2021.',
      l: ['Criaturas da Terra Oca (2021)'], d: ['Danificado ao longo da missão (2021).']},
    {id: 'MX-108', name: 'Argo', franchise: 'MonsterVerse', year: '2019', scene: 'MX-003', h: 'Aeronave de grande porte',
      desc: 'Aeronave da Monarch usada para transportar equipes e equipamentos em Godzilla: Rei dos Monstros.',
      ab: ['Transporte de equipes e equipamentos', 'Voo de longo alcance'],
      p: 'Argo é uma aeronave da Monarch que aparece em Godzilla: Rei dos Monstros (2019), usada para transportar equipes e equipamentos a locais de Titãs. Ela faz parte da frota de apoio da organização.\n\nA aeronave mostra como a Monarch trabalha em escala global, mesmo quando os Titãs acordam em vários lugares ao mesmo tempo.',
      an: 'Aeronave grande, com asas largas e compartimentos de carga.',
      ca: 'Transporte de equipes e equipamentos e voo de longo alcance.',
      be: 'Operada pela Monarch, com tripulação treinada.',
      ap: ['Godzilla: Rei dos Monstros (2019)'], tl: ['Uso durante as missões do filme'], st: 'Usada em missões da Monarch no filme.',
      l: ['Nenhuma luta direta; apoia as equipes em campo'], d: ['Nenhuma destruição registrada nesta ficha.']},
  ];
  // Mechas que já estão no arquivo de kaijus aparecem também nesta aba.
  const refs = ['MX-015'];
  const refItens = refs.map(id => creatures.official.find(c => c.id === id)).filter(Boolean);
  for (const n of M) {
    if (creatures.armas.some(c => c.id === n.id)) continue;
    window.mxSetScene?.(n.id, n.scene, 4 + (+n.id.slice(3) % 5));
    if (n.altura) (window.mxScale ||= {})[n.id] = {altura: n.altura};
    dossier[n.id] = {...dossier[n.id], height: n.h, debut: n.year, profile: n.p};
    creatures.armas.push({id: n.id, name: n.name, type: 'Mecha', franchise: n.franchise, year: n.year, description: n.desc,
      abilities: n.ab, appearances: n.ap, timeline: n.tl, status: n.st, note: 'Máquina de combate criada pelos humanos. Ficha do arquivo MONSTRY X, com dados das obras indicadas.',
      extraSections: [['Estrutura e projeto', n.an], ['Armas e capacidades', n.ca], ['Pilotagem e operação', n.be], ['Lutou contra', n.l], ['Destruída ou derrotada por', n.d]]});
  }
  for (const item of refItens) if (!creatures.armas.includes(item)) creatures.armas.push(item);
  renderCatalog();
})();
