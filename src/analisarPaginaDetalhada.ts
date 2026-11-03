import { adicionarEstilos } from './adicionarEstilos';
import { analisarNumeroFormatado } from './analisarNumeroFormatado';
import { Err, isErr, traverseErr } from './Err';
import { obterCor } from './obterCor';
import { obterPreferencias } from './preferenciasUsuario';

export function analisarPaginaDetalhada(): Err | undefined {
  const eltTabelas = document.querySelectorAll<HTMLTableElement>('table.tabelaControle');
  if (eltTabelas.length !== 1) {
    return new Err(`Número inesperado de tabelas: ${eltTabelas.length}.`);
  }

  const processos = analisarTabelaDetalhada(eltTabelas[0]!);
  if (isErr(processos) || processos === undefined) return processos;

  if (!obterPreferencias().mostrarCores) {
    return undefined;
  }
  for (const processo of processos) {
    processo.linha.style.backgroundColor = obterCor(processo.tipo);
  }
  document.body.classList.add('mostrarTipo');
  adicionarEstilos();
  return undefined;
}

function analisarTabelaDetalhada(tabela: HTMLTableElement): Processo[] | Err | undefined {
  const tbody = tabela.tBodies[0];
  if (!tbody) {
    return new Err('Erro ao analisar tabela.');
  }

  const cabecalho = tabela.rows[0];
  if (!cabecalho) {
    return new Err('Erro ao analisar cabecalho.');
  }

  const cabecalhoCells = Array.from(cabecalho.cells);
  if (!cabecalhoCells.every(x => x.matches('th')) || cabecalhoCells.length < 4) {
    return new Err('Erro ao analisar cabecalho.');
  }

  const colunasTipo = cabecalhoCells
    .map((cabecalho, indice) => ({ cabecalho, indice }))
    .filter(({ cabecalho: x }) => x.textContent?.trim() === 'Tipo');
  if (colunasTipo.length === 0) {
    return undefined;
  } else if (colunasTipo.length > 1) {
    return new Err('Erro ao analisar cabecalho.');
  }
  const colunaTipo = colunasTipo[0]!.indice;

  const linhasProcessos = Array.from(tabela.rows).slice(1);
  const processos = traverseErr(linhasProcessos, l =>
    analisarLinhaDetalhada(l, cabecalhoCells.length, colunaTipo),
  );
  if (isErr(processos)) return processos;

  return processos;
}

interface Processo {
  linha: HTMLTableRowElement;
  tipo: string;
}

function analisarLinhaDetalhada(
  linha: HTMLTableRowElement,
  colunas: number,
  colunaTipo: number,
): Processo | Err {
  const cells = linha.cells;
  if (cells.length !== colunas) {
    return new Err(`Número inesperado de células: ${cells.length}.`);
  }

  const link = cells[2]!.querySelector<HTMLAnchorElement>(
    'a[href^="controlador.php?acao=procedimento_trabalhar&"][onmouseover]',
  );
  if (!link) {
    return new Err('Link do processo não encontrado.');
  }

  const numeroFormatado = link.textContent;
  if (!numeroFormatado) {
    return new Err('Número do processo não encontrado.');
  }
  const numero = analisarNumeroFormatado(numeroFormatado);
  if (isErr(numero)) return numero;

  const tipo = cells[colunaTipo]!.textContent?.trim();
  if (!tipo) {
    return new Err('Tipo do processo não encontrado.');
  }

  return {
    linha,
    tipo,
  };
}
