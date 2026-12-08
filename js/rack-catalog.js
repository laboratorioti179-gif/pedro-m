// Catálogo provisório: substituir pelos produtos reais, preços e PNG/WebP transparentes.
// photo: '/assets/images/catalogo/minha-foto.webp'; price: 129.90; sizes: 'P, M, G, GG'.
// Os exemplos são ilustrações, não representam disponibilidade ou estoque da loja.
const img = name => `/assets/images/catalogo/${name}.svg`;
const item = (name, color, file, clothing=true) => ({name,color,photo:img(file),clothing,price:null,sizes:'A confirmar',demo:true});
export const rackCatalog = {
  'Camisetas': [item('Camiseta preta','Preto','shirt-black'),item('Camiseta off-white','Off-white','shirt-cream'),item('Camiseta areia','Areia','shirt-sand'),item('Camiseta grafite','Grafite','shirt-gray'),item('Camiseta verde','Verde oliva','shirt-olive'),item('Camiseta marrom','Marrom','shirt-brown')],
  'Calças e shorts': [item('Calça jeans escura','Azul escuro','pants-blue'),item('Calça preta','Preto','pants-black'),item('Shorts areia','Areia','shorts-sand'),item('Calça cargo','Verde oliva','pants-olive'),item('Shorts preto','Preto','shorts-black')],
  'Calçados': [item('Tênis branco','Branco','shoe-white',false),item('Tênis preto','Preto','shoe-black',false),item('Tênis bege','Bege','shoe-sand',false),item('Tênis grafite','Grafite','shoe-gray',false),item('Tênis marrom','Marrom','shoe-brown',false)],
  'Acessórios': [item('Boné preto','Preto','cap-black',false),item('Bolsa transversal','Marrom','bag-brown',false),item('Boné areia','Areia','cap-sand',false),item('Bolsa transversal preta','Preto','bag-black',false),item('Boné verde','Verde oliva','cap-olive',false)]
};
