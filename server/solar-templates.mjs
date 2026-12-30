// Modelos de proposta solar no padrão visual da Vert Energie.
// Texto com campos {{solar.*}}, {{cliente.*}}, {{proposta.*}} e {{produto.*}}, preenchidos pelo doc_engine.py.
// Estilos inline para o PDF sair igual ao modelo, sem depender do tema do editor.
import { VERT_LOGO_BRANCO, VERT_LOGO_COLOR } from './vert-logo.mjs';

const C = { escuro: '#0d5234', medio: '#2d9e64', verde: '#5ee89a', suave: '#e8f6ee', texto: '#1e1e1e', mudo: '#787878', borda: '#e1e6e4' };
const RODAPE_VERT = 'Vert Energie Comércio e Serviços Elétricos Ltda · CNPJ 45.517.241/0001-40 · Av. Tancredo Neves, 620 · Salvador/BA · (71) 99999-0000 · contato@vertenergie.com.br';

// Cabeçalho e rodapé comuns às páginas internas.
const cabecalho = (titulo) => `<div style="background:${C.escuro};color:#fff;padding:10px 16px;display:flex;justify-content:space-between;align-items:center;font-family:Arial,Helvetica,sans-serif;font-size:9pt;">
  <img src="${VERT_LOGO_BRANCO}" alt="Vert Energie" style="height:30px;" />
  <span style="color:${C.verde};">${titulo} · {{proposta.codigo}}</span>
</div>`;
const rodape = `<div style="border-top:1px solid ${C.borda};margin-top:14px;padding-top:6px;font-family:Arial,Helvetica,sans-serif;font-size:7.5pt;color:${C.mudo};">${RODAPE_VERT}<br/>Proposta {{proposta.codigo}} · Validade {{proposta.validade}}</div>`;
const titulo = (t) => `<div style="border-left:5px solid ${C.escuro};padding-left:10px;margin:18px 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:12pt;font-weight:bold;color:${C.escuro};">${t}</div>`;
const card = (rotulo, valor, sub, escuro = false) => `<div style="background:${escuro ? C.escuro : C.suave};color:${escuro ? '#fff' : C.escuro};border-radius:8px;padding:10px 12px;font-family:Arial,Helvetica,sans-serif;">
  <div style="font-size:7.5pt;letter-spacing:.5px;color:${escuro ? C.verde : C.mudo};text-transform:uppercase;">${rotulo}</div>
  <div style="font-size:14pt;font-weight:bold;margin-top:4px;">${valor}</div>
  ${sub ? `<div style="font-size:8pt;margin-top:2px;color:${escuro ? '#d7f5e4' : C.mudo};">${sub}</div>` : ''}
</div>`;
const pagina = (conteudo) => `<div style="break-before:page;page-break-before:always;">${conteudo}</div>`;

