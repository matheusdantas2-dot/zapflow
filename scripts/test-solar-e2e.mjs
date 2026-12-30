// Teste de ponta a ponta da proposta solar: rota HTTP -> cálculo -> doc_engine.py -> SQLite.
// Usa o banco de arquivo do modo de teste (não o :memory:), porque o motor Python lê o arquivo.
// Rodar com: node scripts/test-solar-e2e.mjs
process.env.NODE_ENV = 'test';
delete process.env.ZAPFLOW_TEST_MEMORY;
process.env.TZ = 'America/Sao_Paulo';

import assert from 'node:assert/strict';
import express from 'express';
const { db, DB_PATH, uid } = await import('../server/db.mjs');
const { registerDocTemplateRoutes } = await import('../server/doc-templates.mjs');

if (DB_PATH === ':memory:') throw new Error('Este teste precisa de banco em arquivo.');

const phone = `5571${Date.now().toString().slice(-8)}`;
const contactId = uid('ct');
const kitId = uid('prod');
db.prepare("INSERT INTO contacts (id, name, phone, stage, niche, deal_value, dossier_json, created_at) VALUES (?, ?, ?, 'novo', 'energia solar', 0, '{}', ?)")
  .run(contactId, 'Cliente Teste Solar', phone, new Date().toISOString());
db.prepare("INSERT INTO products (id, name, category, price, stock, description, pitch, active, created_at) VALUES (?, 'Kit 1.000 kWh', 'Kit', 17530.91, -1, '1x Inversor String 8kW', '', 1, ?)")
  .run(kitId, new Date().toISOString());

const app = express();
app.use(express.json());
registerDocTemplateRoutes(app, { callBYOK: async () => ({ text: '' }) });
const server = await new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });
const base = `http://127.0.0.1:${server.address().port}`;

