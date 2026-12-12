const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

const catalogGrid = document.getElementById('catalogGrid');
const catalogNotice = document.getElementById('catalogNotice');
const examples = {
  official: [
    ['ARQUIVO 001','MX-001','Kaiju em destaque','Espaço reservado para a ficha, origem, características e classificação da criatura.'],
    ['ARQUIVO 002','MX-002','Registro em preparação','As informações completas serão adicionadas quando o catálogo for implementado.'],
    ['ARQUIVO 003','MX-003','Arquivo não classificado','Área preparada para imagens, especificações, áudio e dados de pesquisa.']
  ],
  community: [
    ['COMUNIDADE 001','CM-001','Criação da comunidade','Espaço reservado para criaturas originais enviadas pelos usuários.'],
    ['COMUNIDADE 002','CM-002','Novo projeto comunitário','Cada ficha poderá identificar seu criador e sua categoria.'],
    ['COMUNIDADE 003','CM-003','Arquivo em análise','As contribuições serão exibidas após passarem pelo processo de aprovação.']
  ]
};
function renderCatalog(type) {
  catalogGrid.innerHTML = examples[type].map((item, index) => `
    <article class="creature-card">
      <div class="creature-art art-${['one','two','three'][index]}"><span>${item[0]}</span><b>?</b></div>
      <div class="card-body"><div class="card-meta"><span>${type === 'official' ? 'REGISTRO OFICIAL' : 'REGISTRO COMUNITÁRIO'}</span><span>${item[1]}</span></div><h3>${item[2]}</h3><p>${item[3]}</p><a href="#catalogo" class="text-link">Ver ficha <span>↗</span></a></div>
    </article>`).join('');
  catalogNotice.textContent = type === 'official'
    ? 'Prévia visual: catálogo oficial ainda não conectado ao banco de dados.'
    : 'Prévia visual: catálogo comunitário ainda não conectado ao banco de dados.';
}
document.querySelectorAll('[data-catalog]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-catalog]').forEach(item => item.classList.remove('selected'));
    button.classList.add('selected');
    renderCatalog(button.dataset.catalog);
  });
});