// ---------------------------------------------------------------------------
// MODELO 1: PROPOSTA RESUMO (uma página)
// ---------------------------------------------------------------------------
export const BODY_RESUMO = `<div style="font-family:Arial,Helvetica,sans-serif;color:${C.texto};">
  <div style="background:${C.escuro};color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;">
    <img src="${VERT_LOGO_BRANCO}" alt="Vert Energie" style="height:44px;" />
    <div style="text-align:right;">
      <div style="font-size:15pt;font-weight:bold;">PROPOSTA RESUMO</div>
      <div style="font-size:9pt;color:${C.verde};">{{proposta.codigo}} · Validade {{proposta.validade}}</div>
    </div>
  </div>

  <table style="width:100%;margin-top:12px;font-size:10pt;"><tr>
    <td style="vertical-align:top;width:50%;"><div style="font-size:7.5pt;color:${C.mudo};text-transform:uppercase;">Cliente</div><div style="font-weight:bold;font-size:12pt;">{{cliente.nome}}</div></td>
    <td style="vertical-align:top;"><div style="font-size:7.5pt;color:${C.mudo};text-transform:uppercase;">Consumo médio</div><div style="font-weight:bold;font-size:12pt;">{{solar.consumo}}</div><div style="font-size:8.5pt;color:${C.mudo};">Tarifa atual: {{solar.tarifa}}</div></td>
  </tr></table>

  <div style="background:${C.suave};border:1px solid ${C.medio};border-radius:8px;padding:10px 14px;margin-top:12px;">
    <div style="font-size:9pt;font-weight:bold;color:${C.escuro};letter-spacing:.5px;">SISTEMA FOTOVOLTAICO RECOMENDADO</div>
    <table style="width:100%;margin-top:6px;font-size:9pt;"><tr>
      <td><div style="color:${C.mudo};font-size:7.5pt;">POTÊNCIA</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.kwp}}</div></td>
      <td><div style="color:${C.mudo};font-size:7.5pt;">GERAÇÃO ESTIMADA</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.geracao_mensal}}/mês</div></td>
      <td><div style="color:${C.mudo};font-size:7.5pt;">MÓDULOS</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.modulos}}</div></td>
      <td><div style="color:${C.mudo};font-size:7.5pt;">COBERTURA</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.cobertura}}</div></td>
    </tr></table>
    <div style="font-size:8.5pt;margin-top:6px;font-weight:bold;">{{solar.kit_nome}}</div>
    <div style="font-size:8.5pt;color:${C.mudo};">{{solar.kit_descricao}}</div>
  </div>

  <table style="width:100%;margin-top:12px;border-collapse:separate;border-spacing:8px 0;margin-left:-8px;margin-right:-8px;"><tr>
    <td style="width:50%;">${card('Investimento', '{{proposta.valor}}', 'Sistema completo + instalação', true)}</td>
    <td style="width:50%;">${card('Economia mensal', '{{solar.economia_mes}}', '{{solar.economia_ano1}} por ano', false)}</td>
  </tr><tr>
    <td style="width:50%;padding-top:10px;">${card('Payback', '{{solar.payback_anos}}', 'Retorno do investimento', true)}</td>
    <td style="width:50%;padding-top:10px;">${card('Economia em 20 anos', '{{solar.economia_20}}', 'Reajuste de energia 8% a.a.', false)}</td>
  </tr></table>

  ${titulo('Condições de pagamento')}
  <table style="width:100%;border-collapse:separate;border-spacing:6px 0;margin-left:-6px;margin-right:-6px;font-size:9pt;"><tr>
    <td style="border:1px solid ${C.borda};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">À VISTA</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.avista}}</div><div style="color:${C.mudo};font-size:8pt;">Pix ou transferência · 5% de desconto</div></td>
    <td style="border:1px solid ${C.borda};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">CARTÃO 12X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.card12_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_cartao}}</div></td>
    <td style="border:1px solid ${C.borda};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">FINANCIAMENTO 60X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.fin60_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_fin}}</div></td>
    <td style="border:1px solid ${C.borda};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">FINANCIAMENTO 84X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.fin84_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_fin}}</div></td>
  </tr></table>

  ${titulo('Incluso na proposta')}
  <table style="width:100%;font-size:9pt;"><tr>
    <td style="vertical-align:top;width:50%;">• Projeto e ART de engenheiro responsável<br/>• Instalação por equipe certificada<br/>• Inversor com garantia de fábrica</td>
    <td style="vertical-align:top;">• Homologação junto à concessionária<br/>• Módulos com garantia de 25 anos<br/>• Monitoramento remoto da geração</td>
  </tr></table>

  <div style="font-size:7.5pt;color:${C.mudo};margin-top:10px;">Valores estimados a partir do consumo informado. A geração real depende de irradiação, orientação, sombreamento e aprovação da concessionária. Consultor: {{operador.nome}}.</div>
  ${rodape}
</div>`;

