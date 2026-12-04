'use client'

import { Bar, CartesianGrid, ComposedChart, Legend, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatBRL } from '@/lib/dinheiro'
import { COR_GRADE, COR_PAINEL, COR_PAINEL_ALTO, COR_SERIE_1, COR_SERIE_2, COR_TEXTO, COR_TEXTO_SUAVE } from './cores'

export type PontoEvolucao = { mes: string; rotulo: string; gastoCentavos: number; rendaCentavos: number }

const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export default function GraficoEvolucao({ dados }: { dados: PontoEvolucao[] }) {
  const linhas = dados.map((d) => ({ ...d, gasto: d.gastoCentavos / 100, renda: d.rendaCentavos / 100 }))
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={linhas} margin={{ top: 8, right: 8, bottom: 0, left: 4 }} barCategoryGap="30%">
          <CartesianGrid vertical={false} stroke={COR_GRADE} />
          <XAxis dataKey="rotulo" tickLine={false} axisLine={{ stroke: COR_GRADE }} tick={{ fontSize: 11, fill: COR_TEXTO_SUAVE }} interval="preserveStartEnd" />
          <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: COR_TEXTO_SUAVE }} tickFormatter={(v: number) => compacto.format(v)} width={60} />
          <Tooltip
            cursor={{ fill: 'rgba(51,140,237,0.12)' }}
            formatter={(v, nome) => [formatBRL(Math.round(Number(v) * 100)), nome === 'gasto' ? 'Gasto' : 'Renda']}
            labelFormatter={(_, p) => (p?.[0]?.payload as PontoEvolucao | undefined)?.rotulo ?? ''}
            contentStyle={{ borderRadius: 12, border: `1px solid ${COR_GRADE}`, background: COR_PAINEL_ALTO, color: COR_TEXTO, fontSize: 13 }}
            labelStyle={{ color: COR_TEXTO, fontWeight: 700 }}
            itemStyle={{ color: COR_TEXTO }}
          />
          <Legend formatter={(v) => <span style={{ color: COR_TEXTO, fontSize: 12 }}>{v === 'gasto' ? 'Gasto' : 'Renda'}</span>} iconSize={10} />
          <Bar dataKey="gasto" fill={COR_SERIE_1} radius={[4, 4, 0, 0]} maxBarSize={28} />
          <Line dataKey="renda" type="stepAfter" stroke={COR_SERIE_2} strokeWidth={2} dot={{ r: 4, fill: COR_SERIE_2, stroke: COR_PAINEL, strokeWidth: 2 }} activeDot={{ r: 5 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}
