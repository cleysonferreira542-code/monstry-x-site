const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link => link.addEventListener('click', () => nav.classList.remove('open')));

// Catálogo MonsterVerse: cada ficha representa um indivíduo ou grupo identificado.
// Formas temporárias, equipamentos e evoluções ficam em seções próprias.
const creatures = {
  official: [
    {
      id:'MX-001', name:'Godzilla', franchise:'MonsterVerse', type:'Marinho', year:'2014',
      description:'Titã ancestral da espécie Titanus Gojira. No MonsterVerse, Godzilla é uma única criatura acompanhada ao longo de diferentes acontecimentos, não uma coleção de versões independentes.',
      traits:['Titanus Gojira','Sopro atômico','Resistência extraordinária','Predador alfa'],
      overview:'Godzilla é um dos antigos Titãs que habitam a Terra. Sua atividade está ligada ao equilíbrio natural entre as grandes criaturas. Os registros cinematográficos acompanham o mesmo indivíduo desde 2014, com mudanças graduais de condição e aparência.',
      timeline:['2014 — desperta e enfrenta os MUTOs; esta é sua primeira aparição cinematográfica.','2019 — enfrenta King Ghidorah e entra no estado temporário Burning durante o confronto final.','2021 — enfrenta Kong e, depois, a ameaça artificial Mechagodzilla.','2024 — passa por uma evolução física e energética associada à energia absorvida na Terra Oca e ao confronto com Tiamat.'],
      appearances:['Godzilla (2014)','Godzilla: King of the Monsters (2019)','Godzilla vs. Kong (2021)','Godzilla x Kong: The New Empire (2024)'],
      forms:['Forma principal — o mesmo indivíduo, acompanhado de 2014 a 2021, com crescimento e ajustes físicos graduais.','Burning Godzilla — estado temporário de sobrecarga energética em 2019; não é uma evolução permanente.','Godzilla Evolved — evolução física e energética distinta apresentada em 2024.'],
      biology:'Réptil marinho colossal, de constituição robusta, placas dorsais e capacidade de armazenar e liberar energia atômica. A aparência muda ao longo da continuidade, sem que isso signifique a existência de indivíduos diferentes.',
      abilities:['Sopro atômico','Grande resistência','Força física colossal','Percepção de outros Titãs'],
      status:'Ativo nos registros mais recentes exibidos em 2024.',
      note:'Ficha restrita à continuidade MonsterVerse. A situação após os acontecimentos de 2024 deve ser atualizada quando houver novos dados oficiais.'
    },
    {
      id:'MX-002', name:'Kong', franchise:'MonsterVerse', type:'Terrestre', year:'2017',
      description:'Titã primata da espécie Apus Giganticus. A ficha acompanha o mesmo Kong desde sua juventude na Ilha da Caveira até sua vida na Terra Oca.',
      traits:['Apus Giganticus','Inteligência elevada','Força física','B.E.A.S.T. Glove'],
      overview:'Kong nasceu durante o conflito entre seus pais e os Skullcrawlers. Ainda jovem, tornou-se o principal protetor da Ilha da Caveira. Décadas depois, foi levado ao centro dos conflitos entre a superfície e a Terra Oca, onde encontrou outros membros de sua espécie.',
      timeline:['1973 — apresentado em Kong: Skull Island, ainda em crescimento e protegendo a Ilha da Caveira.','2021 — já adulto, é levado para a Terra Oca e enfrenta Godzilla; depois, une forças com ele contra Mechagodzilla.','2024 — explora a Terra Oca, encontra outros grandes símios, enfrenta Skar King e participa da batalha contra a ameaça à superfície.','2024 — recebe assistência de Trapper, incluindo uma prótese dentária e a B.E.A.S.T. Glove.','Próximo capítulo — Godzilla x Kong: Supernova está anunciado para 2027; a sinopse oficial informa que Kong será afetado por uma infecção ligada à ameaça cósmica.'],
      appearances:['Kong: Skull Island (1973 na cronologia)','Godzilla vs. Kong (2021)','Godzilla x Kong: The New Empire (2024)','Godzilla x Kong: Supernova (anunciado para 2027; ainda não lançado)'],
      forms:['Kong jovem — aparência vista em 1973, ainda em desenvolvimento.','Kong adulto — aparência vista em Godzilla vs. Kong.','Kong de 2024 — mesmo indivíduo, com mudanças de idade, cicatrizes e aparência; não é uma espécie ou personagem diferente.'],
      equipment:['B.E.A.S.T. Glove — equipamento mecânico usado no braço direito, fornecido por Trapper.','Dente de titânio — substituição feita após Kong danificar um dente.'],
      biology:'Grande primata bípede, musculoso e altamente inteligente. Seu corpo muda com o crescimento e com o passar dos anos. É capaz de improvisar, compreender situações complexas e estabelecer vínculos sociais.',
      abilities:['Força física excepcional','Agilidade para seu tamanho','Inteligência e improvisação','Grande resistência'],
      status:'Ativo ao final de The New Empire. Uma nova ameaça envolvendo Kong foi anunciada para Supernova, ainda sem desfecho conhecido.',
      note:'Não cadastrar a versão de 1973, a de 2021 e a de 2024 como indivíduos separados. A infecção de Supernova é informação de uma produção futura e deve permanecer marcada como anunciada.'
    },
    {
      id:'MX-003', name:'Mothra', franchise:'MonsterVerse', type:'Voador', year:'2019',
      description:'Titã alado conhecido por sua ligação com a natureza e por sua relação singular com Godzilla. Esta ficha trata exclusivamente da Mothra do MonsterVerse.',
      traits:['Titanus Mosura','Voo','Escamas luminosas','Ligação com Godzilla'],
      overview:'Mothra é apresentada como uma criatura antiga, associada a ciclos de renascimento. Sua presença é importante no equilíbrio entre os Titãs e no confronto contra King Ghidorah.',
      timeline:['2019 — desperta em uma instalação Monarch e passa por uma transformação até sua forma alada.','2019 — auxilia Godzilla no confronto contra King Ghidorah.','2024 — retorna durante os acontecimentos de The New Empire.'],
      appearances:['Godzilla: King of the Monsters (2019)','Godzilla x Kong: The New Empire (2024)'],
      forms:['Forma larval — estágio inicial observado antes da transformação.','Forma adulta — estágio alado.','Renascimento — característica ligada ao ciclo de vida; não tratar como uma segunda Mothra independente sem evidência.'],
      biology:'Titã insetoide de grandes asas, com padrões luminosos e ciclo de vida distinto. Sua biologia inclui uma fase larval e uma fase adulta.',
      abilities:['Voo','Escamas com efeitos energéticos','Grande mobilidade aérea'],
      status:'A última aparição cinematográfica conhecida no MonsterVerse é em 2024.',
      note:'As aparições e características aqui são apenas da continuidade MonsterVerse.'
    },
    {
      id:'MX-004', name:'Rodan', franchise:'MonsterVerse', type:'Voador', year:'2019',
      description:'Titã voador de origem vulcânica, conhecido por sua velocidade e pela energia destrutiva associada ao deslocamento aéreo.',
      traits:['Titanus Rodan','Voo supersônico','Origem vulcânica','Alta resistência'],
      overview:'Rodan permaneceu adormecido em um vulcão até ser despertado. Inicialmente segue a força dominante de King Ghidorah, mas sua posição muda após a derrota deste.',
      timeline:['2019 — desperta no vulcão da Ilha de Mara.','2019 — enfrenta forças aéreas e participa do conflito entre os Titãs.','2019 — reconhece Godzilla como alfa após a derrota de Ghidorah.'],
      appearances:['Godzilla: King of the Monsters (2019)'],
      forms:['Forma vulcânica — aparência apresentada após despertar; não há uma evolução separada confirmada.'],
      biology:'Titã aviário associado a ambientes vulcânicos, com corpo resistente ao calor e grandes asas.',
      abilities:['Voo em alta velocidade','Ondas de choque causadas pelo deslocamento','Resistência ao calor'],
      status:'Destino posterior não detalhado em filmes lançados.',
      note:'Não inventar aparições posteriores: referências, imagens ou menções não equivalem a uma nova participação na história.'
    },
    {
      id:'MX-005', name:'King Ghidorah', franchise:'MonsterVerse', type:'Voador', year:'2019',
      description:'Titã extraterrestre de três cabeças, conhecido como Monster Zero nos registros Monarch. É uma ameaça rival de Godzilla.',
      traits:['Titanus Ghidorah','Três cabeças','Origem extraterrestre','Regeneração'],
      overview:'Ghidorah é uma criatura de origem extraterrestre que permaneceu congelada na Antártida. Seu despertar provoca uma disputa global pelo domínio entre os Titãs.',
      timeline:['2019 — é libertado do gelo na Antártida.','2019 — desperta outros Titãs e confronta Godzilla.','2019 — é derrotado por Godzilla com a ajuda decisiva de Mothra.','2021 — uma cabeça remanescente é usada em um projeto humano que contribui para a criação de Mechagodzilla.'],
      appearances:['Godzilla: King of the Monsters (2019)','Godzilla vs. Kong (2021; presença indireta por meio de material biológico)'],
      forms:['Forma de três cabeças — configuração principal conhecida.','Não há forma evoluída independente confirmada no MonsterVerse.'],
      biology:'Organismo extraterrestre com três cabeças independentes, asas enormes e capacidade de produzir energia elétrica. Apresenta capacidade regenerativa.',
      abilities:['Descargas elétricas','Voo','Regeneração','Influência sobre outros Titãs'],
      status:'Derrotado em 2019; material biológico remanescente foi utilizado posteriormente.',
      note:'A utilização de uma cabeça remanescente em 2021 não significa que Ghidorah tenha retornado vivo.'
    },
    {
      id:'MX-006', name:'Skullcrawler', franchise:'MonsterVerse', type:'Terrestre', year:'2017',
      description:'Predador da Ilha da Caveira com corpo alongado, duas patas traseiras e comportamento extremamente agressivo. O indivíduo de maior porte é conhecido como Skull Devil.',
      traits:['Predador da Ilha da Caveira','Corpo alongado','Grande mobilidade','Comportamento territorial'],
      overview:'Os Skullcrawlers são predadores que habitam a Ilha da Caveira e fazem parte do ecossistema local. A atividade humana na ilha contribuiu para despertar indivíduos perigosos.',
      timeline:['1973 — os Skullcrawlers entram em conflito com Kong e a expedição Monarch.','1973 — o maior indivíduo, chamado Skull Devil, enfrenta Kong e é derrotado.','2021 — criaturas da mesma linhagem aparecem em material relacionado à Terra Oca e aos eventos posteriores.'],
      appearances:['Kong: Skull Island (2017)','Godzilla vs. Kong (2021; espécimes em contexto de pesquisa)'],
      forms:['Skullcrawler comum — categoria de indivíduos da espécie.','Skull Devil — nome associado ao grande indivíduo antagonista de Kong: Skull Island.'],
      biology:'Predador reptiliano com corpo alongado, cauda comprida e duas patas traseiras. É adaptado a ambientes hostis e possui comportamento agressivo.',
      abilities:['Locomoção rápida','Cauda musculosa','Caça predatória'],
      status:'Espécie presente nos registros da Ilha da Caveira e da Terra Oca.',
      note:'Skull Devil é um indivíduo específico, não o nome de toda a espécie.'
    },
    {
      id:'MX-007', name:'MUTO', franchise:'MonsterVerse', type:'Misto', year:'2014',
      description:'Designação Monarch para organismos terrestres não identificados. Os dois MUTOs de 2014 são indivíduos distintos, um macho e uma fêmea.',
      traits:['MUTO','Dimorfismo sexual','Sinal eletromagnético','Relação parasitária com Gojira'],
      overview:'Os MUTOs são organismos que se alimentam de radiação e procuram reproduzir-se. O casal de 2014 entra em conflito com Godzilla, que representa uma ameaça à sua reprodução.',
      timeline:['2014 — um MUTO macho emerge de uma instalação de mineração.','2014 — uma fêmea desperta e se reúne ao macho.','2014 — Godzilla enfrenta os dois indivíduos e impede a reprodução.','2019 — uma MUTO fêmea conhecida como Queen MUTO aparece nos registros dos Titãs despertados.'],
      appearances:['Godzilla (2014)','Godzilla: King of the Monsters (2019; Queen MUTO)'],
      forms:['MUTO macho — indivíduo alado de 2014.','MUTO fêmea — indivíduo maior de 2014.','Queen MUTO — outro indivíduo identificado posteriormente; não é a fêmea de 2014.'],
      biology:'Organismos artrópodes gigantes com adaptações para absorver radiação. Apresentam diferenças físicas entre machos e fêmeas.',
      abilities:['Absorção de radiação','Interferência eletromagnética','Adaptações para voo no macho'],
      status:'A espécie possui registros posteriores a 2014; o destino de cada indivíduo deve ser registrado separadamente.',
      note:'MUTO é uma designação de espécie/categoria. Não misturar o casal de 2014 com a Queen MUTO.'
    },
    {
      id:'MX-008', name:'Behemoth', franchise:'MonsterVerse', type:'Terrestre', year:'2019',
      description:'Titã quadrúpede de grande porte, com aparência que combina características de mamíferos robustos e presas alongadas.',
      traits:['Titã quadrúpede','Presas longas','Grande porte','Regeneração ambiental associada'],
      overview:'Behemoth é um dos Titãs despertados durante a crise de King Ghidorah. Após a queda de Ghidorah, aparece entre os Titãs que reconhecem a nova liderança de Godzilla.',
      timeline:['2019 — desperta durante a chamada de Ghidorah.','2019 — aparece entre os Titãs que se submetem à liderança de Godzilla.'],
      appearances:['Godzilla: King of the Monsters (2019)'],
      forms:['Nenhuma forma alternativa confirmada.'],
      biology:'Titã de corpo maciço, quatro membros, pelagem e grandes presas. Sua aparência sugere adaptação a ambientes terrestres.',
      abilities:['Força física','Grande resistência','Deslocamento terrestre'],
      status:'Destino posterior não detalhado em filmes lançados.',
      note:'Evitar atribuir habilidades específicas que não foram demonstradas ou confirmadas.'
    },
    {
      id:'MX-009', name:'Scylla', franchise:'MonsterVerse', type:'Marinho', year:'2019',
      description:'Titã de aparência semelhante a um artrópode, com múltiplos membros e corpo adaptado a ambientes aquáticos e terrestres.',
      traits:['Titanus Scylla','Múltiplos membros','Carapaça resistente','Adaptação aquática'],
      overview:'Scylla é um dos Titãs monitorados pela Monarch. Após despertar em 2019, volta a aparecer em 2024, quando entra em conflito com Godzilla.',
      timeline:['2019 — desperta durante a crise de Ghidorah.','2024 — volta a desafiar Godzilla e é derrotada.'],
      appearances:['Godzilla: King of the Monsters (2019)','Godzilla x Kong: The New Empire (2024)'],
      forms:['Nenhuma evolução permanente confirmada.'],
      biology:'Titã com carapaça e vários apêndices, capaz de se mover em ambientes aquáticos e terrestres.',
      abilities:['Múltiplos membros','Adaptação a ambientes aquáticos','Defesa por carapaça'],
      status:'Derrotada por Godzilla em 2024.',
      note:'Registrar o confronto de 2024 como acontecimento do mesmo indivíduo, não como uma nova Scylla.'
    },
    {
      id:'MX-010', name:'Tiamat', franchise:'MonsterVerse', type:'Marinho', year:'2021',
      description:'Titã serpentino associado ao oceano profundo. Sua energia e território têm papel importante na evolução de Godzilla em 2024.',
      traits:['Titã marinho','Corpo serpentino','Bioluminescência','Território subaquático'],
      overview:'Tiamat é um Titã aquático que habita uma região de grande concentração energética. Seu confronto com Godzilla altera o equilíbrio de poder entre os dois.',
      timeline:['2021 — aparece nos registros de Titãs monitorados pela Monarch.','2024 — enfrenta Godzilla em seu território.','2024 — Godzilla absorve a energia do ambiente após o confronto, em um processo ligado à sua evolução.'],
      appearances:['Godzilla x Kong: The New Empire (2024)'],
      forms:['Nenhuma forma alternativa confirmada.'],
      biology:'Titã de corpo alongado e serpentino, adaptado ao ambiente marinho, com estruturas bioluminescentes.',
      abilities:['Locomoção aquática','Enrolamento corporal','Emissão de luz/energia'],
      status:'Derrotada por Godzilla em 2024.',
      note:'A energia absorvida por Godzilla está ligada à evolução Evolved; isso não transforma Tiamat em uma forma de Godzilla.'
    },
    {
      id:'MX-011', name:'Skar King', franchise:'MonsterVerse', type:'Terrestre', year:'2024',
      description:'Líder tirânico de um grupo de grandes símios que vive na Terra Oca. É um indivíduo diferente de Kong.',
      traits:['Grande símio','Liderança autoritária','Inteligência estratégica','Controle de subordinados'],
      overview:'Skar King governa um grupo de grandes símios por meio de intimidação. Seu domínio e seus planos entram em conflito com Kong e com a segurança da superfície.',
      timeline:['2024 — é apresentado como antagonista central de The New Empire.','2024 — entra em confronto com Kong e Godzilla.','2024 — é derrotado durante a batalha final.'],
      appearances:['Godzilla x Kong: The New Empire (2024)'],
      forms:['Nenhuma evolução ou forma alternativa confirmada.'],
      biology:'Grande símio de porte e anatomia semelhantes aos de Kong, porém com diferenças físicas e características próprias.',
      abilities:['Força física','Agilidade','Estratégia e liderança'],
      status:'Derrotado em 2024.',
      note:'Não confundir Skar King com Kong: são indivíduos diferentes da linhagem dos grandes símios.'
    },
    {
      id:'MX-012', name:'Shimo', franchise:'MonsterVerse', type:'Terrestre', year:'2024',
      description:'Titã colossal associado ao gelo, mantido sob o controle de Skar King antes de ser libertado.',
      traits:['Titã de gelo','Grande porte','Resistência extrema','Rajada congelante'],
      overview:'Shimo é uma criatura antiga e extremamente poderosa. Em The New Empire, é mantida sob o controle de Skar King e forçada a participar de seu plano.',
      timeline:['2024 — é apresentada na Terra Oca como criatura submetida ao controle de Skar King.','2024 — enfrenta Godzilla e Kong durante o conflito.','2024 — é libertada do controle de Skar King.'],
      appearances:['Godzilla x Kong: The New Empire (2024)'],
      forms:['Nenhuma evolução permanente confirmada.'],
      biology:'Titã quadrúpede de grande porte, com características reptilianas e capacidade de produzir frio extremo.',
      abilities:['Emissão de energia congelante','Grande resistência','Força física colossal'],
      status:'Livre ao final de The New Empire.',
      note:'A libertação do controle de Skar King é um acontecimento narrativo, não uma transformação física.'
    },
    {
      id:'MX-013', name:'Methuselah', franchise:'MonsterVerse', type:'Terrestre', year:'2019',
      description:'Titã de aparência montanhosa, capaz de permanecer integrado à paisagem enquanto está adormecido.',
      traits:['Titã terrestre','Carapaça rochosa','Grande porte','Camuflagem ambiental'],
      overview:'Methuselah é um dos Titãs despertados durante a crise de King Ghidorah. Sua aparência faz com que seja confundido com uma formação geológica.',
      timeline:['2019 — desperta na região de Munique durante a crise global.','2019 — aparece entre os Titãs que reconhecem a liderança de Godzilla.'],
      appearances:['Godzilla: King of the Monsters (2019)'],
      forms:['Nenhuma forma alternativa confirmada.'],
      biology:'Titã de estrutura robusta, com aparência rochosa e elementos que lembram uma montanha viva.',
      abilities:['Força física','Resistência','Camuflagem por integração à paisagem'],
      status:'Destino posterior não detalhado em filmes lançados.',
      note:'A ficha usa apenas características sustentadas por sua apresentação visual e registros conhecidos.'
    },
    {
      id:'MX-014', name:'SpaceGodzilla', franchise:'MonsterVerse', type:'Cósmico', year:'A confirmar',
      description:'Possível ameaça cósmica associada ao material promocional de Godzilla x Kong: Supernova. O nome SpaceGodzilla é usado em reportagens sobre o trailer, mas a identificação ainda deve ser tratada com cautela até confirmação inequívoca pela produção.',
      traits:['Ameaça vinda do espaço','Cristais','Ligação com Supernova','Identidade em confirmação'],
      overview:'A sinopse oficial de Supernova descreve uma crise que vem de além das estrelas e menciona meteoros cristalinos. Reportagens sobre o trailer associam a criatura mostrada a SpaceGodzilla. Como o filme ainda não foi lançado, a ficha permanece provisória.',
      timeline:['2026 — material promocional de Supernova apresenta uma ameaça cósmica e meteoros cristalinos.','2027 — Godzilla x Kong: Supernova tem lançamento anunciado; os acontecimentos completos ainda não podem ser registrados.'],
      appearances:['Godzilla x Kong: Supernova (anunciado para 2027; participação futura/provisória)'],
      forms:['Nenhuma forma confirmada no MonsterVerse até o lançamento do filme.'],
      biology:'Dados biológicos ainda não confirmados oficialmente para a continuidade MonsterVerse.',
      abilities:['Não confirmar habilidades antes de material oficial suficiente.'],
      status:'Registro provisório — filme ainda não lançado.',
      note:'Não confundir a descrição oficial de ameaça cósmica com a confirmação definitiva do nome, origem ou poderes da criatura. Atualizar após divulgação oficial ou lançamento.'
    }
  ],
  community: []
};

