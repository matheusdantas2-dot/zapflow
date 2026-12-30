// Modelos de proposta solar no padrão visual da Vert Energie.
// Cada página é uma folha A4 completa (210 x 297 mm). A classe solar-paginas diz ao
// gerador de impressão para imprimir as folhas sem o cabeçalho e rodapé padrão do ZapFlow.
// Campos {{solar.*}}, {{cliente.*}}, {{proposta.*}} e {{operador.*}} são preenchidos pelo doc_engine.py.
import { VERT_LOGO_BRANCO, VERT_LOGO_COLOR } from './vert-logo.mjs';

const C = { escuro: '#0d5234', medio: '#2d9e64', verde: '#5ee89a', suave: '#e8f6ee', texto: '#1e1e1e', mudo: '#787878', borda: '#e1e6e4' };
const FONTE = 'font-family:Arial,Helvetica,sans-serif;';

const FOLHA = `position:relative;width:210mm;height:297mm;overflow:hidden;background:#ffffff;page-break-after:always;break-after:page;${FONTE}color:${C.texto};`;
const BANDA = `position:absolute;top:0;left:0;right:0;height:26mm;background:${C.escuro};color:#fff;display:flex;justify-content:space-between;align-items:center;padding:0 16mm;box-sizing:border-box;`;
const MEIO = 'position:absolute;top:34mm;left:0;right:0;bottom:26mm;padding:0 16mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;';
const RODAPE = `position:absolute;bottom:9mm;left:16mm;right:16mm;border-top:1px solid ${C.borda};padding-top:4px;font-size:7.5pt;color:${C.mudo};${FONTE}`;

const RODAPE_TEXTO = `Vert Energie Comércio e Serviços Elétricos Ltda · CNPJ 45.517.241/0001-40 · Av. Tancredo Neves, 620 · Salvador/BA · (71) 99999-0000 · contato@vertenergie.com.br<br/>Proposta {{proposta.codigo}} · Emitida em {{proposta.data}} · Validade {{proposta.validade}}`;

const bloco = (titulo) => `<div style="border-left:5px solid ${C.escuro};padding-left:10px;font-size:12pt;font-weight:bold;color:${C.escuro};${FONTE}">${titulo}</div>`;
const card = (rotulo, valor, sub, escuro = false) => `<div style="background:${escuro ? C.escuro : C.suave};color:${escuro ? '#fff' : C.escuro};border-radius:8px;padding:10px 12px;${FONTE}">
  <div style="font-size:7.5pt;letter-spacing:.5px;color:${escuro ? C.verde : C.mudo};text-transform:uppercase;">${rotulo}</div>
  <div style="font-size:14pt;font-weight:bold;margin-top:4px;">${valor}</div>
  ${sub ? `<div style="font-size:8pt;margin-top:2px;color:${escuro ? '#d7f5e4' : C.mudo};">${sub}</div>` : ''}
</div>`;

// Folha de conteúdo: faixa superior com logo, título, código, emissão e validade; rodapé Vert.
const folha = (titulo, conteudo) => `<section class="pag" style="${FOLHA}">
  <div style="${BANDA}">
    <img src="${VERT_LOGO_BRANCO}" alt="Vert Energie" style="height:34px;" />
    <div style="text-align:right;">
      <div style="font-size:11pt;font-weight:bold;letter-spacing:.5px;">${titulo}</div>
      <div style="font-size:8pt;color:${C.verde};">{{proposta.codigo}} · Emitida em {{proposta.data}} · Validade {{proposta.validade}}</div>
    </div>
  </div>
  <div style="${MEIO}">${conteudo}</div>
  <div style="${RODAPE}">${RODAPE_TEXTO}</div>
</section>`;

