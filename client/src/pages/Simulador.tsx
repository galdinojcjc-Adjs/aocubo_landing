import React, { useState, useEffect, useMemo } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { 
  User, Users, CheckCircle2, ShieldCheck, 
  AlertTriangle, Copy, MessageCircle, FileText,
  DollarSign, Wallet, Gift, Award,
  Landmark, Building, Target
} from 'lucide-react';
import { calcularSimulacaoCaixa, SimulacaoInput, ResultadoSimulacao } from '@/utils/caixaCalculator';
import { toast } from 'sonner';

const sanitizeNumericInput = (raw: string): string => {
  const cleaned = raw.replace(/[^\d.,]/g, '').replace(',', '.');
  if (cleaned === '') return '';
  if (/^0\d+/.test(cleaned)) {
    return cleaned.replace(/^0+/, '') || '0';
  }
  return cleaned;
};

const toNumber = (str: string): number => {
  const parsed = parseFloat(str);
  return isNaN(parsed) || parsed < 0 ? 0 : parsed;
};

export default function Simulador() {
  // 1. Parâmetros do Imóvel (iniciam zerados/vazios)
  const [valorImovelStr, setValorImovelStr] = useState<string>('');
  const [valorEntradaStr, setValorEntradaStr] = useState<string>('');
  const [prazoAnos] = useState<number>(35);

  // 2. Critérios Oficiais da Caixa (iniciam sem seleções pré-marcadas e zerados)
  const [modoTitulares, setModoTitulares] = useState<'sozinho' | 'compor' | null>(null);
  const comporRenda = modoTitulares === 'compor';

  const [cpf1, setCpf1] = useState<string>('');
  const [renda1Str, setRenda1Str] = useState<string>('');
  const [dataNascimento1] = useState<string>('');
  const [saldoFgts1Str, setSaldoFgts1Str] = useState<string>('');

  const [cpf2, setCpf2] = useState<string>('');
  const [renda2Str, setRenda2Str] = useState<string>('');
  const [dataNascimento2] = useState<string>('');
  const [saldoFgts2Str, setSaldoFgts2Str] = useState<string>('');

  // 2º Critério: Mais de 3 anos de carteira (FGTS) -> Redutor de Juros
  const [tem3AnosFgts, setTem3AnosFgts] = useState<boolean>(false);

  // 3º Critério: Tipo de Ocupação (sem pré-seleção)
  const [tipoOcupacao, setTipoOcupacao] = useState<'clt' | 'autonomo' | 'servidor' | 'empresario' | ''>('');

  // 4º Critério: Declaração de IRPF
  const [declaraIrpf, setDeclaraIrpf] = useState<boolean>(false);

  // 5º Critério: Dependente menor de idade
  const [temDependenteMenor, setTemDependenteMenor] = useState<boolean>(false);

  // 6º Critério: Compra do primeiro imóvel
  const [primeiroImovel, setPrimeiroImovel] = useState<boolean>(false);

  // Cheque Casa Paulista (SP)
  const [incluirCasaPaulista, setIncluirCasaPaulista] = useState<boolean>(false);

  const valorImovel = toNumber(valorImovelStr);
  const valorEntrada = toNumber(valorEntradaStr);
  const renda1 = toNumber(renda1Str);
  const saldoFgts1 = toNumber(saldoFgts1Str);
  const renda2 = toNumber(renda2Str);
  const saldoFgts2 = toNumber(saldoFgts2Str);

  // Máscara de CPF
  const formatarCpf = (valor: string) => {
    let v = valor.replace(/\D/g, '');
    if (v.length > 11) v = v.substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    return v;
  };

  // Atalhos rápidos de entrada
  const handleSetEntradaPercent = (pct: number) => {
    if (valorImovel <= 0) {
      toast.info('Informe primeiro o valor do imóvel.');
      return;
    }
    setValorEntradaStr(String(Math.round((valorImovel * pct) / 100)));
  };

  // URL Params (apenas preenche o valor do imóvel caso venha de um anúncio específico)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const val = params.get('valor');
      if (val) {
        const parsed = parseFloat(val);
        if (!isNaN(parsed) && parsed > 0) {
          setValorImovelStr(String(Math.round(parsed)));
        }
      }
    }
  }, []);

  // Cálculo reativo pela Tabela Oficial Caixa 2026
  const resultado: ResultadoSimulacao = useMemo(() => {
    const input: SimulacaoInput = {
      valorImovel,
      valorEntradaDesejada: valorEntrada,
      prazoAnos,
      comporRenda,
      tem3AnosFgts,
      tipoOcupacaoPrincipal: tipoOcupacao,
      declaraIrpf,
      temDependenteMenor,
      primeiroImovel,
      incluirCasaPaulista,
      proponente1: {
        cpf: cpf1,
        rendaBruta: renda1,
        dataNascimento: dataNascimento1,
        saldoFgts: saldoFgts1,
        tempoFgts3Anos: tem3AnosFgts,
        tipoOcupacao,
        declaraIr: declaraIrpf
      },
      proponente2: comporRenda ? {
        cpf: cpf2,
        rendaBruta: renda2,
        dataNascimento: dataNascimento2,
        saldoFgts: saldoFgts2,
        tempoFgts3Anos: false,
        tipoOcupacao: 'clt',
        declaraIr: false
      } : undefined
    };

    return calcularSimulacaoCaixa(input);
  }, [
    valorImovel, valorEntrada, prazoAnos, comporRenda, cpf1, renda1, dataNascimento1, saldoFgts1,
    cpf2, renda2, dataNascimento2, saldoFgts2, tem3AnosFgts, tipoOcupacao, declaraIrpf,
    temDependenteMenor, primeiroImovel, incluirCasaPaulista
  ]);

  const ocupacaoTexto = tipoOcupacao ? tipoOcupacao.toUpperCase() : 'Não informado';
  const aguardandoDados = resultado.rendaFamiliarTotal <= 0 || valorImovel <= 0;
  const mostrarBaseIdeal = valorImovel > 0 || resultado.rendaFamiliarTotal > 0;

  const handleCopiar = () => {
    const difMsg = resultado.diferencaRestante > 0 
      ? `Diferença Restante: R$ ${resultado.diferencaRestante.toLocaleString('pt-BR')} (em 36x de ~R$ ${resultado.parcelamentoConstrutoraEstimado36x.toLocaleString('pt-BR')} na obra)`
      : `Status: 100% Coberto pela Tabela Caixa`;

    const baseIdealMsg =
      (resultado.rendaIdealParaImovel > 0 ? `Renda Ideal para este Imóvel: R$ ${resultado.rendaIdealParaImovel.toLocaleString('pt-BR')}/mês\n` : '') +
      (resultado.valorImovelIdealCobertoHoje > 0 ? `Imóvel Ideal Coberto Hoje: R$ ${resultado.valorImovelIdealCobertoHoje.toLocaleString('pt-BR')}\n` : '');

    const texto = `Simulação Habitacional Caixa 2026 - ADJ'S Imóveis\n` +
      `Imóvel: R$ ${valorImovel.toLocaleString('pt-BR')}\n` +
      `Renda Familiar: R$ ${resultado.rendaFamiliarTotal.toLocaleString('pt-BR')}/mês (Parcela Morando: R$ ${resultado.parcelaMaximaPermitida.toLocaleString('pt-BR')})\n` +
      `Financiamento Caixa: R$ ${resultado.financiamentoEfetivoEscolhido.toLocaleString('pt-BR')} (${tem3AnosFgts ? '420m c/ redutor' : '420m s/ redutor'})\n` +
      `Subsídio Federal MCMV: R$ ${resultado.subsidioEstimado.toLocaleString('pt-BR')}\n` +
      (resultado.chequeCasaPaulista > 0 ? `Cheque Casa Paulista: R$ ${resultado.chequeCasaPaulista.toLocaleString('pt-BR')}\n` : '') +
      `Entrada Informada: R$ ${resultado.valorEntradaInformada.toLocaleString('pt-BR')}\n` +
      `Total Recursos Somados: R$ ${resultado.totalRecursosSomados.toLocaleString('pt-BR')}\n` +
      `----------------------------------------\n` +
      `${difMsg}\n` +
      baseIdealMsg +
      `Taxa Oficial: ${resultado.taxaJurosNominalAnual.toFixed(2)}% a.a. [${resultado.enquadramento}]\n` +
      `Atendimento ADJ'S Imóveis: WhatsApp (11) 99513-7769`;

    navigator.clipboard.writeText(texto).then(() => {
      toast.success('Resumo oficial da simulação copiado!');
    });
  };

  const handleEnviarWhatsApp = () => {
    const difTexto = resultado.diferencaRestante > 0 
      ? `⚠️ *Diferença Restante a Cobrir:* R$ ${resultado.diferencaRestante.toLocaleString('pt-BR')}%0A` +
        `_(Parcelamento direto com a construtora durante a obra: ~R$ ${resultado.parcelamentoConstrutoraEstimado36x.toLocaleString('pt-BR')}/mês)_%0A`
      : `✅ *Status:* 100% Coberto e Viável pela Tabela Caixa!%0A`;

    const casaPaulistaMsg = resultado.chequeCasaPaulista > 0 ? `🏛️ *Cheque Casa Paulista:* R$ ${resultado.chequeCasaPaulista.toLocaleString('pt-BR')}%0A` : '';
    const baseIdealWa =
      (resultado.rendaIdealParaImovel > 0 ? `🎯 *Renda Ideal para este Imóvel:* R$ ${resultado.rendaIdealParaImovel.toLocaleString('pt-BR')}/mês%0A` : '') +
      (resultado.valorImovelIdealCobertoHoje > 0 ? `🏠 *Imóvel Ideal para o Perfil Atual:* R$ ${resultado.valorImovelIdealCobertoHoje.toLocaleString('pt-BR')}%0A` : '');

    const texto = `🧮 *Simulação Habitacional Caixa (Tabela Oficial Abril/2026) - ADJ'S Imóveis* 🏢%0A%0A` +
      `📍 *Valor do Imóvel Pretendido:* R$ ${valorImovel.toLocaleString('pt-BR')}%0A` +
      `💼 *Renda Bruta Familiar:* R$ ${resultado.rendaFamiliarTotal.toLocaleString('pt-BR')}/mês%0A` +
      `💳 *Parcela Morando (30%):* R$ ${resultado.parcelaMaximaPermitida.toLocaleString('pt-BR')}/mês%0A` +
      `%0A` +
      `📊 *RECURSOS OFICIAIS DA TABELA CAIXA:*%0A` +
      `🏦 *Financiamento Aprovado (${tem3AnosFgts ? '420m c/ redutor' : '420m s/ redutor'}):* R$ ${resultado.financiamentoEfetivoEscolhido.toLocaleString('pt-BR')}%0A` +
      `${resultado.subsidioEstimado > 0 ? `🎁 *Subsídio Federal MCMV:* R$ ${resultado.subsidioEstimado.toLocaleString('pt-BR')}%0A` : ''}` +
      casaPaulistaMsg +
      `💵 *Entrada Informada:* R$ ${resultado.valorEntradaInformada.toLocaleString('pt-BR')} ${resultado.saldoFgtsTotal > 0 ? `(com R$ ${resultado.saldoFgtsTotal.toLocaleString('pt-BR')} de FGTS)` : ''}%0A` +
      `🟰 *Total de Recursos Somados:* R$ ${resultado.totalRecursosSomados.toLocaleString('pt-BR')}%0A` +
      `%0A` +
      `⚖️ *ANÁLISE DE DIFERENÇA:*%0A` +
      difTexto +
      baseIdealWa +
      `%0A` +
      `🏷️ *Taxa Nominal Oficial:* ${resultado.taxaJurosNominalAnual.toFixed(2)}% a.a. [${resultado.enquadramento}]%0A` +
      `📋 *CRITÉRIOS:*%0A` +
      `• CPF: ${cpf1 || 'Não informado'}%0A` +
      (comporRenda && cpf2 ? `• CPF 2º Titular: ${cpf2}%0A` : '') +
      `• 3+ Anos FGTS: ${tem3AnosFgts ? 'Sim (Coluna Com Redutor)' : 'Não (Sem Redutor)'}%0A` +
      `• Ocupação: ${ocupacaoTexto}%0A` +
      `• Declara IRPF: ${declaraIrpf ? 'Sim' : 'Não'}%0A` +
      `• Dependente Menor: ${temDependenteMenor ? 'Sim (Cota Máxima)' : 'Não'}%0A` +
      `• Primeiro Imóvel: ${primeiroImovel ? 'Sim (50% Cartório)' : 'Não'}%0A` +
      `%0A` +
      `_Olá! Realizei esta simulação baseada na nova Tabela Caixa 2026 no site da ADJ'S Imóveis e gostaria de iniciar minha análise documental._`;

    window.open(`https://wa.me/5511995137769?text=${texto}`, '_blank');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-amber-500/30 selection:text-white">
      <Header />

      <main className="flex-1 py-10 sm:py-16">
        <div className="container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          
          {/* Header Banner */}
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Landmark className="w-3.5 h-3.5" /> Tabela Oficial Caixa Econômica Federal (2026)
            </div>
            <h1 className="text-3xl sm:text-5xl font-serif italic text-white tracking-tight">
              Simulador Habitacional de Financiamento
            </h1>
            <p className="text-sm sm:text-base text-slate-400 leading-relaxed">
              Cálculo de aprovação baseado estritamente na <strong>Renda Bruta Familiar</strong> com as taxas atualizadas do programa Minha Casa Minha Vida e Sistema Brasileiro de Poupança (SBPE).
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Coluna Esquerda: Formulário de Critérios (7 colunas) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Imóvel e Entrada */}
              <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-xl">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    <Building className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-serif font-semibold text-white">Valor do Imóvel & Entrada</h2>
                    <p className="text-xs text-slate-400">Informe o valor do imóvel pretendido e a entrada disponível</p>
                  </div>
                </div>

                {/* Valor do Imóvel (Input numérico + Slider sincronizado) */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-medium text-slate-300">Custo Total do Imóvel (R$):</label>
                    <span className="text-xl font-bold font-mono text-amber-400">
                      R$ {valorImovel.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">R$</span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={valorImovelStr}
                      onChange={(e) => setValorImovelStr(sanitizeNumericInput(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-white font-mono font-semibold focus:border-amber-500 focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                  <input 
                    type="range" 
                    min={0} 
                    max={1500000} 
                    step={5000} 
                    value={Math.min(1500000, valorImovel)} 
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setValorImovelStr(val === 0 ? '' : String(val));
                    }}
                    className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                    <span>R$ 0</span>
                    <span>R$ 350 mil (Teto MCMV SP)</span>
                    <span>R$ 1,5 milhão (SBPE)</span>
                  </div>
                </div>

                {/* Entrada em Dinheiro */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-sm">
                    <label className="font-medium text-slate-300">Valor de Entrada Informada (R$):</label>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                      {resultado.percentualEntradaEfetivo}% do imóvel
                    </span>
                  </div>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">R$</span>
                    <input 
                      type="text"
                      inputMode="decimal"
                      value={valorEntradaStr} 
                      onChange={(e) => setValorEntradaStr(sanitizeNumericInput(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-12 pr-4 py-3 text-white font-mono font-semibold focus:border-amber-500 focus:outline-none"
                      placeholder="0"
                    />
                  </div>
                  {/* Atalhos */}
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-[11px] text-slate-400">Atalhos:</span>
                    {[10, 15, 20, 30].map((pct) => (
                      <button 
                        key={pct}
                        type="button"
                        onClick={() => handleSetEntradaPercent(pct)}
                        className="px-2.5 py-1 text-xs rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors font-mono cursor-pointer"
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Card 2: Critérios Determinantes Caixa */}
              <div className="p-6 sm:p-7 rounded-3xl bg-slate-900/90 border border-slate-800 space-y-6 shadow-xl">
                <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-bold">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg font-serif font-semibold text-white">Renda Familiar & Critérios Caixa</h2>
                    <p className="text-xs text-slate-400">Critérios determinantes para subsídio, taxa de juros e capacidade de aprovação</p>
                  </div>
                </div>

                {/* 1º Critério: Compor Renda */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 block">
                    1º Critério: Como você pretende financiar?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setModoTitulares('sozinho')}
                      className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        modoTitulares === 'sozinho' ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/10' : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <User className="w-4 h-4" /> Sozinho (1 Titular)
                    </button>
                    <button
                      type="button"
                      onClick={() => setModoTitulares('compor')}
                      className={`p-3 rounded-xl border text-xs font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                        modoTitulares === 'compor' ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-md shadow-amber-500/10' : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                      }`}
                    >
                      <Users className="w-4 h-4" /> Compor Renda (2 Titulares)
                    </button>
                  </div>
                </div>

                {/* Dados Proponente 1 */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-400">
                    <span>Titular Principal</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">CPF:</label>
                      <input 
                        type="text" 
                        value={cpf1} 
                        onChange={(e) => setCpf1(formatarCpf(e.target.value))}
                        placeholder="000.000.000-00"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Renda Bruta (R$):</label>
                      <input 
                        type="text"
                        inputMode="decimal"
                        value={renda1Str} 
                        onChange={(e) => setRenda1Str(sanitizeNumericInput(e.target.value))}
                        placeholder="0"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs font-mono font-bold focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Saldo FGTS (R$):</label>
                      <input 
                        type="text"
                        inputMode="decimal"
                        value={saldoFgts1Str} 
                        onChange={(e) => setSaldoFgts1Str(sanitizeNumericInput(e.target.value))}
                        placeholder="0"
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-emerald-400 text-xs font-mono font-semibold focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Dados Proponente 2 (se compor renda) */}
                {comporRenda && (
                  <div className="p-4 rounded-2xl bg-slate-950 border border-amber-500/20 space-y-4">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-amber-400">
                      <span>Segundo Titular (Composição)</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">CPF 2º Titular:</label>
                        <input 
                          type="text" 
                          value={cpf2} 
                          onChange={(e) => setCpf2(formatarCpf(e.target.value))}
                          placeholder="000.000.000-00"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs font-mono focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Renda Bruta (R$):</label>
                        <input 
                          type="text"
                          inputMode="decimal"
                          value={renda2Str} 
                          onChange={(e) => setRenda2Str(sanitizeNumericInput(e.target.value))}
                          placeholder="0"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-white text-xs font-mono font-bold focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] text-slate-400 block mb-1">Saldo FGTS (R$):</label>
                        <input 
                          type="text"
                          inputMode="decimal"
                          value={saldoFgts2Str} 
                          onChange={(e) => setSaldoFgts2Str(sanitizeNumericInput(e.target.value))}
                          placeholder="0"
                          className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-emerald-400 text-xs font-mono font-semibold focus:border-amber-500 focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* 2º Critério: 3 Anos de Registro (Redutor de Juros Caixa) */}
                <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-slate-950 border border-slate-800">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-white block">
                      2º Critério: Possui mais de 3 anos de registro sob regime do FGTS?
                    </span>
                    <p className="text-[11px] text-slate-400">
                      Reduz a taxa em <strong>0,50% a.a.</strong> (Faixas 1 a 3) e ativa a coluna <strong>com redutor</strong>, elevando o financiamento aprovado.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer flex-shrink-0">
                    <input 
                      type="checkbox" 
                      checked={tem3AnosFgts} 
                      onChange={(e) => setTem3AnosFgts(e.target.checked)} 
                      className="sr-only peer" 
                    />
                    <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                  </label>
                </div>

                {/* 3º Critério: Ocupação */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-300 block">
                    3º Critério: Regime de Trabalho
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { key: 'clt', label: 'CLT (Registrado)' },
                      { key: 'servidor', label: 'Servidor Público' },
                      { key: 'autonomo', label: 'Autônomo' },
                      { key: 'empresario', label: 'Empresário / PJ' },
                    ].map((item) => (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setTipoOcupacao(item.key as 'clt' | 'autonomo' | 'servidor' | 'empresario')}
                        className={`p-2.5 rounded-xl border text-xs font-semibold text-center transition-all cursor-pointer ${
                          tipoOcupacao === item.key 
                            ? 'bg-amber-500 text-slate-950 border-amber-500' 
                            : 'bg-slate-950 text-slate-300 border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4º, 5º e 6º Critérios em Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* IRPF */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-white block">Declara IRPF?</span>
                      <p className="text-[10px] text-slate-400">Imposto de Renda</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={declaraIrpf} 
                        onChange={(e) => setDeclaraIrpf(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>

                  {/* Dependente */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-white block">Dependente Menor?</span>
                      <p className="text-[10px] text-amber-400">Libera teto subsídio</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={temDependenteMenor} 
                        onChange={(e) => setTemDependenteMenor(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>

                  {/* Primeiro Imóvel */}
                  <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-white block">1º Imóvel?</span>
                      <p className="text-[10px] text-slate-400">50% desc. cartório</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={primeiroImovel} 
                        onChange={(e) => setPrimeiroImovel(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-rose-500"></div>
                    </label>
                  </div>
                </div>

                {/* Cheque Casa Paulista (Toggle se renda > 0 e <= 4863) */}
                {resultado.rendaFamiliarTotal > 0 && resultado.rendaFamiliarTotal <= 4863 && (
                  <div className="p-4 rounded-2xl bg-blue-950/30 border border-blue-500/30 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-300">
                        Programa Estadual SP
                      </span>
                      <span className="text-xs font-semibold text-white block">
                        Incluir Cheque Casa Paulista (+ R$ 16.000,00)?
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Subsídio a fundo perdido para imóveis na capital paulista e região metropolitana.
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={incluirCasaPaulista} 
                        onChange={(e) => setIncluirCasaPaulista(e.target.checked)} 
                        className="sr-only peer" 
                      />
                      <div className="w-11 h-6 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
                    </label>
                  </div>
                )}

              </div>
            </div>

            {/* Coluna Direita: Resultado Diagnóstico Oficial (5 colunas) */}
            <div className="lg:col-span-5 space-y-6 sticky top-24">
              
              <div className="bg-gradient-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-6">
                
                {/* Header Resultado */}
                <div className="flex justify-between items-start gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold tracking-wide bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Award className="w-3.5 h-3.5" /> {resultado.nomePrograma}
                    </span>
                    <h3 className="text-xl font-serif italic text-white mt-2">Diagnóstico de Aprovação Caixa</h3>
                    <p className="text-[11px] text-slate-400">Base: Tabela Oficial Metrocasa / Caixa Aqui (Abril/2026)</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest block">Taxa Oficial</span>
                    <span className={`text-xl font-bold font-mono ${resultado.descontoJurosFgtsAplicado ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {resultado.taxaJurosNominalAnual.toFixed(2)}% a.a.
                    </span>
                    {resultado.redutorDisponivelNaFaixa && (
                      <span className={`block text-[10px] font-mono ${resultado.descontoJurosFgtsAplicado ? 'text-emerald-400' : 'text-slate-400'}`}>
                        {resultado.descontoJurosFgtsAplicado ? 'Com redutor (-0,50%)' : 'Sem redutor (+0,50%)'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bloco Renda e Parcela Morando 30% */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5">
                      <Wallet className="w-3.5 h-3.5 text-amber-400" /> Renda Familiar Total:
                    </span>
                    <span className="text-white font-mono font-bold text-sm">
                      R$ {resultado.rendaFamiliarTotal.toLocaleString('pt-BR')}/mês
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs pt-1 border-t border-slate-800/80">
                    <span className="text-slate-400">Parcela Morando Oficial (30% da renda):</span>
                    <span className="text-amber-400 font-mono font-bold text-sm">
                      R$ {resultado.parcelaMaximaPermitida.toLocaleString('pt-BR')}/mês
                    </span>
                  </div>
                </div>

                {/* Bloco Financiamento Aprovado */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-1 border-b border-slate-800/60">
                    <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-emerald-400" /> Financiamento Aprovado Caixa
                    </span>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono font-bold ${
                      tem3AnosFgts ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-800 text-slate-300'
                    }`}>
                      {tem3AnosFgts ? '420 meses com redutor' : '420 meses sem redutor'}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Capacidade pela Renda (420 meses):</span>
                      <span className="text-2xl sm:text-3xl font-extrabold font-mono text-emerald-400 tracking-tight">
                        R$ {resultado.financiamentoEfetivoEscolhido.toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 block">1ª Parcela:</span>
                      <span className="text-sm font-bold font-mono text-white">
                        R$ {resultado.parcelaMaximaPermitida.toLocaleString('pt-BR')}/mês
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px]">
                    <div className={`p-2 rounded-xl border transition-all ${
                      tem3AnosFgts ? 'bg-emerald-500/10 border-emerald-500/40' : 'bg-slate-900 border-slate-800 opacity-75'
                    }`}>
                      <span className="text-[10px] text-slate-400 block">Com Redutor (3+ anos FGTS):</span>
                      <strong className="text-emerald-400 font-mono block">
                        R$ {resultado.finComRedutor.toLocaleString('pt-BR')}
                      </strong>
                      <span className="text-[10px] text-emerald-300/90 font-mono">
                        Taxa: {resultado.taxaComRedutor.toFixed(2)}% a.a.
                      </span>
                    </div>
                    <div className={`p-2 rounded-xl border transition-all ${
                      !tem3AnosFgts && resultado.rendaFamiliarTotal > 0 ? 'bg-amber-500/10 border-amber-500/40' : 'bg-slate-900 border-slate-800 opacity-75'
                    }`}>
                      <span className="text-[10px] text-slate-400 block">Sem Redutor (Padrão):</span>
                      <strong className="text-slate-200 font-mono block">
                        R$ {resultado.finSemRedutor.toLocaleString('pt-BR')}
                      </strong>
                      <span className="text-[10px] text-amber-300/90 font-mono">
                        Taxa: {resultado.taxaSemRedutor.toFixed(2)}% a.a.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bloco Composição Recursos Somados */}
                <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-4 space-y-2.5 text-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 pb-1 border-b border-slate-800 flex items-center justify-between">
                    <span>Composição dos Seus Recursos</span>
                    <span className="text-amber-400 font-mono text-[10px]">Tabela Caixa 2026</span>
                  </div>

                  {/* Financiamento */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <Landmark className="w-3.5 h-3.5 text-emerald-400" /> Financiamento Caixa:
                    </span>
                    <span className="text-emerald-400 font-bold font-mono text-sm">
                      + R$ {resultado.financiamentoEfetivoEscolhido.toLocaleString('pt-BR')}
                    </span>
                  </div>

                  {/* Subsídio */}
                  {resultado.subsidioEstimado > 0 && (
                    <div className="flex justify-between items-center py-1 border-b border-slate-800/60 text-amber-300">
                      <span className="flex items-center gap-1.5">
                        <Gift className="w-3.5 h-3.5 text-amber-400" /> Subsídio Federal (MCMV):
                      </span>
                      <span className="font-bold font-mono text-amber-400 text-sm">
                        + R$ {resultado.subsidioEstimado.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  )}

                  {/* Casa Paulista */}
                  {resultado.chequeCasaPaulista > 0 && (
                    <div className="flex justify-between items-center py-1 border-b border-slate-800/60 text-blue-300">
                      <span className="flex items-center gap-1.5">
                        <Award className="w-3.5 h-3.5 text-blue-400" /> Cheque Casa Paulista (Gov. SP):
                      </span>
                      <span className="font-bold font-mono text-blue-400 text-sm">
                        + R$ {resultado.chequeCasaPaulista.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  )}

                  {/* Entrada Informada */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-800/60">
                    <span className="text-slate-300 flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-amber-400" /> Entrada Informada:
                    </span>
                    <span className="text-white font-bold font-mono text-sm">
                      + R$ {resultado.valorEntradaInformada.toLocaleString('pt-BR')}
                    </span>
                  </div>

                  {/* Saldo FGTS */}
                  {resultado.saldoFgtsTotal > 0 && (
                    <div className="flex justify-between items-center py-1 border-b border-slate-800/60 text-emerald-300">
                      <span className="flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-emerald-400" /> Saldo FGTS Incluído:
                      </span>
                      <span className="font-bold font-mono text-emerald-400 text-sm">
                        + R$ {resultado.saldoFgtsTotal.toLocaleString('pt-BR')}
                      </span>
                    </div>
                  )}

                  {/* Total Recursos Somados */}
                  <div className="flex justify-between items-center py-2 bg-slate-900/60 px-3 rounded-xl border border-slate-800 text-sm">
                    <span className="text-white font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-amber-400" /> Total de Recursos Somados:
                    </span>
                    <span className="text-amber-400 font-bold font-mono text-base">
                      = R$ {resultado.totalRecursosSomados.toLocaleString('pt-BR')}
                    </span>
                  </div>
                </div>

                {/* BLOCO CENTRAL: CAMPO DE DESTAQUE: DIFERENÇA RESTANTE */}
                {aguardandoDados ? (
                  <div className="p-5 rounded-2xl border bg-slate-950 border-slate-800 space-y-2 text-center">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-slate-800 text-slate-300">
                      Aguardando preenchimento
                    </span>
                    <p className="text-xs text-slate-400 leading-relaxed pt-1">
                      Informe o <strong className="text-white">valor do imóvel</strong>, sua <strong className="text-white">renda bruta</strong> e selecione os critérios ao lado para calcular o financiamento e a diferença restante.
                    </p>
                  </div>
                ) : (
                  <div className={`p-5 rounded-2xl border transition-all ${
                    resultado.diferencaRestante > 0 
                      ? 'bg-gradient-to-br from-amber-500/10 via-slate-900/90 to-slate-950 border-amber-500/40' 
                      : 'bg-gradient-to-br from-emerald-500/10 via-slate-900/90 to-slate-950 border-emerald-500/40'
                  } space-y-3`}>
                    
                    <div className="flex items-center justify-between">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        resultado.diferencaRestante > 0 
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' 
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      }`}>
                        {resultado.diferencaRestante > 0 ? (
                          <>
                            <AlertTriangle className="w-3.5 h-3.5" /> Saldo Restante a Cobrir
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-3.5 h-3.5" /> 100% Coberto & Viável
                          </>
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Custo: <strong className="text-white font-mono">R$ {valorImovel.toLocaleString('pt-BR')}</strong>
                      </span>
                    </div>

                    <div className="py-1">
                      <span className="text-xs text-slate-300 block mb-1">
                        {resultado.diferencaRestante > 0 ? 'Valor que fica restando de diferença:' : 'Status da Viabilidade:'}
                      </span>
                      <div className="flex items-baseline gap-2">
                        <span className={`text-3xl sm:text-4xl font-extrabold font-mono tracking-tight ${
                          resultado.diferencaRestante > 0 ? 'text-amber-300' : 'text-emerald-400'
                        }`}>
                          {resultado.diferencaRestante > 0 
                            ? `R$ ${resultado.diferencaRestante.toLocaleString('pt-BR')}`
                            : 'R$ 0 (Totalmente Coberto)'}
                        </span>
                        {resultado.diferencaRestante > 0 && (
                          <span className="text-xs font-mono font-semibold text-amber-400/80">
                            ({resultado.percentualDiferenca}% do imóvel)
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed pt-1 border-t border-slate-800">
                      {resultado.diferencaRestante > 0 ? (
                        <>
                          Pela Tabela Oficial Caixa, a renda de <strong className="text-white">R$ {resultado.rendaFamiliarTotal.toLocaleString('pt-BR')}</strong> aprova <strong className="text-white">R$ {resultado.financiamentoEfetivoEscolhido.toLocaleString('pt-BR')}</strong> ({tem3AnosFgts ? '420m c/ redutor' : '420m s/ redutor'}), que somados ao subsídio de <strong className="text-white">R$ {resultado.subsidioEstimado.toLocaleString('pt-BR')}</strong> e sua entrada de <strong className="text-white">R$ {resultado.valorEntradaInformada.toLocaleString('pt-BR')}</strong>, totalizam <strong className="text-white">R$ {resultado.totalRecursosSomados.toLocaleString('pt-BR')}</strong>. Faltam <strong className="text-amber-300">R$ {resultado.diferencaRestante.toLocaleString('pt-BR')}</strong> para o custo total de R$ {valorImovel.toLocaleString('pt-BR')}.
                        </>
                      ) : (
                        <>
                          Excelente! Seus recursos somados (<strong className="text-emerald-300">R$ {resultado.totalRecursosSomados.toLocaleString('pt-BR')}</strong>) cobrem integralmente o imóvel pretendido de <strong className="text-white">R$ {valorImovel.toLocaleString('pt-BR')}</strong>!
                        </>
                      )}
                    </p>

                    {/* Soluções Práticas para a Diferença */}
                    {resultado.diferencaRestante > 0 && (
                      <div className="pt-2 space-y-2 border-t border-slate-800/80">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 block">
                          Como cobrir esta diferença:
                        </span>
                        <div className="space-y-1.5 text-xs text-slate-300">
                          <div className="flex items-start gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                            <Building className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-white font-semibold">1. Parcelar direto com a Construtora:</strong>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Este saldo de R$ {resultado.diferencaRestante.toLocaleString('pt-BR')} pode ser parcelado em até <strong>36x de ~R$ {resultado.parcelamentoConstrutoraEstimado36x.toLocaleString('pt-BR')}</strong> direto durante a obra sem juros bancários.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                            <Users className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-white font-semibold">2. Compor Renda Familiar:</strong>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Adicione um segundo titular para elevar a capacidade de aprovação na tabela Caixa e zerar o saldo.
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-2 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800/80">
                            <Landmark className="w-4 h-4 text-blue-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <strong className="text-white font-semibold">3. FGTS Futuro & Casa Paulista:</strong>
                              <p className="text-[11px] text-slate-400 mt-0.5">
                                Utilize o FGTS Futuro e o Cheque Casa Paulista (R$ 16.000) para abater diretamente desse saldo.
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* BLOCO: VALOR IDEAL & RENDA IDEAL (Base Assertiva) */}
                {mostrarBaseIdeal && (
                  <div className="p-4 sm:p-5 rounded-2xl bg-slate-950 border border-amber-500/30 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                        <Target className="w-4 h-4" /> Base Assertiva: Valores & Renda Ideal
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">Tabela Caixa 2026</span>
                    </div>

                    {valorImovel > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                          <span className="text-[10px] text-slate-400 block">Renda Familiar Ideal p/ este Imóvel:</span>
                          <strong className="text-base font-mono text-amber-300 block mt-0.5">
                            {resultado.rendaIdealParaImovel > 0
                              ? `R$ ${resultado.rendaIdealParaImovel.toLocaleString('pt-BR')}/mês`
                              : 'Coberto pela Entrada'}
                          </strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            {resultado.rendaIdealAtingeTetoBanco
                              ? `Para teto Caixa + entrada mín. R$ ${resultado.entradaMinimaBancoImovel.toLocaleString('pt-BR')}`
                              : 'Fecha 100% mantendo a entrada informada'}
                          </span>
                        </div>

                        <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800">
                          <span className="text-[10px] text-slate-400 block">Entrada Ideal p/ sua Renda Atual:</span>
                          <strong className="text-base font-mono text-white block mt-0.5">
                            R$ {resultado.entradaIdealParaImovel.toLocaleString('pt-BR')}
                          </strong>
                          <span className="text-[10px] text-slate-400 block mt-0.5">
                            Mínima Caixa (c/ subsídio): R$ {resultado.entradaMinimaBancoImovel.toLocaleString('pt-BR')}
                          </span>
                        </div>
                      </div>
                    )}

                    {resultado.rendaFamiliarTotal > 0 && (
                      <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold block">
                            Imóvel Ideal para o seu Perfil Hoje
                          </span>
                          <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
                            <strong className="text-lg font-mono text-emerald-300">
                              {resultado.valorImovelIdealCobertoHoje > 0
                                ? `Até R$ ${resultado.valorImovelIdealCobertoHoje.toLocaleString('pt-BR')}`
                                : `Potencial até R$ ${resultado.valorImovelIdealPelaRenda.toLocaleString('pt-BR')}`}
                            </strong>
                            {resultado.valorImovelIdealCobertoHoje > 0 &&
                              resultado.valorImovelIdealPelaRenda > resultado.valorImovelIdealCobertoHoje && (
                                <span className="text-[10px] text-slate-400 font-mono">
                                  (potencial c/ 20% ent.: R$ {resultado.valorImovelIdealPelaRenda.toLocaleString('pt-BR')})
                                </span>
                              )}
                          </div>
                        </div>

                        {resultado.valorImovelIdealCobertoHoje > 0 &&
                          resultado.valorImovelIdealCobertoHoje !== valorImovel && (
                            <button
                              type="button"
                              onClick={() => setValorImovelStr(String(resultado.valorImovelIdealCobertoHoje))}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold transition-colors cursor-pointer flex-shrink-0"
                            >
                              Simular nesse valor
                            </button>
                          )}
                      </div>
                    )}
                  </div>
                )}

                {/* Desconto de Cartório 1º Imóvel */}
                {primeiroImovel && resultado.economiaPrimeiroImovelCartorio > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-amber-400" />
                      <span className="text-slate-300">Desconto Lei 6.015/73 (1º Imóvel):</span>
                    </div>
                    <span className="font-bold text-amber-400 font-mono">
                      Economia de R$ {resultado.economiaPrimeiroImovelCartorio.toLocaleString('pt-BR')}
                    </span>
                  </div>
                )}

                {/* Botões de Ação */}
                <div className="pt-2 space-y-2.5">
                  <button
                    type="button"
                    onClick={handleEnviarWhatsApp}
                    className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-slate-950 font-bold text-sm uppercase tracking-wider transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2.5 group cursor-pointer"
                  >
                    <MessageCircle className="w-5 h-5 text-slate-950 transition-transform group-hover:scale-110" />
                    Enviar Análise Oficial ao Corretor
                  </button>

                  <button
                    type="button"
                    onClick={handleCopiar}
                    className="w-full py-2.5 px-4 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-medium text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copiar Resumo da Análise
                  </button>
                </div>

              </div>

            </div>

          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
