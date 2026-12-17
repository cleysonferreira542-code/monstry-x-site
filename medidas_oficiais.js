// MONSTRY X — altura e peso dos kaijus oficiais (alimenta o gráfico "Comparação de escala") e classificação no topo da ficha.
// Só entram valores confirmados nos filmes ou em fontes de referência (Wikizilla, Toho Kingdom, guias oficiais da Toho e da Monarch).
// Onde não há valor confirmado, o kaiju fica sem gráfico daquela medida. Alturas em metros, pesos em toneladas.
(() => {
  // id: [altura, peso, {outra: [rótulo, metros], aviso, avisoPeso, h, w}]
  // h / w = texto da ficha; só substituem o texto atual quando "troca" é verdadeiro ou o campo está vazio.
  const T = {
    'MX-001': [119.8, 99634, {h: '119,8 m', w: '99.634 toneladas', troca: true, avisoPeso: 'Valores do Godzilla atual (2019–2024).'}],
    'MX-002': [102, null, {aviso: 'Altura de 2021–2024. O peso adulto não é confirmado.'}],
    'MX-005': [158.8, 141056, {w: '141.056 toneladas', troca: true, avisoPeso: 'Referência da Monarch. Os créditos de Godzilla vs. Kong mostram 121.000 t.'}],
    'MX-019': [50, 20000], 'MX-020': [50, 20000, {aviso: 'Era Showa.'}], 'MX-021': [80, 50000], 'MX-022': [100, 60000],
    'MX-023': [100, null],
    'MX-024': [60, 500, {aviso: 'Livros da Toho citam 60 m e 500 t; outro livro estima 70 m.'}],
    'MX-025': [55, 25000], 'MX-026': [60, 30000, {w: '30.000 toneladas', troca: true}], 'MX-027': [100, 55000],
    'MX-028': [118.5, 92000, {aviso: 'Quarta forma.'}],
    'MX-029': [300, 100000, {aviso: 'Depois de 20.000 anos. Em 2030 tinha 50 m e 10.000 t.'}],
    'MX-031': [50.1, 20000, {h: '50,1 m', w: '20.000 toneladas', troca: true}],
    'MX-033': [60, 30000, {aviso: 'Era Showa.'}],
    'MX-034': [50, 15000, {outra: ['Envergadura', 120], aviso: 'Era Showa.'}],
    'MX-036': [50, 15000, {aviso: 'Varan de 1958.'}],
    'MX-037': [null, 20000, {outra: ['Envergadura', 250], aviso: 'Mothra adulta de 1961.'}],
    'MX-038': [45, 25000, {avisoPeso: 'As fontes citam de 20.500 a 25.000 t.'}],
    'MX-040': [null, 30000, {outra: ['Comprimento', 150]}],
    'MX-041': [100, 30000, {aviso: 'Versão de 1964. Envergadura de 150 m.'}],
    'MX-043': [25, 250, {aviso: 'Era Showa.'}],
    'MX-045': [30, 15000], 'MX-046': [25, 10000], 'MX-047': [50, 23000], 'MX-048': [50, 2800], 'MX-049': [45, 8000],
    'MX-050': [18, 3000, {aviso: 'Em outros filmes tem entre 13 m e 18 m.'}],
    'MX-051': [35, 8000], 'MX-052': [20, 15000],
    'MX-053': [58, 23000, {aviso: 'Outras fontes citam 53 m.'}],
    'MX-056': [20, 28000],
    'MX-057': [60, 48000, {aviso: 'Medidas da forma final. Ao longo do filme ele cresce.'}],
    'MX-058': [65, 25000], 'MX-059': [55, 40000],
    'MX-060': [50, 25000, {aviso: 'Medidas do tamanho gigante.'}],
    'MX-061': [50, 40000], 'MX-062': [50, 30000], 'MX-063': [60, 30000],
    'MX-064': [120, 200000, {aviso: 'Forma final (Plant Beast).'}],
    'MX-066': [150, 80000, {aviso: 'Envergadura de 175 m.'}],
    'MX-067': [null, 30000, {outra: ['Envergadura', 180], aviso: 'Forma adulta.'}],
    'MX-068': [120, 150000],
    'MX-069': [70, 16000, {outra: ['Envergadura', 120]}],
    'MX-070': [40, 15000],
    'MX-071': [120, 160000, {aviso: 'M.O.G.U.E.R.A. de 1994.'}],
    'MX-072': [120, 80000, {aviso: 'Forma Perfeita.'}],
    'MX-073': [50, 75000, {outra: ['Comprimento', 100]}],
    'MX-075': [null, 17700, {outra: ['Comprimento', 73]}],
    'MX-076': [60, 40000],
    'MX-077': [50, 12000, {outra: ['Envergadura', 80]}],
    'MX-078': [60, 36000],
    'MX-079': [120, 60000],
    'MX-081': [140, 100000, {h: '140 m', w: '100.000 toneladas', troca: true, aviso: 'Keizer Ghidorah. A forma anterior, Monster X, tem 120 m e 60.000 t.'}],
    'MX-082': [12, 60],
    'MX-083': [1.64, 0.42, {h: '1,64 m', w: '420 quilos', troca: true}],
    // Pacific Rim: Jaegers e kaijus (dados do material oficial do filme)
    'MX-100': [79, 1980], 'MX-101': [76, 1850], 'MX-102': [85, 2412], 'MX-103': [80, null],
    'MX-094': [63, 2690, {h: '63 m', w: '2.690 toneladas', troca: true}],
    'MX-095': [81, 2900, {h: '81 m', w: '2.900 toneladas', troca: true}],
    'MX-096': [181, 6750, {h: 'Cerca de 181 m (em pé)', w: '6.750 toneladas (estimado)', troca: true, aviso: 'Em pé tem 181 m; de quatro patas, 115 m.'}],
    // Gamera (versão clássica) e outros
    'MX-085': [60, 80, {aviso: 'Gamera da era Showa. O Gamera Heisei tem 80 m e 120 t.'}],
    'NO-004': [122, 600, {aviso: 'Godzilla do desenho de Hanna-Barbera.'}],
    'NO-007': [130, 90000, {aviso: 'Medidas do guia oficial de Super Godzilla; outro livro cita 150 m e 280.000 t.'}],
    'MX-167': [150, 70000, {outra: ['Envergadura', 175], aviso: 'Alguns livros da época citam 140 m.'}],
    'MX-168': [50, 25000, {outra: ['Envergadura', 93]}],
    'MX-169': [60, 50000, {outra: ['Envergadura', 80], aviso: 'Medidas da forma moderna. A versão do Cretáceo tem 40 m e 25.000 t.'}]
  };

  const scale = (window.mxScale ||= {});
  for (const [id, [altura, peso, o = {}]] of Object.entries(T)) {
    const e = {};
    if (altura) e.altura = altura;
    if (peso) e.peso = peso;
    if (o.outra) e.outra = o.outra;
    if (o.aviso) e.aviso = o.aviso;
    if (o.avisoPeso) e.avisoPeso = o.avisoPeso;
    scale[id] = e;
    const d = (typeof dossier !== 'undefined') ? (dossier[id] = dossier[id] || {}) : null;
    if (!d) continue;
    if (altura && (o.troca || !d.height)) d.height = o.h || window.mxAltura?.(`${altura} m`)?.texto;
    if (peso && (o.troca || !d.weight)) d.weight = o.w || window.mxPeso?.(`${peso} t`)?.texto;
  }

  // Classificação mostrada no topo da ficha, como aparece nos filmes (Monarch). [título, nome da espécie, papel]
  const MV = {
    'MX-001': ['Titã Alfa', 'Titanus Gojira', 'Protetor'], 'MX-002': ['Titã', 'Titanus Kong', 'Protetor'],
    'MX-003': ['Titã', 'Titanus Mosura', 'Protetora'], 'MX-004': ['Titã', 'Titanus Rodan', 'Destruidor'],
    'MX-005': ['Titã Alfa', 'Titanus Ghidorah', 'Destruidor'], 'MX-006': ['Titã', 'Titanus Cranium Reptant (Skull Devil)'],
    'MX-007': ['Titã', 'Titanus MUTO'], 'MX-008': ['Titã', 'Titanus Behemoth', 'Protetor'],
    'MX-009': ['Titã', 'Titanus Scylla', 'Destruidor'], 'MX-010': ['Titã', 'Titanus Tiamat', 'Destruidor'],
    'MX-011': ['Titã'], 'MX-012': ['Titã'], 'MX-013': ['Titã', 'Titanus Methuselah', 'Protetor'],
    'MX-015': ['Titã mecânico', null, 'Destruidor'],
    'MX-016': ['Criatura gigante'], 'MX-017': ['Criatura gigante'], 'MX-018': ['Criatura gigante']
  };
  const MECA = new Set(['MX-052', 'MX-060', 'MX-061', 'MX-066', 'MX-068', 'MX-071', 'MX-078', 'NO-110', 'NO-111', 'NO-112']);
  const CATEGORIA = {'MX-093': 'Categoria III', 'MX-094': 'Categoria IV', 'MX-095': 'Categoria IV', 'MX-096': 'Categoria V'};
  const MARK = {'MX-100': 'Mark-3', 'MX-101': 'Mark-5', 'MX-102': 'Mark-1', 'MX-103': 'Mark-4'};
  const noTab = (id, tab) => (typeof creatures === 'object' && creatures[tab] || []).some(c => c.id === id);
  // Devolve null para o que não é do arquivo fixo (Comunidade e Absolutos ficam sem classificação automática).
  window.mxClassificacao = id => {
    if (MV[id]) return {titulo: MV[id][0], especie: MV[id][1] || null, papel: MV[id][2] || null};
    if (noTab(id, 'armas')) return {titulo: 'Jaeger', especie: MARK[id] || null, papel: null};
    if (noTab(id, 'monarch')) return {titulo: 'Veículo da Monarch', especie: null, papel: null};
    if (noTab(id, 'circulo')) return {titulo: 'Kaiju', especie: null, papel: CATEGORIA[id] || null};
    if (['official', 'gamera', 'unofficial', 'monsterverse'].some(t => noTab(id, t))) return {titulo: MECA.has(id) ? 'Kaiju mecânico' : 'Kaiju', especie: null, papel: null};
    return null;
  };
})();
