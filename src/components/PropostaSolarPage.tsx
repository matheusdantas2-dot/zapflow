// Tela própria de proposta solar: cliente, dimensionamento, kit (itens do catálogo),
// retorno e condições de pagamento, com cálculo ao vivo pelo servidor.
import React, { useEffect, useMemo, useState } from 'react';

type ItemForm = { key: string; product_id: string; nome: string; qtd: string; precoVenda: string; custo: string; modulo: boolean; potenciaW: string };
type Opcoes = { id: string; name: string; price: number };
type ContatoOpt = { id: string; name: string };
export type SolarPageInicial = {
  proposalId?: string;
  contactId?: string;
  templateId?: string;
  solar?: Record<string, unknown>;
};
type Props = {
  contacts: ContatoOpt[];
  products: Opcoes[];
  inicial?: SolarPageInicial;
  onVoltar: () => void;
  onSalvo: (proposalId: string) => void;
};

const PRESETS = [300, 500, 800, 1000, 1500, 2000];
const TEMPLATES = [
  { id: 'tpl_proposta_solar_completa', nome: 'Completa (7 páginas)' },
  { id: 'tpl_proposta_solar_resumo', nome: 'Resumo (1 página)' },
];
const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const novoKey = () => Math.random().toString(36).slice(2, 9);

function tokensValor(tokens: Record<string, string>, nome: string): string {
  return tokens[`{{solar.${nome}}}`] ?? '—';
}

