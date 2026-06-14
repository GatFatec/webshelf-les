export const COUPONS = {
  HERO10:  { disc: 0.1,  type: 'pct', desc: '10% de desconto' },
  SPIDEY20:{ disc: 0.2,  type: 'pct', desc: '20% de desconto' },
  BATMAN15:{ disc: 0.15, type: 'pct', desc: '15% de desconto' },
  TROCA50: { disc: 50,   type: 'val', desc: 'R$ 50 de desconto (troca)' },
};

export const DEMO_ORDERS = [
  {id:'#WS-4821',date:'15/01/2025',items:'Amazing Spider-Man #47, One Piece Vol.105',total:77.80,status:'delivered'},
  {id:'#WS-4756',date:'28/12/2024',items:'Berserk Vol.41',total:58.90,status:'delivered'},
  {id:'#WS-4802',date:'10/01/2025',items:'Chainsaw Man Vol.15, Demon Slayer Vol.23',total:61.80,status:'transit'},
  {id:'#WS-4830',date:'20/01/2025',items:'Vagabond Vol.37',total:54.90,status:'processing'},
  {id:'#WS-4845',date:'25/01/2025',items:'Jujutsu Kaisen Vol.26',total:33.90,status:'approved'},
];

export const STATUS_LABELS = {
  delivered:'Entregue', transit:'Em trânsito', processing:'Processando',
  approved:'Aprovado', exchange:'Troca', finalizado:'Finalizado',
};

export const STATUS_CLASS = {
  delivered:'s-delivered', transit:'s-transit', processing:'s-processing',
  approved:'s-approved', exchange:'s-exchange', finalizado:'s-delivered',
};

export const FAQ_DATA = [
  {q:'Como faço para trocar ou devolver um produto?',a:'Você tem até 7 dias corridos após o recebimento para solicitar troca ou devolução. O produto deve estar lacrado e na embalagem original. Acesse "Minha Conta > Trocas & Devoluções" para iniciar o processo.'},
  {q:'Quais são as formas de pagamento aceitas?',a:'Aceitamos cartão de crédito (até 12x), PIX (5% de desconto) e cupons de troca. Você pode dividir o pagamento em até 2 cartões diferentes.'},
  {q:'Qual o prazo de entrega?',a:'O prazo varia de acordo com a sua região: SP Capital 1-2 dias úteis, interior SP 2-4 dias, demais estados 4-7 dias úteis.'},
  {q:'Como funciona o programa de fidelidade?',a:'A cada compra você acumula pontos e sobe de nível: Bronze, Silver, Gold e Platinum. Clientes Platinum têm frete grátis em todas as compras e descontos exclusivos.'},
  {q:'Posso cancelar meu pedido?',a:'Pedidos podem ser cancelados em até 2 horas após a confirmação, desde que não tenham sido enviados. Entre em contato pelo chat ou e-mail.'},
  {q:'Como rastrear meu pedido?',a:'Após o envio, você receberá um e-mail com o código de rastreamento. Também é possível acompanhar em "Minha Conta > Meus Pedidos".'},
  {q:'O site é seguro para compras?',a:'Sim! Utilizamos criptografia SSL em todas as transações e não armazenamos dados do cartão. Pagamentos processados por gateway certificado PCI-DSS.'},
  {q:'Vocês vendem para todo o Brasil?',a:'Sim, entregamos para todos os estados brasileiros. O frete é calculado automaticamente no checkout com base no CEP.'},
];
