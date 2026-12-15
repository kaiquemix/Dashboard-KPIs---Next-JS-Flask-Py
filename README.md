# Dashboard KPI Full Stack — Flask + Next.js

Terceira versão do dashboard de KPIs, agora **realmente full stack**: uma API em **Flask** calcula os indicadores a partir do CSV e um front em **Next.js** consome os dados via `fetch`.

| Pasta               | O que é                                          |
| ------------------- | ------------------------------------------------- |
| [`back/`](back/)   | API Flask + gerador pandas (base simulada e KPIs) |
| [`front/`](front/) | Interface Next.js com shadcn/ui e Recharts        |

Dados **fictícios**, gerados com `seed=42` (reproduzível).

## Arquitetura

```
back/dados/vendas.csv   ← gerado por back/dashboard.py
        │
        ▼
   Flask (porta 5000)
   /api/kpis  /api/vendas  /api/opcoes  /api/saude
        │  JSON via fetch
        ▼
   Next.js (porta 3000)
   app/page.jsx → components/Dashboard.jsx → Recharts
        │
        └─ fallback: front/dados/kpis-snapshot.json (se a API estiver offline)
```

Diferente das versões anteriores, o front **não importa um JSON estático como fonte principal**: ele busca os dados na API toda vez que carrega ou quando você clica em recarregar. O snapshot local existe apenas para o dashboard não quebrar com o backend desligado.

## Rodar

Precisa de dois terminais.

**1. Backend:**

```powershell
cd back
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python.exe dashboard.py     # gera dados/vendas.csv + o snapshot
.\.venv\Scripts\python.exe app.py           # sobe a API em http://localhost:5000
```

**2. Frontend:**

```powershell
cd front
npm install
npm run dev                                 # http://localhost:3000
```

Para mudar a URL da API sem editar código:

```powershell
$env:NEXT_PUBLIC_API_URL="http://localhost:5000"
npm run dev
```

## Endpoints

| Rota                                                      | Retorno                                                             |
| --------------------------------------------------------- | ------------------------------------------------------------------- |
| `GET /api/saude`                                        | status, total de pedidos e período da base                         |
| `GET /api/kpis`                                         | payload completo: resumo, mensal, diário, canal, região, produtos |
| `GET /api/vendas?canal=Online&regiao=Sudeste&limite=10` | pedidos filtrados, do mais recente para o mais antigo               |
| `GET /api/opcoes`                                       | valores disponíveis para os filtros                                |

Teste rápido:

```powershell
Invoke-RestMethod http://localhost:5000/api/saude
```

## KPIs

Receita, pedidos, ticket médio e margem bruta dos últimos 12 meses (com variação vs. período anterior), receita dos últimos 30 dias, atingimento da meta do último mês fechado e séries mensal, diária (média móvel de 7 dias), por canal, região e produto.

## Stack

- **Back:** Python, pandas, NumPy, Flask, flask-cors
- **Front:** Next.js 16 (App Router), React 19, Tailwind CSS v4, shadcn/ui (new-york), Recharts 2, lucide-react, Geist

## Observações para o GitHub

- `.venv/`, `node_modules/`, `.next/` e `__pycache__/` estão ignorados.
- Cada pasta tem seu próprio `.gitignore` e `README.md`, então dá para separar em dois repositórios.
- Se separar, o `front/` continuará funcionando com o snapshot versionado; sem o `back/` você só não atualiza os números nem usa os endpoints.
