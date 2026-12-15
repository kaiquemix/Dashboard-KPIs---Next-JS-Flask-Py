# Back — Flask + pandas

API que calcula os KPIs em tempo real a partir de `dados/vendas.csv` e serve o front Next.js.

## Arquivos

| Arquivo | Função |
|---|---|
| `dashboard.py` | gera a base simulada, calcula os KPIs e monta o payload; também escreve o snapshot do front |
| `app.py` | API Flask (porta 5000) |
| `requirements.txt` | pandas, numpy, plotly, flask, flask-cors |
| `dados/vendas.csv` | ~36 mil pedidos simulados em 24 meses |

## Rodar

```powershell
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python.exe dashboard.py
.\.venv\Scripts\python.exe app.py
```

A API aceita requisições de qualquer origem (`flask-cors`), necessário porque o Next.js roda em outra porta.

## Rotas

- `GET /api/saude`
- `GET /api/kpis`
- `GET /api/vendas?canal=&regiao=&produto=&limite=`
- `GET /api/opcoes`

## Como o cálculo funciona

`app.py` lê o CSV com `pd.read_csv(parse_dates=["data"])`, chama `calcular_kpis(df)` e `montar_payload(df, kpis)` — as mesmas funções usadas pelo gerador. Ou seja, existe **uma única fonte da verdade** para as regras dos KPIs.

Para alterar a simulação, edite `gerar_dados()` em `dashboard.py` (seed, meses, produtos, canais, regiões, sazonalidade), rode o script e reinicie a API.
