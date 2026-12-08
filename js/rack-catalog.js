// V8 — catálogo demonstrativo local, sem imagens externas.
// Todas as peças usam uma camisa vermelha simples para demonstrar o novo efeito visual.
const shirt=(name,description,price)=>({name,description,price,render:'red-shirt',demo:true});
export const rackCatalog={
  'Camisetas':[
    shirt('Camiseta Vermelha Classic','Modelagem reta, gola redonda e visual limpo.',89.90),
    shirt('Camiseta Vermelha Premium','Toque macio e caimento confortável para o dia a dia.',99.90),
    shirt('Camiseta Vermelha Urban','Estilo casual com presença marcante e minimalista.',109.90),
    shirt('Camiseta Vermelha Essential','Peça versátil para combinações modernas.',94.90)
  ],
  'Calças e shorts':[
    shirt('Look Base Vermelho','Combinação sugerida com foco na peça superior.',89.90),
    shirt('Composição Casual','Visual de demonstração para a seção da coleção.',96.90),
    shirt('Peça em Destaque','Modelo de demonstração com foco no movimento.',92.90)
  ],
  'Calçados':[
    shirt('Vitrine de Destaque','Visual demonstrativo para manter a experiência cinematográfica.',89.90),
    shirt('Seleção Pedro M','Peça simples para exibir a navegação lateral.',97.90)
  ],
  'Acessórios':[
    shirt('Coleção Signature','Demonstração do layout com descrição, preço e compra.',89.90),
    shirt('Estilo Pedro M','Peça demonstrativa com botão de compra integrado.',98.90)
  ]
};