// ---------------------------------------------------------------------------
// MODELO 2: PROPOSTA COMPLETA (7 páginas)
// ---------------------------------------------------------------------------
const capa = `<div style="background:${C.escuro};color:#fff;height:1040px;padding:60px 50px;box-sizing:border-box;font-family:Arial,Helvetica,sans-serif;text-align:center;">
  <img src="${VERT_LOGO_BRANCO}" alt="Vert Energie" style="height:110px;margin-top:30px;" />
  <div style="color:${C.verde};font-size:11pt;margin-top:14px;">Energia solar fotovoltaica · Comércio e Serviços Elétricos</div>
  <div style="margin-top:150px;font-size:12pt;letter-spacing:2px;">PROPOSTA COMERCIAL</div>
  <div style="font-size:40pt;font-weight:bold;margin-top:8px;">Energia Solar</div>
  <div style="color:${C.verde};font-size:14pt;font-weight:bold;margin-top:6px;">{{proposta.codigo}}</div>
  <div style="background:#fff;color:${C.texto};border-radius:12px;text-align:left;margin:70px auto 0;width:80%;padding:20px 24px;box-sizing:border-box;">
    <div style="font-size:8pt;color:${C.mudo};">PREPARADA PARA</div>
    <div style="font-size:18pt;font-weight:bold;color:${C.escuro};">{{cliente.nome}}</div>
    <table style="width:100%;margin-top:14px;font-size:9pt;"><tr>
      <td><div style="color:${C.mudo};font-size:7.5pt;">CONSULTOR</div><div style="font-weight:bold;color:${C.escuro};">{{operador.nome}}</div></td>
      <td><div style="color:${C.mudo};font-size:7.5pt;">EMITIDA EM</div><div style="font-weight:bold;color:${C.escuro};">{{proposta.data}}</div></td>
    </tr></table>
  </div>
  <table style="width:80%;margin:50px auto 0;color:#fff;font-size:9pt;"><tr>
    <td style="text-align:left;"><div style="color:${C.verde};font-size:8pt;">SISTEMA DIMENSIONADO</div><div style="font-size:18pt;font-weight:bold;">{{solar.kwp}}</div></td>
    <td style="text-align:left;"><div style="color:${C.verde};font-size:8pt;">INVESTIMENTO TOTAL</div><div style="font-size:18pt;font-weight:bold;">{{proposta.valor}}</div></td>
    <td style="text-align:right;color:${C.verde};font-size:8pt;">Validade<br/>{{proposta.validade}}</td>
  </tr></table>
</div>`;

const sobre = pagina(`${cabecalho('SOBRE A VERT ENERGIE')}
  ${titulo('Sobre nós')}
  <p style="font-family:Arial,Helvetica,sans-serif;font-size:10pt;line-height:1.5;">A Vert Energie é uma empresa especializada em soluções de energia solar fotovoltaica para residências, comércios, agronegócio e indústrias. Atuamos do projeto à instalação e homologação, com equipe técnica certificada, equipamentos de marcas líderes e suporte pós-venda completo.</p>
  <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:14px -8px 0;"><tr>
    <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:10px;font-family:Arial,Helvetica,sans-serif;"><div style="color:${C.verde};font-size:7.5pt;">PROJETOS</div><div style="font-weight:bold;font-size:14pt;">+500</div></td>
    <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:10px;font-family:Arial,Helvetica,sans-serif;"><div style="color:${C.verde};font-size:7.5pt;">INSTALADOS</div><div style="font-weight:bold;font-size:14pt;">+8 MWp</div></td>
    <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:10px;font-family:Arial,Helvetica,sans-serif;"><div style="color:${C.verde};font-size:7.5pt;">SATISFAÇÃO</div><div style="font-weight:bold;font-size:14pt;">98%</div></td>
    <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:10px;font-family:Arial,Helvetica,sans-serif;"><div style="color:${C.verde};font-size:7.5pt;">DE MERCADO</div><div style="font-weight:bold;font-size:14pt;">10 anos</div></td>
  </tr></table>
  ${titulo('Por que escolher a Vert')}
  <table style="width:100%;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;"><tr>
    <td style="vertical-align:top;width:50%;padding:6px 8px 10px 0;"><b style="color:${C.escuro};">Equipamentos Tier 1</b><br/>Módulos e inversores das principais fabricantes do mundo.</td>
    <td style="vertical-align:top;padding:6px 0 10px 8px;"><b style="color:${C.escuro};">Garantia estendida</b><br/>12 anos de fabricação + 25 anos de eficiência.</td>
  </tr><tr>
    <td style="vertical-align:top;padding:6px 8px 10px 0;"><b style="color:${C.escuro};">Equipe certificada</b><br/>Engenheiros eletricistas e instaladores NR10/NR35.</td>
    <td style="vertical-align:top;padding:6px 0 10px 8px;"><b style="color:${C.escuro};">Homologação inclusa</b><br/>Cuidamos de todo o processo na concessionária.</td>
  </tr><tr>
    <td style="vertical-align:top;padding:6px 8px 10px 0;"><b style="color:${C.escuro};">Monitoramento 24/7</b><br/>App próprio para acompanhar a geração em tempo real.</td>
    <td style="vertical-align:top;padding:6px 0 10px 8px;"><b style="color:${C.escuro};">Suporte pós-venda</b><br/>Plano de manutenção preventiva opcional.</td>
  </tr></table>
  <div style="background:${C.suave};border-radius:8px;padding:12px 14px;margin-top:12px;font-family:Arial,Helvetica,sans-serif;">
    <div style="font-weight:bold;color:${C.escuro};">Nosso compromisso</div>
    <div style="font-size:9.5pt;margin-top:4px;">Energia limpa, economia real e tranquilidade por décadas. Cada projeto é dimensionado de forma personalizada para o seu perfil de consumo.</div>
  </div>
  ${rodape}`);

