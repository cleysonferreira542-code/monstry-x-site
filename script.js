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
      forms:['Forma principal (2014–2021) — é o mesmo indivíduo Titanus Gojira acompanhado ao longo dos filmes. Em 2014, apresenta uma constituição mais robusta, placas dorsais largas e coloração escura. Em 2019, após receber energia adicional, recupera-se e demonstra maior vigor; em 2021, mantém a aparência adulta já estabelecida. Essas diferenças representam mudanças graduais de condição e energia, não indivíduos ou espécies diferentes.','Burning Godzilla (2019) — estado temporário de sobrecarga energética alcançado no confronto final de Godzilla: King of the Monsters. A energia recebida de Mothra, somada à condição nuclear de Godzilla, provoca emissão intensa de energia térmica e pulsos que se propagam pelo ambiente. A aparência incandescente e as placas brilhantes indicam um estado extremo e passageiro; não deve ser tratado como uma transformação permanente nem como uma forma que Godzilla mantém depois da batalha.','Godzilla Evolved (2024) — evolução física apresentada em Godzilla x Kong: The New Empire, após Godzilla absorver energia associada à Tiamat e à região da Terra Oca. O corpo fica mais esguio e musculoso, as placas dorsais mudam de formato e a coloração rosada passa a acompanhar a emissão de energia. É uma alteração duradoura de sua condição física dentro da continuidade MonsterVerse, diferente do estado temporário Burning.'],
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
      forms:['Forma larval — estágio inicial do ciclo de vida, com corpo alongado e locomoção apoiada em vários membros. É a fase apresentada antes da metamorfose e não deve ser confundida com uma espécie separada.','Forma adulta — estágio alado, com quatro asas amplas e padrões coloridos. A estrutura corporal passa a privilegiar o voo, a mobilidade aérea e o uso das escamas em situações de defesa e combate.','Renascimento — a narrativa associa Mothra a um ciclo de retorno. O registro deve diferenciar esse conceito narrativo de uma ficha de outro indivíduo: sem confirmação de identidade independente, o renascimento permanece como característica do ciclo da personagem.'],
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
      forms:['Forma vulcânica — aparência de Rodan após despertar no vulcão. A superfície corporal lembra rocha vulcânica e sua presença está associada a calor extremo. O termo descreve a aparência e o ambiente de origem, não uma transformação com mudança de espécie.','Estado de submissão a Ghidorah — durante a crise de 2019, Rodan segue a autoridade que reconhece como dominante. Isso é uma condição comportamental e hierárquica, não uma forma física.','Reconhecimento de Godzilla como alfa — depois da derrota de Ghidorah, Rodan passa a integrar a hierarquia liderada por Godzilla. Também é uma mudança de comportamento, não uma evolução anatômica.'],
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
      forms:['Configuração de três cabeças — forma corporal principal de Monster Zero, com três cabeças ligadas a pescoços independentes. Cada cabeça demonstra reações próprias, mas todas integram o mesmo organismo e coordenam os ataques.','Regeneração — após sofrer danos, Ghidorah consegue reconstruir tecido e estruturas corporais. A regeneração é uma capacidade biológica observada, não uma forma alternativa.','Tempestade elétrica — em condições de grande liberação de energia, Ghidorah intensifica os fenômenos atmosféricos ao redor. O efeito é uma manifestação de seu poder energético, não uma transformação permanente.'],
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
      forms:['Skullcrawler — designação da espécie de predadores reptilianos da Ilha da Caveira. Os indivíduos variam de tamanho e não devem ser registrados como se todos tivessem as dimensões do maior exemplar.','Skull Devil — nome usado para o indivíduo excepcionalmente grande que enfrenta Kong em Kong: Skull Island. É um espécime da espécie, não uma subespécie oficialmente confirmada.','Variação de crescimento — a diferença de tamanho entre indivíduos é melhor registrada como variação individual e estágio de desenvolvimento, sem inventar categorias biológicas que os filmes não estabelecem.'],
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
      forms:['MUTO macho — indivíduo alado observado em 2014. Seu corpo mais leve e as estruturas das costas permitem voo e deslocamento aéreo, além de participação no ciclo reprodutivo da espécie.','MUTO fêmea — indivíduo maior observado em 2014, com corpo mais robusto e função reprodutiva central na história do casal. Não deve ser confundida com a Queen MUTO.','Queen MUTO — indivíduo distinto identificado em material posterior. O título “Queen” não significa que seja a mesma fêmea vista em 2014; o catálogo mantém os registros separados dentro da ficha geral da espécie.'],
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
      forms:['Forma de repouso camuflada — quando imóvel, a carapaça e o relevo rochoso podem fazê-lo parecer parte de uma montanha ou formação natural.','Forma desperta — ao se movimentar, revela a estrutura corporal quadrúpede, os membros e a cabeça. O contraste entre repouso e movimento explica a confusão geológica descrita nos registros.'],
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
      forms:['Configuração serpentina — corpo alongado adaptado ao deslocamento aquático. O comprimento total é mais representativo que uma medida de altura vertical.','Manifestação bioluminescente — estruturas luminosas aparecem como parte de sua aparência e podem ser percebidas em ambientes de baixa luminosidade. Não há confirmação de uma forma evoluída independente.'],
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
      forms:['Forma de grande símio — anatomia primata de pelagem avermelhada e corpo mais esguio que o de Kong. É a configuração conhecida do personagem no filme.','Estado de controle de Shimo — o uso do cristal e do chicote faz parte do método de coerção de Skar King; não representa transformação corporal nem poder biológico próprio.'],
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
      id:'MX-014', name:'SpaceGodzilla', franchise:'Toho — continuidade Heisei', type:'Cósmico', year:'1994',
      description:'Kaiju da continuidade Heisei da Toho, apresentado em Godzilla vs. SpaceGodzilla (1994). A ficha não mistura essa versão com o MonsterVerse.',
      traits:['Ameaça vinda do espaço','Cristais','Ligação com Supernova','Identidade em confirmação'],
      overview:'SpaceGodzilla é uma criatura da continuidade Heisei da Toho, apresentada em Godzilla vs. SpaceGodzilla (1994). A seção referente a Supernova permanece como conteúdo inacessível e não contém informações narrativas.',
      timeline:['1994 — estreia em Godzilla vs. SpaceGodzilla.','Supernova — conteúdo inacessível; nenhum acontecimento é exibido nesta ficha.'],
      appearances:['Godzilla vs. SpaceGodzilla (1994)'],
      forms:['Nenhuma forma confirmada no MonsterVerse até o lançamento do filme.'],
      biology:'Dados biológicos ainda não confirmados oficialmente para a continuidade MonsterVerse.',
      abilities:['Não confirmar habilidades antes de material oficial suficiente.'],
      status:'Registro clássico da continuidade Heisei. Conteúdo de Supernova inacessível.',
      note:'Não misturar SpaceGodzilla da continuidade Heisei com a continuidade MonsterVerse. Supernova permanece inacessível nesta ficha.'
    }
  ],
  community: [],
  absolutos: [],
  armas: [],
  circulo: [],
  gamera: [],
  monarch: [],
  hq: [],
  monsterverse: []
};