const catalogGrid = document.getElementById('catalogGrid');
const catalogSearch = document.getElementById('catalogSearch');
const typeFilter = document.getElementById('typeFilter');
const catalogCount = document.getElementById('catalogCount');
const catalogContext = document.getElementById('catalogContext');
const catalogEmpty = document.getElementById('catalogEmpty');
const catalogNotice = document.getElementById('catalogNotice');
const modal = document.getElementById('detailModal');
let currentCatalog = 'official';

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function detailSection(title, content) {
  if (!content || (Array.isArray(content) && !content.length)) return '';
  const body = Array.isArray(content)
    ? `<ul>${content.map(entry => `<li>${escapeHTML(entry)}</li>`).join('')}</ul>`
    : `<p>${escapeHTML(content)}</p>`;
  return `<section class="detail-section"><h3>${escapeHTML(title)}</h3>${body}</section>`;
}
function renderCatalog() {
  const term = catalogSearch.value.trim().toLocaleLowerCase('pt-BR');
  const type = typeFilter.value;
  const filtered = creatures[currentCatalog].filter(item =>
    (item.name.toLocaleLowerCase('pt-BR').includes(term) || item.franchise.toLocaleLowerCase('pt-BR').includes(term) || item.description.toLocaleLowerCase('pt-BR').includes(term)) &&
    (type === 'all' || item.type === type)
  );
  catalogGrid.innerHTML = filtered.map((item, index) => `
    <article class="creature-card">
      <div class="creature-art art-${['one','two','three'][index % 3]}">
        <span>${escapeHTML(item.id)}</span><b>${escapeHTML(item.name.slice(0,1))}</b>
        <small class="art-type">${escapeHTML(item.type.toUpperCase())}</small>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${currentCatalog === 'official' ? 'MONSTERVERSE' : 'REGISTRO COMUNITÁRIO'}</span><span>${escapeHTML(item.id)}</span></div>
        <h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description.slice(0,132))}${item.description.length > 132 ? '…' : ''}</p>
        <div class="creature-tags"><span>${escapeHTML(item.type)}</span><span>${escapeHTML(item.year)}</span></div>
        <button class="text-link detail-open" type="button" data-creature="${escapeHTML(item.id)}">Consultar ficha completa <span>↗</span></button>
      </div>
    </article>`).join('');
  catalogCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro encontrado' : 'registros encontrados'}`;
  catalogContext.textContent = currentCatalog === 'official' ? 'ARQUIVO MONSTERVERSE' : 'ARQUIVO DA COMUNIDADE';
  catalogEmpty.hidden = filtered.length !== 0;
  catalogGrid.hidden = filtered.length === 0;
  catalogNotice.textContent = currentCatalog === 'official'
    ? 'Catálogo focado exclusivamente na continuidade MonsterVerse. Registros futuros e informações provisórias estão identificados na própria ficha.'
    : 'Ainda não há Kaijus comunitários publicados. O envio e a aprovação de contribuições serão implementados na etapa de usuários.';
  catalogGrid.querySelectorAll('[data-creature]').forEach(button => button.addEventListener('click', () => openCreature(button.dataset.creature)));
}
function openCreature(id) {
  const item = Object.values(creatures).flat().find(creature => creature.id === id);
  if (!item) return;
  document.getElementById('detailRecord').textContent = `REGISTRO ${item.id} • ${item.franchise.toUpperCase()}`;
  document.getElementById('detailName').textContent = item.name;
  document.getElementById('detailOrigin').textContent = `${item.type} • Primeira aparição: ${item.year}`;
  document.getElementById('detailDescription').textContent = item.overview || item.description;
  const sections = [
    detailSection('Linha do tempo', item.timeline),
    detailSection('Aparições', item.appearances),
    detailSection('Formas, estados e mudanças', item.forms),
    detailSection('Equipamentos', item.equipment),
    detailSection('Biologia e aparência', item.biology),
    detailSection('Habilidades registradas', item.abilities || item.traits),
    detailSection('Situação conhecida', item.status)
  ].join('');
  document.getElementById('detailExtra').innerHTML = sections;
  document.querySelector('.detail-disclaimer').textContent = item.note + ' MONSTRY X é um projeto independente e não é afiliado aos detentores das respectivas franquias.';
  modal.hidden = false;
  document.body.classList.add('modal-open');
  document.querySelector('.detail-close').focus();
}
function closeModal() {
  modal.hidden = true;
  document.body.classList.remove('modal-open');
}
document.querySelectorAll('[data-catalog]').forEach(button => {
  button.addEventListener('click', () => {
    currentCatalog = button.dataset.catalog;
    document.querySelectorAll('[data-catalog]').forEach(tab => {
      const selected = tab === button;
      tab.classList.toggle('selected', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
    catalogSearch.value = '';
    typeFilter.value = 'all';
    renderCatalog();
  });
});
catalogSearch.addEventListener('input', renderCatalog);
typeFilter.addEventListener('change', renderCatalog);
document.querySelectorAll('[data-close-modal]').forEach(element => element.addEventListener('click', closeModal));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
renderCatalog();
