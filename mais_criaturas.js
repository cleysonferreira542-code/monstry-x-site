// MONSTRY X — mais criaturas: não oficiais de jogos, quadrinhos e séries (Godzilla, Gamera, Pacific Rim) e mais kaijus dos filmes de Gamera e Pacific Rim.
// Só entra o que tem fonte conhecida. O que não é confirmado fica escrito como "sem registro confirmado".
(() => {
  const SEM = 'Sem registro confirmado nesta ficha.';
  const G = 'Godzilla', GA = 'Gamera', PR = 'Pacific Rim';
  // [id, nome, universo, tipo, ano ('' = sem data), fonte, cenário]
  const NAO = [
    ['NO-030', 'Dogolas', G, 'Misto', '', 'o jogo Godzilla Movie Studio Tour', 'MX-008'],
    ['NO-031', 'Yoganzee', G, 'Misto', '', 'o jogo Godzilla: Heart-Pounding Monster Island!!', 'MX-004'],
    ['NO-032', 'Giant Daisuke Serizawa', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'CID-NOITE'],
    ['NO-033', 'Babylla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-008'],
    ['NO-034', 'Littlla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-008'],
    ['NO-035', 'Chibilla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-003'],
    ['NO-036', 'Tsunolla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-009'],
    ['NO-037', 'Junilla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-008'],
    ['NO-038', 'Chibikurolla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-006'],
    ['NO-039', 'Debulla', G, 'Misto', '1998', 'o jogo Godzilla Generations', 'MX-004'],
    ['NO-040', 'Metal Godzilla', G, 'Nanotecnológico', '1998', 'o jogo Godzilla Generations', 'CID-NOITE'],
    ['NO-041', 'MGR-IInd', G, 'Nanotecnológico', '', 'o jogo Godzilla Generations: Maximum Impact', 'CID-NOITE'],
    ['NO-042', 'SMG-IInd', G, 'Nanotecnológico', '', 'o jogo Godzilla Generations: Maximum Impact', 'CID-NOITE'],
    ['NO-043', 'The Sphinx', G, 'Terrestre', '', 'o jogo Godzilla Unleashed: Double Smash', 'MX-009'],
    ['NO-044', 'Fungoid', G, 'Terrestre', '', 'o jogo Godzilla Voxel Wars', 'MX-003'],
    ['NO-045', 'Balkzardan', G, 'Misto', '', 'o jogo Godzilla: Trading Battle', 'MX-008'],
    ['NO-046', 'Barugaron', G, 'Misto', '', 'o jogo Godzilla: Trading Battle', 'MX-009'],
    ['NO-047', 'Jyarumu', G, 'Misto', '', 'o jogo Godzilla: Trading Battle', 'MX-008'],
    ['NO-048', 'Razin', G, 'Misto', '', 'o jogo Godzilla: Trading Battle', 'MX-006'],
    ['NO-049', 'Seagan', G, 'Marinho', '', 'o jogo Godzilla: Trading Battle', 'MX-001'],
    ['NO-050', 'Vagnosaurus', G, 'Terrestre', '', 'o jogo Godzilla: Trading Battle', 'MX-008'],
    ['NO-051', 'Coralmouth', G + ' (MonsterVerse)', 'Misto', '', 'o jogo Godzilla x Kong: Titan Chasers', 'MX-001'],
    ['NO-052', 'Sporefly', G + ' (MonsterVerse)', 'Voador', '', 'o jogo Godzilla x Kong: Titan Chasers', 'MX-003'],
    ['NO-053', 'Skull Ant', G + ' (MonsterVerse)', 'Terrestre', '', 'o jogo Godzilla x Kong: Titan Chasers', 'MX-002'],
    ['NO-054', 'Magma Jackal', G + ' (MonsterVerse)', 'Terrestre', '', 'o jogo Godzilla x Kong: Titan Chasers', 'MX-011'],
    ['NO-055', 'Volt Panther', G + ' (MonsterVerse)', 'Terrestre', '', 'o jogo Godzilla x Kong: Titan Chasers', 'MX-005'],
    ['NO-056', 'S-Gyaos', GA, 'Voador', '2023', 'a série GAMERA -Rebirth- (2023)', 'CID-NOITE'],
    ['NO-057', 'Morphos', GA, 'Misto', '', 'os quadrinhos Gamera vs. Morphos', 'MX-008'],
    ['NO-058', 'Marine Gyaos', GA, 'Marinho', '', 'os quadrinhos Gamera Gaiden ver. 2.5', 'MX-001'],
    ['NO-059', 'Vaora', GA, 'Misto', '', 'o mangá GAMERA -Rebirth- code thyrsos', 'MX-008'],
    ['NO-060', 'Bodera', GA, 'Misto', '', 'o mangá GAMERA -Rebirth- code thyrsos', 'MX-008'],
    ['NO-061', 'Sohra', GA, 'Misto', '', 'o mangá GAMERA -Rebirth- code thyrsos', 'MX-008'],
    ['NO-062', 'Doublius', GA, 'Misto', '', 'o mangá Gamera, o Monstro Gigante (Tokuma Shoten)', 'MX-008'],
    ['NO-063', 'Phoenix', GA, 'Voador', '', 'o livro Gamera vs. Phoenix', 'MX-004'],
    ['NO-064', 'Neo-Gyaos', GA, 'Voador', '', 'o jogo Gamera 2000', 'CID-NOITE'],
    ['NO-065', 'Geishin God Gein', GA, 'Misto', '', 'o mangá Be Strong! Gamera', 'MX-006']
  ];
  // [id, nome, universo, tipo, ano, obra, cenário, descrição, detalhes confirmados (ou ''), derrotado por]
  const FILMES = [
    ['MX-125', 'Viras', GA, 'Cósmico', '1968', 'Gamera vs. Viras (1968)', 'MX-014', 'Alienígena em forma de lula, que aparece no filme Gamera vs. Viras.', 'Viras é uma criatura alienígena com aparência de lula gigante, que enfrenta Gamera em Gamera vs. Viras (1968).', 'Derrotado por Gamera (1968).'],
    ['MX-126', 'Super Gyaos', GA, 'Voador', '1995', 'Gamera: Guardião do Universo (1995)', 'MX-004', 'A forma mais forte do Gyaos, que enfrenta Gamera no filme de 1995.', 'Super Gyaos é uma forma mais poderosa do Gyaos e é o grande rival de Gamera em Gamera: Guardião do Universo (1995).', 'Derrotado por Gamera (1995).'],
    ['MX-127', 'Hyper Gyaos', GA, 'Voador', '1999', 'Gamera 3: A Vingança de Íris (1999)', 'CID-NOITE', 'Forma evoluída do Gyaos, que aparece em Gamera 3.', 'Hyper Gyaos é uma forma evoluída do Gyaos e aparece em Gamera 3: A Vingança de Íris (1999).', SEM],
    ['MX-128', 'Zedus', GA, 'Misto', '2006', 'Gamera, o Corajoso (2006)', 'MX-001', 'O monstro que enfrenta Gamera em Gamera, o Corajoso.', 'Zedus é a criatura que enfrenta Gamera no filme Gamera, o Corajoso (2006).', SEM],
    ['MX-140', 'Shrikethorn', PR, 'Misto', '2018', 'Pacific Rim: Revolta (2018)', 'CID-DIA', 'Kaiju de categoria 4, que lança espinhos de energia.', 'Shrikethorn é um dos três kaijus de categoria 4 de Pacific Rim: Revolta (2018). Ele lança espinhos energizados.', SEM],
    ['MX-141', 'Hakuja', PR, 'Terrestre', '2018', 'Pacific Rim: Revolta (2018)', 'CID-DIA', 'Kaiju de categoria 4 que cava o solo e dispara lanças de plasma.', 'Hakuja é um kaiju de categoria 4 de Pacific Rim: Revolta (2018), com aparência que mistura jacaré, louva-a-deus e toupeira. Ele cava o chão e dispara lanças de plasma.', SEM],
    ['MX-142', 'Raijin', PR, 'Terrestre', '2018', 'Pacific Rim: Revolta (2018)', 'CID-DIA', 'O kaiju de categoria 5 do segundo filme, de placas que devolvem a energia dos golpes.', 'Raijin é o kaiju de categoria 5 de Pacific Rim: Revolta (2018), o mais poderoso dos três novos. É bípede, parecido com um tiranossauro, e suas placas absorvem a energia dos ataques e a devolvem.', SEM],
    ['MX-143', 'Mega-Kaiju', PR, 'Cósmico', '2018', 'Pacific Rim: Revolta (2018)', 'CID-FOGO', 'O monstro formado pela fusão dos três kaijus do segundo filme.', 'O Mega-Kaiju surge quando os três kaijus de Pacific Rim: Revolta (2018) se combinam em um único monstro maior que um Jaeger.', SEM]
  ];
  const base = (id, nome, tipo, ano, franq, cenario) => {
    window.mxSetScene?.(id, cenario, 2 + (+id.slice(3) % 6));
    return {id, name: nome, type: tipo, franchise: franq, year: ano || 'Sem data'};
  };
  for (const [id, nome, uni, tipo, ano, fonte, cen] of NAO) {
    if (Object.values(creatures).flat().some(c => c.id === id)) continue;
    dossier[id] = {...dossier[id], height: 'Sem registro confirmado', debut: ano || 'Sem data', profile: `${nome} é uma criatura que aparece em ${fonte}, no universo de ${uni}. Ela não faz parte dos filmes principais.\n\nO MONSTRY X guarda aqui só o que é confirmado: o nome e a obra de origem. Aparência, poderes e história ainda não foram completados. A equipe pode preencher pelo ✏️ Editar ficha.`, behavior: 'Sem registro confirmado nesta ficha.'};
    encyclopedia[id] = {anatomy: 'Aparência não detalhada nesta ficha.', ecology: 'Sem registro confirmado nesta ficha.', capabilities: 'Sem registro confirmado nesta ficha.'};
    creatures.unofficial.push({...base(id, nome, tipo, ano, `${uni} (${fonte.replace(/^(o|a|os|as) /, '')})`, cen), description: `Criatura de ${fonte}, no universo de ${uni}.`, abilities: [SEM], appearances: [fonte.replace(/^(o|a|os|as) /, '')], timeline: ['Primeira aparição na obra de origem'], status: 'Situação não detalhada nesta ficha.', note: 'Criatura de jogo, quadrinho ou série; não faz parte do cânone dos filmes. Detalhes ainda não confirmados.', extraSections: [['Lutou contra', [SEM]], ['Derrotado ou morto por', [SEM]]]});
  }
  for (const [id, nome, uni, tipo, ano, obra, cen, desc, perfil, derrota] of FILMES) {
    const alvo = uni === PR ? creatures.circulo : creatures.official;
    if (Object.values(creatures).flat().some(c => c.id === id)) continue;
    dossier[id] = {...dossier[id], height: 'Sem registro confirmado', debut: `${ano} — ${obra}`, profile: `${perfil}\n\nO MONSTRY X guarda aqui o que é confirmado sobre a criatura. Os outros detalhes ainda não foram completados, e a equipe pode preencher pelo ✏️ Editar ficha.`, behavior: 'Sem registro confirmado nesta ficha.'};
    encyclopedia[id] = {anatomy: 'Aparência detalhada ainda não completada nesta ficha.', ecology: 'Sem registro confirmado nesta ficha.', capabilities: 'Sem registro confirmado nesta ficha.'};
    alvo.push({...base(id, nome, tipo, ano, uni === PR ? 'Pacific Rim' : 'Gamera (Daiei)', cen), description: desc, grupos: uni === GA ? ['outras'] : undefined, abilities: [SEM], appearances: [obra], timeline: ['Aparece na obra de origem'], status: 'Situação detalhada na obra.', note: 'Ficha do arquivo MONSTRY X, com dados das obras indicadas.', extraSections: [['Lutou contra', [uni === GA ? 'Gamera' : 'Jaegers e Rangers de Pacific Rim: Revolta']], ['Derrotado ou morto por', [derrota]]]});
  }
  if (window.mxArt && !window.mxArt('MX-088')) window.mxSetScene?.('MX-088', 'MX-008', 3);
  renderCatalog();
})();
