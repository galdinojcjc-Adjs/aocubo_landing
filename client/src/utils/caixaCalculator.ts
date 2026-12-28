/**
 * Motor de Calculo de Financiamento Imobiliario - Regras Atualizadas Caixa Economica Federal 2026
 * 
 * Calculo baseado estritamente na RENDA COMPROVADA (Tabela Oficial Metrocasa / Caixa Aqui 2026):
 * 1. Financiamento aprovado pela renda (420 meses com/sem redutor de juros FGTS)
 * 2. Subsidio habitacional federal MCMV atualizado (Com Dependente vs Sem Dependente)
 * 3. Cheque Casa Paulista (R$ 16.000 para renda ate R$ 4.863 em SP)
 * 4. Entrada informada pelo cliente (recursos proprios + FGTS)
 * 5. Poder de compra total = Financiamento Aprovado + Subsidio + Entrada Informada
 * 6. Diferenca restante para o custo total do imovel (campo de destaque com parcelamento em 36x)
 */

export interface Proponente {
  cpf?: string;
  rendaBruta: number;
  dataNascimento: string;
  saldoFgts: number;
  tempoFgts3Anos: boolean;
  tipoOcupacao: 'clt' | 'autonomo' | 'servidor' | 'empresario' | '';
  declaraIr: boolean;
}

export interface SimulacaoInput {
  valorImovel: number;
  valorEntradaDesejada?: number;
  percentualEntradaDesejada?: number;
  prazoAnos?: number;
  sistemaAmortizacao?: 'SAC' | 'PRICE' | 'BOTH';
  
  // Criterios determinantes Caixa
  comporRenda: boolean;
  proponente1: Proponente;
  proponente2?: Proponente;
  tem3AnosFgts: boolean;
  tipoOcupacaoPrincipal: 'clt' | 'autonomo' | 'servidor' | 'empresario' | '';
  declaraIrpf: boolean;
  temDependenteMenor: boolean;
  primeiroImovel: boolean;
  incluirCasaPaulista?: boolean;
  cidadeSpOuRegiaoMetropolitana?: boolean;
}

export interface TabelaCaixaItem {
  renda: number;
  taxa: number;
  comRedutor: number;
  semRedutor: number;
  parcela: number;
  subSemDep: number;
  subComDep: number;
  faixa: string;
  cat: string;
}