// ---------------------------------------------------------------------------
// MODELO 1: PROPOSTA RESUMO (uma folha)
// ---------------------------------------------------------------------------
const resumoConteudo = `
  <div>
    <table style="width:100%;${FONTE}font-size:10pt;"><tr>
      <td style="vertical-align:top;width:50%;"><div style="font-size:7.5pt;color:${C.mudo};text-transform:uppercase;">Cliente</div><div style="font-weight:bold;font-size:14pt;">{{cliente.nome}}</div></td>
      <td style="vertical-align:top;"><div style="font-size:7.5pt;color:${C.mudo};text-transform:uppercase;">Consumo médio</div><div style="font-weight:bold;font-size:14pt;">{{solar.consumo}}</div><div style="font-size:9pt;color:${C.mudo};">Tarifa atual: {{solar.tarifa}}</div></td>
    </tr></table>
    <div style="background:${C.suave};border:1px solid ${C.medio};border-radius:8px;padding:12px 16px;margin-top:14px;${FONTE}">
      <div style="font-size:9.5pt;font-weight:bold;color:${C.escuro};letter-spacing:.5px;">SISTEMA FOTOVOLTAICO RECOMENDADO</div>
      <table style="width:100%;margin-top:8px;font-size:9pt;"><tr>
        <td><div style="color:${C.mudo};font-size:7.5pt;">POTÊNCIA</div><div style="font-weight:bold;font-size:13pt;color:${C.escuro};">{{solar.kwp}}</div></td>
        <td><div style="color:${C.mudo};font-size:7.5pt;">GERAÇÃO ESTIMADA</div><div style="font-weight:bold;font-size:13pt;color:${C.escuro};">{{solar.geracao_mensal}}/mês</div></td>
        <td><div style="color:${C.mudo};font-size:7.5pt;">MÓDULOS</div><div style="font-weight:bold;font-size:13pt;color:${C.escuro};">{{solar.modulos}}</div></td>
        <td><div style="color:${C.mudo};font-size:7.5pt;">COBERTURA</div><div style="font-weight:bold;font-size:13pt;color:${C.escuro};">{{solar.cobertura}}</div></td>
      </tr></table>
      <div style="font-size:10pt;font-weight:bold;margin-top:10px;">{{solar.kit_nome}}</div>
      <div style="font-size:9pt;color:${C.mudo};">{{solar.kit_descricao}}</div>
    </div>
  </div>
  <table style="width:100%;border-collapse:separate;border-spacing:10px 0;margin:0 -10px;"><tr>
    <td style="width:50%;">${card('Investimento', '{{solar.investimento}}', 'Sistema completo + instalação', true)}</td>
    <td style="width:50%;">${card('Economia mensal', '{{solar.economia_mes}}', '{{solar.economia_ano1}} no primeiro ano', false)}</td>
  </tr><tr>
    <td style="padding-top:10px;">${card('Payback', '{{solar.payback_anos}}', 'Retorno do investimento', true)}</td>
    <td style="padding-top:10px;">${card('Economia em 20 anos', '{{solar.economia_20}}', 'Reajuste de energia 8% a.a.', false)}</td>
  </tr></table>
  <div>
    ${bloco('Condições de pagamento')}
    <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:10px -8px 0;font-size:9pt;${FONTE}"><tr>
      <td style="border:1px solid ${C.borda};border-radius:6px;padding:10px;"><div style="color:${C.mudo};font-size:7.5pt;">À VISTA</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.avista}}</div><div style="color:${C.mudo};font-size:8pt;">Pix ou transferência · 5% de desconto</div></td>
      <td style="border:1px solid ${C.borda};border-radius:6px;padding:10px;"><div style="color:${C.mudo};font-size:7.5pt;">CARTÃO 12X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.card12_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_cartao}}</div></td>
      <td style="border:1px solid ${C.borda};border-radius:6px;padding:10px;"><div style="color:${C.mudo};font-size:7.5pt;">FINANCIAMENTO 60X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.fin60_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_fin}}</div></td>
      <td style="border:1px solid ${C.borda};border-radius:6px;padding:10px;"><div style="color:${C.mudo};font-size:7.5pt;">FINANCIAMENTO 84X</div><div style="font-weight:bold;font-size:12pt;color:${C.escuro};">{{solar.fin84_parc}}/mês</div><div style="color:${C.mudo};font-size:8pt;">Taxa {{solar.taxa_fin}}</div></td>
    </tr></table>
  </div>
  <div>
    ${bloco('Incluso na proposta')}
    <table style="width:100%;font-size:9.5pt;margin-top:8px;"><tr>
      <td style="vertical-align:top;width:50%;">• Projeto e ART de engenheiro responsável<br/>• Instalação por equipe certificada<br/>• Inversor com garantia de fábrica</td>
      <td style="vertical-align:top;">• Homologação junto à concessionária<br/>• Módulos com garantia de 25 anos<br/>• Monitoramento remoto da geração</td>
    </tr></table>
  </div>
  <div style="font-size:8pt;color:${C.mudo};">Valores estimados a partir do consumo informado. A geração real depende de irradiação, orientação, sombreamento e aprovação da concessionária. Consultor: {{operador.nome}}.</div>`;

