import { Product } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_gas_water_delivery_1796648794287.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'gas-p13',
    name: 'Botijão de Gás P13',
    category: 'gas',
    categoryLabel: 'Gás GLP',
    unitSpec: '13 kg · Uso residencial',
    description: 'Botijão padrão para fogão doméstico com lacre de segurança ANP e pesagem conferida na entrega.',
    image: '/src/assets/images/product_gas_p13_1796648792816.jpg',
    fallbackIcon: 'flame',
    featuredTag: 'Mais pedido',
    variants: [
      {
        id: 'p13-refill',
        label: 'Troca (Refil)',
        price: 108.0,
        note: 'Você entrega o botijão vazio na porta',
      },
      {
        id: 'p13-full',
        label: 'Com Casco Novo',
        price: 268.0,
        note: 'Inclui botijão cheio + vasilhame novo',
      },
    ],
  },
  {
    id: 'water-20l',
    name: 'Galão Água Mineral 20L',
    category: 'water',
    categoryLabel: 'Água Mineral',
    unitSpec: '20 litros · pH 7,4 alcalina',
    description: 'Água mineral natural de fonte protegida, envase automatizado e lacre termoencolhível inviolável.',
    image: '/src/assets/images/product_water_20l_1796648792520.jpg',
    fallbackIcon: 'droplet',
    featuredTag: 'Entrega expressa',
    variants: [
      {
        id: 'w20-refill',
        label: 'Troca (Refil)',
        price: 16.5,
        note: 'Troca pelo seu galão vazio dentro da validade',
      },
      {
        id: 'w20-full',
        label: 'Com Galão Novo',
        price: 42.0,
        note: 'Água 20L + vasilhame novo higienizado',
      },
    ],
  },
  {
    id: 'combo-casa',
    name: 'Combo Casa Completa',
    category: 'combo',
    categoryLabel: 'Combo Econômico',
    unitSpec: '1 Gás P13 + 1 Galão 20L',
    description: 'Abasteça cozinha e bebedouro em uma única entrega com frete prioritário e desconto direto.',
    image: HERO_IMAGE,
    fallbackIcon: 'package',
    featuredTag: 'Economia R$ 10',
    variants: [
      {
        id: 'combo-refill',
        label: 'Troca dos 2 Cascos',
        price: 114.5,
        note: 'Troca de 1 botijão P13 + 1 galão 20L',
      },
      {
        id: 'combo-two-water',
        label: 'P13 + 2 Galões 20L',
        price: 129.0,
        note: 'Troca de 1 P13 + 2 galões 20L na mesma viagem',
      },
    ],
  },
  {
    id: 'gas-p45',
    name: 'Cilindro de Gás P45',
    category: 'gas',
    categoryLabel: 'Gás GLP',
    unitSpec: '45 kg · Comercial e condomínios',
    description: 'Alta autonomia para restaurantes, padarias, lavanderias e aquecimento central residencial.',
    image: '/src/assets/images/product_gas_p45_1796648792795.jpg',
    fallbackIcon: 'flame',
    variants: [
      {
        id: 'p45-refill',
        label: 'Troca (Refil)',
        price: 389.0,
        note: 'Substituição com instalação de mangote verificada',
      },
      {
        id: 'p45-full',
        label: 'Com Cilindro Novo',
        price: 920.0,
        note: 'Cilindro P45 completo com carga total',
      },
    ],
  },
  {
    id: 'water-pack-500',
    name: 'Fardo Água Sem Gás 500ml',
    category: 'water',
    categoryLabel: 'Água Mineral',
    unitSpec: '12 garrafas · Sem vasilhame',
    description: 'Fardo fechado com 12 unidades de 500ml. Prático para reuniões, eventos e consumo individual.',
    image: '/src/assets/images/product_water_pack_1796648792808.jpg',
    fallbackIcon: 'droplet',
    variants: [
      {
        id: 'pack-12',
        label: '1 Fardo (12 un)',
        price: 21.9,
        note: 'Não exige retorno de vasilhame',
      },
      {
        id: 'pack-36',
        label: '3 Fardos (36 un)',
        price: 59.9,
        note: 'Desconto atacado para escritórios',
      },
    ],
  },
  {
    id: 'kit-regulador',
    name: 'Kit Regulador + Mangueira INMETRO',
    category: 'combo',
    categoryLabel: 'Acessório Certificado',
    unitSpec: 'Validade 5 anos · Instalação incluída',
    description: 'Registro regulador de pressão para botijão P13 com mangueira trançada de 1,25m e abraçadeiras.',
    fallbackIcon: 'shield',
    variants: [
      {
        id: 'kit-p13',
        label: 'Kit Padrão 1,25m',
        price: 64.9,
        note: 'O entregador faz a troca e o teste de vazamento',
      },
    ],
  },
];

export const FREE_DELIVERY_THRESHOLD = 95;
export const STANDARD_DELIVERY_FEE = 7.0;
export const PIX_DISCOUNT_RATE = 0.05;

export function formatBRL(value: number): string {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
}