const analise = pagina(`${cabecalho('ANÁLISE DO CONSUMO')}
  ${titulo('Perfil energético atual')}
  <table style="width:100%;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;border-collapse:separate;border-spacing:6px;margin:-6px;"><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">Concessionária</div><b style="color:${C.escuro};">Neoenergia Coelba</b></td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">Rede elétrica</div><b style="color:${C.escuro};">{{solar.tipo_ligacao}}</b></td>
  </tr><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">Consumo médio mensal</div><b style="color:${C.escuro};">{{solar.consumo}}</b></td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><div style="color:${C.mudo};font-size:7.5pt;">Tarifa praticada</div><b style="color:${C.escuro};">{{solar.tarifa}}</b></td>
  </tr></table>
  ${titulo('Sua fatura hoje vs com energia solar')}
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:9pt;">
    <div style="margin:6px 0;"><b>Sem solar</b> · {{solar.fatura_atual}}<div style="background:#dc6b5f;height:22px;border-radius:4px;width:100%;"></div></div>
    <div style="margin:6px 0;"><b>Com solar</b> · {{solar.fatura_com}}<div style="background:${C.medio};height:22px;border-radius:4px;width:{{solar.barra_com_pct}};"></div></div>
    <div style="font-size:7.5pt;color:${C.mudo};font-style:italic;">A fatura com solar corresponde à taxa mínima de disponibilidade da concessionária.</div>
  </div>
  <div style="background:${C.escuro};color:#fff;border-radius:10px;padding:14px 18px;margin-top:16px;font-family:Arial,Helvetica,sans-serif;">
    <div style="color:${C.verde};font-size:8pt;font-style:italic;">ECONOMIA MENSAL ESTIMADA</div>
    <div style="font-size:22pt;font-weight:bold;margin-top:4px;">{{solar.economia_mes}}</div>
    <div style="font-size:9pt;">equivalente a {{solar.economia_ano1}} no primeiro ano</div>
  </div>
  ${rodape}`);

const sistema = pagina(`${cabecalho('SISTEMA PROPOSTO')}
  ${titulo('Configuração técnica')}
  <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:0 -8px;font-family:Arial,Helvetica,sans-serif;"><tr>
    <td style="width:33%;">${card('Potência instalada', '{{solar.kwp}}', '', true)}</td>
    <td style="width:33%;">${card('Geração mensal', '{{solar.geracao_mensal}}', '', false)}</td>
    <td style="width:33%;">${card('Geração anual', '{{solar.geracao_anual}}', '', false)}</td>
  </tr></table>
  ${titulo('Componentes inclusos')}
  <table style="width:100%;border-collapse:collapse;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;">
    <tr style="background:${C.escuro};color:#fff;"><th style="text-align:left;padding:7px;">ITEM</th><th style="text-align:right;padding:7px;">QTD</th><th style="text-align:right;padding:7px;">UNIT.</th><th style="text-align:right;padding:7px;">TOTAL</th></tr>
    <tr style="background:${C.suave};"><td colspan="4" style="padding:6px 7px;color:${C.escuro};font-weight:bold;">KIT DE GERAÇÃO</td></tr>
    <tr><td style="padding:8px 7px;border-bottom:1px solid ${C.borda};"><b>{{solar.kit_nome}}</b><br/><span style="color:${C.mudo};font-size:8.5pt;">{{solar.kit_descricao}}</span></td>
        <td style="text-align:right;padding:8px 7px;border-bottom:1px solid ${C.borda};">1</td>
        <td style="text-align:right;padding:8px 7px;border-bottom:1px solid ${C.borda};">{{proposta.valor}}</td>
        <td style="text-align:right;padding:8px 7px;border-bottom:1px solid ${C.borda};"><b>{{proposta.valor}}</b></td></tr>
  </table>
  <div style="background:${C.escuro};color:#fff;border-radius:8px;padding:14px 18px;margin-top:16px;display:flex;justify-content:space-between;font-family:Arial,Helvetica,sans-serif;">
    <span style="color:${C.verde};font-weight:bold;">INVESTIMENTO TOTAL</span><span style="font-size:16pt;font-weight:bold;">{{proposta.valor}}</span>
  </div>
  ${rodape}`);

