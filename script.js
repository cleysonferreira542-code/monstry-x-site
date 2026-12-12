const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('mainNav');
menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => nav.classList.remove('open'));
});

// Primeiros registros demonstrativos. Os dados ficam separados da estrutura visual
// para facilitar a inclusão de novos Kaijus nas próximas etapas.
const creatures = {
  official: [
    { id:'MX-001', name:'Godzilla', franchise:'Godzilla', type:'Marinho', year:'1954', description:'Uma criatura colossal associada à força destrutiva da natureza e às consequências da atividade humana. Suas características e origem variam conforme a continuidade da franquia.', traits:['Grande porte','Alta resistência','Sopro atômico em várias versões'], note:'As versões de Godzilla possuem histórias e habilidades diferentes; esta ficha é um resumo geral.' },
    { id:'MX-002', name:'Kong', franchise:'King Kong / Monsterverse', type:'Terrestre', year:'1933', description:'Um grande primata fictício conhecido por sua força física, inteligência e comportamento territorial. Suas representações mudam entre filmes e universos.', traits:['Força física elevada','Grande agilidade','Inteligência avançada'], note:'Ficha-resumo: características específicas dependem da obra e da versão.' },
    { id:'MX-003', name:'Mothra', franchise:'Godzilla', type:'Voador', year:'1961', description:'Uma criatura gigantesca semelhante a uma mariposa, frequentemente retratada como protetora e ligada a temas de renascimento e equilíbrio natural.', traits:['Voo','Asas de grande envergadura','Pólen ou escamas em algumas versões'], note:'Ficha-resumo: habilidades e origem variam conforme a continuidade.' }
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
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function renderCatalog() {
  const term = catalogSearch.value.trim().toLocaleLowerCase('pt-BR');
  const type = typeFilter.value;
  const filtered = creatures[currentCatalog].filter(item =>
    (item.name.toLocaleLowerCase('pt-BR').includes(term) || item.franchise.toLocaleLowerCase('pt-BR').includes(term)) &&
    (type === 'all' || item.type === type)
  );
  catalogGrid.innerHTML = filtered.map((item, index) => `
    <article class="creature-card">
      <div class="creature-art art-${['one','two','three'][index % 3]}">
        <span>${escapeHTML(item.id)}</span><b>${escapeHTML(item.name.slice(0,1))}</b>
        <small class="art-type">${escapeHTML(item.type.toUpperCase())}</small>
      </div>
      <div class="card-body">
        <div class="card-meta"><span>${currentCatalog === 'official' ? 'REGISTRO OFICIAL' : 'REGISTRO COMUNITÁRIO'}</span><span>${escapeHTML(item.id)}</span></div>
        <h3>${escapeHTML(item.name)}</h3><p>${escapeHTML(item.description.slice(0,116))}${item.description.length > 116 ? '…' : ''}</p>
        <div class="creature-tags"><span>${escapeHTML(item.type)}</span><span>${escapeHTML(item.franchise)}</span></div>
        <button class="text-link detail-open" type="button" data-creature="${escapeHTML(item.id)}">Consultar ficha <span>↗</span></button>
      </div>
    </article>`).join('');
  catalogCount.textContent = `${filtered.length} ${filtered.length === 1 ? 'registro encontrado' : 'registros encontrados'}`;
  catalogContext.textContent = currentCatalog === 'official' ? 'ARQUIVO OFICIAL' : 'ARQUIVO DA COMUNIDADE';
  catalogEmpty.hidden = filtered.length !== 0;
  catalogGrid.hidden = filtered.length === 0;
  catalogNotice.textContent = currentCatalog === 'official'
    ? 'Primeiros registros demonstrativos. As fichas são resumos informativos e podem variar conforme a continuidade de cada franquia.'
    : 'Ainda não há Kaijus comunitários publicados. O envio e a aprovação de contribuições serão implementados na etapa de usuários.';
  catalogGrid.querySelectorAll('[data-creature]').forEach(button => button.addEventListener('click', () => openCreature(button.dataset.creature)));
}
function openCreature(id) {
  const item = Object.values(creatures).flat().find(creature => creature.id === id);
  if (!item) return;
  document.getElementById('detailRecord').textContent = `REGISTRO ${item.id}`;
  document.getElementById('detailName').textContent = item.name;
  document.getElementById('detailOrigin').textContent = `${item.franchise} • ${item.type} • Primeira aparição: ${item.year}`;
  document.getElementById('detailDescription').textContent = item.description;
  document.getElementById('detailFacts').innerHTML = item.traits.map(trait => `<span>${escapeHTML(trait)}</span>`).join('');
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