export const BODY_RESUMO = `<div class="solar-paginas" style="width:210mm;">${folha('PROPOSTA RESUMO', resumoConteudo)}</div>`;

// ---------------------------------------------------------------------------
// MODELO 2: PROPOSTA COMPLETA (7 folhas)
// ---------------------------------------------------------------------------
const CAPA = `<section class="pag" style="${FOLHA}background:${C.escuro};color:#fff;">
  <div style="position:absolute;top:0;left:0;right:0;bottom:0;padding:26mm 22mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:space-between;text-align:center;">
    <div>
      <img src="${VERT_LOGO_BRANCO}" alt="Vert Energie" style="height:120px;" />
      <div style="color:${C.verde};font-size:11pt;margin-top:14px;">Energia solar fotovoltaica · Comércio e Serviços Elétricos</div>
    </div>
    <div>
      <div style="font-size:12pt;letter-spacing:3px;">PROPOSTA COMERCIAL</div>
      <div style="font-size:42pt;font-weight:bold;margin-top:8px;">Energia Solar</div>
      <div style="color:${C.verde};font-size:14pt;font-weight:bold;margin-top:6px;">{{proposta.codigo}}</div>
    </div>
    <div style="background:#fff;color:${C.texto};border-radius:12px;text-align:left;padding:20px 24px;">
      <div style="font-size:8pt;color:${C.mudo};">PREPARADA PARA</div>
      <div style="font-size:18pt;font-weight:bold;color:${C.escuro};">{{cliente.nome}}</div>
      <table style="width:100%;margin-top:14px;font-size:9pt;"><tr>
        <td><div style="color:${C.mudo};font-size:7.5pt;">CONSULTOR</div><div style="font-weight:bold;color:${C.escuro};">{{operador.nome}}</div></td>
        <td><div style="color:${C.mudo};font-size:7.5pt;">EMITIDA EM</div><div style="font-weight:bold;color:${C.escuro};">{{proposta.data}}</div></td>
        <td><div style="color:${C.mudo};font-size:7.5pt;">VALIDADE</div><div style="font-weight:bold;color:${C.escuro};">{{proposta.validade}}</div></td>
      </tr></table>
    </div>
    <table style="width:100%;font-size:9pt;text-align:left;"><tr>
      <td><div style="color:${C.verde};font-size:8pt;">SISTEMA DIMENSIONADO</div><div style="font-size:18pt;font-weight:bold;">{{solar.kwp}}</div></td>
      <td><div style="color:${C.verde};font-size:8pt;">INVESTIMENTO TOTAL</div><div style="font-size:18pt;font-weight:bold;">{{solar.investimento}}</div></td>
    </tr></table>
  </div>
</section>`;

