// MONSTRY X — busca os kaijus aprovados e coloca na aba Comunidade do catálogo.
(() => {
  const url = window.MONSTRY_SUPABASE_URL, key = window.MONSTRY_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes('COLE_AQUI')) return;
  async function load() {
    try {
      const response = await fetch(`${url}/rest/v1/rpc/published_kaijus`, {method: 'POST', headers: {apikey: key, 'Content-Type': 'application/json'}, body: '{}'});
      if (!response.ok) return; // comunidade.sql ainda não foi executado
      creatures.community = (await response.json()).map(row => ({
        id: `COM-${row.id}`, name: row.title, description: row.content, overview: row.content,
        type: 'Não informado', franchise: 'Comunidade', year: String(new Date(row.sent_at).getFullYear()),
        image: row.image_url, author: row.author,
        status: `Enviado por ${row.author}.${row.link ? ` Referência: ${row.link}` : ''}`,
        note: 'Registro enviado por um membro da comunidade; não é oficial.'
      }));
      for (const item of creatures.community) {
        if (item.image?.startsWith(`${url}/storage/v1/object/public/perfis/`)) dossier[item.id] = {photo: item.image, credit: `Imagem enviada por ${item.author}.`};
      }
      renderCatalog();
    } catch { /* sem conexão: o catálogo oficial continua funcionando */ }
  }
  document.querySelector('[data-catalog="community"]').addEventListener('click', load);
  load();
})();
