/**
 * Conteúdo editável do site ISACTORRES.
 *
 * Tudo o que aparece no site sai deste arquivo. Campos com `null`
 * ainda não foram enviados e o site mostra um estado neutro no lugar.
 * Não preencha com informação que não seja confirmada pelo Isac.
 */

export const site = {
  name: 'ISACTORRES',
  title: 'PORISACTORRES',
  description:
    'Site oficial de Isac Torres. Um diário criativo sobre música, discos, moda e cultura. Curadoria, seleção de vinis e parcerias.',
  year: 2026,
};

export const social = {
  instagram: { handle: '@porisactorres', url: 'https://www.instagram.com/porisactorres' },
  tiktok: { handle: '@porisactorres', url: 'https://www.tiktok.com/@porisactorres' },
  youtube: {
    handle: '@Isactorres_',
    url: 'https://www.youtube.com/@Isactorres_',
    channelId: 'UCWzkbkjChkjZYb4Mkvp06kg',
  },
};

export const about = {
  // Texto de apresentação escrito pelo Isac. Enquanto for null, o site mostra um aviso discreto.
  // TEXTO PROVISÓRIO, escrito a partir do que o Isac publica nas redes. Substituir pelo texto final dele.
  bio: `Faço vídeos pra internet há quatro anos. O primeiro impulso foi poder falar sobre as coisas que eu gosto, e isso virou uma espécie de diário criativo: música, discos, moda, jogos, shows e tudo o que atravessa a minha rotina.

No YouTube, no TikTok e no Instagram, comento lançamentos, revisito álbuns que mudaram a minha vida e divido o processo de quem está aprendendo a contar histórias.

Aqui fica tudo num só lugar: a minha curadoria, os discos que escolhi, os últimos vídeos e o caminho para criarmos algo juntos.` as string | null,
  // Cidade, ocupação etc. só entram aqui depois de confirmados.
  facts: [] as { label: string; value: string }[],
};

export const selected = {
  intro: 'Um grupo no WhatsApp onde divido o que me chama atenção: muito vinil, descontos e oportunidades, mas também anime, games, roupas e outras coisas que acho que você vai gostar.',
  // Link de convite do grupo (https://chat.whatsapp.com/...). null = botão "Convite em breve".
  whatsappInvite: 'https://chat.whatsapp.com/Ht3whoJRDCVDqEmLk1QNW6' as string | null,
  // O que o membro recebe, nas palavras do Isac. Lista vazia = bloco escondido.
  perks: ['Vinis e discos', 'Descontos e oportunidades', 'Anime e games', 'Roupas'] as string[],
};

const P = 'https://store.outrahora.com/produtos/';

export const vinyl = {
  storeName: 'Outrahora',
  selectionUrl: 'https://store.outrahora.com/selecao-isac-torres/',
  /** Cupom do Isac: 5% de desconto em todos os produtos da Outrahora. */
  coupon: { code: 'ISACTORRES', percent: 5 },
  /**
   * Discos, capas e preços da página "Seleção ISAC TORRES" da Outrahora, conferidos em 05/12/2026.
   * Preço em reais. `compareAt` = preço antigo quando o disco está em promoção.
   * `cover` = nome do arquivo da capa em src/assets/vinyl/ (copiada da página do disco na loja).
   * Se um preço mudar na loja, é só atualizar aqui.
   */
  records: [
    { title: 'Reality Awaits', artist: 'The Strokes', url: P + 'reality-awaits-1d7h1/', cover: 'vn-01', price: 349, compareAt: null, pix: 'R$335,04', installments: '12 x de R$35,90' },
    { title: 'ROCK DOIDO', artist: 'Gaby Amarantos', url: P + 'rock-doido-1lzky/', cover: 'vn-02', price: 279, compareAt: null, pix: 'R$267,84', installments: '12 x de R$28,70' },
    { title: 'The Blueprint', artist: 'Jay-Z', url: P + 'the-blueprint-1jr9g/', cover: 'vn-03', price: 359, compareAt: null, pix: 'R$344,64', installments: '12 x de R$36,93' },
    { title: 'Serviço de Entregas da Kiki OST', artist: 'Joe Hisaishi', url: P + 'servico-de-entregas-da-kiki-ost-cbduv/', cover: 'vn-04', price: 339, compareAt: null, pix: 'R$325,44', installments: '12 x de R$34,87' },
    { title: 'Mama\'s Gun', artist: 'Erykah Badu', url: P + 'mamas-gun-u2bn1/', cover: 'vn-05', price: 389, compareAt: null, pix: 'R$373,44', installments: '12 x de R$40,02' },
    { title: 'IGOR', artist: 'Tyler, The Creator', url: P + 'igor-ga2c3/', cover: 'vn-06', price: 359, compareAt: null, pix: 'R$344,64', installments: '12 x de R$36,93' },
    { title: 'Forever Howlong', artist: 'Black Country, New Road', url: P + 'forever-howlong-wqcb2/', cover: 'vn-07', price: 419, compareAt: 469, pix: 'R$402,24', installments: '12 x de R$43,10' },
    { title: 'CHROMAKOPIA', artist: 'Tyler, The Creator', url: P + 'chromakopia-djpf1/', cover: 'vn-08', price: 399, compareAt: null, pix: 'R$383,04', installments: '12 x de R$41,04' },
    { title: 'Something Beautiful', artist: 'Miley Cyrus', url: P + 'something-beautiful-8gn01/', cover: 'vn-09', price: 389, compareAt: null, pix: 'R$373,44', installments: '12 x de R$40,02' },
    { title: 'MM..FOOD (Edição de 20 Anos)', artist: 'MF DOOM', url: P + 'mm-food-edicao-de-20-anos/', cover: 'vn-10', price: 429, compareAt: null, pix: 'R$411,84', installments: '12 x de R$44,13' },
    { title: 'EUSEXUA', artist: 'FKA twigs', url: P + 'eusexua/', cover: 'vn-11', price: 349, compareAt: null, pix: 'R$335,04', installments: '12 x de R$35,90' },
    { title: 'DON\'T TAP THE GLASS', artist: 'Tyler, The Creator', url: P + 'dont-tap-the-glass/', cover: 'vn-12', price: 689, compareAt: null, pix: 'R$661,44', installments: '2 x de R$344,50 sem juros' },
  ] as VinylRecord[],
};


export interface VinylRecord {
  title: string;
  artist: string;
  url: string;
  cover: string;
  price: number;
  compareAt: number | null;
  pix: string;
  installments: string;
}


export const partnerships = {
  email: 'isactorres@icloud.com',
};
