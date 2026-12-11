/* eslint-disable @next/next/no-img-element */
import ListaImoveis from './lista-imoveis';

export const dynamic = 'force-dynamic';

export type IRecords = {
  docName: string | null
  hdnImovel: string | null
  dataInsercao: string | null
  endereco: string | null
  bairro: string | null
  estado: string | null
  cidade: string | null
  tipoImovel: string | null
  precoAvaliacao: number
  precoVenda: number
  desconto: number
  modoVenda: string | null
  situacao: string | null
  aceitaFGTS: string | null
  aceitaConsorcio: string | null
  aceitaFinanciamentoHabitacional: boolean | null
  aceitaParcelamento: string | null
  temAcaoJudicial: string | null
  coordenadas: {
    lat: number,
    lng: number
  },
  siteLeiloeiro: string | null,
  vendedor: string | null,
  origemIntegracao: string,
  ativo: boolean,
  imagens: Array<
    {
      order: number,
      fileReference: string
    } | never
  >,
  dataUltimaAtualizacao: string | null,
  lancesDisputa: Array<{ value: number, date: string }>,
  datasConcorrencia: Partial<Record<'leilao_unico' | 'leilao_2' | 'leilao_1', {
    data_inicio: string | null,
    data_fim: string | null,
    local_leilao: string | null,
    site_leiloeiro: string | null,
    nome_leiloeiro: string | null,
    lance_minimo: number | null,
  }>>
}

export type IResponseImoveis = {
  count: number | null,
  records: Array<IRecords | never>
}

export default async function Home() {
  let imoveis: IResponseImoveis | null = null
  try {
    const response = await fetch('https://api-dot-site-smart-leiloes.rj.r.appspot.com/api/imovel/busca', {
      method: "POST",
      cache: 'no-store',
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "queryDataMode": "leilao",
        "estados": ["SP"],
        "max": 2400,
        "offset": 0,
        "countImoveis": true
      }),
    })
    if (!response.ok) throw new Error(`API retornou HTTP ${response.status}`)
    const data: IResponseImoveis = await response.json()
    if (!Array.isArray(data.records)) throw new Error('Resposta da API sem lista de imóveis')
    imoveis = data
  } catch (error) {
    console.error('Erro ao buscar imóveis:', error)
  }

  return (
    <div>
      <h1 className='text-xl px-4 py-2'>Imovéis em Sp</h1>
      {!imoveis ? <p className='px-4'>Não foi possível carregar os imóveis. Tente novamente mais tarde.</p>
        : null}
      {imoveis && <ListaImoveis records={imoveis.records} />}
    </div>
  );
}
