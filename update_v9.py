from pathlib import Path
p=Path('/mnt/data/v8check/monstry_x_site')
html=(p/'index.html').read_text()
html=html.replace('MONSTRY X — arquivo comunitário de criaturas gigantes, mods e downloads.','MONSTRY X — arquivo comunitário de criaturas gigantes e projetos da comunidade.')
html=html.replace('      <a href="#downloads" class="nav-link">Downloads</a>\n','')
html=html.replace('          <a class="button button-ghost" href="#downloads">Ver downloads</a>\n','          <a class="button button-ghost" href="#mods">Explorar mods</a>\n')
html=html.replace('Descubra projetos, veja requisitos e compatibilidade. A instalação real será habilitada quando o aplicativo MONSTRY X tiver suporte a mods.','Descubra projetos da comunidade, consulte descrições, autores, versões e compatibilidade. As páginas de mods funcionarão como biblioteca informativa e espaço de divulgação.')
start=html.find('    <section class="download-section" id="downloads">')
if start!=-1:
    end=html.find('    </section>', start)+len('    </section>\n')
    html=html[:start]+html[end:]
html=html.replace('05 / IDENTIFICAÇÃO','04 / IDENTIFICAÇÃO')
(p/'index.html').write_text(html)

js=(p/'script.js').read_text()
js=js.replace("photo:'https://p2.trrsf.com/image/fget/cf/1200/1600/middle/images.terra.com/2019/05/29/29024636917372.jpg'", "photo:'https://images2.minutemediacdn.com/image/upload/c_fill,w_1200,ar_4:3,f_auto,q_auto,g_auto/images/ImageExchange/mmsport/308/01hkdns1yjfxv79fp7zg.jpg'")
js=js.replace("credit:'Imagem de divulgação/filme via Terra'", "credit:'Imagem de Godzilla rugindo na chuva; fonte Bamsmackpow/Apple TV+ (créditos da imagem na página de origem)'")
js=js.replace("photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/2/2e/GxKScylla.jpeg'", "photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/2/2e/GxKScylla.jpeg'")
js=js.replace("photo:'https://www.scified.com/u/dope-pope-tiamat-3.jpg'", "photo:'https://wikizilla-images.s3.us-east-va.perf.cloud.ovh.us/b/b2/Tiamat24.png'")
js=js.replace("credit:'Arte conceitual de Tiamat por Dopepope, via Scified; verificar autorização antes de republicar'", "credit:'Imagem individual de Tiamat, referência visual via Wikizilla; verificar autorização antes de republicar'")
js=js.replace("photoNote:'Arte conceitual individual de Tiamat; não mostra o confronto com Godzilla.'", "photoNote:'Imagem individual de Tiamat, sem Godzilla na composição; representa uma manifestação visual da Titã.'")
(p/'script.js').write_text(js)

css=(p/'styles.css').read_text()
css += "\n/* MONSTRY X v9 — capas solicitadas: Godzilla frontal; Scylla e Tiamat individuais. */\n"
css += ".creature-MX-001{background-position:center 24%!important;background-size:cover!important}\n"
css += ".creature-MX-009{background-position:center 48%!important;background-size:contain!important;background-repeat:no-repeat!important;background-color:#080b10!important}\n"
css += ".creature-MX-010{background-position:center 48%!important;background-size:contain!important;background-repeat:no-repeat!important;background-color:#080b10!important}\n"
css += "\n/* A seção de downloads foi removida do site. */\n"
(p/'styles.css').write_text(css)

readme='''MONSTRY X — atualização v9\n\nEsta versão mantém o projeto como site, sem seção de downloads de aplicativos.\n\nArquivos do site:\n- index.html: navegação, apresentação, catálogo, mods e usuários.\n- script.js: fichas, conteúdo e imagens das capas.\n- styles.css: layout, cores e enquadramento das capas.\n\nMudanças v9:\n- Removida a seção Downloads e os links para aplicativos PC/Android.\n- Navegação e botão principal ajustados para o site.\n- Texto da biblioteca de mods atualizado para não depender de aplicativo.\n- Godzilla: capa trocada por imagem em pose de rugido frontal.\n- Scylla: mantida imagem individual da Titã, sem Godzilla.\n- Tiamat: imagem trocada por referência individual, sem cena de confronto com Godzilla.\n\nObservação: as imagens são carregadas de endereços externos. A disponibilidade pode variar e as condições de reutilização devem ser verificadas antes de publicação pública.\n'''
(p/'README.txt').write_text(readme)
