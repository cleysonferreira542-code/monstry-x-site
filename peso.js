// MONSTRY X — entende o peso escrito do jeito que a pessoa digita ("85000 t", "1,5 ton", "300 kg") e deixa a ficha padronizada.
(() => {
  const UNIDADES = [
    [/^(t|ton|tons|tonelada|toneladas)$/, 'tonelada', 'toneladas', 1],
    [/^(kg|quilo|quilos|kilo|kilos|quilograma|quilogramas)$/, 'quilo', 'quilos', 0.001],
    [/^(g|grama|gramas)$/, 'grama', 'gramas', 0.000001],
    [/^(lb|lbs|libra|libras)$/, 'libra', 'libras', 0.000453592]
  ];
  // Números gigantes (Absolutos) viram palavras: 1,5 quadrilhão, 2 trilhões... para não estourar a tela.
  const ESCALAS = [[1e33, 'decilhão', 'decilhões'], [1e30, 'nonilhão', 'nonilhões'], [1e27, 'octilhão', 'octilhões'], [1e24, 'septilhão', 'septilhões'], [1e21, 'sextilhão', 'sextilhões'], [1e18, 'quintilhão', 'quintilhões'], [1e15, 'quadrilhão', 'quadrilhões'], [1e12, 'trilhão', 'trilhões'], [1e9, 'bilhão', 'bilhões']];
  window.mxGrande = valor => {
    if (!(valor >= 1e9)) return null;
    const e = ESCALAS.find(x => valor >= x[0]);
    if (!e) { const exp = Math.floor(Math.log10(valor)); return `${(valor / 10 ** exp).toLocaleString('pt-BR', {maximumFractionDigits: 2})} × 10^${exp}`; }
    const q = Math.round(valor / e[0] * 100) / 100;
    return `${q.toLocaleString('pt-BR', {maximumFractionDigits: 2})} ${q === 1 ? e[1] : e[2]}`;
  };
  const numero = bruto => {
    let s = bruto.replace(/\s/g, '');
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return NaN;
    if (s.includes('.') && s.includes(',')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (s.includes(',')) s = s.replace(',', '.');
    return Number(s);
  };
  const ALTURAS = [
    [/^(m|mt|mts|metro|metros)$/, 'metro', 'metros', 1],
    [/^(km|quilometro|quilometros|quilômetro|quilômetros)$/, 'quilômetro', 'quilômetros', 1000],
    [/^(cm|centimetro|centimetros|centímetro|centímetros)$/, 'centímetro', 'centímetros', 0.01],
    [/^(ft|pe|pes|pé|pés)$/, 'pé', 'pés', 0.3048]
  ];
  // Devolve {texto, toneladas}. Se não for um número com unidade, o texto fica como a pessoa escreveu.
  const converte = (entrada, unidades, chave) => {
    const texto = String(entrada ?? '').trim();
    const m = texto.match(/^([\d.,]+)\s*([A-Za-zçÇ]*)\s*(.*)$/);
    if (!m) return {texto, [chave]: undefined};
    const valor = numero(m[1]); if (!(valor > 0)) return {texto, [chave]: undefined};
    const palavra = m[2].toLowerCase();
    const unidade = palavra ? unidades.find(u => u[0].test(palavra)) : unidades[0];
    if (!unidade) return {texto, [chave]: undefined};
    const grande = window.mxGrande(valor);
    const bonito = grande || valor.toLocaleString('pt-BR', {maximumFractionDigits: 2});
    const resto = m[3].trim();
    return {texto: `${bonito}${grande ? ' de' : ''} ${valor === 1 ? unidade[1] : unidade[2]}${resto ? ` ${/^[(\[]/.test(resto) ? resto : `(${resto})`}` : ''}`, [chave]: valor * unidade[3]};
  };
  window.mxPeso = entrada => { const r = converte(entrada, UNIDADES, 'toneladas'); return r; };
  window.mxAltura = entrada => converte(entrada, ALTURAS, 'metros');
})();
