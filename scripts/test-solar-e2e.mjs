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
db.prepare("INSERT INTO contacts (id, name, phone, stage, niche, deal_value, dossier_json, created_at) VALUES (?, ?, ?, 'novo', 'energia solar', 0, '{}', ?)")
  .run(contactId, 'Cliente Teste Solar', phone, new Date().toISOString());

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

try {
  await t('proposta solar gera PDF com valores calculados', async () => {
    const r = await gerar({
      template_id: 'tpl_proposta_solar',
      solar: { consumoKwh: 500, tarifa: 1.18, irradiacao: 5.2, tipoLigacao: 'monofasico' },
    });
    assert.equal(r.status, 201, JSON.stringify(r.body));
    const md = r.body.proposal.content_md;
    assert.ok(md.includes('4,36 kWp'), 'potência não apareceu no documento');
    assert.ok(md.includes('8 módulos de 545 W'), 'módulos não apareceram');
    assert.ok(!md.includes('{{'), 'sobrou placeholder sem substituir');
    assert.ok(r.body.proposal.a4_json || r.body.proposal.content_md, 'documento vazio');
  });

  await t('dados solares ficam salvos na proposta', async () => {
    const row = db.prepare('SELECT solar_json FROM proposals WHERE id = ?').get(
      (await gerar({ template_id: 'tpl_proposta_solar', solar: { consumoKwh: 300, tarifa: 1.0, irradiacao: 5 } })).body.proposal.id
    );
    const salvo = JSON.parse(row.solar_json);
    assert.equal(salvo.consumoKwh, 300);
  });

  await t('proposta comum (sem solar) não mostra campos solares', async () => {
    const r = await gerar({});
    assert.equal(r.status, 201, JSON.stringify(r.body));
    assert.ok(!r.body.proposal.content_md.includes('{{solar'), 'campo solar sem valor vazou');
  });

  await t('entrada solar inválida devolve 400 com mensagem', async () => {
    const r = await gerar({ template_id: 'tpl_proposta_solar', solar: { consumoKwh: 0, tarifa: 1.18, irradiacao: 5.2 } });
    assert.equal(r.status, 400);
    assert.match(r.body.error, /consumo/i);
  });
} finally {
  server.close();
  db.prepare('DELETE FROM contacts WHERE id = ?').run(contactId);
}
console.log(`\n${ok} testes passaram.`);