const retorno = pagina(`${cabecalho('RETORNO DO INVESTIMENTO')}
  ${titulo('Indicadores financeiros')}
  <table style="width:100%;border-collapse:separate;border-spacing:6px 0;margin:0 -6px;font-family:Arial,Helvetica,sans-serif;"><tr>
    <td style="width:20%;">${card('Investimento', '{{proposta.valor}}', '', false)}</td>
    <td style="width:20%;">${card('Economia / mês', '{{solar.economia_mes}}', '', true)}</td>
    <td style="width:20%;">${card('Payback', '{{solar.payback_anos}}', '', false)}</td>
    <td style="width:20%;">${card('Economia 20 anos', '{{solar.economia_20}}', '', true)}</td>
    <td style="width:20%;">${card('TIR 20 anos', '{{solar.tir}}', '', false)}</td>
  </tr></table>
  ${titulo('Marcos do investimento (economia acumulada)')}
  <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:0 -8px;font-family:Arial,Helvetica,sans-serif;"><tr>
    <td style="width:25%;">${card('1 ano', '{{solar.marco_1}}', '', false)}</td>
    <td style="width:25%;">${card('5 anos', '{{solar.marco_5}}', '', false)}</td>
    <td style="width:25%;">${card('10 anos', '{{solar.marco_10}}', '', false)}</td>
    <td style="width:25%;">${card('20 anos', '{{solar.marco_20}}', '', true)}</td>
  </tr></table>
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:8pt;color:${C.mudo};margin-top:12px;">Projeção com reajuste tarifário de 8% a.a. e degradação dos módulos de 0,5% a.a. Payback e TIR calculados sobre o investimento total.</div>
  ${rodape}`);

const pagamento = pagina(`${cabecalho('FORMAS DE PAGAMENTO')}
  ${titulo('Opções flexíveis')}
  <div style="background:${C.medio};color:#fff;border-radius:10px;padding:14px 18px;font-family:Arial,Helvetica,sans-serif;">
    <div style="font-weight:bold;">PARCELAMENTO VERT · SEM JUROS</div>
    <div style="font-size:9pt;">50% na assinatura · 30% na entrega · 20% na ativação</div>
    <table style="width:100%;margin-top:8px;font-size:9pt;"><tr>
      <td><div style="font-size:7.5pt;color:#d7f5e4;">ENTRADA</div><b style="font-size:12pt;">{{solar.parc_entrada}}</b></td>
      <td><div style="font-size:7.5pt;color:#d7f5e4;">ENTREGA</div><b style="font-size:12pt;">{{solar.parc_entrega}}</b></td>
      <td><div style="font-size:7.5pt;color:#d7f5e4;">ATIVAÇÃO</div><b style="font-size:12pt;">{{solar.parc_ativacao}}</b></td>
    </tr></table>
  </div>
  <div style="background:${C.escuro};color:#fff;border-radius:10px;padding:14px 18px;margin-top:10px;font-family:Arial,Helvetica,sans-serif;display:flex;justify-content:space-between;align-items:center;">
    <div><div style="color:${C.verde};font-weight:bold;">À VISTA · 5% DE DESCONTO</div><div style="font-size:9pt;">Economia de {{solar.avista_desconto}}</div></div>
    <div style="font-size:18pt;font-weight:bold;">{{solar.avista}}</div>
  </div>
  ${titulo('Financiamento bancário')}
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:8.5pt;color:${C.mudo};margin-bottom:6px;">{{solar.taxa_fin}} · sujeito à aprovação</div>
  <table style="width:100%;border-collapse:separate;border-spacing:6px;margin:-6px;font-family:Arial,Helvetica,sans-serif;font-size:8.5pt;"><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>24x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin24_parc}}</div>Total {{solar.fin24_total}} · Juros {{solar.fin24_juros}}</td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>36x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin36_parc}}</div>Total {{solar.fin36_total}} · Juros {{solar.fin36_juros}}</td>
  </tr><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>48x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin48_parc}}</div>Total {{solar.fin48_total}} · Juros {{solar.fin48_juros}}</td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>60x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin60_parc}}</div>Total {{solar.fin60_total}} · Juros {{solar.fin60_juros}}</td>
  </tr><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>72x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin72_parc}}</div>Total {{solar.fin72_total}} · Juros {{solar.fin72_juros}}</td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>84x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.fin84_parc}}</div>Total {{solar.fin84_total}} · Juros {{solar.fin84_juros}}</td>
  </tr></table>
  ${titulo('Cartão de crédito')}
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:8.5pt;color:${C.mudo};margin-bottom:6px;">{{solar.taxa_cartao}} · até 21 vezes</div>
  <table style="width:100%;border-collapse:separate;border-spacing:6px;margin:-6px;font-family:Arial,Helvetica,sans-serif;font-size:8.5pt;"><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>10x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.card10_parc}}</div>Total {{solar.card10_total}} · Juros {{solar.card10_juros}}</td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>12x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.card12_parc}}</div>Total {{solar.card12_total}} · Juros {{solar.card12_juros}}</td>
  </tr><tr>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>18x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.card18_parc}}</div>Total {{solar.card18_total}} · Juros {{solar.card18_juros}}</td>
    <td style="background:${C.suave};border-radius:6px;padding:8px;"><b>21x</b><div style="text-align:right;font-size:12pt;font-weight:bold;color:${C.escuro};">{{solar.card21_parc}}</div>Total {{solar.card21_total}} · Juros {{solar.card21_juros}}</td>
  </tr></table>
  ${rodape}`);