export const TABELA_CAIXA_2026: TabelaCaixaItem[] = [
  { renda: 1500, taxa: 4.25, comRedutor: 92300, semRedutor: 86500, parcela: 450, subSemDep: 16500, subComDep: 55000, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 1600, taxa: 4.25, comRedutor: 98700, semRedutor: 92500, parcela: 480, subSemDep: 16500, subComDep: 55000, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 1700, taxa: 4.25, comRedutor: 105100, semRedutor: 98600, parcela: 510, subSemDep: 16500, subComDep: 55000, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 1800, taxa: 4.25, comRedutor: 111500, semRedutor: 104600, parcela: 540, subSemDep: 16500, subComDep: 55000, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 1900, taxa: 4.25, comRedutor: 118000, semRedutor: 110600, parcela: 570, subSemDep: 16500, subComDep: 55000, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2000, taxa: 4.25, comRedutor: 124400, semRedutor: 116700, parcela: 600, subSemDep: 15233, subComDep: 50777, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2100, taxa: 4.25, comRedutor: 130800, semRedutor: 122700, parcela: 630, subSemDep: 13443, subComDep: 44812, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2160, taxa: 4.25, comRedutor: 134700, semRedutor: 126300, parcela: 648, subSemDep: 12433, subComDep: 41444, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2160.01, taxa: 4.50, comRedutor: 130400, semRedutor: 122400, parcela: 648, subSemDep: 12518, subComDep: 41729, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2200, taxa: 4.50, comRedutor: 132900, semRedutor: 124800, parcela: 660, subSemDep: 11868, subComDep: 39562, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2300, taxa: 4.50, comRedutor: 139100, semRedutor: 130600, parcela: 690, subSemDep: 10332, subComDep: 34440, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2400, taxa: 4.50, comRedutor: 145300, semRedutor: 136400, parcela: 720, subSemDep: 8920, subComDep: 29735, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2500, taxa: 4.50, comRedutor: 151600, semRedutor: 142300, parcela: 750, subSemDep: 7631, subComDep: 25438, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2600, taxa: 4.50, comRedutor: 157800, semRedutor: 148100, parcela: 780, subSemDep: 6461, subComDep: 21538, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2700, taxa: 4.50, comRedutor: 164000, semRedutor: 154000, parcela: 810, subSemDep: 5408, subComDep: 18026, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2800, taxa: 4.50, comRedutor: 170300, semRedutor: 159800, parcela: 840, subSemDep: 4468, subComDep: 14893, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2850, taxa: 4.50, comRedutor: 173400, semRedutor: 162800, parcela: 855, subSemDep: 4039, subComDep: 13465, faixa: 'Faixa 1', cat: 'HIS 1' },
  { renda: 2850.01, taxa: 4.75, comRedutor: 162900, semRedutor: 153100, parcela: 855, subSemDep: 4076, subComDep: 13334, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 2900, taxa: 4.75, comRedutor: 165900, semRedutor: 155900, parcela: 870, subSemDep: 3672, subComDep: 12008, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3000, taxa: 4.75, comRedutor: 172000, semRedutor: 161600, parcela: 900, subSemDep: 2886, subComDep: 9818, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3100, taxa: 4.75, comRedutor: 178000, semRedutor: 167300, parcela: 930, subSemDep: 2323, subComDep: 7582, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3200, taxa: 4.75, comRedutor: 184000, semRedutor: 172900, parcela: 960, subSemDep: 1803, subComDep: 5880, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3200.01, taxa: 5.00, comRedutor: 178300, semRedutor: 167800, parcela: 960, subSemDep: 1821, subComDep: 5947, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3300, taxa: 5.00, comRedutor: 184200, semRedutor: 173300, parcela: 990, subSemDep: 0, subComDep: 4659, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3400, taxa: 5.00, comRedutor: 190000, semRedutor: 178800, parcela: 1020, subSemDep: 0, subComDep: 3571, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3500, taxa: 5.00, comRedutor: 195900, semRedutor: 184300, parcela: 1050, subSemDep: 0, subComDep: 2799, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3500.01, taxa: 5.50, comRedutor: 184300, semRedutor: 173700, parcela: 1050, subSemDep: 0, subComDep: 2858, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3600, taxa: 5.50, comRedutor: 189800, semRedutor: 178900, parcela: 1080, subSemDep: 0, subComDep: 2384, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3700, taxa: 5.50, comRedutor: 195300, semRedutor: 184100, parcela: 1110, subSemDep: 0, subComDep: 2214, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3800, taxa: 5.50, comRedutor: 200800, semRedutor: 189300, parcela: 1140, subSemDep: 0, subComDep: 2192, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 3900, taxa: 5.50, comRedutor: 206300, semRedutor: 194400, parcela: 1170, subSemDep: 0, subComDep: 2171, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4000, taxa: 5.50, comRedutor: 211800, semRedutor: 199600, parcela: 1200, subSemDep: 0, subComDep: 2149, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4000.01, taxa: 6.50, comRedutor: 188600, semRedutor: 178400, parcela: 1200, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4100, taxa: 6.50, comRedutor: 193400, semRedutor: 183100, parcela: 1230, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4200, taxa: 6.50, comRedutor: 198300, semRedutor: 187700, parcela: 1260, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4300, taxa: 6.50, comRedutor: 203200, semRedutor: 192300, parcela: 1290, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4400, taxa: 6.50, comRedutor: 208100, semRedutor: 197000, parcela: 1320, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4500, taxa: 6.50, comRedutor: 213000, semRedutor: 201600, parcela: 1350, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4600, taxa: 6.50, comRedutor: 217900, semRedutor: 206200, parcela: 1380, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4700, taxa: 6.50, comRedutor: 220000, semRedutor: 210900, parcela: 1410, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4800, taxa: 6.50, comRedutor: 220000, semRedutor: 215500, parcela: 1440, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4863, taxa: 6.50, comRedutor: 220000, semRedutor: 218400, parcela: 1460, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 4900, taxa: 6.50, comRedutor: 220000, semRedutor: 220000, parcela: 1468, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 5000, taxa: 6.50, comRedutor: 220000, semRedutor: 220000, parcela: 1468, subSemDep: 0, subComDep: 0, faixa: 'Faixa 2', cat: 'HIS 1' },
  { renda: 5000.01, taxa: 7.66, comRedutor: 204600, semRedutor: 194500, parcela: 1500, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5100, taxa: 7.66, comRedutor: 209000, semRedutor: 198500, parcela: 1530, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5200, taxa: 7.66, comRedutor: 213300, semRedutor: 202700, parcela: 1560, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5300, taxa: 7.66, comRedutor: 217600, semRedutor: 206800, parcela: 1590, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5400, taxa: 7.66, comRedutor: 221900, semRedutor: 210900, parcela: 1620, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5500, taxa: 7.66, comRedutor: 226300, semRedutor: 215000, parcela: 1650, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5600, taxa: 7.66, comRedutor: 230600, semRedutor: 219100, parcela: 1680, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5700, taxa: 7.66, comRedutor: 234900, semRedutor: 223300, parcela: 1710, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5800, taxa: 7.66, comRedutor: 239200, semRedutor: 227400, parcela: 1740, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 5900, taxa: 7.66, comRedutor: 243500, semRedutor: 231500, parcela: 1770, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 6000, taxa: 7.66, comRedutor: 247900, semRedutor: 235600, parcela: 1800, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 6500, taxa: 7.66, comRedutor: 269500, semRedutor: 256100, parcela: 1950, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 7000, taxa: 7.66, comRedutor: 291100, semRedutor: 276600, parcela: 2100, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 7500, taxa: 7.66, comRedutor: 312700, semRedutor: 297200, parcela: 2250, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 8000, taxa: 7.66, comRedutor: 320000, semRedutor: 317700, parcela: 2400, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 8500, taxa: 7.66, comRedutor: 320000, semRedutor: 320000, parcela: 2416, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 9600, taxa: 7.66, comRedutor: 320000, semRedutor: 320000, parcela: 2416, subSemDep: 0, subComDep: 0, faixa: 'Faixa 3', cat: 'HIS 2' },
  { renda: 9600.01, taxa: 10.00, comRedutor: 319000, semRedutor: 319000, parcela: 2880, subSemDep: 0, subComDep: 0, faixa: 'Faixa 4 - Classe Média', cat: 'HMP' },
  { renda: 10000, taxa: 10.00, comRedutor: 333300, semRedutor: 333300, parcela: 3000, subSemDep: 0, subComDep: 0, faixa: 'Faixa 4 - Classe Média', cat: 'HMP' },
  { renda: 11000, taxa: 10.00, comRedutor: 367900, semRedutor: 367900, parcela: 3300, subSemDep: 0, subComDep: 0, faixa: 'Faixa 4 - Classe Média', cat: 'HMP' },
  { renda: 12000, taxa: 10.00, comRedutor: 402400, semRedutor: 402400, parcela: 3600, subSemDep: 0, subComDep: 0, faixa: 'Faixa 4 - Classe Média', cat: 'HMP' },
  { renda: 13000, taxa: 10.00, comRedutor: 437000, semRedutor: 437000, parcela: 3900, subSemDep: 0, subComDep: 0, faixa: 'Faixa 4 - Classe Média', cat: 'HMP' },
  { renda: 14000, taxa: 11.50, comRedutor: 353700, semRedutor: 353700, parcela: 4200, subSemDep: 0, subComDep: 0, faixa: 'SBPE', cat: 'HMP' },
  { renda: 16000, taxa: 11.50, comRedutor: 405500, semRedutor: 405500, parcela: 4800, subSemDep: 0, subComDep: 0, faixa: 'SBPE', cat: 'HMP' },
  { renda: 19000, taxa: 11.50, comRedutor: 483200, semRedutor: 483200, parcela: 5700, subSemDep: 0, subComDep: 0, faixa: 'SBPE', cat: 'R2V' }
];

