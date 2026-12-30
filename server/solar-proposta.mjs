// Monta os campos {{solar.*}} das propostas solares, já formatados em pt-BR.
// Usa solar.mjs para o cálculo; o doc_engine.py só substitui os textos.
import { dimensionarSistema, dimensionarComKit, calcularRetorno, opcoesPagamento, PADROES } from './solar.mjs';

const fmtNum = (v, casas = 0) =>
  new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas }).format(Number(v) || 0);
// Troca o espaço não separável do Intl por espaço comum, igual ao format_brl do doc_engine.py.
const fmtBRL = (v) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(v) || 0).replace(/\u00a0/g, ' ');
const TIPOS = { monofasico: 'Monofásico', bifasico: 'Bifásico', trifasico: 'Trifásico' };
const PARCELAS_FIN = [24, 36, 48, 60, 72, 84];
const PENDENTE = 'A definir';
const PARCELAS_CARTAO = [10, 12, 18, 21];

// Campos principais (usados em qualquer modelo solar).
export const TOKENS_SOLAR = [
  '{{solar.consumo}}', '{{solar.tarifa}}', '{{solar.tipo_ligacao}}', '{{solar.irradiacao}}',
  '{{solar.kwp}}', '{{solar.modulos}}', '{{solar.geracao_mensal}}', '{{solar.geracao_anual}}', '{{solar.area}}',
  '{{solar.fatura_atual}}', '{{solar.fatura_com}}', '{{solar.economia_mes}}', '{{solar.economia_ano1}}',
  '{{solar.economia_20}}', '{{solar.payback}}', '{{solar.payback_anos}}', '{{solar.retorno_anual}}', '{{solar.tir}}',
];

/** Lista completa de campos, incluindo parcelas e marcos (usada pelos modelos da Vert). */
export function listarTokensSolar() {
  const extra = [
    '{{solar.cobertura}}', '{{solar.kit_nome}}', '{{solar.kit_descricao}}', '{{solar.barra_com_pct}}',
    '{{solar.marco_1}}', '{{solar.marco_5}}', '{{solar.marco_10}}', '{{solar.marco_20}}',
    '{{solar.avista}}', '{{solar.avista_desconto}}', '{{solar.parc_entrada}}', '{{solar.parc_entrega}}', '{{solar.parc_ativacao}}',
    '{{solar.taxa_fin}}', '{{solar.taxa_cartao}}',
  ];
  for (const n of PARCELAS_FIN) extra.push(`{{solar.fin${n}_parc}}`, `{{solar.fin${n}_total}}`, `{{solar.fin${n}_juros}}`);
  for (const n of PARCELAS_CARTAO) extra.push(`{{solar.card${n}_parc}}`, `{{solar.card${n}_total}}`, `{{solar.card${n}_juros}}`);
  return [...TOKENS_SOLAR, ...extra];
}

function textoPaybackAnos(meses, investimento) {
  if (!(investimento > 0)) return PENDENTE;
  if (meses === null) return 'Não se paga em 20 anos';
  return `${fmtNum(meses / 12, 1)} anos`;
}

function textoPayback(meses, investimento) {
  if (!(investimento > 0)) return PENDENTE;
  if (meses === null) return 'Não se paga no horizonte de 20 anos';
  const anos = Math.floor(meses / 12);
  const resto = meses % 12;
  if (anos === 0) return `${resto} mês(es)`;
  if (resto === 0) return `${anos} ano(s)`;
  return `${anos} ano(s) e ${resto} mês(es)`;
}

/**
 * @param {{consumoKwh:number, tarifa:number, irradiacao:number, investimento:number,
 *          kit?:{nome?:string, descricao?:string, preco?:number}|null, tipoLigacao?:string,
 *          cobertura?:number, minimoKwh?:number, eficiencia?:number, modPotW?:number,
 *          inflacaoAno?:number, degradacaoAno?:number}} e
 * @returns {{ok:true, tokens:Record<string,string>, calculo:object} | {ok:false, error:string}}
 */