const SOBRE = folha('SOBRE A VERT ENERGIE', `
  <div>
    ${bloco('Sobre nós')}
    <p style="font-size:10pt;line-height:1.5;margin:10px 0 0;">A Vert Energie é uma empresa especializada em soluções de energia solar fotovoltaica para residências, comércios, agronegócio e indústrias. Atuamos do projeto à instalação e homologação, com equipe técnica certificada, equipamentos de marcas líderes e suporte pós-venda completo.</p>
    <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:14px -8px 0;"><tr>
      <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:12px;"><div style="color:${C.verde};font-size:7.5pt;">PROJETOS</div><div style="font-weight:bold;font-size:15pt;">+500</div></td>
      <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:12px;"><div style="color:${C.verde};font-size:7.5pt;">INSTALADOS</div><div style="font-weight:bold;font-size:15pt;">+8 MWp</div></td>
      <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:12px;"><div style="color:${C.verde};font-size:7.5pt;">SATISFAÇÃO</div><div style="font-weight:bold;font-size:15pt;">98%</div></td>
      <td style="background:${C.escuro};color:#fff;border-radius:6px;padding:12px;"><div style="color:${C.verde};font-size:7.5pt;">DE MERCADO</div><div style="font-weight:bold;font-size:15pt;">10 anos</div></td>
    </tr></table>
  </div>
  <div>
    ${bloco('Por que escolher a Vert')}
    <table style="width:100%;font-size:10pt;margin-top:10px;"><tr>
      <td style="vertical-align:top;width:50%;padding:8px 10px 14px 0;"><b style="color:${C.escuro};">Equipamentos Tier 1</b><br/>Módulos e inversores das principais fabricantes do mundo.</td>
      <td style="vertical-align:top;padding:8px 0 14px 10px;"><b style="color:${C.escuro};">Garantia estendida</b><br/>12 anos de fabricação + 25 anos de eficiência.</td>
    </tr><tr>
      <td style="vertical-align:top;padding:8px 10px 14px 0;"><b style="color:${C.escuro};">Equipe certificada</b><br/>Engenheiros eletricistas e instaladores NR10/NR35.</td>
      <td style="vertical-align:top;padding:8px 0 14px 10px;"><b style="color:${C.escuro};">Homologação inclusa</b><br/>Cuidamos de todo o processo na concessionária.</td>
    </tr><tr>
      <td style="vertical-align:top;padding:8px 10px 14px 0;"><b style="color:${C.escuro};">Monitoramento 24/7</b><br/>App próprio para acompanhar a geração em tempo real.</td>
      <td style="vertical-align:top;padding:8px 0 14px 10px;"><b style="color:${C.escuro};">Suporte pós-venda</b><br/>Plano de manutenção preventiva opcional.</td>
    </tr></table>
  </div>
  <div style="background:${C.suave};border-radius:8px;padding:16px 18px;">
    <div style="font-weight:bold;color:${C.escuro};">Nosso compromisso</div>
    <div style="font-size:10pt;margin-top:6px;">Energia limpa, economia real e tranquilidade por décadas. Cada projeto é dimensionado de forma personalizada para o seu perfil de consumo, garantindo retorno financeiro previsível e desempenho máximo do sistema.</div>
  </div>`);

const ANALISE = folha('ANÁLISE DO CONSUMO', `
  <div>
    ${bloco('Perfil energético atual')}
    <table style="width:100%;font-size:10pt;border-collapse:separate;border-spacing:8px;margin:8px -8px 0;"><tr>
      <td style="background:${C.suave};border-radius:6px;padding:12px;"><div style="color:${C.mudo};font-size:8pt;">Concessionária</div><b style="color:${C.escuro};">Neoenergia Coelba</b></td>
      <td style="background:${C.suave};border-radius:6px;padding:12px;"><div style="color:${C.mudo};font-size:8pt;">Rede elétrica</div><b style="color:${C.escuro};">{{solar.tipo_ligacao}}</b></td>
    </tr><tr>
      <td style="background:${C.suave};border-radius:6px;padding:12px;"><div style="color:${C.mudo};font-size:8pt;">Consumo médio mensal</div><b style="color:${C.escuro};">{{solar.consumo}}</b></td>
      <td style="background:${C.suave};border-radius:6px;padding:12px;"><div style="color:${C.mudo};font-size:8pt;">Tarifa praticada</div><b style="color:${C.escuro};">{{solar.tarifa}}</b></td>
    </tr></table>
  </div>
  <div>
    ${bloco('Sua fatura hoje vs com energia solar')}
    <div style="font-size:10pt;margin-top:12px;">
      <div style="margin:8px 0;"><b>Sem solar</b> · {{solar.fatura_atual}}<div style="background:#dc6b5f;height:30px;border-radius:4px;width:100%;margin-top:4px;"></div></div>
      <div style="margin:8px 0;"><b>Com solar</b> · {{solar.fatura_com}}<div style="background:${C.medio};height:30px;border-radius:4px;width:{{solar.barra_com_pct}};margin-top:4px;"></div></div>
      <div style="font-size:8pt;color:${C.mudo};font-style:italic;margin-top:6px;">A fatura com solar corresponde à taxa mínima de disponibilidade da concessionária.</div>
    </div>
  </div>
  <div style="background:${C.escuro};color:#fff;border-radius:10px;padding:22px 24px;">
    <div style="color:${C.verde};font-size:9pt;font-style:italic;">ECONOMIA MENSAL ESTIMADA</div>
    <div style="font-size:28pt;font-weight:bold;margin-top:6px;">{{solar.economia_mes}}</div>
    <div style="font-size:10pt;margin-top:4px;">equivalente a {{solar.economia_ano1}} no primeiro ano</div>
  </div>`);

