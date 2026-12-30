// Testes dos campos da proposta solar. Rodar com: node scripts/test-solar-proposta.mjs
import assert from 'node:assert/strict';
import { montarTokensSolar, TOKENS_SOLAR } from '../server/solar-proposta.mjs';

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

const exemplo = { consumoKwh: 500, tarifa: 1.18, irradiacao: 5.2, tipoLigacao: 'monofasico', investimento: 18000 };

t('gera todos os campos do modelo', () => {
  const r = montarTokensSolar(exemplo);
  assert.equal(r.ok, true);
  for (const k of TOKENS_SOLAR) assert.ok(typeof r.tokens[k] === 'string' && r.tokens[k].length > 0, `faltou ${k}`);
});

t('formata em pt-BR', () => {
  const r = montarTokensSolar(exemplo);
  assert.equal(r.tokens['{{solar.kwp}}'], '4,36 kWp');
  assert.equal(r.tokens['{{solar.modulos}}'], '8 módulos de 545 W');
  assert.equal(r.tokens['{{solar.fatura_atual}}'], 'R$ 590,00');
  assert.match(r.tokens['{{solar.economia_25}}'], /^R\$ \d{1,3}(\.\d{3})*,\d{2}$/);
});

t('payback em anos e meses', () => {
  const r = montarTokensSolar(exemplo);
  assert.match(r.tokens['{{solar.payback}}'], /ano\(s\)|mês\(es\)/);
});

t('sem investimento: payback e retorno ficam em branco', () => {
  const r = montarTokensSolar({ ...exemplo, investimento: 0 });
  assert.equal(r.tokens['{{solar.payback}}'], '—');
  assert.equal(r.tokens['{{solar.retorno_anual}}'], '—');
});

t('payback que não se paga no horizonte', () => {
  const r = montarTokensSolar({ ...exemplo, investimento: 1e9 });
  assert.equal(r.tokens['{{solar.payback}}'], 'Não se paga no horizonte de 25 anos');
});

t('erros de entrada são retornados, não lançados', () => {
  assert.equal(montarTokensSolar({ ...exemplo, consumoKwh: 0 }).ok, false);
  assert.equal(montarTokensSolar({ ...exemplo, tarifa: '' }).ok, false);
  assert.equal(montarTokensSolar({ ...exemplo, irradiacao: null }).ok, false);
  assert.equal(montarTokensSolar({ ...exemplo, tipoLigacao: 'x' }).ok, false);
});

console.log(`\n${ok} testes passaram.`);