export function consultarTabelaCaixa(renda: number, temRedutor: boolean, temDependente: boolean) {
  if (renda <= 0) {
    return {
      taxa: 0,
      taxaComRedutor: 0,
      taxaSemRedutor: 0,
      redutorDisponivel: false,
      financiamento: 0,
      finComRedutor: 0,
      finSemRedutor: 0,
      parcela: 0,
      subsidio: 0,
      faixa: 'Aguardando Renda',
      cat: '-'
    };
  }

  const calcTaxas = (taxaBase: number, faixa: string) => {
    const redutorDisponivel = faixa === 'Faixa 1' || faixa === 'Faixa 2' || faixa === 'Faixa 3';
    const taxaComRedutor = taxaBase;
    const taxaSemRedutor = redutorDisponivel ? Number((taxaBase + 0.50).toFixed(2)) : taxaBase;
    return {
      redutorDisponivel,
      taxaComRedutor,
      taxaSemRedutor,
      taxa: temRedutor ? taxaComRedutor : taxaSemRedutor,
    };
  };

  if (renda < TABELA_CAIXA_2026[0].renda) {
    const r = TABELA_CAIXA_2026[0];
    const ratio = renda / r.renda;
    const finCom = Math.round(r.comRedutor * ratio);
    const finSem = Math.round(r.semRedutor * ratio);
    const taxas = calcTaxas(r.taxa, r.faixa);
    return {
      ...taxas,
      financiamento: temRedutor ? finCom : finSem,
      finComRedutor: finCom,
      finSemRedutor: finSem,
      parcela: Math.round(renda * 0.30),
      subsidio: temDependente ? r.subComDep : r.subSemDep,
      faixa: r.faixa,
      cat: r.cat
    };
  }

  if (renda === TABELA_CAIXA_2026[0].renda) {
    const r = TABELA_CAIXA_2026[0];
    const taxas = calcTaxas(r.taxa, r.faixa);
    return {
      ...taxas,
      financiamento: temRedutor ? r.comRedutor : r.semRedutor,
      finComRedutor: r.comRedutor,
      finSemRedutor: r.semRedutor,
      parcela: r.parcela,
      subsidio: temDependente ? r.subComDep : r.subSemDep,
      faixa: r.faixa,
      cat: r.cat
    };
  }

  const last = TABELA_CAIXA_2026[TABELA_CAIXA_2026.length - 1];
  if (renda >= last.renda) {
    const factor = renda / last.renda;
    const finCom = Math.round(last.comRedutor * factor);
    const finSem = Math.round(last.semRedutor * factor);
    const taxas = calcTaxas(last.taxa, last.faixa);
    return {
      ...taxas,
      financiamento: temRedutor ? finCom : finSem,
      finComRedutor: finCom,
      finSemRedutor: finSem,
      parcela: Math.round(renda * 0.30),
      subsidio: 0,
      faixa: last.faixa,
      cat: last.cat
    };
  }

  for (let i = 0; i < TABELA_CAIXA_2026.length - 1; i++) {
    const r1 = TABELA_CAIXA_2026[i];
    const r2 = TABELA_CAIXA_2026[i + 1];
    if (r1.renda <= renda && renda <= r2.renda) {
      const t = r2.renda > r1.renda ? (renda - r1.renda) / (r2.renda - r1.renda) : 0;
      const refRow = t < 0.5 ? r1 : r2;
      const taxaBase = refRow.taxa;
      const finCom = Math.round(r1.comRedutor + t * (r2.comRedutor - r1.comRedutor));
      const finSem = Math.round(r1.semRedutor + t * (r2.semRedutor - r1.semRedutor));
      const subCom = Math.round(r1.subComDep + t * (r2.subComDep - r1.subComDep));
      const subSem = Math.round(r1.subSemDep + t * (r2.subSemDep - r1.subSemDep));
      const parc = Math.round(r1.parcela + t * (r2.parcela - r1.parcela));
      const taxas = calcTaxas(taxaBase, refRow.faixa);

      return {
        ...taxas,
        financiamento: temRedutor ? finCom : finSem,
        finComRedutor: finCom,
        finSemRedutor: finSem,
        parcela: parc,
        subsidio: temDependente ? subCom : subSem,
        faixa: refRow.faixa,
        cat: refRow.cat
      };
    }
  }

  const fallbackTaxas = calcTaxas(7.66, 'Faixa 3');
  return {
    ...fallbackTaxas,
    financiamento: 220000,
    finComRedutor: 220000,
    finSemRedutor: 220000,
    parcela: Math.round(renda * 0.30),
    subsidio: 0,
    faixa: 'Faixa 3',
    cat: 'HIS 2'
  };
}

