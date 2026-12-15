// MONSTRY X — botão "Ver no filme": leva ao YouTube. Os vídeos não são copiados para o site.
(() => {
  const yt = id => `https://www.youtube.com/watch?v=${id}`;
  // Trailers com "Warner Bros. UK" no título.
  const TRAILERS = {
    'Godzilla: King of the Monsters (2019)': yt('rUwGwwffu30'),
    'Godzilla x Kong: The New Empire (2024)': yt('c0AkaHWg2OI'),
    'Godzilla x Kong: O Novo Império (2024)': yt('c0AkaHWg2OI'),
    'Kong: Skull Island (2017)': yt('E591L_sxw-k'),
    'Kong: Skull Island (1973 na cronologia)': yt('E591L_sxw-k'),
    'Kong: A Ilha da Caveira (2017)': yt('E591L_sxw-k'),
  };
  // Nome que o YouTube acha melhor quando o da ficha está em português ou é um período.
  const BUSCA = {
    'Filmes de Godzilla Contra-Ataca (1955) até O Terror de Mechagodzilla (1975)': 'Godzilla Showa era 1955 1975',
    'O Retorno de Godzilla (1984) e Godzilla vs. Biollante (1989)': 'The Return of Godzilla 1984',
    'Filmes de 1991 a 1994': 'Godzilla vs King Ghidorah 1991', 'Filmes de 1993 a 1995': 'Godzilla vs Destoroyah 1995',
    'Godzilla 2000 (1999) até Godzilla: Tokyo S.O.S. (2003)': 'Godzilla 2000 Millennium 1999',
    'Godzilla, Mothra e King Ghidorah: Ataque Total (2001)': 'Godzilla Mothra and King Ghidorah Giant Monsters All-Out Attack 2001',
    'Trilogia anime (2017–2018)': 'Godzilla Planet of the Monsters 2017', 'Godzilla Contra-Ataca (1955)': 'Godzilla Raids Again 1955',
    'Os Bárbaros Invadem a Terra (1957)': 'The Mysterians 1957', 'Ghidorah, o Monstro Tricéfalo (1964)': 'Ghidorah the Three Headed Monster 1964',
    'Frankenstein Conquista o Mundo (1965)': 'Frankenstein Conquers the World 1965', 'A Guerra dos Gargântuas (1966)': 'War of the Gargantuas 1966',
    'Ebirah, Terror do Abismo (1966)': 'Ebirah Horror of the Deep 1966', 'O Filho de Godzilla (1967)': 'Son of Godzilla 1967',
    'A Fuga de King Kong (1967)': 'King Kong Escapes 1967', 'Yog, o Monstro do Espaço (1970)': 'Space Amoeba Yog 1970',
    'O Terror de Mechagodzilla (1975)': 'Terror of Mechagodzilla 1975', 'Godzilla Contra Mechagodzilla (2002)': 'Godzilla Against Mechagodzilla 2002',
    'O Renascimento de Mothra (1996)': 'Rebirth of Mothra 1996', 'O Renascimento de Mothra II (1997)': 'Rebirth of Mothra II 1997',
    'Godzilla (série animada, 1978)': 'Godzilla Hanna-Barbera 1978', 'Godzilla: A Série (desenho, 1998)': 'Godzilla The Series 1998',
    'Godzilla: Unleashed (jogo, 2007)': 'Godzilla Unleashed game 2007', 'Super Godzilla (jogo, 1993)': 'Super Godzilla SNES game',
  };
  const achar = id => typeof creatures === 'object' ? [...creatures.official, ...creatures.unofficial].find(c => c.id === id) : null;
  function filme(id) {
    const item = achar(id), obra = item?.appearances?.[0];
    if (!obra || item.rowId) return null; // criações da comunidade não têm filme
    if (TRAILERS[obra]) return {url: TRAILERS[obra], trailer: true, obra};
    return {url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${BUSCA[obra] || obra} trailer`)}`, trailer: false, obra};
  }
  window.mxFilme = filme;

  const nome = document.getElementById('detailName');
  if (nome) new MutationObserver(() => {
    document.getElementById('filmButton')?.remove();
    const found = filme(document.getElementById('detailRecord').textContent.match(/REGISTRO\s+(\S+)/)?.[1]);
    if (!found) return;
    const link = document.createElement('a'); link.id = 'filmButton'; link.className = 'chip film-button';
    link.href = found.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
    link.textContent = found.trailer ? '🎬 Ver no filme (trailer)' : '🎬 Procurar o filme no YouTube';
    link.title = found.obra;
    const roar = document.getElementById('roarButton');
    if (roar) roar.after(link); else document.getElementById('detailOrigin').after(link);
  }).observe(nome, {childList: true});
})();
