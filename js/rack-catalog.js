// Catálogo de demonstração: fotografias externas de referência e preços fictícios.
// Antes de publicar comercialmente, substitua pelas fotos autorizadas, preços e estoque reais.
// Para produtos reais, use photo: '/assets/images/catalogo/arquivo.webp', demo: false.
// Prefira WebP/PNG transparente, com a peça inteira e sem modelo.
const item=(name,description,price,photo,clothing=true,kind='top')=>({name,description,price,photo,clothing,kind,demo:true});
const sample=(category,slug)=>`https://cdn.dummyjson.com/product-images/${category}/${slug}/1.webp`;
export const rackCatalog={
 'Camisetas':[
  item('Camiseta Essential Black','Gola redonda, manga curta e visual minimalista.',89.90,'https://www.lttstore.com/cdn/shop/files/SS_1.png?v=1747788003'),
  item('Camiseta Essential Red','Vermelho liso, gola redonda e manga curta.',89.90,'https://purepng.com/public/uploads/large/purepng.com-red-t-shirtclothingt-shirtt-shirtdressfashionclothshirt-691522330526tyb03.png'),
  item('Camiseta Essential Sand','Tom areia, gola redonda e estilo versátil.',99.90,'https://modfactory.co/cdn/shop/files/002_Premium_L_Beige-1.jpg?v=1696315898'),
  item('Camiseta Graphic','Estampa frontal e estilo urbano.',119.90,sample('mens-shirts','gigabyte-aorus-men-tshirt')),
  item('Camisa Xadrez','Estampa xadrez e fechamento frontal.',139.90,sample('mens-shirts','blue-&-black-check-shirt')),
  item('Camisa Manga Curta','Visual casual com gola e botões.',129.90,sample('mens-shirts','man-short-sleeve-shirt'))
 ],
 'Calças e shorts':[
  item('Calça Jeans Straight','Denim azul, corte reto e bolsos clássicos.',189.90,'https://hrd-live.cdn.scayle.cloud/images/edf4acd8353eddaa80f8a3dc7cd122eb.jpg?bg=ffffff&brightness=1&height=1280&quality=75&width=960',true,'bottom'),
  item('Calça Cargo Black','Bolsos laterais e estilo utilitário.',199.90,'https://beigerue.com/cdn/shop/files/Flat_lay_of_men_s_black_cotton_cargo_pants_with_button_waist_and_flap_pockets_on_a_clean_background.png?v=1748665769&width=1920',true,'bottom'),
  item('Bermuda Chino Sand','Tom bege, bolsos laterais e visual casual.',119.90,'https://wornwear.patagonia.com/cdn/shop/files/jwrotjgxaolo6cg1d1cn.jpg?v=1724162922',true,'bottom'),
  item('Bermuda Chino Black','Corte clássico com passantes e bolsos.',119.90,'https://www.jcrew.com/s7-img-facade/BE050_BK0001?crop=0%2C0%2C512%2C0&hei=640',true,'bottom')
 ],
 'Calçados':[
  item('Tênis Street Red','Cano alto e contraste em vermelho e preto.',299.90,sample('mens-shoes','nike-air-jordan-1-red-and-black'),false,'accessory'),
  item('Tênis Retro','Silhueta esportiva com inspiração retrô.',279.90,sample('mens-shoes','puma-future-rider-trainers'),false,'accessory'),
  item('Tênis Off-white Red','Visual esportivo com detalhes contrastantes.',249.90,sample('mens-shoes','sports-sneakers-off-white-red'),false,'accessory'),
  item('Calçado Esportivo','Design esportivo com fechamento por cadarços.',229.90,sample('mens-shoes','nike-baseball-cleats'),false,'accessory')
 ],
 'Acessórios':[
  item('Boné Essential Black','Aba curva e visual preto minimalista.',69.90,'https://www.careyou.com.au/assets/full/8019-1black.png',false,'accessory'),
  item('Bolsa Crossbody Black','Bolsa compacta com alça transversal e zíper.',129.90,'https://www.jlindebergusa.com/cdn/shop/files/FUAC15865_9999_002.jpg?v=1766731503&width=1445',false,'accessory'),
  item('Boné Essential Sand','Aba curva e tonalidade bege neutra.',69.90,'https://online.ramo.com.au/persistent/catalogue_images/products/c001hy_1.jpg',false,'accessory'),
  item('Bolsa Crossbody Brown','Tom marrom, alça transversal e bolso frontal.',149.90,'https://tohl.in/cdn/shop/files/TMMS0005B3MD_1.png?v=1759003679&width=1500',false,'accessory')
 ]
};