export interface ResultadoSimulacao {
  enquadramento: string;
  nomePrograma: string;
  rendaFamiliarTotal: number;
  parcelaMaximaPermitida: number;
  saldoFgtsTotal: number;
  
  valorImovel: number;
  subsidioEstimado: number;
  chequeCasaPaulista: number;
  valorEntradaInformada: number;
  valorEntradaEmDinheiro: number;
  percentualEntradaEfetivo: number;
  prazoMeses: number;
  prazoAnosEfetivo: number;
  
  taxaJurosNominalAnual: number;
  taxaJurosEfetivaAnual: number;
  taxaComRedutor: number;
  taxaSemRedutor: number;
  redutorDisponivelNaFaixa: boolean;
  descontoJurosFgtsAplicado: boolean;
  
  // Financiamento Aprovado pela Renda (Tabela Caixa)
  financiamentoAprovadoSac: number;
  financiamentoAprovadoPrice: number;
  financiamentoEfetivoEscolhido: number;
  finComRedutor: number;
  finSemRedutor: number;

  primeiraParcelaSac: number;
  ultimaParcelaSac: number;
  parcelaPrice: number;
  
  // Recursos Somados
  totalRecursosSomados: number; // Financiamento Aprovado + Subsidio + Casa Paulista + Entrada Informada

