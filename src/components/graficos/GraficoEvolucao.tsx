'use client'

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatBRL } from '@/lib/dinheiro'
import { COR_SERIE_1, COR_SERIE_2 } from './cores'

export type PontoEvolucao = { mes: string; rotulo: string; gastoCentavos: number; rendaCentavos: number }

const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export default function GraficoEvolucao({ dados }: { dados: PontoEvolucao[] }) {
  const linhas = dados.map((d) => ({ ...d, gasto: d.gastoCentavos / 100, renda: d.rendaCentavos / 100 }))
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={linhas} margin={{ top: 8, right: 8, bottom: 0, left: 4 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke="#e7e5e4" />
          <XAxis dataKey="rotulo" tickLine={false} axisLine={{ stroke: '#d6d3d1' }} tick={{ fontSize: 11, fill: '#57534e' }} interval="preserveStartEnd" />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: '#57534e' }} tickFormatter={(v: number) => compacto.format(v)} width={60} />
          <Tooltip
            cursor={{ fill: 'rgba(37,125,224,0.08)' }}
            formatter={(v, nome) => [formatBRL(Math.round(Number(v) * 100)), nome === 'gasto' ? 'Gasto' : 'Renda']}
            labelFormatter={(_, p) => (p?.[0]?.payload as PontoEvolucao | undefined)?.rotulo ?? ''}
            contentStyle={{ borderRadius: 12, borderColor: '#e7e5e4', fontSize: 13 }}
          />
          <Legend formatter={(v) => <span style={{ color: '#44403c', fontSize: 12 }}>{v === 'gasto' ? 'Gasto' : 'Renda'}</span>} iconSize={10} />
          <Bar dataKey="gasto" fill={COR_SERIE_1} radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Line dataKey="renda" type="stepAfter" stroke={COR_SERIE_2} strokeWidth={2} dot={{ r: 4, fill: COR_SERIE_2, stroke: '#fff', strokeWidth: 2 }} activeDot={{ r: 5 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
