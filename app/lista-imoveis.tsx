/* eslint-disable @next/next/no-img-element */
'use client';

import { useMemo, useState } from 'react';
import { getDistance } from 'geolib';
import Link from 'next/link';
import type { IRecords } from './page';
import { formataLatELng } from './utils';

const CASA = { lat: -23.6374, lng: -46.4691 };

type Ordenacao = 'distancia' | 'desconto' | 'menor-preco' | 'maior-preco' | 'leilao';

function distancia(imovel: IRecords) {
  const coordenadas = imovel.coordenadas;
  return coordenadas && Number.isFinite(coordenadas.lat) && Number.isFinite(coordenadas.lng)
    ? getDistance(formataLatELng(CASA), formataLatELng(coordenadas)) : Infinity;
}

function fimProximo(imovel: IRecords, agora: number) {
  return Math.min(...Object.values(imovel.datasConcorrencia ?? {})
    .map(concorrencia => Date.parse(concorrencia?.data_fim ?? ''))
    .filter(data => Number.isFinite(data) && data >= agora), Infinity);
}

export default function ListaImoveis({ records }: { records: IRecords[] }) {
  const [ordenacao, setOrdenacao] = useState<Ordenacao>('distancia');
  const [financiamento, setFinanciamento] = useState(false);
  const lista = useMemo(() => {
    const agora = Date.now();
    const valor = (imovel: IRecords) => {
      switch (ordenacao) {
        case 'desconto': return Number.isFinite(imovel.desconto) ? -imovel.desconto : Infinity;
        case 'menor-preco': return Number.isFinite(imovel.precoVenda) ? imovel.precoVenda : Infinity;
        case 'maior-preco': return Number.isFinite(imovel.precoVenda) ? -imovel.precoVenda : Infinity;
        case 'leilao': return fimProximo(imovel, agora);
        default: return distancia(imovel);
      }
    };
    return records.filter(imovel => !financiamento || imovel.aceitaFinanciamentoHabitacional === true)
      .sort((a, b) => valor(a) - valor(b));
  }, [records, ordenacao, financiamento]);

  return <>
    <div className="flex flex-wrap items-center gap-4 px-4 py-3">
      <label className="flex items-center gap-2">Ordenar por
        <select className="rounded border p-2" value={ordenacao} onChange={event => setOrdenacao(event.target.value as Ordenacao)}>
          <option value="distancia">Mais próximo de casa</option>
          <option value="desconto">Maior desconto</option>
          <option value="menor-preco">Menor preço</option>
          <option value="maior-preco">Maior preço</option>
          <option value="leilao">Leilão mais próximo</option>
        </select>
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" checked={financiamento} onChange={event => setFinanciamento(event.target.checked)} />
        Aceita financiamento
      </label>
    </div>
    {lista.length === 0 && <p className="px-4">Nenhum imóvel encontrado para os filtros selecionados.</p>}
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 px-4">
        {lista.map(
          ({ docName = '', cidade, estado, bairro, endereco, precoAvaliacao, precoVenda, imagens, lancesDisputa, datasConcorrencia, hdnImovel }, idx: number) => (
          <div key={`${docName} ${idx}`} className='space-y-2'>
            <img className='w-[300px] max-h-[200px] object-cover' src={`https://storage.googleapis.com/imagens-imoveis-smart-leiloes/${imagens?.[0]?.fileReference ?? ''}`} alt='tet' />
            <p>{docName}</p>
            <p>{endereco} - {bairro}</p>
            <p>{cidade} - {estado}</p>
            <p><Link target='_blank' className='text-blue-500' href={`https://www.google.com/maps/place/${endereco?.split(' ').join('+')}`}>MAPS</Link></p>
            {docName && <p><Link target='_blank' className='text-blue-500' href={`https://smartleiloes.com.br/leilao/${encodeURIComponent(docName)}`}>Leilão</Link></p>}
            {hdnImovel && <p><Link target='_blank' className='text-blue-500' href={`https://venda-imoveis.caixa.gov.br/sistema/detalhe-imovel.asp?hdnimovel=${encodeURIComponent(hdnImovel)}`}>Ir para caixa</Link></p>}
            <p className='line-through text-xl'>{precoAvaliacao}</p>
            {lancesDisputa?.length > 0 ? <p className='text-xl'>{lancesDisputa?.[0]?.value}</p> : <p className='text-xl'>{precoVenda}</p>}
            {datasConcorrencia?.leilao_1?.lance_minimo != null && <p>1º leilão: {datasConcorrencia.leilao_1.lance_minimo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>}
            {datasConcorrencia?.leilao_2?.lance_minimo != null && <p>2º leilão: {datasConcorrencia.leilao_2.lance_minimo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>}
            <p className='text-sm'>Até {
              datasConcorrencia?.leilao_unico?.data_fim ? datasConcorrencia.leilao_unico.data_fim
              : datasConcorrencia?.leilao_2?.data_fim ? datasConcorrencia.leilao_2.data_fim
              : datasConcorrencia?.leilao_1?.data_fim ? datasConcorrencia.leilao_1.data_fim : 0
            }</p>
          </div>
        ))}
    </div>
  </>;
}