// Camada editorial expandida do arquivo. Medidas não publicadas com segurança ficam como não confirmadas.
const dossier = {
'MX-001': {height:'108,2 m (2014); 119,8 m (2019–2024)',weight:'90.000 t (2014); cerca de 99.634 t (2019–2024)',debut:'2014 — Godzilla',photo:'https://images2.minutemediacdn.com/image/upload/c_fill,w_1200,ar_4:3,f_auto,q_auto,g_auto/images/ImageExchange/mmsport/308/01hkdns1yjfxv79fp7zg.jpg',credit:'Imagem de Godzilla rugindo na chuva; fonte Bamsmackpow/Apple TV+ (créditos da imagem na página de origem)',photoNote:'Imagem ilustrativa do Godzilla do MonsterVerse.',
profile:'Godzilla é um antigo superpredador da espécie Titanus Gojira, adaptado à vida marinha e à absorção de energia natural. No MonsterVerse, não é um monstro que surge para atacar cidades por simples maldade: seus deslocamentos e confrontos estão ligados à disputa entre Titãs e à manutenção de uma ordem ecológica muito antiga. A Monarch acompanha o mesmo indivíduo ao longo de décadas, desde o incidente de 2014 até sua evolução apresentada em 2024.\n\nSua anatomia combina tronco extremamente robusto, cauda longa, membros capazes de sustentar enorme massa e placas dorsais que funcionam como estruturas associadas ao armazenamento e à condução de energia. O sopro atômico é sua manifestação energética mais conhecida. A altura registrada muda entre os filmes: em 2014 ele aparece com aproximadamente 108,2 metros; em 2019 passa a ser listado com cerca de 119,8 metros. Isso representa o crescimento e a atualização do mesmo indivíduo, não versões separadas.\n\nEm 2019, a exposição a uma enorme carga energética leva ao estado temporário Burning durante a batalha contra Ghidorah, com auxílio de Mothra. Em 2024, após absorver energia de fontes da Terra Oca e passar por mudanças fisiológicas, apresenta a evolução conhecida como Evolved. Essa evolução deve ser registrada separadamente de Burning: uma é uma mudança física duradoura observada na história; a outra é um estado temporário de sobrecarga.' ,
behavior:'Territorial e seletivo nos confrontos. Responde a ameaças que alteram o equilíbrio entre Titãs e pode ignorar humanos quando não os considera ameaça imediata. A leitura de “guardião” é uma interpretação da função ecológica mostrada nos filmes, não uma personalidade humana.'},
'MX-002': {height:'31,7 m em 1973; aproximadamente 102–103 m como adulto',weight:'158 t em 1973; peso adulto não confirmado oficialmente',debut:'2017 — Kong: Skull Island (história ambientada em 1973)',photo:'https://cdn.mos.cms.futurecdn.net/v2/t%3A0%2Cl%3A67%2Ccw%3A1066%2Cch%3A600%2Cq%3A80%2Cw%3A1066/3ANPD2AbCQfbnMczguQiA5.jpg',credit:'Imagem de Kong via CinemaBlend',photoNote:'Imagem ilustrativa de Kong; a aparência varia ao longo da cronologia.',
profile:'Kong é um grande símio da espécie Apus Giganticus e o indivíduo central da linhagem apresentada no MonsterVerse. Em 1973, ainda jovem, protege a Ilha da Caveira e seus habitantes contra predadores. A narrativa acompanha seu crescimento por décadas: a criatura vista em Kong: Skull Island e o Kong adulto de Godzilla vs. Kong são o mesmo indivíduo, não personagens diferentes.\n\nSua anatomia é mais próxima de um primata do que a dos demais Titãs: braços longos, mãos capazes de agarrar objetos, musculatura adaptada a escalada e combate, expressões faciais complexas e grande capacidade de aprendizado. Essa estrutura permite que use ferramentas, improvisa estratégias e reconheça padrões de comportamento. A inteligência é uma de suas maiores vantagens, pois transforma objetos do ambiente em instrumentos e permite que compreenda aliados e adversários.\n\nNa fase adulta, Kong passa a explorar a Terra Oca e encontra outros grandes símios. Em 2024, enfrenta Skar King e participa do conflito envolvendo Shimo. Também recebe equipamentos desenvolvidos por Trapper, incluindo o implante dentário de titânio e a B.E.A.S.T. Glove. Esses itens são equipamentos, não mutações ou novas formas biológicas. A infecção anunciada para Supernova permanece fora do conteúdo acessível da ficha e não será tratada como acontecimento já ocorrido.' ,
behavior:'Protetor de seu território e de indivíduos com quem cria vínculos. Demonstra curiosidade, memória, empatia e capacidade de planejamento. Pode agir de forma impulsiva quando ameaçado, mas também adapta sua estratégia durante os confrontos.'},
'MX-003': {height:'Envergadura aproximada de 244,8 m; altura corporal não é medida equivalente',weight:'Não confirmado oficialmente',debut:'2019 — Godzilla: King of the Monsters',photo:'https://media.assettype.com/gulfnews%2Fimport%2F2019%2F06%2F06%2FGodzilla-2019-film-Mothra-1559806854838_16b2bbbc6b7_medium.jpg?ar=40%3A21&auto=format%2Ccompress&enlarge=true&mode=crop&ogImage=true&overlay=false&overlay_position=bottom&overlay_width=100&w=1200',credit:'Imagem de filme via Wikizilla Gallery',photoNote:'Imagem de Mothra em sua forma alada no MonsterVerse.',
profile:'Mothra é uma Titã alada de biologia insetoide e ciclo de vida singular. Sua apresentação no MonsterVerse enfatiza uma ligação com os ciclos naturais e uma relação incomum com Godzilla. Diferentemente de criaturas que dependem apenas de massa e força, Mothra combina mobilidade aérea, precisão e recursos biológicos especializados.\n\nSeu ciclo inclui uma fase larval e uma fase adulta alada. A transformação não deve ser cadastrada como dois indivíduos: são estágios de desenvolvimento de uma mesma criatura dentro da representação apresentada. As asas possuem padrões visuais marcantes e propriedades luminosas; suas escamas podem interferir no ambiente e participar de sua estratégia defensiva.\n\nEm 2019, desperta em uma instalação monitorada pela Monarch e passa pelo processo que a leva à forma adulta. Durante a crise de Ghidorah, enfrenta o perigo ao lado de Godzilla e desempenha papel decisivo no confronto final. Em The New Empire, retorna à história e ajuda a reunir os Titãs contra a ameaça de Skar King. A envergadura divulgada em materiais de referência é uma medida de ponta a ponta das asas, não a altura do corpo em pé.' ,
behavior:'Apresentada como uma criatura protetora e altamente ligada ao equilíbrio natural. A associação com Godzilla é singular e não deve ser confundida com domesticação ou controle.'},
'MX-004': {height:'Altura oficial não estabelecida de forma consistente; envergadura divulgada: cerca de 265,5 m',weight:'Não confirmado oficialmente',debut:'2019 — Godzilla: King of the Monsters',photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/2/2e/KOTM_Rodan_concept_art3.png',credit:'Arte conceitual de Rodan via Wikizilla Gallery',photoNote:'Arte conceitual de Rodan emergindo do vulcão.',
profile:'Rodan é um Titã voador associado a ambientes vulcânicos. Seu corpo apresenta características de uma criatura aviária colossal, com asas de grande extensão, estrutura corporal resistente e capacidade de suportar condições térmicas extremas. Sua presença transforma o próprio voo em uma ameaça: o deslocamento de uma criatura desse porte pode gerar ondas de choque e devastação ao redor.\n\nO Titã permaneceu adormecido em uma região vulcânica até ser despertado durante a crise de 2019. Sua primeira reação foi seguir a força que se apresentava como dominante, King Ghidorah. Isso o coloca inicialmente em oposição a Godzilla e às forças humanas. A lealdade de Rodan, porém, não é necessariamente permanente: após a derrota de Ghidorah, reconhece a nova hierarquia entre os Titãs.\n\nAs medidas de Rodan precisam ser apresentadas com cuidado. A envergadura é a distância entre as pontas das asas quando abertas e não deve ser publicada como altura. Como os materiais públicos não oferecem uma ficha completa e uniforme de peso, o MONSTRY X registra esse campo como não confirmado em vez de atribuir números de estimativas de fãs.' ,
behavior:'Reativo, territorial e competitivo. Demonstra submissão à força que reconhece como dominante, mas não há evidência de vínculo afetivo ou obediência humana.'},
'MX-005': {height:'158,8 m',weight:'Registros divergem; cerca de 121.000–140.000 t em fontes de referência',debut:'2019 — Godzilla: King of the Monsters',photo:'https://www.syfy.com/sites/syfy/files/styles/scale_1280/public/2019/05/rev-1-gkm-fp-128r_high_res_jpeg.jpeg',credit:'Imagem promocional via SYFY',photoNote:'Imagem promocional de King Ghidorah no MonsterVerse.',
profile:'King Ghidorah, identificado pela Monarch como Monster Zero, é uma criatura extraterrestre de três cabeças. Sua origem não terrestre o diferencia dos Titãs que evoluíram no planeta. O corpo apresenta duas asas enormes, três pescoços independentes e uma cauda longa. Cada cabeça possui comportamento próprio, mas o organismo atua como uma única criatura coordenada.\n\nA capacidade de produzir e conduzir energia elétrica é uma das características centrais de Ghidorah. Seus ataques de gravidade são descargas energéticas concentradas, e a criatura também demonstra capacidade regenerativa. Ao emitir um chamado, consegue despertar e influenciar outros Titãs, desencadeando uma crise global.\n\nEm 2019, é libertado do gelo na Antártida e inicia uma disputa direta com Godzilla pelo domínio. O confronto culmina na batalha final, na qual Mothra ajuda a criar a oportunidade para Godzilla derrotá-lo. Em 2021, material biológico de uma cabeça remanescente é usado por humanos no desenvolvimento de Mechagodzilla. Isso não significa que Ghidorah tenha ressuscitado: a ficha separa o indivíduo derrotado dos restos biológicos utilizados posteriormente.\n\nAltura e peso são dados de referência e podem variar conforme a fonte consultada. O MONSTRY X deve exibir a divergência do peso em nota, sem fingir que há um único número universalmente confirmado.' ,
behavior:'Predatório e dominador. Busca impor sua presença sobre os demais Titãs e altera o comportamento de criaturas ao seu redor. As três cabeças exibem diferenças de reação, mas compartilham o mesmo organismo.'},
'MX-006': {height:'Varia por indivíduo; o Skull Devil é muito maior que os exemplares comuns',weight:'Não confirmado oficialmente',debut:'2017 — Kong: Skull Island',photo:'https://images.thedirect.com/media/photos/2skullcrawler.png',credit:'Ilustração de fã via DeviantArt; confirmar permissão antes de uso público',photoNote:'Arte de referência de fã, não imagem oficial do filme.',
profile:'Skullcrawlers são predadores da Ilha da Caveira reconhecidos pelo corpo alongado, cabeça de aparência óssea e locomoção apoiada principalmente nos membros posteriores e nos membros dianteiros alongados. A espécie apresenta grande variação de tamanho entre indivíduos. Por isso, não existe um único peso ou altura que represente todos os Skullcrawlers.\n\nSeu corpo é adaptado à caça: mandíbula ampla, língua comprida, cauda musculosa e grande capacidade de se mover em terrenos irregulares. O metabolismo e o comportamento predatório são apresentados como extremamente agressivos. A espécie ocupa um papel importante na cadeia ecológica da Ilha da Caveira e representa uma ameaça recorrente para Kong.\n\nO indivíduo de maior porte enfrentado por Kong em 1973 é conhecido como Skull Devil ou Big One. Ele não deve ser confundido com toda a espécie: é um exemplar específico, muito maior e mais perigoso que os demais vistos no filme. A ficha principal descreve a espécie e registra o Skull Devil como indivíduo notável.' ,
behavior:'Predadores agressivos, oportunistas e territoriais. Atacam presas de grande porte e podem perseguir alvos por longas distâncias.'},
'MX-007': {height:'Macho: cerca de 61 m; fêmea: cerca de 91 m (referências usuais)',weight:'Macho: cerca de 20.000 t; fêmea: cerca de 90.000 t (dados de referência, não uniformes)',debut:'2014 — Godzilla',photo:'https://storage.ko-fi.com/cdn/useruploads/display/6c96c555-9665-4a52-97c9-7ae748718cb0_teamventure1.png',credit:'Arte de fã via Ko-fi; obter autorização do criador antes de uso público',photoNote:'Imagem de referência dos estágios/indivíduos MUTO, não still oficial.',
profile:'MUTO é a designação usada pela Monarch para organismos parasitas identificados durante os eventos de 2014. O nome é associado à expressão Massive Unidentified Terrestrial Organism. A ficha do MONSTRY X trata o par de 2014 como um registro de espécie com dois indivíduos centrais: macho e fêmea. Eles não são a mesma criatura, mas pertencem ao mesmo ciclo reprodutivo.\n\nO macho é menor e apresenta asas que permitem deslocamento aéreo. A fêmea é muito mais robusta e possui maior capacidade de combate terrestre. Ambos têm membros articulados, carapaça escura e estruturas adaptadas à reprodução parasitária. O ciclo reprodutivo envolve a busca por um hospedeiro adequado e a produção de descendentes, o que torna a espécie uma ameaça ecológica de grande escala.\n\nOs MUTOs são capazes de interferir em sistemas elétricos e demonstram comportamento coordenado. O confronto com Godzilla em 2014 evidencia a relação predatória entre a espécie e os Gojira. A Monarch também registra outras variações e indivíduos relacionados, mas MUTO Prime é uma entidade específica de material complementar e não deve ser automaticamente confundida com a fêmea do filme.' ,
behavior:'Cooperativos durante a reprodução e altamente protetores do ninho. Caçam e se deslocam em função de objetivos biológicos, não por rivalidade pessoal.'},
'MX-008': {height:'Cerca de 107,9 m (referência)',weight:'Não confirmado oficialmente',debut:'2019 — Godzilla: King of the Monsters',photo:'https://livedoor.sp.blogimg.jp/hukuromusi1017/imgs/5/0/50a722f4.jpg',credit:'Arte/conceito reproduzido em blog de fãs; confirmar direitos antes de publicar',photoNote:'Imagem ilustrativa de Behemoth, com aparência de megafauna peluda.',
profile:'Behemoth é um Titã quadrúpede de aparência semelhante a uma combinação de megafauna pré-histórica e mamífero de grande porte. Seus traços visuais mais marcantes são a pelagem espessa, as presas longas e o corpo pesado. A aparência sugere adaptação a ambientes terrestres e capacidade de deslocar grande massa com estabilidade.\n\nEle é apresentado durante a crise de 2019, quando o chamado de Ghidorah desperta diversos Titãs ao redor do planeta. Após a derrota do falso rei, Behemoth aparece entre as criaturas que reconhecem a liderança de Godzilla. Seu comportamento em tela é menos agressivo que o de predadores como os Skullcrawlers; os registros o colocam como parte da reorganização da hierarquia dos Titãs.\n\nNão há uma descrição cinematográfica extensa de sua dieta, reprodução ou capacidades especiais. Por isso, a ficha separa o que é visualmente observável — porte, presas, pelagem e locomoção quadrúpede — de interpretações biológicas. A altura de referência é aproximada e o peso não deve ser preenchido com números sem documentação confiável.' ,
behavior:'Aparenta ser relativamente pacífico quando não provocado. Sua presença entre os Titãs que se submetem a Godzilla sugere comportamento social compatível com a hierarquia alfa.'},
'MX-009': {height:'Cerca de 103 m (referência)',weight:'Não confirmado oficialmente',debut:'2019 — Godzilla: King of the Monsters',photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/2/2e/GxKScylla.jpeg',credit:'Imagem de Scylla em cena do MonsterVerse, via Wikizilla; verificar condições de reutilização',photoNote:'Scylla aparece sozinha na imagem, em uma cena urbana.',
profile:'Scylla é um Titã de anatomia incomum, com múltiplos apêndices e estruturas externas que lembram uma carapaça. Sua silhueta combina características de um organismo marinho com um artrópode de grande porte. O nome remete a uma criatura associada ao perigo das águas, o que combina com seu papel como Titã monitorado pela Monarch.\n\nA criatura desperta durante a crise de Ghidorah em 2019 e retorna à narrativa em 2024. Nesse segundo momento, seu confronto com Godzilla mostra que a hierarquia entre os Titãs não impede disputas territoriais. Godzilla a derrota e reafirma sua posição dominante.\n\nA ficha deve evitar inventar detalhes de reprodução, dieta ou fisiologia interna que os filmes não explicam. O que pode ser descrito com segurança é sua estrutura corporal, seus apêndices, sua adaptação a ambientes variados e sua participação nos eventos registrados. A altura de aproximadamente 103 metros aparece em compilações de referência, mas o peso não possui confirmação consistente.' ,
behavior:'Territorial e capaz de desafiar outros Titãs. Seu comportamento sugere defesa de área e busca por recursos, mas os filmes não fornecem estudo completo de sua ecologia.'},
'MX-010': {height:'Comprimento aproximado de 258 m em algumas referências; altura não equivalente',weight:'Não confirmado oficialmente',debut:'2024 — Godzilla x Kong: The New Empire (menção/registro anterior em material complementar)',photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/b/b2/Tiamat24.png',credit:'Imagem individual de Tiamat, referência visual via Wikizilla; verificar autorização antes de republicar',photoNote:'Imagem individual de Tiamat, sem Godzilla na composição; representa uma manifestação visual da Titã.',
profile:'Tiamat é um Titã marinho de corpo serpentino, adaptado a regiões oceânicas profundas. Seu corpo comprido, suas estruturas dorsais e sua coloração luminosa produzem uma silhueta distinta dos demais Titãs. Em vez de depender de uma postura ereta, sua escala é melhor descrita pelo comprimento corporal, especialmente quando se compara com criaturas bípedes ou quadrúpedes.\n\nA criatura ocupa um território subaquático rico em energia. Em The New Empire, Godzilla invade esse território e enfrenta Tiamat. Após o confronto, a energia presente na região contribui para o processo que leva Godzilla à evolução Evolved. Isso não significa que Tiamat seja uma forma de Godzilla nem que a energia absorvida seja uma transformação de Tiamat.\n\nTiamat demonstra grande mobilidade na água, capacidade de envolver o adversário com o corpo e adaptação a ambientes de alta pressão. As referências de comprimento variam e não devem ser confundidas com altura. Não existe um peso oficial consistente divulgado para o público, então esse campo permanece não confirmado.' ,
behavior:'Defensora de seu território e agressiva diante de invasores. A batalha com Godzilla é apresentada como disputa territorial e energética.'},
'MX-011': {height:'Aproximadamente 97 m (estimativa de referência)',weight:'Não confirmado oficialmente',debut:'2024 — Godzilla x Kong: The New Empire',photo:'https://static.wikia.nocookie.net/villains/images/d/d0/SkarKingConcept.png/revision/latest?cb=20240608094223',credit:'Arte conceitual de fã via Villains Wiki; verificar direitos',photoNote:'Arte conceitual de Skar King; conferir a versão cinematográfica.',
profile:'Skar King é um grande símio da Terra Oca e antagonista central de The New Empire. Embora compartilhe características gerais com Kong, é outro indivíduo, com aparência, história e comportamento próprios. Seu corpo é mais esguio, com pelagem avermelhada e postura que favorece alcance e agilidade.\n\nEle governa um grupo de grandes símios por meio de intimidação e controle. Sua autoridade depende tanto de força física quanto da capacidade de manter os subordinados sob domínio. O cristal de controle associado a Shimo é parte essencial de seu poder político e militar: permite que force uma criatura muito mais poderosa a agir conforme sua vontade.\n\nSkar King utiliza um chicote feito a partir de material orgânico rígido e luta de maneira oportunista, explorando velocidade, alcance e apoio de seus seguidores. Seu confronto com Kong revela que sua maior ameaça não está apenas na força individual, mas no sistema de controle que construiu. Ao final do filme, seu domínio é encerrado.' ,
behavior:'Manipulador, autoritário e estrategista. Usa medo, punição e controle de recursos para governar. Não representa toda a espécie dos grandes símios.'},
'MX-012': {height:'Cerca de 162,5 m (estimativa de referência)',weight:'Não confirmado oficialmente',debut:'2024 — Godzilla x Kong: The New Empire',photo:'https://www.superherotoystore.com/cdn/shop/articles/SHIMO_5000x.progressive.jpg?v=1710936762',credit:'Imagem de produto/figura via SuperHeroToyStore; não é still do filme',photoNote:'Imagem promocional de Shimo; representação de produto.',
profile:'Shimo é uma Titã colossal de aparência reptiliana, associada ao gelo e a temperaturas extremamente baixas. Seu corpo quadrúpede é coberto por placas e escamas claras, com estruturas cristalinas ao longo do dorso. A criatura possui força física enorme e capacidade de emitir uma rajada congelante que altera drasticamente o ambiente ao redor.\n\nEm The New Empire, Shimo é mantida sob o controle de Skar King por meio de um cristal. A criatura não age livremente durante boa parte do conflito: é forçada a obedecer e usada como instrumento para ameaçar a superfície. A libertação do controle muda sua posição na batalha e permite que aja sem a coerção do tirano.\n\nSua capacidade criogênica é uma das habilidades mais relevantes do MonsterVerse. O efeito não deve ser descrito apenas como “sopro de gelo”: é uma emissão energética capaz de congelar grandes áreas e alterar as condições climáticas locais. A altura de cerca de 162,5 metros é um valor de referência divulgado em materiais e compilações; o peso não possui confirmação pública consistente.' ,
behavior:'Aparenta comportamento antigo e poderoso, mas não cruel. A submissão a Skar King é resultado de controle externo, não prova de lealdade voluntária.'},
'MX-013': {height:'Aproximadamente 98 m',weight:'Cerca de 170.000 t (valor de referência)',debut:'2019 — Godzilla: King of the Monsters',photo:'https://www.zbrushcentral.com/uploads/default/original/4X/9/2/9/929c5864524d4e698989b2b87851574c60a0e8ed.jpeg',credit:'Arte de conceito/estudo via ZBrushCentral; confirmar autorização',photoNote:'Arte de referência de Methuselah, não still oficial.',
profile:'Methuselah é um Titã quadrúpede cuja aparência pode ser confundida com uma montanha ou formação geológica. Sua carapaça rochosa e o relevo irregular do dorso permitem que permaneça visualmente integrado à paisagem enquanto está adormecido. A ideia de uma “montanha viva” é central à forma como o público e os habitantes locais percebem seu despertar.\n\nDurante a crise provocada por King Ghidorah em 2019, Methuselah desperta na região de Munique. O movimento da criatura revela que aquilo que parecia parte permanente do terreno era, na verdade, um organismo colossal. A carapaça apresenta rochas, vegetação e estruturas que reforçam a camuflagem ambiental. O corpo possui quatro membros fortes, cabeça com projeções ósseas e massa suficiente para deslocar grandes porções do terreno.\n\nMethuselah aparece entre os Titãs que respondem ao chamado de Ghidorah e, após a derrota deste, reconhece a liderança de Godzilla. Os filmes não oferecem uma descrição extensa de sua dieta, reprodução ou metabolismo. Por isso, a ficha separa características visíveis e dados de referência: altura de aproximadamente 98 metros e peso citado em torno de 170 mil toneladas, sujeito à confirmação da fonte primária.' ,
behavior:'A camuflagem e o estado de repouso são suas características mais marcantes. Durante a crise, segue a hierarquia dos Titãs e não é retratado como um antagonista individual.'},
'MX-014': {height:'120 m (versão de 1994)',weight:'80.000 t (versão de 1994)',debut:'1994 — Godzilla vs. SpaceGodzilla',photo:'https://cdn.kingstone.com.tw/prodassets/55562_619a5ade388a9280c682ea94e3cf9b.jpg?v=3cf9b',credit:'Ilustração de referência publicada em livro de arte; direitos pertencem aos respectivos titulares',photoNote:'Ilustração técnica de SpaceGodzilla; não é arte oficial do MONSTRY X.',
profile:'SpaceGodzilla pertence à continuidade cinematográfica da Toho e não deve ser misturado à cronologia MonsterVerse. Sua primeira aparição ocorre em Godzilla vs. SpaceGodzilla (1994). A origem apresentada está ligada a células contendo material genético de Godzilla que chegaram ao espaço e passaram por transformação após interação com fenômenos e formas de vida cósmicas. O resultado é uma criatura que mantém semelhanças com Godzilla, mas apresenta anatomia cristalina e capacidades energéticas próprias.\n\nSeu traço visual mais evidente são os grandes cristais que se projetam dos ombros e as formações cristalinas ao longo das costas e da cauda. Essas estruturas funcionam como condutores e acumuladores de energia. O chifre cristalino na testa e o feixe Corona são elementos marcantes de seu arsenal. SpaceGodzilla também demonstra inteligência elevada, capacidade de criar barreiras, telecinese e ataques de energia à distância.\n\nNo filme de 1994, SpaceGodzilla chega à Terra e entra em conflito com Godzilla. A ameaça exige a intervenção de M.O.G.U.E.R.A. e envolve Little Godzilla, que também fica em perigo. A ficha registra somente essa continuidade e esse filme como estreia.\n\nSUPER NOVA — CONTEÚDO INACESSÍVEL. Esta seção permanece bloqueada no catálogo: não exibe sinopse, revelações, identificação de criaturas ou acontecimentos. Nenhuma informação de Supernova será incorporada à ficha clássica de SpaceGodzilla.' ,
behavior:'Calculista e dominador. Usa energia e poderes mentais para controlar o campo de batalha e impor vantagem tática. A inteligência é apresentada como superior à de um animal puramente instintivo.'}
};


