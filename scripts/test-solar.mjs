// Testes do módulo solar. Rodar com: node scripts/test-solar.mjs
import assert from 'node:assert/strict';
import { dimensionarSistema, calcularRetorno, tabelaPrice, PADROES } from '../server/solar.mjs';

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

t('dimensiona 500 kWh/mês com irradiação 5,2', () => {
  const r = dimensionarSistema({ consumoKwh: 500, irradiacao: 5.2 });
  // kWp = 500 / (5.2*30*0.8) = 4,01 -> 8 módulos de 545 W = 4,36 kWp
  assert.equal(r.modulos, 8);
  assert.equal(r.kWp, 4.36);
  assert.equal(r.geracaoPorMes.length, 12);
  const media = r.geracaoPorMes.reduce((a, b) => a + b, 0) / 12;
  assert.ok(Math.abs(media - r.geracaoMensal) < 0.5);
});

t('dimensionar rejeita entrada inválida', () => {
  assert.throws(() => dimensionarSistema({ consumoKwh: 0, irradiacao: 5 }));
  assert.throws(() => dimensionarSistema({ consumoKwh: 300, irradiacao: 0 }));
});

t('padrões iguais às propostas da Vert', () => {
  assert.equal(PADROES.minimoKwh, 50);
  assert.equal(PADROES.inflacaoAno, 0.08);
  assert.equal(PADROES.degradacaoAno, 0.005);
  assert.equal(PADROES.horizonteAnos, 20);
});

t('proposta da Taiane (1.000 kWh, R$ 1,18): reproduz os números emitidos pela Vert', () => {
  const r = calcularRetorno({ consumoKwh: 1000, tarifa: 1.18, investimento: 17530.91 });
  assert.equal(r.faturaSem, 1180);
  assert.equal(r.faturaCom, 59);                 // taxa mínima de 50 kWh x R$ 1,18
  assert.equal(r.abatimentoMensal, 1121);        // "ECONOMIA MENSAL R$ 1.121,00"
  assert.equal(r.economiaAno1, 13452);           // "R$ 13.452,00 por ano"
  assert.ok(Math.abs(r.economiaTotal - 579977.87) < 0.05, `20 anos: ${r.economiaTotal}`);
  assert.ok(Math.abs(r.tirPct - 84.2) < 0.05, `TIR: ${r.tirPct}`);
  assert.ok(r.paybackMeses >= 15 && r.paybackMeses <= 16, `payback: ${r.paybackMeses}`); // "1,3 anos"
});

t('cobertura parcial: paga o consumo não coberto', () => {
  const r = calcularRetorno({ consumoKwh: 1000, tarifa: 1, investimento: 1000, cobertura: 0.8 });
  assert.equal(r.faturaCom, 200); // 20% de 1000 kWh x R$ 1,00 > 50 kWh x R$ 1,00
});

t('payback nulo quando não se paga no horizonte', () => {
  const r = calcularRetorno({ consumoKwh: 100, tarifa: 1.0, investimento: 1e9 });
  assert.equal(r.paybackMeses, null);
});

t('tabela Price: parcela de R$ 17.530,91 em 60x a 3,47% a.m. bate com a Vert (R$ 698,55)', () => {
  const p = tabelaPrice(17530.91, 3.47, 60);
  assert.ok(Math.abs(p - 698.55) < 0.05, `parcela: ${p}`);
});

console.log(`\n${ok} testes passaram.`);
