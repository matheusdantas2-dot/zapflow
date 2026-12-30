// Testes do kit de geração (itens do catálogo). Rodar com: node scripts/test-solar-kit.mjs
import assert from 'node:assert/strict';
import { calcularKit, descreverItens, KIT_PRESETS } from '../server/solar-kit.mjs';
import { dimensionarComKit } from '../server/solar.mjs';

let ok = 0;
const t = (nome, fn) => { fn(); ok++; console.log('ok -', nome); };

const itensTela = [
  { nome: 'Painel 550W Bifacial - Canadian Solar', qtd: 8, precoVenda: 980, custo: 0, modulo: true, potenciaW: 550 },
  { nome: 'Inversor String 5kW - Growatt', qtd: 1, precoVenda: 4200, custo: 0, modulo: false, potenciaW: 0 },
];

t('kit da tela: venda R$ 12.040 e 4,40 kWp', () => {
  const k = calcularKit(itensTela);
  assert.equal(k.venda, 12040);
  assert.equal(k.kWp, 4.4);
  assert.equal(k.modulos, 8);
});

t('custo e margem a partir dos custos informados', () => {
  const k = calcularKit([{ ...itensTela[0], custo: 700 }, { ...itensTela[1], custo: 3000 }]);
  assert.equal(k.custo, 8600);
  assert.equal(k.margemPct, 28.57);
});

t('inversor não entra na potência do sistema', () => {
  const k = calcularKit([{ ...itensTela[1], potenciaW: 5000 }]);
  assert.equal(k.kWp, 0);
});

t('quantidade inválida gera erro com o nome do item', () => {
  assert.throws(() => calcularKit([{ nome: 'Painel X', qtd: 0, precoVenda: 10 }]), /Painel X/);
  assert.throws(() => calcularKit([{ nome: 'Painel X', qtd: 1.5, precoVenda: 10 }]), /Painel X/);
});

t('lista vazia: venda zero (o servidor usa o valor do kit ou o digitado)', () => {
  assert.equal(calcularKit([]).venda, 0);
});

t('descrição para a proposta', () => {
  assert.equal(descreverItens(itensTela), '8x Painel 550W Bifacial - Canadian Solar · 1x Inversor String 5kW - Growatt');
});

t('dimensionamento com kit usa a potência dos itens', () => {
  const d = dimensionarComKit({ kWp: 4.4, modulos: 8, irradiacao: 5.2, eficiencia: 0.8 });
  assert.equal(d.kWp, 4.4);
  assert.equal(d.modPotW, 550);
  assert.ok(Math.abs(d.geracaoMensal - 4.4 * 5.2 * 30 * 0.8) < 0.1);
});

t('presets de kit', () => {
  assert.deepEqual(KIT_PRESETS.map((k) => k.consumoKwh), [300, 500, 800, 1000, 1500, 2000]);
});

console.log(`\n${ok} testes passaram.`);