export function montarTokensSolar(e) {
  const consumo = Number(e.consumoKwh);
  const tarifa = Number(e.tarifa);
  const irr = Number(e.irradiacao);
  const tipo = e.tipoLigacao ?? 'monofasico';
  const investimento = Number(e.investimento) || 0;
  const cobertura = e.cobertura ?? 1;
  const minimoKwh = e.minimoKwh ?? PADROES.minimoKwh;

  if (!(consumo > 0)) return { ok: false, error: 'Informe o consumo médio mensal (kWh) do cliente.' };
  if (!(tarifa > 0)) return { ok: false, error: 'Informe a tarifa de energia (R$/kWh).' };
  if (!(irr > 0)) return { ok: false, error: 'Informe a irradiação local (kWh/m²/dia).' };
  if (!TIPOS[tipo]) return { ok: false, error: `Tipo de ligação inválido: ${tipo}` };

  try {
    // Com kit montado, potência e módulos vêm dos itens; senão são calculados pelo consumo.
    const dim = e.kitKwp > 0 && e.kitModulos > 0
      ? dimensionarComKit({ kWp: e.kitKwp, modulos: e.kitModulos, irradiacao: irr, eficiencia: e.eficiencia })
      : dimensionarSistema({ consumoKwh: consumo, irradiacao: irr, cobertura, eficiencia: e.eficiencia, modPotW: e.modPotW });
    const ret = calcularRetorno({
      consumoKwh: consumo, tarifa, investimento, cobertura, minimoKwh,
      inflacaoAno: e.inflacaoAno, degradacaoAno: e.degradacaoAno,
    });
    const pag = opcoesPagamento(investimento);
    const temValor = investimento > 0;

    const marco = (anos) => fmtBRL(ret.economiaPorAno.slice(0, anos).reduce((a, b) => a + b, 0));
    const tokens = {
      '{{solar.consumo}}': `${fmtNum(consumo)} kWh/mês`,
      '{{solar.tarifa}}': `${fmtBRL(tarifa)}/kWh`,
      '{{solar.tipo_ligacao}}': TIPOS[tipo],
      '{{solar.irradiacao}}': `${fmtNum(irr, 2)} kWh/m²/dia`,
      '{{solar.cobertura}}': `${fmtNum(cobertura * 100)}%`,
      '{{solar.kwp}}': `${fmtNum(dim.kWp, 2)} kWp`,
      '{{solar.modulos}}': `${dim.modulos} módulos de ${dim.modPotW} W`,
      '{{solar.geracao_mensal}}': `${fmtNum(dim.geracaoMensal)} kWh`,
      '{{solar.geracao_anual}}': `${fmtNum(dim.geracaoAnual)} kWh`,
      '{{solar.area}}': `${fmtNum(dim.areaM2, 1)} m²`,
      '{{solar.kit_nome}}': e.kit?.nome || 'Kit a definir',
      '{{solar.kit_descricao}}': e.kit?.descricao || '',
      '{{solar.investimento}}': temValor ? fmtBRL(investimento) : PENDENTE,
      '{{solar.fatura_atual}}': fmtBRL(ret.faturaSem),
      '{{solar.fatura_com}}': fmtBRL(ret.faturaCom),
      '{{solar.barra_com_pct}}': `${fmtNum(ret.faturaSem > 0 ? (ret.faturaCom / ret.faturaSem) * 100 : 0, 1)}%`,
      '{{solar.economia_mes}}': fmtBRL(ret.abatimentoMensal),
      '{{solar.economia_ano1}}': fmtBRL(ret.economiaAno1),
      '{{solar.economia_20}}': fmtBRL(ret.economiaTotal),
      '{{solar.payback}}': textoPayback(ret.paybackMeses, investimento),
      '{{solar.payback_anos}}': textoPaybackAnos(ret.paybackMeses, investimento),
      '{{solar.retorno_anual}}': `${fmtNum(ret.retornoAnualPct, 2)}%`,
      '{{solar.tir}}': Number.isFinite(ret.tirPct) ? `${fmtNum(ret.tirPct, 1)}% a.a.` : '—',
      '{{solar.marco_1}}': marco(1),
      '{{solar.marco_5}}': marco(5),
      '{{solar.marco_10}}': marco(10),
      '{{solar.marco_20}}': marco(20),
      '{{solar.avista}}': fmtBRL(pag.avista),
      '{{solar.avista_desconto}}': fmtBRL(pag.avistaDesconto),
      '{{solar.parc_entrada}}': fmtBRL(pag.parcelamento.entrada),
      '{{solar.parc_entrega}}': fmtBRL(pag.parcelamento.entrega),
      '{{solar.parc_ativacao}}': fmtBRL(pag.parcelamento.ativacao),
      '{{solar.taxa_fin}}': `${fmtNum(PADROES.taxaFinanciamento, 2)}% a.m.`,
      '{{solar.taxa_cartao}}': `${fmtNum(PADROES.taxaCartao, 2)}% a.m.`,
    };
    for (const p of pag.financiamento) {
      tokens[`{{solar.fin${p.n}_parc}}`] = fmtBRL(p.parcela);
      tokens[`{{solar.fin${p.n}_total}}`] = fmtBRL(p.total);
      tokens[`{{solar.fin${p.n}_juros}}`] = fmtBRL(p.juros);
    }
    for (const p of pag.cartao) {
      tokens[`{{solar.card${p.n}_parc}}`] = fmtBRL(p.parcela);
      tokens[`{{solar.card${p.n}_total}}`] = fmtBRL(p.total);
      tokens[`{{solar.card${p.n}_juros}}`] = fmtBRL(p.juros);
    }
    // Sem valor ainda (definido depois, no projeto): os campos que dependem dele ficam "A definir".
    if (!temValor) {
      for (const k of Object.keys(tokens)) {
        if (/solar\.(avista|parc_|fin\d|card\d|payback|retorno_anual|tir|marco_)/.test(k)) tokens[k] = PENDENTE;
      }
    }
    return { ok: true, tokens, calculo: { dim, ret, pag } };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Falha no cálculo solar.' };
  }
}