const SISTEMA = folha('SISTEMA PROPOSTO', `
  <div>
    ${bloco('Configuração técnica')}
    <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:10px -8px 0;"><tr>
      <td style="width:33%;">${card('Potência instalada', '{{solar.kwp}}', '{{solar.modulos}}', true)}</td>
      <td style="width:33%;">${card('Geração mensal', '{{solar.geracao_mensal}}', '', false)}</td>
      <td style="width:33%;">${card('Geração anual', '{{solar.geracao_anual}}', '', false)}</td>
    </tr></table>
  </div>
  <div>
    ${bloco('Componentes inclusos')}
    <table style="width:100%;border-collapse:collapse;font-size:10pt;margin-top:10px;">
      <tr style="background:${C.escuro};color:#fff;"><th style="text-align:left;padding:9px;">ITEM</th><th style="text-align:right;padding:9px;">QTD</th><th style="text-align:right;padding:9px;">VALOR</th></tr>
      <tr style="background:${C.suave};"><td colspan="3" style="padding:8px 9px;color:${C.escuro};font-weight:bold;">KIT DE GERAÇÃO</td></tr>
      <tr><td style="padding:10px 9px;border-bottom:1px solid ${C.borda};"><b>{{solar.kit_nome}}</b><br/><span style="color:${C.mudo};font-size:9pt;">{{solar.kit_descricao}}</span></td>
          <td style="text-align:right;padding:10px 9px;border-bottom:1px solid ${C.borda};">1</td>
          <td style="text-align:right;padding:10px 9px;border-bottom:1px solid ${C.borda};"><b>{{solar.investimento}}</b></td></tr>
    </table>
  </div>
  <div style="background:${C.escuro};color:#fff;border-radius:8px;padding:18px 22px;display:flex;justify-content:space-between;align-items:center;">
    <span style="color:${C.verde};font-weight:bold;">INVESTIMENTO TOTAL</span><span style="font-size:20pt;font-weight:bold;">{{solar.investimento}}</span>
  </div>`);

const RETORNO = folha('RETORNO DO INVESTIMENTO', `
  <div>
    ${bloco('Indicadores financeiros')}
    <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:10px -8px 0;"><tr>
      <td style="width:20%;">${card('Investimento', '{{solar.investimento}}', '', false)}</td>
      <td style="width:20%;">${card('Economia / mês', '{{solar.economia_mes}}', '', true)}</td>
      <td style="width:20%;">${card('Payback', '{{solar.payback_anos}}', '', false)}</td>
      <td style="width:20%;">${card('Economia 20 anos', '{{solar.economia_20}}', '', true)}</td>
      <td style="width:20%;">${card('TIR 20 anos', '{{solar.tir}}', '', false)}</td>
    </tr></table>
  </div>
  <div>
    ${bloco('Marcos do investimento (economia acumulada)')}
    <table style="width:100%;border-collapse:separate;border-spacing:8px 0;margin:10px -8px 0;"><tr>
      <td style="width:25%;">${card('1 ano', '{{solar.marco_1}}', '', false)}</td>
      <td style="width:25%;">${card('5 anos', '{{solar.marco_5}}', '', false)}</td>
      <td style="width:25%;">${card('10 anos', '{{solar.marco_10}}', '', false)}</td>
      <td style="width:25%;">${card('20 anos', '{{solar.marco_20}}', '', true)}</td>
    </tr></table>
  </div>
  <div style="font-size:9pt;color:${C.mudo};">Projeção com reajuste tarifário de 8% a.a. e degradação dos módulos de 0,5% a.a. Payback e TIR calculados sobre o investimento total.</div>`);

