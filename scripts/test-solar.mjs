// Testes do módulo solar. Rodar com: node scripts/test-solar.mjs
import assert from 'node:assert/strict';
import { dimensionarSistema, faturaComSolar, calcularRetorno, DISPONIBILIDADE_KWH } from '../server/solar.mjs';

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

t('dimensiona 500 kWh/mês com irradiação 5,2', () => {
  const r = dimensionarSistema({ consumoKwh: 500, irradiacao: 5.2 });
  // kWp = 500 / (5.2*30*0.8) = 4,006 -> 4,01 kWp -> 8 módulos de 545 W = 4,36 kWp
  assert.equal(r.modulos, 8);
  assert.equal(r.kWp, 4.36);
  assert.equal(r.geracaoPorMes.length, 12);
  const media = r.geracaoPorMes.reduce((a, b) => a + b, 0) / 12;
  assert.ok(Math.abs(media - r.geracaoMensal) < 0.5, 'média sazonal deve ser igual à geração mensal');
});

t('dimensionar rejeita entrada inválida', () => {
  assert.throws(() => dimensionarSistema({ consumoKwh: 0, irradiacao: 5 }));
  assert.throws(() => dimensionarSistema({ consumoKwh: 300, irradiacao: 0 }));
});

t('taxa de disponibilidade por tipo de ligação', () => {
  assert.equal(DISPONIBILIDADE_KWH.monofasico, 30);
  // fatura 600, tarifa 1,18: 12% = 72; monofásico mínimo 30*1,18 = 35,4 -> 72
  assert.equal(faturaComSolar({ faturaSem: 600, tarifa: 1.18, tipoLigacao: 'monofasico' }), 72);
  // trifásico mínimo 100*1,18 = 118 > 72 -> 118
  assert.equal(faturaComSolar({ faturaSem: 600, tarifa: 1.18, tipoLigacao: 'trifasico' }), 118);
});

t('tipo de ligação inválido lança erro', () => {
  assert.throws(() => faturaComSolar({ faturaSem: 600, tarifa: 1.18, tipoLigacao: 'x' }));
});

t('retorno: economia do ano 1 e payback', () => {
  const r = calcularRetorno({ consumoKwh: 500, tarifa: 1.18, investimento: 18000 });
  assert.equal(r.faturaSem, 590);
  // fatura com solar = max(590*0.12=70.8, 30*1.18=35.4) = 70.8
  assert.equal(r.faturaCom, 70.8);
  assert.equal(r.economiaAno1, round2((590 - 70.8) * 12));
  assert.ok(r.paybackMeses > 0 && r.paybackMeses < 25 * 12);
  assert.equal(r.economiaPorAno.length, 25);
  assert.ok(r.economiaPorAno[1] > r.economiaPorAno[0], 'inflação de energia deve superar degradação');
});

t('payback nulo quando não se paga no horizonte', () => {
  const r = calcularRetorno({ consumoKwh: 100, tarifa: 1.0, investimento: 1e9 });
  assert.equal(r.paybackMeses, null);
});

function round2(v) { return Math.round(v * 100) / 100; }
console.log(`\n${ok} testes passaram.`);