// Enciclopedia ampliada: textos editoriais separados por tema para leitura confortável.
const encyclopedia = {
'MX-001': {
 anatomy:'O corpo de Godzilla combina um tronco largo, musculatura densa, membros posteriores fortes e uma cauda que funciona como contrapeso durante a locomoção. As placas dorsais são estruturas ósseas de grande dimensão, alinhadas ao longo das costas e da cauda. A cabeça é relativamente pequena em comparação com o tronco, enquanto a mandíbula e os dentes são adaptados para combate e alimentação. A postura semiereta permite deslocar-se em terra e nadar em águas profundas. A altura divulgada para o mesmo indivíduo cresce de aproximadamente 108,2 m em 2014 para cerca de 119,8 m nos registros de 2019–2024. O peso de referência também muda de 90 mil para cerca de 99.634 toneladas. Esses números são estimativas de materiais de referência, não medições feitas diretamente em campo.',
 ecology:'Godzilla é associado ao oceano profundo e a regiões com elevada concentração de energia natural. Seu comportamento sugere longos períodos de repouso e deslocamentos entre áreas energéticas. No enredo, a presença de outros Titãs e alterações no equilíbrio ecológico influenciam quando ele emerge. A Monarch interpreta seus confrontos como respostas a ameaças que desafiam a hierarquia dos Titãs. Essa leitura não significa que a criatura aja como protetor consciente da humanidade: sua prioridade aparente é a própria ordem natural dos Titãs.',
 capabilities:'O sopro atômico é sua habilidade mais reconhecível, liberando energia concentrada pela boca. Também possui força física suficiente para enfrentar outros Titãs de grande porte, resistência a impactos extremos, capacidade de nadar em profundidade e percepção de sinais associados a outros organismos colossais. A condição Burning de 2019 é uma sobrecarga temporária; Evolved, em 2024, é uma alteração física posterior. As duas condições não devem ser confundidas.'
},
'MX-002': {
 anatomy:'Kong apresenta anatomia de grande primata: braços longos, mãos com polegares opositores, ombros móveis, pernas robustas e musculatura especialmente desenvolvida para agarrar, escalar, saltar e golpear. O rosto expressivo e a coordenação das mãos permitem manipular objetos com precisão. A escala corporal muda durante a vida: em 1973 era um jovem de aproximadamente 31,7 m; adulto, alcança cerca de 102–103 m em referências do MonsterVerse. O peso adulto não possui um valor oficial consistente nas fontes consultadas, portanto não será preenchido com estimativa de fã.',
 ecology:'A Ilha da Caveira foi seu território durante a juventude. Depois, Kong passa a explorar a Terra Oca, ambiente que abriga outros grandes símios e diversas espécies desconhecidas. Sua relação com Jia e com os habitantes da ilha demonstra capacidade de comunicação emocional e reconhecimento individual. Ao encontrar a comunidade de sua espécie, deixa de ser apenas um indivíduo isolado e passa a confrontar a história coletiva dos grandes símios.',
 capabilities:'Além de força e resistência, Kong usa ferramentas e adapta o ambiente a seu favor. O machado obtido em Godzilla vs. Kong, a B.E.A.S.T. Glove e a prótese dentária são equipamentos ou recursos externos, não poderes biológicos. Sua inteligência tática permite mudar de estratégia durante uma luta e aproveitar obstáculos, terreno e objetos. O equipamento deve aparecer em uma seção separada da anatomia.'
},
'MX-003': {
 anatomy:'Mothra possui corpo central compacto, seis membros e quatro asas amplas, com padrões simétricos e cores intensas. Sua aparência adulta é muito diferente da fase larval, mas ambas pertencem ao ciclo de vida da mesma criatura. A envergadura de aproximadamente 244,8 m citada em materiais de referência mede a distância entre as extremidades das asas abertas; não é a altura do corpo. O peso não foi confirmado de maneira consistente em material público, então permanece sem número.',
 ecology:'O ciclo de vida inclui uma fase larval e uma transformação para a forma alada. A relação de Mothra com ambientes naturais e com Godzilla é apresentada como excepcional. Sua presença na história também está associada a uma tradição humana que reconhece a criatura como entidade antiga. A narrativa sugere um ciclo de renascimento, mas a ficha não deve transformar cada renascimento em um personagem diferente sem evidência de que se trata de outro indivíduo.',
 capabilities:'Mothra combina voo, manobras aéreas rápidas, uso de escamas e capacidade de atuar em conjunto com Godzilla. Seu porte não é o maior entre os Titãs, mas a mobilidade e o papel que desempenha na batalha tornam sua contribuição importante. As capacidades exatas de suas escamas devem ser descritas de acordo com a cena ou material de referência, sem atribuir poderes ilimitados.'
},
'MX-004': {
 anatomy:'Rodan tem corpo aviário, peito robusto, pescoço relativamente curto, bico, garras e asas de enorme extensão. A superfície corporal apresenta aparência rochosa e vulcânica, coerente com o ambiente em que permaneceu adormecido. A envergadura divulgada em algumas referências é de aproximadamente 265,5 m; esse valor descreve as asas abertas, não a altura em pé. As fontes consultadas não oferecem um peso público uniforme e confiável para registrar como definitivo.',
 ecology:'A criatura estava adormecida em uma região vulcânica e desperta durante a crise de 2019. Seu vínculo com o vulcão e sua tolerância a calor extremo são características centrais de sua apresentação. Rodan demonstra comportamento competitivo e responde à hierarquia de poder entre os Titãs. Após a derrota de Ghidorah, reconhece Godzilla como alfa. Não há base suficiente para descrever dieta, reprodução ou longevidade com precisão.',
 capabilities:'O voo é sua principal vantagem. A velocidade e o deslocamento de suas asas podem gerar ventos e ondas de choque capazes de danificar estruturas. Também apresenta resistência térmica e força física elevada. Apesar disso, a ficha deve distinguir a capacidade de voo de uma invulnerabilidade: Rodan pode ser ferido e derrotado por adversários mais poderosos.'
},
'MX-005': {
 anatomy:'Ghidorah possui três cabeças em pescoços longos, duas asas gigantescas, duas pernas e duas caudas. Cada cabeça apresenta expressão e comportamento próprios, embora façam parte de um único organismo. A altura divulgada é de aproximadamente 158,8 m. O peso aparece de forma divergente em materiais diferentes, com referências que citam cerca de 121 mil toneladas e outras que chegam a 140 mil toneladas. O catálogo deve exibir a divergência em vez de escolher um número como certeza.',
 ecology:'A origem extraterrestre distingue Ghidorah dos Titãs terrestres. Seu despertar na Antártida desencadeia uma mudança global no comportamento das criaturas, pois seu chamado influencia outros Titãs. A disputa com Godzilla é apresentada como conflito por domínio. A capacidade de regeneração torna a criatura particularmente difícil de derrotar, mas a história mostra que essa capacidade não impede danos graves nem a derrota.',
 capabilities:'Ghidorah libera descargas elétricas conhecidas como gravidade ou raios gravitacionais, voa com suas asas e regenera partes do corpo. O chamado de alfa afeta outros Titãs e provoca sua mobilização. As três cabeças podem reagir de formas diferentes, mas coordenam ataques e observam o ambiente. O material biológico remanescente usado no projeto Mechagodzilla em 2021 não equivale ao retorno do próprio Ghidorah.'
},
'MX-006': {
 anatomy:'Skullcrawlers possuem corpo alongado, duas patas traseiras, membros anteriores reduzidos e uma cauda comprida que auxilia no equilíbrio e no ataque. A postura baixa favorece deslocamentos rápidos e mudanças bruscas de direção. O tamanho varia entre indivíduos; o chamado Skull Devil é um exemplar excepcionalmente grande e não representa necessariamente a medida média da espécie. Não há peso oficial único para todos os Skullcrawlers.',
 ecology:'A espécie está associada à Ilha da Caveira e a ambientes subterrâneos. Os animais ocupam posição de predadores perigosos no ecossistema local e entram em conflito com Kong. Sua presença ajuda a explicar por que a ilha é um ambiente tão hostil. A atividade humana e as perturbações do terreno podem expor indivíduos que estavam escondidos. A ficha diferencia a espécie dos indivíduos nomeados.',
 capabilities:'A principal vantagem dos Skullcrawlers é a combinação de mobilidade, mordida, cauda e comportamento de caça. A anatomia permite perseguir presas e atacar de ângulos inesperados. Eles não possuem a mesma robustez de Titãs como Godzilla ou Kong; sua ameaça depende também de agressividade, surpresa e contexto ambiental.'
},
'MX-007': {
 anatomy:'MUTO é uma designação para uma supersespécie de organismos gigantes. Os indivíduos de 2014 apresentam dimorfismo sexual: o macho é alado e menor, enquanto a fêmea é maior e possui corpo mais pesado. Materiais de referência apresentam valores aproximados diferentes: o macho é frequentemente situado na faixa de cerca de 60–85 m, e a fêmea perto de 90 m, dependendo da fonte e do indivíduo. O peso não tem confirmação pública consistente para cada espécime.',
 ecology:'Os MUTOs são associados à absorção de radiação e à reprodução parasitária. O casal de 2014 procura um hospedeiro e um ambiente adequados para completar seu ciclo reprodutivo. A atividade sísmica e a presença de material radioativo estão ligadas à descoberta dos organismos. A Queen MUTO registrada em 2019 é outro indivíduo; não deve ser confundida com a fêmea do casal de 2014.',
 capabilities:'A espécie apresenta adaptações eletromagnéticas capazes de interferir em sistemas elétricos e eletrônicos. O macho possui estruturas que permitem voo, enquanto a fêmea depende mais da força e da massa corporal. As diferenças sexuais são importantes para compreender a função de cada indivíduo no ciclo reprodutivo.'
},
'MX-008': {
 anatomy:'Behemoth é um Titã quadrúpede de aparência mamífera, com corpo volumoso, pelagem, presas longas e membros fortes. Sua silhueta lembra uma combinação de grandes mamíferos terrestres, mas não deve ser classificado como um animal comum. Não há um conjunto de altura e peso oficialmente confirmado de forma consistente nas fontes públicas consultadas; por isso, esses dados devem permanecer marcados como não confirmados até surgir documentação primária.',
 ecology:'Behemoth é registrado entre os Titãs que despertam durante a crise provocada por Ghidorah em 2019. Após o conflito, aparece entre as criaturas que reconhecem a liderança de Godzilla. Seu visual e sua associação com áreas florestais permitem discutir possíveis efeitos ecológicos de sua passagem, mas não existe informação cinematográfica suficiente para afirmar dieta, reprodução ou comportamento social detalhado.',
 capabilities:'A estrutura corporal sugere grande força de tração e resistência, com presas que podem servir para defesa e disputa. Sua locomoção é terrestre e quadrúpede. Não se deve atribuir poderes elementais ou capacidades especiais que não tenham sido mostradas ou descritas em material oficial.'
},
'MX-009': {
 anatomy:'Scylla é uma Titã de aparência artrópode, com múltiplos membros e estruturas corporais que lembram um grande crustáceo ou aracnídeo. O corpo é adaptado para locomoção em diferentes superfícies e apresenta apêndices capazes de auxiliar na captura e contenção de presas. A altura de cerca de 103 m aparece em compilações de referência, mas o peso não possui confirmação oficial consistente. O catálogo deve identificar esse número como estimativa de referência.',
 ecology:'Scylla integra os registros monitorados pela Monarch e desperta durante a crise de 2019. Em 2024, volta a entrar em conflito com Godzilla. Sua trajetória mostra que a submissão à hierarquia dos Titãs não significa obediência permanente: uma criatura pode voltar a desafiar o alfa quando seu comportamento ou seus interesses entram em conflito com a ordem estabelecida.',
 capabilities:'Os vários membros dão estabilidade e permitem movimentos laterais e escalada. Seus apêndices funcionam como instrumentos de ataque e defesa. A ficha deve evitar transformar a aparência de artrópode em afirmações não comprovadas sobre veneno, reprodução ou número exato de membros em todas as fases.'
},
'MX-010': {
 anatomy:'Tiamat é um Titã aquático de corpo serpentino e comprimento muito superior à altura vertical que teria em terra. Algumas referências apontam comprimento aproximado de 258 m, mas a medida depende da fonte e da postura do corpo. O peso não está confirmado de forma consistente. Por ser uma criatura alongada e adaptada à água, comprimento corporal é um dado mais útil do que altura em pé.',
 ecology:'Tiamat ocupa uma região oceânica profunda e energeticamente importante. Em The New Empire, Godzilla invade esse território e enfrenta a criatura. O confronto termina com a derrota de Tiamat e com Godzilla absorvendo energia da região, processo associado à sua evolução Evolved. A ficha deve deixar claro que a energia do território é um elemento do cenário e não uma habilidade que Tiamat transfere voluntariamente.',
 capabilities:'O corpo serpentino permite nadar, mudar de direção e envolver adversários. A adaptação ao ambiente aquático e a capacidade de lutar em águas profundas são vantagens centrais. A criatura também apresenta estruturas dorsais e aparência luminosa. O catálogo deve descrever o que é mostrado e evitar acrescentar poderes sem comprovação.'
},
'MX-011': {
 anatomy:'Skar King é um grande símio da Terra Oca, de corpo mais esguio que Kong, pelagem avermelhada e membros adaptados ao combate e à manipulação de ferramentas. Sua altura é frequentemente indicada em torno de 97 m em referências de fãs e materiais de comparação, mas deve ser identificada como valor de referência, não como dado oficial universal. Não há peso público confirmado. Sua anatomia é semelhante à de outros grandes símios, mas sua postura, cicatrizes e aparência são próprias.',
 ecology:'Skar King lidera um grupo de grandes símios na Terra Oca por meio de coerção. Seu poder não se baseia apenas na força física: ele controla recursos, intimida subordinados e utiliza Shimo como instrumento de domínio. O conflito com Kong revela uma estrutura social autoritária e a existência de uma comunidade de grandes símios que não deve ser confundida com toda a espécie.',
 capabilities:'Skar King utiliza um chicote e luta com agilidade, alcance e apoio de seus seguidores. O cristal associado a Shimo permite controlar a criatura, mas não é uma habilidade biológica de Skar King. A distinção entre capacidade própria, ferramenta e controle externo é essencial para uma ficha tecnicamente correta.'
},
'MX-012': {
 anatomy:'Shimo é uma Titã quadrúpede de aparência reptiliana, corpo extremamente robusto, placas e escamas claras e estruturas cristalinas ao longo do dorso. Sua escala é frequentemente estimada em cerca de 162,5 m de altura em referências de comparação, mas o peso não foi confirmado publicamente de forma consistente. A ficha registra a altura como valor de referência e não atribui um peso inventado.',
 ecology:'Shimo é apresentada como uma criatura muito antiga, ligada a condições de frio extremo. Em The New Empire, permanece sob controle de Skar King por meio de um cristal. A obediência forçada não representa sua personalidade natural: quando o controle é removido, sua atuação muda e ela deixa de ser uma ferramenta do tirano. A história sugere que sua presença teve consequências ambientais de grande escala, mas detalhes completos de sua origem e ciclo de vida não foram revelados.',
 capabilities:'Sua habilidade mais marcante é a emissão de uma rajada criogênica capaz de congelar alvos e alterar o ambiente ao redor. Também possui força física e resistência extraordinárias. A capacidade de congelamento deve ser descrita como poder energético mostrado no filme, sem especular sobre limites científicos que a obra não estabelece.'
},
'MX-013': {
 anatomy:'Methuselah é um Titã quadrúpede cuja carapaça rochosa faz o corpo parecer parte de uma montanha. O dorso irregular, as placas minerais e a vegetação que pode se acumular na superfície ajudam a explicar a camuflagem. A cabeça e os membros ficam parcialmente ocultos pela massa rochosa quando está em repouso. A altura de aproximadamente 98 m e o peso citado em torno de 170 mil toneladas são valores de referência que exigem confirmação em fonte primária; devem aparecer como estimativas, não como medições absolutas.',
 ecology:'Durante a crise de King Ghidorah em 2019, Methuselah desperta na região de Munique. Antes do movimento, sua aparência podia ser confundida com uma formação geológica. O despertar revela que a paisagem aparentemente imóvel é um organismo vivo. A criatura participa da mobilização dos Titãs e, após a derrota de Ghidorah, integra o grupo que reconhece a liderança de Godzilla.',
 capabilities:'Sua principal característica observável é a combinação de massa, resistência e camuflagem ambiental. O corpo rochoso sugere proteção física, enquanto os membros sustentam uma estrutura de enorme peso. Não há descrição pública suficiente para afirmar poderes minerais, controle de rochas ou regeneração acelerada; essas capacidades não serão inventadas.'
},
'MX-014': {
 anatomy:'SpaceGodzilla possui silhueta semelhante à de Godzilla, mas sua anatomia é marcada por grandes cristais nos ombros, formações cristalinas ao longo das costas e da cauda, chifre na testa e presas laterais. A altura registrada pela Toho Monsterpedia é de 120 m e o peso de 80 mil toneladas. As estruturas cristalinas não são simples ornamentos: a obra as apresenta como parte importante do sistema de absorção e concentração de energia.',
 ecology:'Sua origem está ligada a células contendo material genético de Godzilla que chegaram ao espaço e passaram por transformação após interação com formas de vida e fenômenos cósmicos. A criatura não pertence ao MonsterVerse: é parte da continuidade Heisei da Toho. Em Godzilla vs. SpaceGodzilla (1994), chega à Terra e enfrenta Godzilla, colocando Little Godzilla em perigo e exigindo a intervenção de M.O.G.U.E.R.A.',
 capabilities:'SpaceGodzilla utiliza o Corona Beam, telecinese, barreiras de energia e ataques com cristais. As estruturas dos ombros ajudam a concentrar energia e sustentam sua capacidade de combate à distância. Sua inteligência e estratégia fazem dele mais do que uma cópia física de Godzilla. SUPER NOVA — CONTEÚDO INACESSÍVEL: nenhuma informação narrativa desse título é exibida nesta ficha.'
}
};