const PAGAMENTO = folha('FORMAS DE PAGAMENTO', `
  <div>
    ${bloco('Opções flexíveis')}
    <div style="background:${C.medio};color:#fff;border-radius:10px;padding:16px 20px;margin-top:10px;">
      <div style="font-weight:bold;">PARCELAMENTO VERT · SEM JUROS</div>
      <div style="font-size:9.5pt;">50% na assinatura · 30% na entrega · 20% na ativação</div>
      <table style="width:100%;margin-top:10px;font-size:9.5pt;"><tr>
        <td><div style="font-size:8pt;color:#d7f5e4;">ENTRADA</div><b style="font-size:13pt;">{{solar.parc_entrada}}</b></td>
        <td><div style="font-size:8pt;color:#d7f5e4;">ENTREGA</div><b style="font-size:13pt;">{{solar.parc_entrega}}</b></td>
        <td><div style="font-size:8pt;color:#d7f5e4;">ATIVAÇÃO</div><b style="font-size:13pt;">{{solar.parc_ativacao}}</b></td>
      </tr></table>
    </div>
    <div style="background:${C.escuro};color:#fff;border-radius:10px;padding:16px 20px;margin-top:10px;display:flex;justify-content:space-between;align-items:center;">
      <div><div style="color:${C.verde};font-weight:bold;">À VISTA · 5% DE DESCONTO</div><div style="font-size:9.5pt;">Economia de {{solar.avista_desconto}}</div></div>
      <div style="font-size:20pt;font-weight:bold;">{{solar.avista}}</div>
    </div>
  </div>
  <div>
    ${bloco('Financiamento bancário')}
    <div style="font-size:9pt;color:${C.mudo};margin:6px 0;">{{solar.taxa_fin}} · sujeito à aprovação</div>
    <table style="width:100%;border-collapse:separate;border-spacing:8px;margin:0 -8px;font-size:9pt;"><tr>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>24x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin24_parc}}</div>Total {{solar.fin24_total}} · Juros {{solar.fin24_juros}}</td>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>36x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin36_parc}}</div>Total {{solar.fin36_total}} · Juros {{solar.fin36_juros}}</td>
    </tr><tr>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>48x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin48_parc}}</div>Total {{solar.fin48_total}} · Juros {{solar.fin48_juros}}</td>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>60x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin60_parc}}</div>Total {{solar.fin60_total}} · Juros {{solar.fin60_juros}}</td>
    </tr><tr>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>72x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin72_parc}}</div>Total {{solar.fin72_total}} · Juros {{solar.fin72_juros}}</td>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>84x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.fin84_parc}}</div>Total {{solar.fin84_total}} · Juros {{solar.fin84_juros}}</td>
    </tr></table>
  </div>
  <div>
    ${bloco('Cartão de crédito')}
    <div style="font-size:9pt;color:${C.mudo};margin:6px 0;">{{solar.taxa_cartao}} · até 21 vezes</div>
    <table style="width:100%;border-collapse:separate;border-spacing:8px;margin:0 -8px;font-size:9pt;"><tr>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>10x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.card10_parc}}</div>Total {{solar.card10_total}} · Juros {{solar.card10_juros}}</td>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>12x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.card12_parc}}</div>Total {{solar.card12_total}} · Juros {{solar.card12_juros}}</td>
    </tr><tr>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>18x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.card18_parc}}</div>Total {{solar.card18_total}} · Juros {{solar.card18_juros}}</td>
      <td style="background:${C.suave};border-radius:6px;padding:10px;"><b>21x</b><div style="text-align:right;font-size:13pt;font-weight:bold;color:${C.escuro};">{{solar.card21_parc}}</div>Total {{solar.card21_total}} · Juros {{solar.card21_juros}}</td>
    </tr></table>
  </div>`);