async function gerar(corpo) {
  const r = await fetch(`${base}/api/documents/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ contact_id: contactId, doc_type: 'proposta', amount: 18000, ...corpo }),
  });
  return { status: r.status, body: await r.json() };
}

let ok = 0;
const t = async (nome, fn) => { await fn(); ok++; console.log('ok -', nome); };
const solar = { consumoKwh: 500, tarifa: 1.18, irradiacao: 5.2, tipoLigacao: 'monofasico' };

try {
  await t('proposta solar gera documento com valores calculados', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar', solar });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('4,36 kWp'), 'potência não apareceu');
    assert.ok(md.includes('8 módulos de 545 W'), 'módulos não apareceram');
    assert.ok(!md.includes('{{'), 'sobrou placeholder sem substituir');
  });

  await t('dados solares ficam salvos na proposta', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar', solar: { ...solar, consumoKwh: 300, tarifa: 1.0, irradiacao: 5 } });
    const row = db.prepare('SELECT solar_json FROM proposals WHERE id = ?').get(r.body.proposal.id);
    assert.equal(JSON.parse(row.solar_json).consumoKwh, 300);
  });

  await t('proposta comum (sem solar) não mostra campos solares', async () => {
    const r = await gerar({});
    assert.equal(r.status, 201, JSON.stringify(r.body));
    assert.ok(!r.body.proposal.content_md.includes('{{solar'), 'campo solar sem valor vazou');
  });

  await t('entrada solar inválida devolve 400 com mensagem', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar', solar: { ...solar, consumoKwh: 0 } });
    assert.equal(r.status, 400);
    assert.match(r.body.error, /consumo/i);
  });

  await t('modelo Resumo (Vert) com kit: investimento vem do kit', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar_resumo', product_id: kitId, amount: undefined, solar: { ...solar, consumoKwh: 1000 } });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('PROPOSTA RESUMO'), 'título do resumo');
    assert.ok(md.includes('R$ 17.530,91'), 'investimento do kit');
    assert.ok(md.includes('R$ 16.654,36'), 'valor à vista');
    assert.ok(md.includes('1,3 anos'), 'payback em anos');
    assert.ok(md.includes('1x Inversor String 8kW'), 'descrição do kit');
    assert.ok(!md.includes('{{'), 'placeholder sobrou no resumo');
  });

  await t('modelo Completa (Vert) com 7 páginas preenchidas', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar_completa', product_id: kitId, amount: undefined, solar: { ...solar, consumoKwh: 1000 } });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('PROPOSTA COMERCIAL'), 'capa');
    assert.ok(md.includes('SOBRE A VERT ENERGIE'), 'página sobre');
    assert.ok(md.includes('FORMAS DE PAGAMENTO'), 'página de pagamento');
    assert.ok(md.includes('R$ 26.118,30'), 'financiamento 24x');
    assert.ok(md.includes('R$ 1.760,14'), 'cartão 12x');
    assert.ok(md.includes('ACEITE E PRÓXIMOS PASSOS'), 'página de aceite');
    assert.ok(!md.includes('{{'), 'placeholder sobrou na completa');
  });

  await t('proposta solar sem kit nem valor: gera com "A definir"', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar_resumo', amount: undefined, solar });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('A definir'), 'valor pendente deve aparecer como A definir');
    assert.ok(!md.includes('R$ 0,00'), 'não pode sair R$ 0,00 no lugar do valor');
    assert.ok(!md.includes('{{'), 'placeholder sobrou');
  });

  await t('modelos Vert não trazem cabeçalho/rodapé padrão do ZapFlow', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar_completa', product_id: kitId, amount: undefined, solar: { ...solar, consumoKwh: 1000 } });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const a4 = JSON.parse(r.body.proposal.a4_json);
    assert.ok(!String(a4.cabecalho).includes('ZapFlow OS'), 'cabeçalho padrão apareceu');
    assert.ok(!String(a4.rodape).includes('ZapFlow OS'), 'rodapé padrão apareceu');
    assert.ok(String(a4.corpo).includes('solar-paginas'), 'corpo deve ser o modelo paginado');
  });
  await t('itens do kit definem o valor e a potência no documento', async () => {
    const itens = [
      { nome: 'Painel 550W Bifacial', qtd: 8, precoVenda: 980, custo: 700, modulo: true, potenciaW: 550 },
      { nome: 'Inversor String 5kW', qtd: 1, precoVenda: 4200, custo: 3000, modulo: false, potenciaW: 0 },
    ];
    const r = await gerar({ template_id: 'tpl_proposta_solar_resumo', amount: undefined, solar: { ...solar, itens, kitNome: 'Kit 500 kWh' } });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('R$ 12.040,00'), 'venda dos itens');
    assert.ok(md.includes('4,40 kWp'), 'potência dos módulos');
    assert.ok(md.includes('Kit 500 kWh'), 'nome do kit');
    assert.ok(md.includes('8x Painel 550W Bifacial'), 'descrição dos itens');
  });

  await t('salvar itens atualiza a mesma proposta e o valor', async () => {
    const criada = await gerar({ template_id: 'tpl_proposta_solar_resumo', amount: undefined, solar });
    assert.equal(criada.status, 201, JSON.stringify(criada.body));
    const id = criada.body.proposal.id;
    const itens = [{ nome: 'Painel 550W', qtd: 10, precoVenda: 1000, custo: 0, modulo: true, potenciaW: 550 }];
    const atual = await gerar({ proposal_id: id, template_id: 'tpl_proposta_solar_resumo', amount: undefined, solar: { ...solar, itens } });
    assert.equal(atual.status, 201, JSON.stringify(atual.body));
    assert.equal(atual.body.proposal.id, id, 'deve atualizar a mesma proposta');
    assert.equal(atual.body.proposal.amount, 10000);
    assert.ok(atual.body.proposal.content_md.includes('R$ 10.000,00'));
    const linhas = db.prepare("SELECT COUNT(*) n FROM proposals WHERE id = ?").get(id);
    assert.equal(linhas.n, 1);
  });

  await t('itens com quantidade inválida devolvem 400', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar_resumo', amount: undefined, solar: { ...solar, itens: [{ nome: 'Painel', qtd: 0, precoVenda: 10 }] } });
    assert.equal(r.status, 400);
    assert.match(r.body.error, /Painel/);
  });

  await t('pré-visualização ao vivo calcula com os itens, sem gravar nada', async () => {
    const antes = db.prepare('SELECT COUNT(*) n FROM proposals WHERE contact_id = ?').get(contactId).n;
    const r = await fetch(`${base}/api/solar/preview`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ solar: { ...solar, itens: [
        { nome: 'Painel 550W', qtd: 8, precoVenda: 980, custo: 700, modulo: true, potenciaW: 550 },
        { nome: 'Inversor 5kW', qtd: 1, precoVenda: 4200, custo: 3000, modulo: false, potenciaW: 0 },
      ] } }),
    });
    const out = await r.json();
    assert.equal(r.status, 200, JSON.stringify(out));
    assert.equal(out.kit.venda, 12040);
    assert.equal(out.tokens['{{solar.kwp}}'], '4,40 kWp');
    assert.equal(out.tokens['{{solar.investimento}}'], 'R$ 12.040,00');
    const depois = db.prepare('SELECT COUNT(*) n FROM proposals WHERE contact_id = ?').get(contactId).n;
    assert.equal(depois, antes, 'preview não pode gravar proposta');
  });

} finally {
  server.close();
  db.prepare('DELETE FROM contacts WHERE id = ?').run(contactId);
  db.prepare('DELETE FROM products WHERE id = ?').run(kitId);
}
console.log(`\n${ok} testes passaram.`);
