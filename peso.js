// MONSTRY X — entende o peso escrito do jeito que a pessoa digita ("85000 t", "1,5 ton", "300 kg") e deixa a ficha padronizada.
(() => {
  const UNIDADES = [
    [/^(t|ton|tons|tonelada|toneladas)$/, 'tonelada', 'toneladas', 1],
    [/^(kg|quilo|quilos|kilo|kilos|quilograma|quilogramas)$/, 'quilo', 'quilos', 0.001],
    [/^(g|grama|gramas)$/, 'grama', 'gramas', 0.000001],
    [/^(lb|lbs|libra|libras)$/, 'libra', 'libras', 0.000453592]
  ];
  const numero = bruto => {
    let s = bruto.replace(/\s/g, '');
    if (!/^[\d.,]+$/.test(s) || !/\d/.test(s)) return NaN;
    if (s.includes('.') && s.includes(',')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    else if (s.includes(',')) s = s.replace(',', '.');
    return Number(s);
  };
  // Devolve {texto, toneladas}. Se não for um número com unidade, o texto fica como a pessoa escreveu.
  window.mxPeso = entrada => {
    const texto = String(entrada ?? '').trim();
    const m = texto.match(/^([\d.,]+)\s*([A-Za-zçÇ]*)\s*(.*)$/);
    if (!m) return {texto, toneladas: undefined};
    const valor = numero(m[1]); if (!(valor > 0)) return {texto, toneladas: undefined};
    const palavra = m[2].toLowerCase();
    const unidade = palavra ? UNIDADES.find(u => u[0].test(palavra)) : UNIDADES[0];
    if (!unidade) return {texto, toneladas: undefined};
    const bonito = valor.toLocaleString('pt-BR', {maximumFractionDigits: 2});
    const resto = m[3].trim();
    return {texto: `${bonito} ${valor === 1 ? unidade[1] : unidade[2]}${resto ? ` ${/^[(\[]/.test(resto) ? resto : `(${resto})`}` : ''}`, toneladas: valor * unidade[3]};
  };
})();