// Notas editoriais específicas: separam dados exibidos, lacunas documentais e cautelas de continuidade.
const researchNotes = {
'MX-001':'Altura e peso variam conforme o filme e a ficha técnica consultada. A ficha acompanha um único Godzilla do MonsterVerse. Burning é um estado temporário de 2019; Evolved é a evolução física apresentada em 2024. Não misturar essas condições nem importar medidas de outras continuidades.',
'MX-002':'A medida de 1973 corresponde ao Kong jovem; a medida adulta é apresentada como referência. O peso adulto não está confirmado de forma consistente. Machado, B.E.A.S.T. Glove e dente de titânio são equipamentos ou recursos externos, não partes naturais do corpo.',
'MX-003':'A envergadura mede a distância entre as pontas das asas abertas e não equivale à altura. O ciclo larval e adulto pertence à mesma criatura. O peso não foi publicado de maneira suficientemente consistente para ser apresentado como dado definitivo.',
'MX-004':'A envergadura não deve ser confundida com altura. A aparência vulcânica e a resistência térmica são descritas a partir do que é mostrado. Peso, dieta e reprodução permanecem sem confirmação pública consistente.',
'MX-005':'A altura de 158,8 m é uma medida de referência do MonsterVerse. Fontes secundárias divergem quanto ao peso; por isso a ficha apresenta uma faixa e não um valor único. O material biológico usado no projeto Mechagodzilla não significa que Ghidorah tenha retornado.',
'MX-006':'“Skullcrawler” designa a espécie. “Skull Devil” é o nome associado ao grande indivíduo de Kong: Skull Island. Tamanhos e proporções variam entre indivíduos; não há um único peso que represente toda a espécie.',
'MX-007':'MUTO é uma designação de espécie/supersespécie, não o nome de um único animal. O macho e a fêmea de 2014 são indivíduos distintos; Queen MUTO também é outro registro. Medidas variam entre fontes e espécimes.',
'MX-008':'Behemoth é mostrado como um Titã quadrúpede de aparência mamífera. Altura divulgada em compilações deve ser tratada como referência, não como medição de campo. Peso e detalhes de metabolismo não foram confirmados de modo consistente.',
'MX-009':'Scylla é um indivíduo específico dentro dos registros de Titãs. A aparência aracnídea não comprova, por si só, veneno, reprodução ou fisiologia idêntica à de aranhas reais. Altura e peso devem ser tratados como dados de referência quando não houver ficha primária clara.',
'MX-010':'Tiamat tem corpo alongado e serpentino; comprimento corporal é mais útil que altura vertical. O peso não está confirmado de forma consistente. A ficha distingue a estreia cinematográfica de registros e menções complementares anteriores.',
'MX-011':'Skar King é um indivíduo, não uma forma de Kong. Altura em torno de 97 m aparece em referências secundárias e deve ser tratada como estimativa. O cristal que controla Shimo e o chicote são instrumentos externos, não poderes biológicos.',
'MX-012':'Shimo é apresentada em The New Empire. A altura citada é uma estimativa de referência e não há peso público uniforme. O controle exercido por Skar King é coerção externa; não representa comportamento voluntário ou uma transformação.',
'MX-013':'A aparência de montanha é camuflagem visual associada à carapaça rochosa. O despertar durante a crise de Ghidorah é o ponto narrativo central. Altura e peso publicados em fontes secundárias devem permanecer identificados como estimativas até confirmação primária.',
'MX-014':'Ficha limitada à continuidade Heisei da Toho: Godzilla vs. SpaceGodzilla (1994). Altura de 120 m e peso de 80.000 t são os dados da versão de 1994. Não misturar com o MonsterVerse. SUPER NOVA — CONTEÚDO INACESSÍVEL: sem sinopse, imagens reveladoras ou acontecimentos.'
};

