// Testes dos campos da proposta solar (valores da proposta da Taiane, emitida pela Vert).
// Rodar com: node scripts/test-solar-proposta.mjs
import assert from 'node:assert/strict';
import { montarTokensSolar, listarTokensSolar } from '../server/solar-proposta.mjs';

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

const taiane = {
  consumoKwh: 1000, tarifa: 1.18, irradiacao: 5.2, tipoLigacao: 'monofasico',
  investimento: 17530.91, kit: { nome: 'Kit 1.000 kWh', descricao: '1x Inversor String 8kW', preco: 17530.91 },
};

t('gera todos os campos do modelo completo', () => {
  const r = montarTokensSolar(taiane);
  assert.equal(r.ok, true, r.error);
  for (const k of listarTokensSolar()) {
    assert.ok(typeof r.tokens[k] === 'string' && r.tokens[k].length > 0, `faltou ${k}`);
  }
});

t('valores iguais aos da proposta da Taiane', () => {
  const v = montarTokensSolar(taiane).tokens;
  assert.equal(v['{{solar.economia_mes}}'], 'R$ 1.121,00');
  assert.equal(v['{{solar.economia_ano1}}'], 'R$ 13.452,00');
  assert.equal(v['{{solar.economia_20}}'], 'R$ 579.977,86');
  assert.equal(v['{{solar.tir}}'], '84,2% a.a.');
  assert.equal(v['{{solar.payback_anos}}'], '1,3 anos');
  // Potência calculada pelo consumo (não pelo kit): 15 módulos de 545 W = 8,18 kWp.
  // A proposta da Taiane usa o kit real (12 módulos, 7,26 kWp). Ver nota no PR.
  assert.equal(v['{{solar.kwp}}'], '8,18 kWp');
  assert.equal(v['{{solar.avista}}'], 'R$ 16.654,36');
  assert.equal(v['{{solar.avista_desconto}}'], 'R$ 876,55');
  assert.equal(v['{{solar.parc_entrada}}'], 'R$ 8.765,46');
  assert.equal(v['{{solar.parc_entrega}}'], 'R$ 5.259,27');
  assert.equal(v['{{solar.parc_ativacao}}'], 'R$ 3.506,18');
  assert.equal(v['{{solar.fin60_parc}}'], 'R$ 698,55');
  assert.equal(v['{{solar.fin84_parc}}'], 'R$ 645,07');
  assert.equal(v['{{solar.fin24_total}}'], 'R$ 26.118,30');
  assert.equal(v['{{solar.card12_parc}}'], 'R$ 1.760,14');
  assert.equal(v['{{solar.card12_total}}'], 'R$ 21.121,69');
  assert.equal(v['{{solar.marco_1}}'], 'R$ 13.452,00');
  assert.equal(v['{{solar.marco_20}}'], 'R$ 579.977,86');
  assert.equal(v['{{solar.kit_nome}}'], 'Kit 1.000 kWh');
  assert.equal(v['{{solar.cobertura}}'], '100%');
});

t('barra "com solar" proporcional à fatura', () => {
  const v = montarTokensSolar(taiane).tokens;
  assert.equal(v['{{solar.barra_com_pct}}'], '5,0%');   // 59 / 1180
});

t('sem valor ainda: campos que dependem do investimento ficam "A definir"', () => {
  const r = montarTokensSolar({ ...taiane, investimento: 0, kit: null });
  assert.equal(r.ok, true, r.error);
  assert.equal(r.tokens['{{solar.investimento}}'], 'A definir');
  assert.equal(r.tokens['{{solar.payback_anos}}'], 'A definir');
  assert.equal(r.tokens['{{solar.avista}}'], 'A definir');
  assert.equal(r.tokens['{{solar.fin60_parc}}'], 'A definir');
  // Economia de energia não depende do valor, então continua preenchida.
  assert.equal(r.tokens['{{solar.economia_mes}}'], 'R$ 1.121,00');
});

t('erros de entrada são retornados, não lançados', () => {
  assert.equal(montarTokensSolar({ ...taiane, consumoKwh: 0 }).ok, false);
  assert.equal(montarTokensSolar({ ...taiane, tarifa: '' }).ok, false);
  assert.equal(montarTokensSolar({ ...taiane, irradiacao: null }).ok, false);
  assert.equal(montarTokensSolar({ ...taiane, tipoLigacao: 'x' }).ok, false);
});

t('kit sem descrição fica em branco (sem traço)', () => {
  const v = montarTokensSolar({ ...taiane, kit: { nome: 'Kit X', descricao: '', preco: 1 } }).tokens;
  assert.equal(v['{{solar.kit_descricao}}'], '');
});

console.log(`\n${ok} testes passaram.`);
