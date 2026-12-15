import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { brl, brlCompacto, pct } from "../lib/format";

const eixo = {
  tickLine: false,
  axisLine: false,
  tickMargin: 10,
  fontSize: 11,
  fill: "var(--muted-foreground)",
};

function TooltipCustom({ active, payload, label, formatador = brl }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-popover-foreground shadow-md">
      {label && <p className="text-muted-foreground mb-1.5 text-xs">{label}</p>}
      <div className="space-y-1">
        {payload.map((item) => (
          <div key={item.name ?? item.dataKey} className="flex items-center justify-between gap-6 text-xs">
            <span className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: item.color ?? item.fill ?? "var(--chart-1)" }}
              />
              {item.name}
            </span>
            <span className="font-medium tabular-nums">{formatador(item.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function GraficoReceita({ dados }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradReceita" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="mes" {...eixo} />
          <YAxis {...eixo} width={54} tickFormatter={brlCompacto} />
          <Tooltip content={<TooltipCustom />} cursor={{ stroke: "var(--border)" }} />
          <Area
            type="monotone"
            dataKey="receita"
            name="Receita"
            stroke="var(--chart-1)"
            strokeWidth={2}
            fill="url(#gradReceita)"
            activeDot={{ r: 4, strokeWidth: 2 }}
          />
          <Line
            type="monotone"
            dataKey="meta"
            name="Meta"
            stroke="var(--muted-foreground)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoCanal({ dados }) {
  const total = dados.reduce((soma, item) => soma + item.value, 0);
  return (
    <div className="space-y-3">
      <div className="relative h-[210px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dados}
              dataKey="value"
              nameKey="name"
              innerRadius={64}
              outerRadius={88}
              paddingAngle={3}
              strokeWidth={0}
            >
              {dados.map((item, indice) => (
                <Cell key={item.name} fill={`var(--chart-${(indice % 5) + 1})`} />
              ))}
            </Pie>
            <Tooltip content={<TooltipCustom />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-muted-foreground text-[10px] tracking-wide uppercase">Total</span>
          <span className="text-sm font-semibold tracking-tight tabular-nums">
            {brlCompacto(total)}
          </span>
        </div>
      </div>
      <ul className="space-y-2">
        {dados.map((item, indice) => (
          <li key={item.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: `var(--chart-${(indice % 5) + 1})` }}
              />
              {item.name}
            </span>
            <span className="text-muted-foreground tabular-nums">
              {pct(item.value / total, 0)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GraficoProdutos({ dados }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} layout="vertical" margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid horizontal={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis type="number" hide />
          <YAxis type="category" dataKey="name" {...eixo} width={116} />
          <Tooltip content={<TooltipCustom />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          <Bar dataKey="value" name="Receita" fill="var(--chart-1)" radius={[0, 5, 5, 0]} barSize={13} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoRegioes({ dados }) {
  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="name" {...eixo} tickFormatter={(v) => (v.length > 8 ? v.slice(0, 7) + "…" : v)} />
          <YAxis {...eixo} width={54} tickFormatter={brlCompacto} />
          <Tooltip content={<TooltipCustom />} cursor={{ fill: "var(--muted)", opacity: 0.5 }} />
          <Bar dataKey="value" name="Receita" fill="var(--chart-1)" radius={[5, 5, 0, 0]} barSize={34} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoDiario({ dados }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradDiario" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="data" {...eixo} minTickGap={40} />
          <YAxis {...eixo} width={54} tickFormatter={brlCompacto} />
          <Tooltip content={<TooltipCustom />} cursor={{ stroke: "var(--border)" }} />
          <Area
            type="monotone"
            dataKey="receita"
            name="Receita diária"
            stroke="var(--chart-1)"
            strokeOpacity={0.35}
            strokeWidth={1}
            fill="url(#gradDiario)"
          />
          <Line
            type="monotone"
            dataKey="mm7"
            name="Média móvel 7d"
            stroke="var(--chart-1)"
            strokeWidth={2.5}
            dot={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GraficoMargem({ dados }) {
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={dados} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="gradMargem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--chart-3)" stopOpacity={0.3} />
              <stop offset="100%" stopColor="var(--chart-3)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="var(--border)" />
          <XAxis dataKey="mes" {...eixo} />
          <YAxis
            {...eixo}
            width={42}
            domain={[
              (minimo) => Math.floor(minimo - 1),
              (maximo) => Math.ceil(maximo + 1),
            ]}
            tickFormatter={(v) => `${v.toFixed(0)}%`}
          />
          <Tooltip content={<TooltipCustom formatador={(v) => `${Number(v).toFixed(1)}%`} />} />
          <Area
            type="monotone"
            dataKey="margem"
            name="Margem bruta"
            stroke="var(--chart-3)"
            strokeWidth={2}
            fill="url(#gradMargem)"
            activeDot={{ r: 4 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