  // O CAMPO DE DIFERENCA SOLICITADO
  diferencaRestante: number; // valorImovel - totalRecursosSomados
  statusDiferenca: 'FALTA_RECURSO' | 'COBERTO_100';
  percentualDiferenca: number;
  parcelamentoConstrutoraEstimado36x: number;

  // BASE ASSERTIVA: VALOR IDEAL E RENDA IDEAL
  valorImovelIdealCobertoHoje: number;
  valorImovelIdealPelaRenda: number;
  rendaIdealParaImovel: number;
  rendaIdealAtingeTetoBanco: boolean;
  entradaIdealParaImovel: number;
  entradaMinimaBancoImovel: number;

  rendaMinimaNecessaria: number;
  comprometimentoRendaPercentual: number;
  aprovacaoEstimada: 'APROVADO' | 'ATENCAO' | 'REQUER_AJUSTE';
  
  economiaPrimeiroImovelCartorio: number;
  alertasDicas: string[];
}

export function calcularIdade(dataNascimento: string): number {
  if (!dataNascimento) return 29;
  const hoje = new Date();
  const nasc = new Date(dataNascimento);
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) {
    idade--;
  }
  return isNaN(idade) ? 29 : Math.max(18, Math.min(100, idade));
}

function calcularRendaIdealParaImovel(
  valorImovel: number,
  valorEntrada: number,
  temRedutor: boolean,
  temDependente: boolean,
  incluirCasaPaulista: boolean
): { rendaIdeal: number; atingeTetoBanco: boolean } {
  if (valorImovel <= 0) return { rendaIdeal: 0, atingeTetoBanco: false };
  if (valorEntrada >= valorImovel) return { rendaIdeal: 0, atingeTetoBanco: false };

  const avaliaRenda = (renda: number) => {
    const d = consultarTabelaCaixa(renda, temRedutor, temDependente);
    const cp = renda > 0 && renda <= 4863 && incluirCasaPaulista ? 16000 : 0;
    const tetoPct = d.faixa === 'Faixa 1' ? 0.90 : 0.80;
    const finCap = Math.min(d.financiamento, Math.round(valorImovel * tetoPct));
    return {
      total: finCap + d.subsidio + cp + valorEntrada,
      finCap,
      d,
    };
  };

  // 1. Tenta achar a menor renda na tabela que fecha 100% do imovel (considerando entrada + subsidio)
  for (let i = 0; i < TABELA_CAIXA_2026.length; i++) {
    const rowRenda = TABELA_CAIXA_2026[i].renda;
    const res = avaliaRenda(rowRenda);
    if (res.total >= valorImovel) {
      let low = i === 0 ? 1 : TABELA_CAIXA_2026[i - 1].renda;
      let high = rowRenda;
      if (i === 0 && avaliaRenda(low).total >= valorImovel) {
        return { rendaIdeal: 1500, atingeTetoBanco: false };
      }
      for (let step = 0; step < 12; step++) {
        const mid = (low + high) / 2;
        if (avaliaRenda(mid).total >= valorImovel) high = mid;
        else low = mid;
      }
      return { rendaIdeal: Math.ceil(high / 10) * 10, atingeTetoBanco: false };
    }
  }

  // 2. Acima de R$ 19.000 (SBPE): verifica se fecha dentro do teto de 80%
  const tetoSbpe = Math.round(valorImovel * 0.80);
  const finNecessario = Math.max(0, valorImovel - valorEntrada);
  const lastRow = TABELA_CAIXA_2026[TABELA_CAIXA_2026.length - 1];
  const lastFin = temRedutor ? lastRow.comRedutor : lastRow.semRedutor;

  if (finNecessario <= tetoSbpe) {
    const rendaExt = Math.ceil((lastRow.renda * (finNecessario / lastFin)) / 10) * 10;
    return { rendaIdeal: rendaExt, atingeTetoBanco: false };
  }

  // 3. Mesmo elevando renda, falta entrada minima (teto de 80% do banco).
  // Retorna a renda necessaria para financiar o teto maximo do banco (80% do imovel).
  for (let i = 0; i < TABELA_CAIXA_2026.length; i++) {
    const rowRenda = TABELA_CAIXA_2026[i].renda;
    const d = consultarTabelaCaixa(rowRenda, temRedutor, temDependente);
    if (d.financiamento >= tetoSbpe) {
      return { rendaIdeal: Math.ceil(rowRenda / 10) * 10, atingeTetoBanco: true };
    }
  }

  const rendaTeto = Math.ceil((lastRow.renda * (tetoSbpe / lastFin)) / 10) * 10;
  return { rendaIdeal: rendaTeto, atingeTetoBanco: true };
}

