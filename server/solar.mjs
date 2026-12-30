// Cálculos de dimensionamento e retorno solar (funções puras, sem I/O).
// Regras portadas da Vert Energie (vert-sun-flow/src/lib/finance.ts e pdfProposta.ts),
// para que os números do ZapFlow batam com as propostas já emitidas.

// Fator sazonal mensal de geração (jan..dez). Média = 1,0.
export const FATOR_MENSAL = [1.17, 1.13, 1.12, 0.96, 0.81, 0.74, 0.77, 0.86, 1.02, 1.07, 1.16, 1.17];
const MEDIA_FATORES = FATOR_MENSAL.reduce((a, b) => a + b, 0) / 12;

// Consumo mínimo faturável (kWh/mês) por tipo de ligação. Só para exibição.
export const DISPONIBILIDADE_KWH = { monofasico: 30, bifasico: 50, trifasico: 100 };

export const PADROES = {
  eficiencia: 0.8,         // performance ratio do sistema
  modPotW: 545,            // potência de referência do módulo (W)
  minimoKwh: 50,           // taxa de disponibilidade usada nas propostas da Vert (~50 kWh)
  inflacaoAno: 0.08,       // reajuste anual da tarifa (8% a.a.)
  degradacaoAno: 0.005,    // perda anual de geração (0,5% a.a.)
  horizonteAnos: 20,       // horizonte das propostas da Vert
  m2PorKwp: 5,             // área aproximada por kWp
  taxaFinanciamento: 3.47, // % a.m.
  taxaCartao: 2.99,        // % a.m.
  descontoAVista: 0.05,
};

/**
 * Dimensiona o sistema a partir do consumo médio.
 * @param {{consumoKwh:number, irradiacao:number, cobertura?:number, eficiencia?:number, modPotW?:number}} p
 */
export function dimensionarSistema(p) {
  const consumo = Number(p.consumoKwh) || 0;
  const irr = Number(p.irradiacao) || 0;
  const cobertura = p.cobertura ?? 1;
  const efic = p.eficiencia ?? PADROES.eficiencia;
  const modPotW = p.modPotW ?? PADROES.modPotW;
  if (consumo <= 0 || irr <= 0) throw new Error('consumoKwh e irradiacao devem ser maiores que zero');

  const potenciaNecessaria = (consumo * cobertura) / (irr * 30 * efic);
  const kWpAlvo = Math.ceil(potenciaNecessaria * 100) / 100;
  const modulos = Math.ceil((kWpAlvo * 1000) / modPotW);
  const kWp = (modulos * modPotW) / 1000;
  const geracaoMensal = kWp * irr * 30 * efic;

  return {
    kWp: round(kWp, 2),
    modulos,
    modPotW,
    geracaoMensal: round(geracaoMensal, 1),
    geracaoAnual: round(geracaoMensal * 12, 1),
    geracaoPorMes: FATOR_MENSAL.map((f) => round((geracaoMensal * f) / MEDIA_FATORES, 1)),
    areaM2: round(kWp * PADROES.m2PorKwp, 1),
  };
}

/** Dimensionamento a partir de um kit montado (potência e módulos vêm dos itens). */
export function dimensionarComKit({ kWp, modulos, irradiacao, eficiencia, modPotW }) {
  const efic = eficiencia ?? PADROES.eficiencia;
  const geracaoMensal = kWp * irradiacao * 30 * efic;
  return {
    kWp: round(kWp, 2),
    modulos,
    modPotW: modPotW ?? (modulos > 0 ? Math.round((kWp * 1000) / modulos) : PADROES.modPotW),
    geracaoMensal: round(geracaoMensal, 1),
    geracaoAnual: round(geracaoMensal * 12, 1),
    geracaoPorMes: FATOR_MENSAL.map((f) => round((geracaoMensal * f) / MEDIA_FATORES, 1)),
    areaM2: round(kWp * PADROES.m2PorKwp, 1),
  };
}

/** Tabela Price: parcela mensal de `valor` a `taxaMensal` (%) em `n` meses. */
export function tabelaPrice(valor, taxaMensal, n) {
  if (taxaMensal <= 0) return valor / n;
  const i = taxaMensal / 100;
  return (valor * i) / (1 - (1 + i) ** -n);
}

/**
 * Economia e retorno, seguindo a projeção da Vert:
 * a economia de cada ano cresce pela inflação e cai pela degradação.
 * @param {{consumoKwh:number, tarifa:number, investimento:number, cobertura?:number,
 *          minimoKwh?:number, inflacaoAno?:number, degradacaoAno?:number, horizonteAnos?:number}} p
 */