const aceite = pagina(`${cabecalho('ACEITE E PRÓXIMOS PASSOS')}
  ${titulo('Etapas após aceite')}
  <table style="width:100%;font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;">
    <tr><td style="padding:5px 0;"><b style="color:${C.escuro};">1. Assinatura do contrato</b><br/><span style="color:${C.mudo};">Envio digital · até 1 dia útil</span></td></tr>
    <tr><td style="padding:5px 0;"><b style="color:${C.escuro};">2. Projeto técnico</b><br/><span style="color:${C.mudo};">Elaboração e ART · 5 dias úteis</span></td></tr>
    <tr><td style="padding:5px 0;"><b style="color:${C.escuro};">3. Homologação</b><br/><span style="color:${C.mudo};">Protocolo na concessionária · 30 a 60 dias</span></td></tr>
    <tr><td style="padding:5px 0;"><b style="color:${C.escuro};">4. Instalação</b><br/><span style="color:${C.mudo};">Equipe técnica em campo · 2 a 5 dias</span></td></tr>
    <tr><td style="padding:5px 0;"><b style="color:${C.escuro};">5. Vistoria e ativação</b><br/><span style="color:${C.mudo};">Sistema gerando após a troca do medidor</span></td></tr>
  </table>
  ${titulo('Garantias')}
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;line-height:1.7;">
    • Módulos: 12 anos de fabricação + 25 anos de eficiência<br/>
    • Inversores: 10 anos de fabricação<br/>
    • Estrutura: 10 anos contra corrosão<br/>
    • Instalação: 1 ano de garantia de serviço
  </div>
  ${titulo('Aceite da proposta')}
  <div style="font-family:Arial,Helvetica,sans-serif;font-size:9.5pt;font-weight:bold;">Eu, {{cliente.nome}}, declaro estar de acordo com os termos da proposta {{proposta.codigo}}.</div>
  <table style="width:100%;margin-top:40px;font-family:Arial,Helvetica,sans-serif;font-size:9pt;"><tr>
    <td style="width:45%;border-top:1px solid ${C.escuro};padding-top:6px;"><b style="color:${C.escuro};">{{cliente.nome}}</b><br/>Data: ___/___/_____</td>
    <td style="width:10%;"></td>
    <td style="width:45%;border-top:1px solid ${C.escuro};padding-top:6px;"><b style="color:${C.escuro};">Vert Energie Comércio e Serviços Elétricos Ltda</b><br/>CNPJ 45.517.241/0001-40<br/>{{operador.nome}}</td>
  </tr></table>
  ${rodape}`);

export const BODY_COMPLETA = `<div style="font-family:Arial,Helvetica,sans-serif;color:${C.texto};">
  ${capa}
  ${sobre}
  ${analise}
  ${sistema}
  ${retorno}
  ${pagamento}
  ${aceite}
</div>`;

export const TEMPLATES_SOLAR_VERT = [
  { id: 'tpl_proposta_solar_resumo', name: 'Proposta Solar · Resumo (1 página)', description: 'Versão resumida da proposta solar Vert: sistema, economia, payback e condições de pagamento.', body: BODY_RESUMO },
  { id: 'tpl_proposta_solar_completa', name: 'Proposta Solar · Completa (7 páginas)', description: 'Proposta completa Vert: capa, sobre a empresa, análise do consumo, sistema, retorno, pagamento e aceite.', body: BODY_COMPLETA },
];
