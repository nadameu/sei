import { Err } from './Err';

export function analisarNumeroFormatado(numeroFormatado: string): number | Err {
  const textoNumero = numeroFormatado.replace(/[.\-\/]/g, '');
  let ano, ordinal, local;
  if (textoNumero.length === 20) {
    ano = Number(textoNumero.slice(9, 13));
    ordinal = Number(textoNumero.slice(0, 7));
    local = Number(textoNumero.slice(16, 20));
  } else if (textoNumero.length === 13) {
    ano = 2000 + Number(textoNumero.slice(0, 2));
    ordinal = Number(textoNumero.slice(3, 12));
    local = Number(textoNumero.slice(2, 3));
  } else if (textoNumero.length === 10) {
    ano = Number(textoNumero.slice(6, 10));
    ordinal = Number(textoNumero.slice(0, 6));
    local = 0;
  } else {
    return new Err(`Tipo de número desconhecido: ${numeroFormatado}.`);
  }
  return ano * 1000000000 + ordinal + local / 10000;
}
