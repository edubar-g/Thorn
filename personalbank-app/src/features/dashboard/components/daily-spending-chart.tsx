import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../../../components/ui/card'
import { formatMoney, formatShortDay } from '../../../utils/format'
import type { DailySeriesPoint } from '../utils/dashboard.utils'

interface DailySpendingChartProps {
  data: DailySeriesPoint[]
  currency: string
}

export function DailySpendingChart({
  data,
  currency,
}: DailySpendingChartProps) {
  return (
    <Card className="p-5 flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between gap-2 shrink-0">
        <h2 className="text-xs font-semibold text-slate-900">
          Ritmo diario del mes
        </h2>
        <div className="flex items-center gap-3 text-[11px] font-medium text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-700" />
            Gastos
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-700" />
            Ingresos
          </span>
        </div>
      </div>

      <div className="flex-1 min-h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
            <XAxis
              dataKey="day"
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis
              stroke="#64748b"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value: number) => `${value}`}
            />
            <Tooltip
              cursor={{ fill: 'rgba(15, 23, 42, 0.04)' }}
              contentStyle={{
                backgroundColor: '#ffffff',
                borderColor: '#e2e8f0',
                borderRadius: '0.75rem',
                fontSize: '0.75rem',
                color: '#0f172a',
                boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
              }}
              labelFormatter={(_label, payload) => {
                const date = payload?.[0]?.payload?.date as string | undefined
                return date ? formatShortDay(date) : ''
              }}
              formatter={(value, name) => [
                formatMoney(Number(value ?? 0), currency),
                name === 'expenses' ? 'Gastos' : 'Ingresos',
              ]}
            />
            <Bar
              dataKey="expenses"
              fill="#be123c"
              radius={[3, 3, 0, 0]}
              maxBarSize={14}
            />
            <Bar
              dataKey="income"
              fill="#047857"
              radius={[3, 3, 0, 0]}
              maxBarSize={14}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  )
}
