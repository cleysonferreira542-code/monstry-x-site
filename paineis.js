// MONSTRY X — painéis de comparação de tamanho e peso nas fichas.
// Os números vêm das próprias fichas; para corrigir um valor, mude aqui também.
(() => {
  // altura em metros; "outra" = envergadura ou comprimento (não dá para comparar como altura); peso em toneladas.
  const data = {
    'MX-001': {altura: 119.8, peso: 99634}, 'MX-002': {altura: 102, peso: 158, avisoPeso: 'Peso do Kong jovem, em 1973.'},
    'MX-003': {outra: ['Envergadura', 244.8]}, 'MX-004': {outra: ['Envergadura', 265.5]},
    'MX-005': {altura: 158.8, peso: 121000, avisoPeso: 'As fontes divergem: de 121.000 a 140.000 t.'},
    'MX-007': {altura: 91, peso: 90000, aviso: 'MUTO fêmea. O macho tem cerca de 61 m.'},
    'MX-008': {altura: 107.9}, 'MX-009': {altura: 103}, 'MX-010': {outra: ['Comprimento', 258]},
    'MX-011': {altura: 97}, 'MX-012': {altura: 162.5, aviso: 'Altura estimada.'},
    'MX-013': {altura: 98, peso: 170000}, 'MX-014': {altura: 120, peso: 80000, aviso: 'Versão de 1994, de outra continuidade.'}
  };
  window.mxScale = Object.assign(data, window.mxScale);
  const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text) node.textContent = text; return node; };
  const qtd = (value, nome) => `${number(value)}${value >= 1e9 ? ' de' : ''} ${nome}`;
  const number = value => window.mxGrande?.(value) || value.toLocaleString('pt-BR', {maximumFractionDigits: 1});

  // Escolhe a unidade que faz sentido: centímetro, metro ou quilômetro; quilo ou tonelada.
  const medida = (v, tipo) => {
    if (tipo === 'kg') return v < 1 ? `${number(v * 1000)} kg` : `${number(v)} t`;
    if (v < 1) return `${number(v * 100)} cm`;
    return v >= 1000 ? `${number(v / 1000)} km` : `${number(v)} m`;
  };
  function chart(title, rows, unit) {
    const max = Math.max(...rows.map(r => r[1]));
    const box = el('div', 'mx-chart'); box.append(el('h4', '', title));
    for (const [name, value, main] of rows) {
      const row = el('div', `mx-row${main ? ' main' : ''}`);
      const track = el('div', 'mx-track'); const bar = el('i'); bar.style.width = `${100 * value / max}%`; track.append(bar);
      row.append(el('span', '', name), track, el('b', '', medida(value, unit === 't' ? 'kg' : 'm')));
      box.append(row);
    }
    return box;
  }

  function draw(id) {
    document.getElementById('mxPanels')?.remove();
    const info = data[id];
    if (!info || !(info.altura || info.peso || info.outra)) return;
    const name = document.getElementById('detailName').textContent;
    const box = el('section', 'detail-section'); box.id = 'mxPanels';
    box.append(el('h3', '', 'Comparação de escala'));
    if (info.altura) {
      const rows = [[name, info.altura, true]];
      if (id !== 'MX-001') rows.push(['Godzilla (MonsterVerse)', 119.8]);
      if (id !== 'MX-002') rows.push(['Kong', 102]);
      rows.push(['Estátua da Liberdade (com base)', 93], ['Cristo Redentor (com base)', 38], ['Pessoa', 1.8]);
      box.append(chart('Altura', rows.sort((a, b) => b[1] - a[1]), 'm'));
      box.append(el('p', 'mx-fact', info.altura < 3 ? `${name} tem ${medida(info.altura, 'm')} de altura, ${info.altura < 1.8 ? 'menos' : 'mais'} que uma pessoa adulta.` : `${name} tem a altura de um prédio de uns ${qtd(Math.round(info.altura / 3), 'andares')}, ou de ${qtd(Math.round(info.altura / 1.8 * 10) / 10, 'pessoas')} uma em cima da outra.`));
    }
    if (info.outra) {
      const [kind, value] = info.outra;
      box.append(chart(kind, [[name, value, true], ['Campo de futebol', 105], ['Avião Boeing 747', 70.7]], 'm'));
      box.append(el('p', 'mx-fact', `De ponta a ponta, ${name} mede o mesmo que uns ${qtd(Math.round(value / 105 * 10) / 10, 'campos de futebol')}.`));
    }
    if (info.peso) {
      box.append(chart('Peso', [[name, info.peso, true], ['Boeing 747 carregado', 400], ['Baleia-azul', 150]], 't'));
      const whales = Math.round(info.peso / 150);
      box.append(el('p', 'mx-fact', info.peso < 75 ? `${name} pesa ${medida(info.peso, 'kg')}, bem menos que uma baleia-azul.` : `Isso dá o peso de ${whales <= 1 ? 'mais ou menos uma baleia-azul' : `cerca de ${qtd(whales, 'baleias-azuis')}`}.`));
    }
    const notes = [info.aviso, info.avisoPeso, 'Valores de referência. Comparações aproximadas.'].filter(Boolean).join(' ');
    box.append(el('p', 'mx-note', notes));
    document.getElementById('detailExtra').before(box);
  }

  document.getElementById('catalogGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-creature]');
    if (button) draw(button.dataset.creature);
  });
})();
