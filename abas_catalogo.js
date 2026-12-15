// MONSTRY X — abas novas do catálogo: Gamera Universo, Equipamentos da Monarch e Quadrinhos de Godzilla.
// Só entra o que tem fonte conhecida. O que não é confirmado fica como "sem registro confirmado".
(() => {
  const SEM = 'Sem registro confirmado nesta ficha.';
  const todos = () => Object.values(creatures).flat();
  const acha = id => todos().find(c => c.id === id);
  const tira = (lista, ids) => { for (let i = lista.length - 1; i >= 0; i -= 1) if (ids.has(lista[i].id)) lista.splice(i, 1); };

  // ---------- Gamera Universo: sai dos Oficiais e dos Não oficiais ----------
  const gamera = [...creatures.official, ...creatures.unofficial].filter(c => /^gamera/i.test(c.franchise) || c.grupos?.includes('outras'));
  const idsG = new Set(gamera.map(c => c.id));
  tira(creatures.official, idsG); tira(creatures.unofficial, idsG);
  for (const c of gamera) { c.sai = ['official', 'unofficial']; if (!creatures.gamera.includes(c)) creatures.gamera.push(c); }
  creatures.gamera.sort((a, b) => (a.year === 'Sem data' ? 9999 : parseInt(a.year, 10) || 9999) - (b.year === 'Sem data' ? 9999 : parseInt(b.year, 10) || 9999));
  document.querySelector('#mxGrupos [data-grupo="outras"]')?.remove(); // o botão "Gamera" virou aba

  // ---------- Equipamentos da Monarch ----------
  const monarch = creatures.monarch;
  for (const id of ['MX-107', 'MX-108']) { const item = acha(id); if (item && !monarch.includes(item)) monarch.push(item); }
  tira(creatures.armas, new Set(['MX-107', 'MX-108', 'MX-015'])); // Arma dos Humanos fica só com Jaegers
  const base = (id, cenario, v) => window.mxSetScene?.(id, cenario, v);
  if (!acha('MX-160')) {
    base('MX-160', 'MX-005', 3);
    dossier['MX-160'] = {height: 'Sem registro confirmado', debut: '2019 — Godzilla: Rei dos Monstros', profile: 'O Orca é um aparelho de som criado pela Monarch, que aparece em Godzilla: Rei dos Monstros (2019). Ele emite sons que atraem ou acalmam os Titãs.\n\nO MONSTRY X guarda aqui só o que é confirmado. Os outros detalhes ainda não foram completados, e a equipe pode preencher pelo ✏️ Editar ficha.', behavior: 'Usado para se comunicar com os Titãs por sons.'};
    encyclopedia['MX-160'] = {anatomy: 'Aparelho eletrônico com alto-falantes e controle de frequência.', ecology: 'Usado em missões de campo da Monarch.', capabilities: 'Emite sons que atraem ou acalmam os Titãs.'};
    monarch.push({id: 'MX-160', name: 'Orca', type: 'Mecha', franchise: 'MonsterVerse', year: '2019', description: 'Aparelho da Monarch que emite sons para atrair ou acalmar os Titãs.', abilities: ['Emitir sons que atraem os Titãs', 'Emitir sons que acalmam os Titãs'], appearances: ['Godzilla: Rei dos Monstros (2019)'], timeline: ['Aparece em Godzilla: Rei dos Monstros (2019)'], status: 'Situação detalhada no filme.', note: 'Equipamento da Monarch. Ficha do arquivo MONSTRY X, com dados confirmados.', extraSections: [['Lutou contra', ['Não é uma criatura; é um aparelho.']], ['Destruída ou derrotada por', [SEM]]]});
  }

  // ---------- Quadrinhos de Godzilla (Godzilla: Rulers of Earth, IDW; sem Marvel) ----------
  const HQ = 'Godzilla: Rulers of Earth (IDW, 2013–2015)';
  const novos = [
    ['MX-161', 'Trilopod', 'Terrestre', '2015', 'Monstro parasita que absorve os poderes de outros kaijus. É a "arma definitiva" dos Cryogs.', 'Os Trilopods aparecem a partir da edição 19 de Godzilla: Rulers of Earth. Um Trilopod Alpha fura a pele de um kaiju, drena a energia dele e se funde com um Trilopod Beta. O resultado fica com os poderes e os traços físicos do alvo.\n\nNa batalha final, vários Trilopods viram híbridos, inclusive do próprio Godzilla.', ['Absorver poderes de outros kaijus', 'Fundir-se com outros Trilopods', 'Copiar traços físicos do alvo'], 'MX-006'],
    ['MX-162', 'Magita', 'Terrestre', '2015', 'A rainha gigante dos Trilopods, solta pelo Imperador Karkaro na edição 25.', 'Magita é a rainha dos Trilopods. Ela é liberada pelo Imperador Karkaro como último ataque, durante a batalha com Gigan e os kaijus, na edição 25 de Godzilla: Rulers of Earth. O Godzilla usa todo o poder dele para destruí-la.', ['Tamanho gigante', 'Comanda os Trilopods'], 'MX-006'],
    ['MX-163', 'SpaceGodzilla-Trilopod', 'Cósmico', '2015', 'Híbrido criado quando os Trilopods absorveram os poderes do SpaceGodzilla.', 'Os Trilopods levam o SpaceGodzilla até Los Angeles e absorvem os poderes dele, criando um híbrido (edição 20). Ele é destruído pelo sopro atômico do Godzilla na edição 22.', ['Poderes do SpaceGodzilla absorvidos'], 'MX-014'],
    ['MX-164', 'Godzilla-Trilopod', 'Terrestre', '2015', 'Híbridos que nascem quando Trilopods absorvem o sangue do Godzilla.', 'Três Trilopods Beta absorvem o sangue do Godzilla (edição 22) e viram híbridos Godzilla-Trilopod. Eles lutam contra o Godzilla nas edições 24 e 25.', ['Traços e poderes do Godzilla copiados'], 'MX-001'],
    ['MX-165', 'Cryogs', 'Cósmico', '2013', 'Raça alienígena mutável que invade a Terra, liderada por Rhizon, com o Imperador Karkaro.', 'Os Cryogs são alienígenas capazes de mudar de forma. Eles invadem a Terra em Godzilla: Rulers of Earth, liderados por Rhizon, com o Imperador Karkaro e o Gigan como braço direito. Os Trilopods são a arma deles.', ['Mudar de forma', 'Comandar os Trilopods'], 'MX-014'],
    ['MX-166', 'Devonianos', 'Marinho', '2013', 'Civilização aquática que, no começo, apoia os Cryogs. O Destoroyah é o braço direito deles.', 'Os Devonianos são uma civilização aquática que aparece em Godzilla: Rulers of Earth. Eles apoiam os Cryogs no começo, e o Destoroyah é o braço direito deles. O Godzilla fica preso sob a capital deles antes de voltar na edição 13.', ['Civilização submarina'], 'MX-001']
  ];
  for (const [id, nome, tipo, ano, desc, perfil, hab, cen] of novos.map(n => [n[0], n[1], n[2], n[3], n[4], n[5], n[6], n[7]])) {
    if (acha(id)) continue;
    base(id, cen, 2 + (+id.slice(3) % 6));
    dossier[id] = {height: 'Sem registro confirmado', debut: `${ano} — ${HQ}`, profile: `${perfil}\n\nO MONSTRY X guarda aqui só o que é confirmado. Os outros detalhes ainda não foram completados, e a equipe pode preencher pelo ✏️ Editar ficha.`, behavior: SEM};
    encyclopedia[id] = {anatomy: 'Aparência não detalhada nesta ficha.', ecology: SEM, capabilities: hab.join('; ')};
    const item = {id, name: nome, type: tipo, franchise: 'Godzilla (quadrinhos IDW)', year: ano, description: desc, abilities: hab, appearances: [HQ], timeline: ['Aparece em ' + HQ], status: 'Situação detalhada nos quadrinhos.', note: 'Criatura ou versão dos quadrinhos; não faz parte do cânone dos filmes.', extraSections: [['Lutou contra', ['Godzilla']], ['Derrotado ou morto por', [id === 'MX-162' || id === 'MX-163' || id === 'MX-164' ? 'Godzilla (quadrinhos)' : SEM]]]};
    creatures.hq.push(item);
    if (!['MX-165', 'MX-166'].includes(id)) creatures.unofficial.push(item); // criaturas e versões entram também nos Não oficiais
  }
  // Kaijus que já estão no arquivo e aparecem nos quadrinhos: a mesma ficha aparece na aba dos quadrinhos.
  for (const id of ['MX-037', 'MX-034', 'MX-058', 'MX-076', 'MX-072', 'MX-040', 'MX-045', 'MX-046', 'MX-054', 'MX-060', 'MX-063', 'MX-077', 'MX-043', 'MX-051', 'MX-056', 'MX-048', 'MX-047', 'MX-033', 'MX-064', 'MX-067', 'MX-041', 'MX-066', 'MX-071', 'MX-078', 'MX-036', 'MX-049', 'MX-062', 'MX-014', 'MX-061']) {
    const item = acha(id); if (item && !creatures.hq.includes(item)) creatures.hq.push(item);
  }
  renderCatalog();
})();