export function PropostaSolarPage({ contacts, products, inicial, onVoltar, onSalvo }: Props) {
  const sj = (inicial?.solar ?? {}) as Record<string, unknown>;
  const [proposalId] = useState<string | undefined>(inicial?.proposalId);
  const [contactId, setContactId] = useState<string>(inicial?.contactId ?? '');
  const [templateId, setTemplateId] = useState<string>(inicial?.templateId || TEMPLATES[0].id);
  const [consumo, setConsumo] = useState<string>(String(sj.consumoKwh ?? ''));
  const [tarifa, setTarifa] = useState<string>(String(sj.tarifa ?? '1.18'));
  const [irradiacao, setIrradiacao] = useState<string>(String(sj.irradiacao ?? '5.2'));
  const [tipoLigacao, setTipoLigacao] = useState<string>(String(sj.tipoLigacao ?? 'monofasico'));
  const [eficiencia, setEficiencia] = useState<string>('0.8');
  const [coberturaPct, setCoberturaPct] = useState<string>('100');
  const [inflacaoPct, setInflacaoPct] = useState<string>('8');
  const [kitNome, setKitNome] = useState<string>(String(sj.kitNome ?? ''));
  const [kitConsumo, setKitConsumo] = useState<string>('');
  const [itens, setItens] = useState<ItemForm[]>(() =>
    ((sj.itens as Array<Record<string, unknown>>) ?? []).map((it) => ({
      key: novoKey(), product_id: '', nome: String(it.nome ?? ''), qtd: String(it.qtd ?? '1'),
      precoVenda: String(it.precoVenda ?? ''), custo: String(it.custo ?? ''), modulo: Boolean(it.modulo), potenciaW: String(it.potenciaW ?? ''),
    }))
  );
  const [tokens, setTokens] = useState<Record<string, string> | null>(null);
  const [kitTotais, setKitTotais] = useState<{ venda: number; custo: number; margemPct: number; kWp: number; modulos: number } | null>(null);
  const [erro, setErro] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const solarPayload = useMemo(() => ({
    consumoKwh: Number(consumo) || 0,
    tarifa: Number(tarifa) || 0,
    irradiacao: Number(irradiacao) || 0,
    tipoLigacao,
    eficiencia: Number(eficiencia) || 0.8,
    cobertura: (Number(coberturaPct) || 100) / 100,
    inflacaoAno: (Number(inflacaoPct) || 8) / 100,
    kitNome: kitNome || undefined,
    itens: itens.filter((i) => i.nome || i.product_id).map((i) => ({
      nome: i.nome, qtd: Number(i.qtd), precoVenda: Number(i.precoVenda) || 0,
      custo: Number(i.custo) || 0, modulo: i.modulo, potenciaW: Number(i.potenciaW) || 0,
    })),
  }), [consumo, tarifa, irradiacao, tipoLigacao, eficiencia, coberturaPct, inflacaoPct, kitNome, itens]);

  // Cálculo ao vivo (servidor é a fonte única das contas).
  useEffect(() => {
    if (!(Number(consumo) > 0)) { setTokens(null); setKitTotais(null); return; }
    const t = window.setTimeout(async () => {
      try {
        const r = await fetch('/api/solar/preview', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ solar: solarPayload }),
        });
        const out = await r.json();
        if (!r.ok || !out.ok) { setErro(out.error || 'Não foi possível calcular.'); setTokens(null); return; }
        setErro('');
        setTokens(out.tokens);
        setKitTotais(out.kit ? { venda: out.kit.venda, custo: out.kit.custo, margemPct: out.kit.margemPct, kWp: out.kit.kWp, modulos: out.kit.modulos } : null);
      } catch {
        setErro('Sem conexão para calcular agora.');
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [solarPayload, consumo]);

  const setItem = (key: string, patch: Partial<ItemForm>) => setItens((lista) => lista.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const addItem = () => setItens((lista) => [...lista, { key: novoKey(), product_id: '', nome: '', qtd: '1', precoVenda: '', custo: '', modulo: false, potenciaW: '' }]);
  const removeItem = (key: string) => setItens((lista) => lista.filter((i) => i.key !== key));

  const salvar = async () => {
    if (!contactId) { setErro('Escolha o cliente.'); return; }
    setBusy(true); setErro('');
    try {
      const r = await fetch('/api/documents/generate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact_id: contactId, doc_type: 'proposta', template_id: templateId,
          proposal_id: proposalId || undefined,
          solar: solarPayload,
        }),
      });
      const out = await r.json();
      if (!r.ok || !out.ok) throw new Error(out.error || 'Não foi possível salvar a proposta.');
      onSalvo(out.proposal.id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Falha ao salvar.');
    } finally {
      setBusy(false);
    }
  };

  const resumo = tokens;
  const pagamentoFin = [24, 36, 48, 60, 72, 84];
  const pagamentoCart = [10, 12, 18, 21];

  return (
    <div className="miolo proposal-module solar-page">
      <header className="solar-page-head">
        <div>
          <h2>{proposalId ? 'Editar proposta solar' : 'Nova proposta solar'}</h2>
          <small className="muted">Monte o kit, salve os itens e as condições. Os valores atualizam ao vivo.</small>
        </div>
        <div className="solar-page-acoes">
          <button type="button" className="btn" onClick={onVoltar}>Voltar</button>
          <button type="button" className="btn btn-acao" disabled={busy} onClick={salvar}>
            {busy ? 'Salvando…' : 'Salvar itens e condições'}
          </button>
        </div>
      </header>

      {erro ? <div className="error-banner">{erro}</div> : null}

      <div className="solar-page-grid">
        <section className="solar-card">
          <h3>Cliente e modelo</h3>
          <label>Cliente
            <select value={contactId} disabled={Boolean(proposalId)} onChange={(e) => setContactId(e.target.value)}>
              <option value="">Escolha o cliente</option>
              {contacts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>Modelo do documento
            <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
              {TEMPLATES.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
            </select>
          </label>

          <h3>Dimensionamento</h3>
          <div className="sys-form-grid">
            <label>Consumo (kWh/mês)<input type="number" min="1" className="mono" value={consumo} onChange={(e) => setConsumo(e.target.value)} /></label>
            <label>Tarifa (R$/kWh)<input type="number" min="0.01" step="0.01" className="mono" value={tarifa} onChange={(e) => setTarifa(e.target.value)} /></label>
            <label>Irradiação (kWh/m²/dia)<input type="number" min="0.1" step="0.1" className="mono" value={irradiacao} onChange={(e) => setIrradiacao(e.target.value)} /></label>
            <label>Eficiência<input type="number" min="0.5" max="0.95" step="0.01" className="mono" value={eficiencia} onChange={(e) => setEficiencia(e.target.value)} /></label>
            <label>Cobertura (%)<input type="number" min="1" max="150" className="mono" value={coberturaPct} onChange={(e) => setCoberturaPct(e.target.value)} /></label>
            <label>Inflação de energia (% a.a.)<input type="number" min="0" step="0.1" className="mono" value={inflacaoPct} onChange={(e) => setInflacaoPct(e.target.value)} /></label>
            <label>Ligação
              <select value={tipoLigacao} onChange={(e) => setTipoLigacao(e.target.value)}>
                <option value="monofasico">Monofásico</option>
                <option value="bifasico">Bifásico</option>
                <option value="trifasico">Trifásico</option>
              </select>
            </label>
          </div>
          <div className="solar-resultado-mini">
            <div><small>Potência</small><strong>{resumo ? tokensValor(resumo, 'kwp') : '—'}</strong></div>
            <div><small>Geração</small><strong>{resumo ? tokensValor(resumo, 'geracao_mensal') : '—'}</strong></div>
          </div>
        </section>

        <section className="solar-card">
          <h3>Kit de geração</h3>
          <div className="solar-kit-presets">
            {PRESETS.map((k) => (
              <button key={k} type="button" className={kitConsumo === String(k) ? 'btn btn-acao' : 'btn'}
                onClick={() => { setKitConsumo(String(k)); setKitNome(`Kit ${k.toLocaleString('pt-BR')} kWh`); }}>
                Kit {k.toLocaleString('pt-BR')} kWh
              </button>
            ))}
          </div>
          <div className="sys-form-grid">
            <label>Nome do kit (na proposta)<input maxLength={120} value={kitNome} onChange={(e) => setKitNome(e.target.value)} /></label>
            <label>Consumo de referência (kWh/mês)<input type="number" min="0" className="mono" value={kitConsumo} onChange={(e) => setKitConsumo(e.target.value)} /></label>
          </div>

          <div className="solar-itens-head">
            <strong>Itens do sistema (catálogo)</strong>
            <button type="button" className="btn" onClick={addItem}>+ Adicionar item</button>
          </div>
          {itens.length === 0 ? <p className="muted">Adicione módulos, inversor, estrutura e serviços.</p> : null}
          {itens.map((it) => (
            <div key={it.key} className="solar-item-row">
              <select value={it.product_id}
                onChange={(e) => {
                  const p = products.find((x) => x.id === e.target.value);
                  setItem(it.key, { product_id: e.target.value, nome: p?.name ?? '', precoVenda: p ? String(p.price) : it.precoVenda });
                }}>
                <option value="">Escolha do catálogo</option>
                {products.map((p) => <option key={p.id} value={p.id}>{p.name} · {brl(p.price)}</option>)}
              </select>
              <input type="number" min="1" className="mono" placeholder="Qtd" value={it.qtd} onChange={(e) => setItem(it.key, { qtd: e.target.value })} />
              <input type="number" min="0" step="0.01" className="mono" placeholder="Venda" value={it.precoVenda} onChange={(e) => setItem(it.key, { precoVenda: e.target.value })} />
              <input type="number" min="0" step="0.01" className="mono" placeholder="Custo" value={it.custo} onChange={(e) => setItem(it.key, { custo: e.target.value })} />
              <label className="solar-modulo"><input type="checkbox" checked={it.modulo} onChange={(e) => setItem(it.key, { modulo: e.target.checked })} /> Módulo</label>
              <input type="number" min="0" className="mono" placeholder="W" disabled={!it.modulo} value={it.potenciaW} onChange={(e) => setItem(it.key, { potenciaW: e.target.value })} />
              <button type="button" className="btn" onClick={() => removeItem(it.key)}>Remover</button>
            </div>
          ))}

          <div className="solar-totais">
            <span>Custo <strong>{kitTotais ? brl(kitTotais.custo) : '—'}</strong></span>
            <span>Venda <strong>{kitTotais ? brl(kitTotais.venda) : '—'}</strong></span>
            <span>Margem <strong>{kitTotais ? `${kitTotais.margemPct.toFixed(1)}%` : '—'}</strong></span>
            <span>Sistema <strong>{kitTotais ? `${kitTotais.kWp} kWp` : '—'}</strong></span>
          </div>
        </section>
      </div>

      <section className="solar-card solar-retorno">
        <h3>Retorno do investimento</h3>
        <div className="solar-cards">
          <div><small>Investimento</small><strong>{resumo ? tokensValor(resumo, 'investimento') : '—'}</strong></div>
          <div><small>Economia / mês</small><strong>{resumo ? tokensValor(resumo, 'economia_mes') : '—'}</strong></div>
          <div><small>Economia no 1º ano</small><strong>{resumo ? tokensValor(resumo, 'economia_ano1') : '—'}</strong></div>
          <div><small>Payback</small><strong>{resumo ? tokensValor(resumo, 'payback_anos') : '—'}</strong></div>
          <div><small>Economia em 20 anos</small><strong>{resumo ? tokensValor(resumo, 'economia_20') : '—'}</strong></div>
          <div><small>TIR 20 anos</small><strong>{resumo ? tokensValor(resumo, 'tir') : '—'}</strong></div>
        </div>
      </section>

      <div className="solar-page-grid">
        <section className="solar-card">
          <h3>Pagamento à vista e parcelado</h3>
          <div className="solar-cards">
            <div><small>À vista (5% off)</small><strong>{resumo ? tokensValor(resumo, 'avista') : '—'}</strong></div>
            <div><small>Entrada 50%</small><strong>{resumo ? tokensValor(resumo, 'parc_entrada') : '—'}</strong></div>
            <div><small>Entrega 30%</small><strong>{resumo ? tokensValor(resumo, 'parc_entrega') : '—'}</strong></div>
            <div><small>Ativação 20%</small><strong>{resumo ? tokensValor(resumo, 'parc_ativacao') : '—'}</strong></div>
          </div>
        </section>
        <section className="solar-card">
          <h3>Financiamento e cartão (parcela)</h3>
          <table className="solar-tabela">
            <tbody>
              {pagamentoFin.map((n) => (
                <tr key={`f${n}`}><td>{n}x financiamento</td><td className="mono">{resumo ? tokensValor(resumo, `fin${n}_parc`) : '—'}</td></tr>
              ))}
              {pagamentoCart.map((n) => (
                <tr key={`c${n}`}><td>{n}x cartão</td><td className="mono">{resumo ? tokensValor(resumo, `card${n}_parc`) : '—'}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
