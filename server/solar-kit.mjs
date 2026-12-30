// Kit de geração: itens do catálogo (módulos, inversor, estrutura, serviços) com quantidade,
// preço de venda e custo. Venda = soma dos itens; kWp = módulos x potência de cada módulo.
// Funções puras, sem I/O.

export const KIT_PRESETS = [300, 500, 800, 1000, 1500, 2000].map((k) => ({
  id: `k${k}`,
  nome: `Kit ${k} kWh`,
  consumoKwh: k,
}));

const r2 = (v) => Math.round(v * 100) / 100;

/**
 * @param {Array<{nome?:string, qtd:number|string, precoVenda:number|string, custo?:number|string,
 *                modulo?:boolean, potenciaW?:number|string}>} itens
 */
export function calcularKit(itens) {
  const lista = Array.isArray(itens) ? itens : [];
  let venda = 0;
  let custo = 0;
  let kWp = 0;
  let modulos = 0;
  for (const it of lista) {
    const nome = it.nome || 'item';
    const qtd = Number(it.qtd);
    const preco = Number(it.precoVenda) || 0;
    const custoUnit = Number(it.custo) || 0;
    if (!Number.isInteger(qtd) || qtd <= 0) throw new Error(`Quantidade inválida em "${nome}".`);
    if (preco < 0) throw new Error(`Preço inválido em "${nome}".`);
    venda += qtd * preco;
    custo += qtd * custoUnit;
    const watts = Number(it.potenciaW) || 0;
    if (it.modulo && watts > 0) {
      modulos += qtd;
      kWp += (qtd * watts) / 1000;
    }
  }
  const margem = venda > 0 ? (venda - custo) / venda : 0;
  return {
    venda: r2(venda),
    custo: r2(custo),
    margemPct: r2(margem * 100),
    modulos,
    kWp: r2(kWp),
    quantidadeItens: lista.length,
  };
}

/** Resumo curto dos itens para a proposta, ex.: "8x Painel 550W · 1x Inversor 5kW". */
export function descreverItens(itens) {
  return (Array.isArray(itens) ? itens : [])
    .filter((it) => it && it.nome && Number(it.qtd) > 0)
    .map((it) => `${Number(it.qtd)}x ${it.nome}`)
    .join(' · ');
}