const catalogGrid = document.getElementById('catalogGrid');
const catalogSearch = document.getElementById('catalogSearch');
const typeFilter = document.getElementById('typeFilter');
const powerFilter = document.getElementById('powerFilter');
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
  return `<section class="detail-section" data-sec="${escapeHTML(title)}"><h3>${escapeHTML(title)}</h3>${body}</section>`;
}
// Foto da ficha por cima; a arte de habitat aparece se não houver foto ou se o link da foto falhar.
function cardBackground(id) {
  const layers = [dossier[id]?.photo, window.mxArt?.(id)?.url].filter(Boolean);
  if (!layers.length) return '';
  return `background-image:linear-gradient(0deg,#080b10cc,transparent 65%),${layers.map(link => `url('${link}')`).join(',')};background-size:cover;background-position:center;`;
}
function habitatSection(id) {
  const art = window.mxArt?.(id);
  return art ? `<section class="detail-section habitat-art" data-sec="Habitat"><h3>Habitat</h3><img src="${art.url}" alt="${escapeHTML(art.title)}" width="1200" height="675"><p>${escapeHTML(art.title)}. Arte original do MONSTRY X, ilustrativa; não é imagem de filme.</p></section>` : '';
}

// Filtro por poder: fichas com "Tipo de poder" preenchido usam esse valor; as demais (a maioria dos oficiais)
// são classificadas pelos textos da própria ficha (habilidades, descrição, perfil, capacidades).
const MX_PADROES_PODER = {
  'Radiação atômica': /radia[cç]|at[oô]mic|nuclear|radioativ/,
  'Fogo e calor': /\bfogo|chama|calor|lava\b|magma|incandesc|[ií]gne|bola de fogo|\bigne/,
  'Gelo e frio': /\bgelo|congel|criog|\bfrio|g[eé]lid|\bneve/,
  'Eletricidade': /eletric|el[eé]tric|rel[aâ]mpago|trov[aã]o|descarga|\bchoque/,
  'Poder mental': /telepat|telecin|ps[ií]quic|\bmental|controle da mente|ilus[aã]o|hipno/,
  'Gravidade': /gravidade|gravitac|antigravid/,
  'Veneno e ácido': /veneno|venenos|[aá]cido|t[oó]xic|toxina|corros/,
  'Som e vibração': /\bsom\b|\bsons\b|s[oô]nic|sonor|ultrass|vibra[cç]|rugido|ondas? sonora|\bgrito/,
  'Sombra e escuridão': /sombra|escurid|trevas/,
  'Energia cósmica': /c[oó]smic|estelar|gal[aá]ctic|\bestrela/,
  'Natureza e plantas': /\bplanta|vegeta|florest|ra[ií]z|fotoss|esporo|\bfolha|\bflor\b|\bflores\b/,
  'Água': /[aá]gua|aqu[aá]tic|tsunami|maremoto|hidro|oce[aâ]n|\bmar\b/,
  'Terra e rocha': /terremoto|s[ií]smic|tremor|\brocha|rochos|\bpedra|\bareia|abalo/,
  'Vento e tempestade': /\bvento|tempestade|tornado|furac[aã]o|ciclone|atmosf[eé]ric|ventania|\bclima/,
  'Tecnologia e máquinas': /m[aá]quina|mec[aâ]nic|rob[oô]|ciborg|cibern|tecnolog|m[ií]ssil|\blaser|artificial|biomec/,
  'Regeneração': /regener|autocura|\bcura\b|recuper/,
  'Força bruta': /for[cç]a/
};
function mxTextoPoder(item) {
  const d = (typeof dossier !== 'undefined' && dossier[item.id]) || {};
  const e = (typeof encyclopedia !== 'undefined' && encyclopedia[item.id]) || {};
  return [item.poderComo, ...(item.abilities || []), item.description, item.overview, item.biology, d.profile, d.behavior, d.capabilities, e.capabilities, e.overview]
    .filter(Boolean).join(' ').toLocaleLowerCase('pt-BR');
}
function mxTemPoder(item, valor) {
  if (item.poder) return item.poder === valor;
  const texto = mxTextoPoder(item);
  if (valor === 'Outro') return !Object.values(MX_PADROES_PODER).some(re => re.test(texto));
  const re = MX_PADROES_PODER[valor];
  return !!re && re.test(texto);
}
function renderCatalog() {
  const term = catalogSearch.value.trim().toLocaleLowerCase('pt-BR');
  const type = typeFilter.value;
  const grupos = document.getElementById('mxGrupos');
  if (grupos) grupos.hidden = currentCatalog !== 'official';
  const filtered = creatures[currentCatalog].filter(item => !item.sai?.includes(currentCatalog) && !(window.mxOcultos?.has(item.id) && !window.mxEhEquipe?.())).filter(item =>
    (item.name.toLocaleLowerCase('pt-BR').includes(term) || (window.mxNomeBusca?.(item) || '').includes(term) || item.franchise.toLocaleLowerCase('pt-BR').includes(term) || item.description.toLocaleLowerCase('pt-BR').includes(term)) &&
    (type === 'all' || item.type === type) &&
    (!powerFilter || powerFilter.value === 'all' || mxTemPoder(item, powerFilter.value)) &&
    (currentCatalog !== 'official' || !window.mxGrupo || item.grupos?.includes(window.mxGrupo))
  );
  catalogGrid.innerHTML = filtered.map((item, index) => `
    <article class="creature-card">
      <div class="creature-art creature-${item.id} art-${['one','two','three'][index % 3]}" style="${cardBackground(item.id)}">
        <span>${escapeHTML(item.id)}</span><b>${dossier[item.id]?.photo ? '' : escapeHTML((window.mxNomeLocal?.(item) || item.name).slice(0,1))}</b>
        <small class="art-type">${escapeHTML(item.type.toUpperCase())}</small>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${currentCatalog === 'official' && item.rowId ? 'CRIAÇÃO DA COMUNIDADE' : {official: !item.grupos || item.grupos.includes('monsterverse') ? 'MONSTERVERSE' : item.grupos.includes('godzilla') ? 'VERSÃO DO GODZILLA' : 'TOHO', unofficial:'NÃO OFICIAL', community:'REGISTRO COMUNITÁRIO', absolutos:'ABSOLUTO', armas:'ARMA DOS HUMANOS', circulo:'CÍRCULO DE FOGO', gamera:'UNIVERSO GAMERA', monarch:'EQUIPAMENTO DA MONARCH', hq:'QUADRINHOS DE GODZILLA', monsterverse:'MONSTERVERSE'}[currentCatalog]}</span><span>${escapeHTML(item.id)}</span></div>
        <h3>${window.mxNomeCartao ? window.mxNomeCartao(item) : escapeHTML(item.name)}</h3><p>${escapeHTML(item.description.slice(0,132))}${item.description.length > 132 ? '…' : ''}</p>
        <div class="creature-tags"><span>${escapeHTML(item.type)}</span><span>${escapeHTML(item.year)}</span></div>
        <button class="text-link detail-open" type="button" data-creature="${escapeHTML(item.id)}">Consultar ficha completa <span>↗</span></button>
      </div>
    </article>`).join('');
  catalogCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro encontrado' : 'registros encontrados'}`;
  catalogContext.textContent = {official:'ARQUIVO OFICIAL', unofficial:'ARQUIVO NÃO OFICIAL', community:'ARQUIVO DA COMUNIDADE', absolutos:'ARQUIVO ABSOLUTOS', armas:'ARQUIVO ARMA DOS HUMANOS', circulo:'ARQUIVO CÍRCULO DE FOGO', gamera:'ARQUIVO GAMERA UNIVERSO', monarch:'ARQUIVO EQUIPAMENTOS DA MONARCH', hq:'ARQUIVO QUADRINHOS DE GODZILLA', monsterverse:'ARQUIVO MONSTERVERSE'}[currentCatalog];
  catalogEmpty.hidden = filtered.length !== 0;
  catalogGrid.hidden = filtered.length === 0;
  catalogNotice.textContent = currentCatalog === 'official'
    ? 'Kaijus de filmes e séries: MonsterVerse, Toho, versões do Godzilla e outras franquias. Use os botões para separar.'
    : currentCatalog === 'unofficial' ? 'Criaturas de jogos, desenhos e outros registros que não fazem parte do cânone dos filmes.'
    : currentCatalog === 'absolutos' ? 'Os kaijus Absolutos: criações oficiais do MONSTRY X.'
    : currentCatalog === 'gamera' ? 'Gamera e todo o universo dele: filmes, séries, quadrinhos e jogos.'
    : currentCatalog === 'monarch' ? 'Equipamentos, veículos e aparelhos da Monarch, dos filmes e dos quadrinhos.'
    : currentCatalog === 'hq' ? 'Só criaturas que são dos quadrinhos Godzilla: Rulers of Earth (IDW). Quadrinhos da Marvel não entram.'
    : currentCatalog === 'monsterverse' ? 'Só os Titãs e criaturas do MonsterVerse (filmes e séries). Versões do Godzilla de outros universos não entram.'
    : currentCatalog === 'circulo' ? 'Os kaijus de Círculo de Fogo (Pacific Rim), separados dos kaijus oficiais.'
    : currentCatalog === 'armas' ? 'Mechas e máquinas gigantes criados pelos humanos para enfrentar kaijus, como os Jaegers de Pacific Rim.'
    : creatures.community.length ? 'Registros enviados pela comunidade e aprovados pela equipe. Não são oficiais.' : 'Ainda não há Kaijus comunitários publicados. Envie um na Central de usuários.';
  catalogGrid.querySelectorAll('[data-creature]').forEach(button => button.addEventListener('click', () => openCreature(button.dataset.creature)));
}
function openCreature(id) {
  const item = Object.values(creatures).flat().find(creature => creature.id === id);
  if (!item) return;
  document.getElementById('detailRecord').textContent = `REGISTRO ${item.id} • ${item.franchise.toUpperCase()}`;
  document.getElementById('detailName').textContent = item.name;
  if (window.mxNomeFicha) window.mxNomeFicha(item);
  const extra = dossier[item.id] || {};
  document.getElementById('detailOrigin').textContent = `${item.type} • Estreia: ${extra.debut || item.year}`;
  document.getElementById('detailDescription').textContent = extra.profile || item.overview || item.description;
  const facts = document.getElementById('detailFacts');
  facts.innerHTML = [ ['ALTURA', extra.height, 'altura'], ['PESO', extra.weight, 'peso'], ['PRIMEIRA APARIÇÃO', extra.debut, 'estreia'] ].filter(pair => pair[1]).map(pair => `<span data-fato="${pair[2]}"><b>${escapeHTML(pair[0])}</b><br>${escapeHTML(pair[1])}</span>`).join('');
  const sections = [
    extra.photo ? `<section class="detail-section image-credit"><img src="${escapeHTML(extra.photo)}" alt="${escapeHTML(item.name)}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.textContent='Imagem indisponível neste momento. O endereço externo pode ter sido removido ou bloquear carregamento.'"><p>${escapeHTML(extra.photoNote || '')} ${escapeHTML(extra.credit || '')}${extra.creditUrl ? ` <a href="${escapeHTML(extra.creditUrl)}" target="_blank" rel="noopener">Ver autor e licença</a>` : ''}</p></section>` : '',
    habitatSection(item.id),
    detailSection('Anatomia e características físicas', encyclopedia[item.id]?.anatomy),
    detailSection('Biologia, habitat e ecologia', encyclopedia[item.id]?.ecology),
    detailSection('Capacidades e habilidades em detalhe', encyclopedia[item.id]?.capabilities),
    detailSection('Comportamento e ecologia', extra.behavior),
    detailSection('Linha do tempo', item.timeline),
    detailSection('Aparições', item.appearances),
    detailSection('Formas, estados e mudanças', item.forms),
    detailSection('Equipamentos', item.equipment),
    detailSection('Biologia e aparência', item.biology),
    ...(item.poder ? [['Tipo de poder', item.poder], ['Como o poder funciona', item.poderComo]] : []).map(([title, content]) => detailSection(title, content)),
    ...(item.extraSections || []).map(([title, content]) => detailSection(title, content)),
    detailSection('Habilidades registradas', item.abilities || item.traits),
    detailSection('Situação conhecida', item.status),
    detailSection('Notas de pesquisa e precisão dos dados', researchNotes[item.id] || 'Os dados desta ficha são referências editoriais e devem ser revistos quando houver documentação primária mais completa. Medidas não confirmadas permanecem identificadas como estimativas ou dados indisponíveis.')
  ].join('');
  document.getElementById('detailExtra').innerHTML = sections;
  document.querySelector('.detail-disclaimer').textContent = (item.note || '') + ' MONSTRY X é um projeto independente e não é afiliado aos detentores das respectivas franquias. Imagens de terceiros são exibidas apenas como referências; confirme licenças e permissões antes de manter o site público.';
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
    typeFilter.value = 'all'; if (powerFilter) powerFilter.value = 'all';
    renderCatalog();
  });
});
catalogSearch.addEventListener('input', renderCatalog);
typeFilter.addEventListener('change', renderCatalog);
powerFilter?.addEventListener('change', renderCatalog);
document.querySelectorAll('[data-close-modal]').forEach(element => element.addEventListener('click', closeModal));
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
renderCatalog();
