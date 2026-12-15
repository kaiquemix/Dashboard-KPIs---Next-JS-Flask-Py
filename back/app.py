"""API Flask do dashboard full stack.

Os KPIs são calculados em tempo real a partir de dados/vendas.csv,
usando as mesmas funções de back/dashboard.py.

Rotas:
    GET /api/saude   -> status e contagem de pedidos
    GET /api/kpis    -> payload completo consumido pelo Next.js
    GET /api/vendas  -> linhas filtradas (canal, regiao, produto, limite)
    GET /api/opcoes  -> valores disponíveis para os filtros
"""

from datetime import datetime

import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

from dashboard import PASTA_DADOS, calcular_kpis, montar_payload

app = Flask(__name__)
CORS(app)

CAMINHO_CSV = PASTA_DADOS / "vendas.csv"
COLUNAS_FILTRO = ("canal", "regiao", "produto")


def carregar_dados() -> pd.DataFrame:
    """Lê a base gerada por dashboard.py."""
    if not CAMINHO_CSV.exists():
        raise FileNotFoundError(
            f"{CAMINHO_CSV} não encontrado. Rode: python dashboard.py"
        )
    return pd.read_csv(CAMINHO_CSV, parse_dates=["data"], encoding="utf-8-sig")


@app.get("/api/saude")
def saude():
    try:
        df = carregar_dados()
        return jsonify(
            {
                "status": "ok",
                "pedidos": int(len(df)),
                "periodo": [
                    df["data"].min().strftime("%d/%m/%Y"),
                    df["data"].max().strftime("%d/%m/%Y"),
                ],
                "agora": datetime.now().strftime("%d/%m/%Y %H:%M:%S"),
            }
        )
    except Exception as exc:
        return jsonify({"status": "erro", "mensagem": str(exc)}), 500


@app.get("/api/kpis")
def kpis():
    try:
        df = carregar_dados()
        payload = montar_payload(df, calcular_kpis(df))
        payload["fonte"] = "flask"
        return jsonify(payload)
    except Exception as exc:
        return jsonify({"erro": str(exc)}), 500


@app.get("/api/vendas")
def vendas():
    try:
        df = carregar_dados()
        filtros = {coluna: request.args.get(coluna) for coluna in COLUNAS_FILTRO}
        for coluna, valor in filtros.items():
            if valor:
                df = df[df[coluna] == valor]

        limite = min(max(int(request.args.get("limite", 100)), 1), 1000)
        linhas = df.sort_values("data", ascending=False).head(limite)

        return jsonify(
            {
                "total": int(len(df)),
                "exibidos": int(len(linhas)),
                "filtros": filtros,
                "linhas": [
                    {
                        "data": r["data"].strftime("%d/%m/%Y"),
                        "produto": str(r["produto"]),
                        "canal": str(r["canal"]),
                        "regiao": str(r["regiao"]),
                        "quantidade": int(r["quantidade"]),
                        "receita": round(float(r["receita"]), 2),
                        "margem": round(float(r["margem"]), 2),
                    }
                    for _, r in linhas.iterrows()
                ],
            }
        )
    except Exception as exc:
        return jsonify({"erro": str(exc)}), 500


@app.get("/api/opcoes")
def opcoes():
    try:
        df = carregar_dados()
        return jsonify(
            {
                "canais": sorted(df["canal"].dropna().unique().tolist()),
                "regioes": sorted(df["regiao"].dropna().unique().tolist()),
                "produtos": sorted(df["produto"].dropna().unique().tolist()),
            }
        )
    except Exception as exc:
        return jsonify({"erro": str(exc)}), 500


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