export function calcularSimulacaoCaixa(input: SimulacaoInput): ResultadoSimulacao {
  const alertasDicas: string[] = [];

  // 1. Renda familiar total
  const renda1 = Number(input.proponente1?.rendaBruta || 0);
  const renda2 = input.comporRenda ? Number(input.proponente2?.rendaBruta || 0) : 0;
  const rendaFamiliar = renda1 + renda2;

  // FGTS total
  const fgts1 = Number(input.proponente1?.saldoFgts || 0);
  const fgts2 = input.comporRenda ? Number(input.proponente2?.saldoFgts || 0) : 0;
  const saldoFgtsTotal = fgts1 + fgts2;

  // 3+ anos FGTS
  const tem3AnosFgts = input.tem3AnosFgts || input.proponente1?.tempoFgts3Anos || (input.proponente2?.tempoFgts3Anos ?? false);

  // 2. Consulta Tabela Oficial Caixa 2026
  const dadosCaixa = consultarTabelaCaixa(rendaFamiliar, tem3AnosFgts, input.temDependenteMenor);

  // Cheque Casa Paulista (R$ 16.000 se renda > 0 e <= R$ 4.863 em SP)
  let chequeCasaPaulista = 0;
  if (rendaFamiliar > 0 && rendaFamiliar <= 4863 && input.incluirCasaPaulista) {
    chequeCasaPaulista = 16000;
    alertasDicas.push('Cheque Casa Paulista de R$ 16.000 aplicado para abatimento da entrada.');
  }

  // Teto bancario Caixa (90% para Faixa 1, 80% demais) quando houver valor de imóvel informado
  const tetoFinPct = (dadosCaixa.faixa === 'Faixa 1') ? 0.90 : 0.80;
  const tetoMaximoCaixa = input.valorImovel > 0 ? Math.round(input.valorImovel * tetoFinPct) : dadosCaixa.financiamento;
  const finEfetivo = input.valorImovel > 0 ? Math.min(dadosCaixa.financiamento, tetoMaximoCaixa) : dadosCaixa.financiamento;

  // 3. Entrada Informada
  let valorEntradaInformada = 0;
  if (input.valorEntradaDesejada !== undefined) {
    valorEntradaInformada = Math.max(0, input.valorEntradaDesejada);
  } else if (input.percentualEntradaDesejada !== undefined) {
    valorEntradaInformada = Math.round((input.valorImovel * input.percentualEntradaDesejada) / 100);
  }

  const percentualEntradaEfetivo = input.valorImovel > 0 ? Number(((valorEntradaInformada / input.valorImovel) * 100).toFixed(1)) : 0;
  const valorEntradaEmDinheiro = Math.max(0, valorEntradaInformada - saldoFgtsTotal);

  // 4. Total de Recursos Somados
  const totalRecursosSomados = finEfetivo + dadosCaixa.subsidio + chequeCasaPaulista + valorEntradaInformada;

  // 5. Diferenca Restante
  const diferencaRestante = input.valorImovel > 0 ? Math.round(input.valorImovel - totalRecursosSomados) : 0;
  const statusDiferenca = diferencaRestante > 0 ? 'FALTA_RECURSO' : 'COBERTO_100';
  const percentualDiferenca = input.valorImovel > 0 ? Number(((Math.abs(diferencaRestante) / input.valorImovel) * 100).toFixed(1)) : 0;
  const parcelamentoConstrutoraEstimado36x = diferencaRestante > 0 ? Math.round(diferencaRestante / 36) : 0;

  // 6. Base Assertiva: Valor Ideal do Imovel e Renda / Entrada Ideais
  const recursosSemFinanciamento = dadosCaixa.subsidio + chequeCasaPaulista + valorEntradaInformada;
  const tetoImovelComEntradaAtual = Math.floor(recursosSemFinanciamento / (1 - tetoFinPct));
  const valorImovelIdealCobertoHoje =
    rendaFamiliar > 0
      ? Math.min(dadosCaixa.financiamento + recursosSemFinanciamento, tetoImovelComEntradaAtual)
      : 0;
  const valorImovelIdealPelaRenda =
    rendaFamiliar > 0
      ? Math.max(valorImovelIdealCobertoHoje, Math.round(dadosCaixa.financiamento / tetoFinPct))
      : 0;

  const { rendaIdeal: rendaIdealParaImovel, atingeTetoBanco: rendaIdealAtingeTetoBanco } =
    calcularRendaIdealParaImovel(
      input.valorImovel,
      valorEntradaInformada,
      tem3AnosFgts,
      input.temDependenteMenor,
      Boolean(input.incluirCasaPaulista)
    );

  const entradaIdealParaImovel =
    input.valorImovel > 0
      ? Math.max(0, Math.round(input.valorImovel - finEfetivo - dadosCaixa.subsidio - chequeCasaPaulista))
      : 0;
  const pctEntradaMinima = rendaIdealParaImovel > 0 && rendaIdealParaImovel <= 3200 ? 0.10 : 0.20;
  const entradaMinimaBancoImovel =
    input.valorImovel > 0
      ? Math.max(0, Math.round(input.valorImovel * pctEntradaMinima) - dadosCaixa.subsidio - chequeCasaPaulista)
      : 0;

  // 7. Beneficio Primeiro Imovel (Cartorio)
  let economiaPrimeiroImovelCartorio = 0;
  if (input.primeiroImovel && input.valorImovel > 0) {
    economiaPrimeiroImovelCartorio = Math.round(input.valorImovel * 0.006);
    alertasDicas.push('Direito legal a 50% de desconto nos emolumentos de cartório (Lei 6.015/73 art. 290).');
  }

  if (rendaFamiliar > 0 && tem3AnosFgts && dadosCaixa.redutorDisponivel) {
    alertasDicas.push('Critério Cotista FGTS Ativo: redutor de 0,50% a.a. nos juros e coluna 420 meses com redutor aplicada.');
  } else if (rendaFamiliar > 0 && !tem3AnosFgts && dadosCaixa.redutorDisponivel) {
    alertasDicas.push('Sem 3 anos de FGTS: coluna 420 meses sem redutor (+0,50% a.a. na taxa nominal).');
  }

  if (input.temDependenteMenor && dadosCaixa.subsidio > 0) {
    alertasDicas.push('Dependente menor ativou a cota máxima de subsídio Caixa (até R$ 55.000).');
  }

  if (diferencaRestante > 0 && rendaFamiliar > 0) {
    alertasDicas.push(
      `Diferença restante de R$ ${diferencaRestante.toLocaleString('pt-BR')} para atingir o valor do imóvel: pode ser parcelada em até 36x de ~R$ ${parcelamentoConstrutoraEstimado36x.toLocaleString('pt-BR')} com a construtora.`
    );
  }

  const prazoMeses = (input.prazoAnos || 35) * 12;

  return {
    enquadramento: dadosCaixa.faixa,
    nomePrograma: rendaFamiliar > 0 ? `${dadosCaixa.faixa} (${dadosCaixa.cat})` : 'Informe a renda para simular',
    rendaFamiliarTotal: rendaFamiliar,
    parcelaMaximaPermitida: dadosCaixa.parcela,
    saldoFgtsTotal,
    valorImovel: input.valorImovel,
    subsidioEstimado: dadosCaixa.subsidio,
    chequeCasaPaulista,
    valorEntradaInformada,
    valorEntradaEmDinheiro,
    percentualEntradaEfetivo,
    prazoMeses,
    prazoAnosEfetivo: input.prazoAnos || 35,
    taxaJurosNominalAnual: dadosCaixa.taxa,
    taxaJurosEfetivaAnual: dadosCaixa.taxa,
    taxaComRedutor: dadosCaixa.taxaComRedutor,
    taxaSemRedutor: dadosCaixa.taxaSemRedutor,
    redutorDisponivelNaFaixa: dadosCaixa.redutorDisponivel,
    descontoJurosFgtsAplicado: tem3AnosFgts && dadosCaixa.redutorDisponivel,
    financiamentoAprovadoSac: finEfetivo,
    financiamentoAprovadoPrice: finEfetivo,
    financiamentoEfetivoEscolhido: finEfetivo,
    finComRedutor: dadosCaixa.finComRedutor,
    finSemRedutor: dadosCaixa.finSemRedutor,
    primeiraParcelaSac: dadosCaixa.parcela,
    ultimaParcelaSac: Math.round(dadosCaixa.parcela * 0.5),
    parcelaPrice: dadosCaixa.parcela,
    totalRecursosSomados,
    diferencaRestante,
    statusDiferenca,
    percentualDiferenca,
    parcelamentoConstrutoraEstimado36x,
    valorImovelIdealCobertoHoje,
    valorImovelIdealPelaRenda,
    rendaIdealParaImovel,
    rendaIdealAtingeTetoBanco,
    entradaIdealParaImovel,
    entradaMinimaBancoImovel,
    rendaMinimaNecessaria: dadosCaixa.parcela > 0 ? Math.round(dadosCaixa.parcela / 0.30) : 0,
    comprometimentoRendaPercentual: rendaFamiliar > 0 ? Number(((dadosCaixa.parcela / rendaFamiliar) * 100).toFixed(1)) : 0,
    aprovacaoEstimada: rendaFamiliar <= 0 ? 'REQUER_AJUSTE' : (diferencaRestante > 0 ? 'ATENCAO' : 'APROVADO'),
    economiaPrimeiroImovelCartorio,
    alertasDicas
  };
}