const ACEITE = folha('ACEITE E PRÓXIMOS PASSOS', `
  <div>
    ${bloco('Etapas após aceite')}
    <table style="width:100%;font-size:10pt;margin-top:10px;">
      <tr><td style="padding:6px 0;"><b style="color:${C.escuro};">1. Assinatura do contrato</b><br/><span style="color:${C.mudo};">Envio digital · até 1 dia útil</span></td></tr>
      <tr><td style="padding:6px 0;"><b style="color:${C.escuro};">2. Projeto técnico</b><br/><span style="color:${C.mudo};">Elaboração e ART · 5 dias úteis</span></td></tr>
      <tr><td style="padding:6px 0;"><b style="color:${C.escuro};">3. Homologação</b><br/><span style="color:${C.mudo};">Protocolo na concessionária · 30 a 60 dias</span></td></tr>
      <tr><td style="padding:6px 0;"><b style="color:${C.escuro};">4. Instalação</b><br/><span style="color:${C.mudo};">Equipe técnica em campo · 2 a 5 dias</span></td></tr>
      <tr><td style="padding:6px 0;"><b style="color:${C.escuro};">5. Vistoria e ativação</b><br/><span style="color:${C.mudo};">Sistema gerando após a troca do medidor</span></td></tr>
    </table>
  </div>
  <div>
    ${bloco('Garantias')}
    <div style="font-size:10pt;line-height:1.8;margin-top:8px;">
      • Módulos: 12 anos de fabricação + 25 anos de eficiência<br/>
      • Inversores: 10 anos de fabricação<br/>
      • Estrutura: 10 anos contra corrosão<br/>
      • Instalação: 1 ano de garantia de serviço
    </div>
  </div>
  <div>
    ${bloco('Aceite da proposta')}
    <div style="font-size:10pt;font-weight:bold;margin-top:10px;">Eu, {{cliente.nome}}, declaro estar de acordo com os termos da proposta {{proposta.codigo}}.</div>
    <table style="width:100%;margin-top:50px;font-size:9.5pt;"><tr>
      <td style="width:45%;border-top:1px solid ${C.escuro};padding-top:6px;"><b style="color:${C.escuro};">{{cliente.nome}}</b><br/>Data: ___/___/_____</td>
      <td style="width:10%;"></td>
      <td style="width:45%;border-top:1px solid ${C.escuro};padding-top:6px;"><b style="color:${C.escuro};">Vert Energie Comércio e Serviços Elétricos Ltda</b><br/>CNPJ 45.517.241/0001-40<br/>{{operador.nome}}</td>
    </tr></table>
  </div>`);

export const BODY_COMPLETA = `<div class="solar-paginas" style="width:210mm;">${CAPA}${SOBRE}${ANALISE}${SISTEMA}${RETORNO}${PAGAMENTO}${ACEITE}</div>`;

// Cabeçalho/rodapé vazios de propósito: o editor usa o padrão do ZapFlow quando o campo está vazio.
export const SEM_CABECALHO = '<span></span>';

export const TEMPLATES_SOLAR_VERT = [
  { id: 'tpl_proposta_solar_resumo', name: 'Proposta Solar · Resumo (1 página)', description: 'Versão resumida da proposta solar Vert: sistema, economia, payback e condições de pagamento.', body: BODY_RESUMO },
  { id: 'tpl_proposta_solar_completa', name: 'Proposta Solar · Completa (7 páginas)', description: 'Proposta completa Vert: capa, sobre a empresa, análise do consumo, sistema, retorno, pagamento e aceite.', body: BODY_COMPLETA },
];