export function calcularRetorno(p) {
  const tarifa = Number(p.tarifa);
  const consumo = Number(p.consumoKwh);
  const cobertura = p.cobertura ?? 1;
  const minimoKwh = p.minimoKwh ?? PADROES.minimoKwh;
  const inf = p.inflacaoAno ?? PADROES.inflacaoAno;
  const deg = p.degradacaoAno ?? PADROES.degradacaoAno;
  const horizonte = p.horizonteAnos ?? PADROES.horizonteAnos;
  const investimento = Number(p.investimento) || 0;

  const faturaSem = consumo * tarifa;
  // Com o sistema: paga só a taxa mínima, ou o consumo não coberto se ele for maior.
  const faturaCom = Math.max(minimoKwh * tarifa, consumo * (1 - cobertura) * tarifa);
  const abatimentoMensal = faturaSem - faturaCom;
  const economiaAno1 = abatimentoMensal * 12;

  const q = (1 + inf) * (1 - deg);
  const economiaPorAno = [];
  for (let y = 0; y < horizonte; y++) economiaPorAno.push(round(economiaAno1 * q ** y, 2));
  const economiaTotal = economiaPorAno.reduce((a, b) => a + b, 0);

  let acumulado = 0;
  let paybackMeses = null;
  for (let y = 0; y < horizonte; y++) {
    const anual = economiaPorAno[y];
    if (paybackMeses === null && investimento > 0 && acumulado + anual >= investimento) {
      paybackMeses = Math.ceil(y * 12 + ((investimento - acumulado) / anual) * 12);
    }
    acumulado += anual;
  }

  return {
    faturaSem: round(faturaSem, 2),
    faturaCom: round(faturaCom, 2),
    abatimentoMensal: round(abatimentoMensal, 2),
    economiaAno1: round(economiaAno1, 2),
    economiaTotal: round(economiaTotal, 2),
    economiaPorAno,
    paybackMeses,
    retornoAnualPct: investimento > 0 ? round((economiaAno1 / investimento) * 100, 2) : 0,
    tirPct: calcularTIR(investimento, economiaAno1, inf, deg, horizonte),
  };
}

/**
 * Opções de pagamento, como nas propostas da Vert.
 * Totais sem arredondar a parcela (a Vert também soma a parcela sem arredondar).
 */
export function opcoesPagamento(valor, opts = {}) {
  const taxaFin = opts.taxaFinanciamento ?? PADROES.taxaFinanciamento;
  const taxaCartao = opts.taxaCartao ?? PADROES.taxaCartao;
  const desconto = opts.descontoAVista ?? PADROES.descontoAVista;
  const parcelar = (taxa, n) => {
    const parcela = tabelaPrice(valor, taxa, n);
    return { n, parcela: round(parcela, 2), total: round(parcela * n, 2), juros: round(parcela * n - valor, 2) };
  };
  return {
    avista: round(valor * (1 - desconto), 2),
    avistaDesconto: round(valor * desconto, 2),
    parcelamento: { entrada: round(valor * 0.5, 2), entrega: round(valor * 0.3, 2), ativacao: round(valor * 0.2, 2) },
    financiamento: [24, 36, 48, 60, 72, 84].map((n) => parcelar(taxaFin, n)),
    cartao: [10, 12, 18, 21].map((n) => parcelar(taxaCartao, n)),
  };
}

/** TIR anual (%) pelo mesmo método da Vert (Newton-Raphson). NaN se não se aplica. */
export function calcularTIR(investimento, economiaAno1, inflacaoAno, degradacaoAno, anos) {
  if (investimento <= 0 || economiaAno1 <= 0) return NaN;
  const fluxos = [-investimento];
  let eco = economiaAno1;
  for (let i = 0; i < anos; i++) {
    fluxos.push(eco);
    eco *= (1 + inflacaoAno) * (1 - degradacaoAno);
  }
  let tir = 0.15;
  for (let iter = 0; iter < 100; iter++) {
    let npv = 0;
    let dnpv = 0;
    fluxos.forEach((fc, t) => {
      npv += fc / (1 + tir) ** t;
      dnpv -= (t * fc) / (1 + tir) ** (t + 1);
    });
    if (dnpv === 0) break;
    const delta = npv / dnpv;
    tir -= delta;
    if (!Number.isFinite(tir)) return NaN;
    if (Math.abs(delta) < 1e-7) break;
  }
  return round(tir * 100, 1);
}

function round(v, casas) {
  const f = 10 ** casas;
  return Math.round(v * f) / f;
}
