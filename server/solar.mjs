// Cálculos de dimensionamento solar fotovoltaico (funções puras, sem I/O).
// Fórmulas portadas do gerador da Vert (vert-sun-flow/public/gerador-proposta.html).
// Pontos marcados com TODO são estimativas que precisam de revisão técnica.

// Fator sazonal mensal de geração (jan..dez). Média = 1,0.
export const FATOR_MENSAL = [1.17, 1.13, 1.12, 0.96, 0.81, 0.74, 0.77, 0.86, 1.02, 1.07, 1.16, 1.17];
const MEDIA_FATORES = FATOR_MENSAL.reduce((a, b) => a + b, 0) / 12;

// Consumo mínimo faturável (kWh/mês) por tipo de ligação, para a taxa de disponibilidade.
export const DISPONIBILIDADE_KWH = { monofasico: 30, bifasico: 50, trifasico: 100 };

export const PADROES = {
  eficiencia: 0.8,        // performance ratio do sistema
  modPotW: 545,           // potência de referência do módulo (W)
  residualPct: 0.12,      // TODO: fração da fatura que ainda é paga com solar (estimativa atual da Vert)
  inflacaoAno: 0.08,      // reajuste anual da tarifa
  degradacaoAno: 0.008,   // perda anual de geração
  horizonteAnos: 25,
  m2PorKwp: 5,            // área aproximada por kWp
};

/**
 * Dimensiona o sistema a partir do consumo médio.
 * @param {{consumoKwh:number, irradiacao:number, cobertura?:number, eficiencia?:number, modPotW?:number}} p
 */
export function dimensionarSistema(p) {
  const consumo = Number(p.consumoKwh) || 0;
  const irr = Number(p.irradiacao) || 0;
  const cobertura = (p.cobertura ?? 1);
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

/**
 * Fatura residual após a instalação, em R$/mês.
 * Usa o maior entre a fração residual da fatura e o custo de disponibilidade.
 * @param {{faturaSem:number, tarifa:number, tipoLigacao?:string, residualPct?:number}} p
 */
export function faturaComSolar(p) {
  const tipo = p.tipoLigacao ?? 'monofasico';
  const minKwh = DISPONIBILIDADE_KWH[tipo];
  if (!minKwh) throw new Error(`tipoLigacao inválido: ${tipo}`);
  const residualPct = p.residualPct ?? PADROES.residualPct;
  return round(Math.max(p.faturaSem * residualPct, p.tarifa * minKwh), 2);
}

/**
 * Economia e retorno ao longo do horizonte.
 * Economia do ano y = economia do ano 1 × ((1 + inflação) × (1 − degradação))^y.
 * @param {{consumoKwh:number, tarifa:number, investimento:number, tipoLigacao?:string,
 *          inflacaoAno?:number, degradacaoAno?:number, horizonteAnos?:number, residualPct?:number}} p
 */
export function calcularRetorno(p) {
  const tarifa = Number(p.tarifa);
  const faturaSem = p.consumoKwh * tarifa;
  const faturaCom = faturaComSolar({ faturaSem, tarifa, tipoLigacao: p.tipoLigacao, residualPct: p.residualPct });
  const abatimentoMensal = faturaSem - faturaCom;
  const economiaAno1 = abatimentoMensal * 12;

  const inf = p.inflacaoAno ?? PADROES.inflacaoAno;
  const deg = p.degradacaoAno ?? PADROES.degradacaoAno;
  const horizonte = p.horizonteAnos ?? PADROES.horizonteAnos;
  const q = (1 + inf) * (1 - deg);

  const economiaPorAno = [];
  for (let y = 0; y < horizonte; y++) economiaPorAno.push(round(economiaAno1 * q ** y, 2));

  const investimento = Number(p.investimento);
  let acumulado = 0;
  let paybackMeses = null;
  for (let y = 0; y < horizonte; y++) {
    const anual = economiaPorAno[y];
    if (paybackMeses === null && acumulado + anual >= investimento) {
      const faltando = investimento - acumulado;
      paybackMeses = Math.ceil(y * 12 + (faltando / anual) * 12);
    }
    acumulado += anual;
  }

  return {
    faturaSem: round(faturaSem, 2),
    faturaCom,
    abatimentoMensal: round(abatimentoMensal, 2),
    economiaAno1: round(economiaAno1, 2),
    economiaTotal: round(acumulado, 2),
    economiaPorAno,
    paybackMeses,                          // null se não se paga no horizonte
    retornoAnualPct: investimento > 0 ? round((economiaAno1 / investimento) * 100, 2) : 0,
  };
}

function round(v, casas) {
  const f = 10 ** casas;
  return Math.round(v * f) / f;
}
