# Front — Next.js + shadcn/ui + Recharts

Interface do dashboard. Em vez de importar um JSON estático, ela faz `fetch` na API Flask e só usa `dados/kpis-snapshot.json` como fallback se o backend estiver fora do ar.

## Rodar

```powershell
npm install
npm run dev
# http://localhost:3000
```

A API padrão é `http://localhost:5000`. Para usar outra URL:

```powershell
$env:NEXT_PUBLIC_API_URL="http://localhost:5000"
npm run dev
```

## Estrutura

```
app/
├── layout.jsx       # fonte Geist, tema dark inicial
├── page.jsx         # renderiza <Dashboard />
└── globals.css      # tokens zinc + Tailwind v4
components/
├── Dashboard.jsx    # fetch, tema, sidebar, KPIs, Tabs e gráficos
├── Graficos.jsx     # 6 gráficos Recharts
├── KpiCard.jsx
└── ui/              # Card, Badge, Button, Progress, Tabs (shadcn/ui)
dados/kpis-snapshot.json
public/fonts/        # Geist 400/500/600
```

## Como os dados chegam

`Dashboard.jsx` busca `/api/kpis` e `/api/vendas?limite=5` em paralelo quando monta e quando você clica no botão de recarregar. O header mostra se está usando **API Flask** ou **Snapshot local**.

Os gráficos Recharts são renderizados só após a hidratação, para evitar problemas de SSR com `ResponsiveContainer`.

## Build

```powershell
npm run build
npm run start
```
