"use client";

import { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  ChartNoAxesCombined,
  ChevronDown,
  CircleHelp,
  DollarSign,
  LayoutDashboard,
  Loader2,
  MapPin,
  Moon,
  Package,
  PieChart,
  Receipt,
  RefreshCw,
  Search,
  ShoppingCart,
  Sun,
  TrendingUp,
} from "lucide-react";
import snapshot from "@/dados/kpis-snapshot.json";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { KpiCard } from "@/components/KpiCard";
import {
  GraficoCanal,
  GraficoDiario,
  GraficoMargem,
  GraficoProdutos,
  GraficoReceita,
  GraficoRegioes,
} from "@/components/Graficos";
import { brl, brlCompacto, numero, pct } from "@/lib/format";
import { cn } from "@/lib/utils";

const API = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

const navegacao = [
  { id: "visao", aba: "visao", label: "Visão geral", icone: LayoutDashboard },
  { id: "receita", aba: "receita", label: "Receita", icone: BarChart3 },
  { id: "canais", aba: "canais", label: "Canais", icone: PieChart },
  { id: "produtos", aba: "produtos", label: "Produtos", icone: Package },
  { id: "regioes", aba: "regioes", label: "Regiões", icone: MapPin },
];

function CartaoGrafico({ titulo, descricao, children, className }) {
  return (
    <Card className={cn("gap-0 py-0", className)}>
      <CardHeader className="border-b py-4">
        <CardTitle className="text-sm">{titulo}</CardTitle>
        <CardDescription>{descricao}</CardDescription>
      </CardHeader>
      <CardContent className="pt-4 pb-5">{children}</CardContent>
    </Card>
  );
}

function CartaoMeta({ resumo, mensal }) {
  const ultimoMes = mensal[mensal.length - 1];
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="text-sm">Meta de {resumo.mes_referencia}</CardTitle>
        <CardDescription>Atingimento do último mês fechado</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-5 pb-6">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-3xl font-semibold tracking-tight tabular-nums">
            {pct(resumo.atingimento, 0)}
          </span>
          <Badge variant={resumo.atingimento >= 1 ? "success" : "secondary"}>
            {resumo.atingimento >= 1 ? "Acima da meta" : "Abaixo da meta"}
          </Badge>
        </div>
        <Progress value={Math.min(resumo.atingimento * 100, 100)} />
        <div className="text-muted-foreground flex items-center justify-between text-xs">
          <span>Realizado: {brlCompacto(ultimoMes.receita)}</span>
          <span>Meta: {brlCompacto(resumo.meta)}</span>
        </div>
      </CardContent>
    </Card>
  );
}

function CartaoRanking({ titulo, descricao, dados }) {
  const total = dados.reduce((soma, item) => soma + item.value, 0);
  const maior = Math.max(...dados.map((item) => item.value), 1);

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="text-sm">{titulo}</CardTitle>
        <CardDescription>{descricao}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4 pt-5 pb-6">
        {dados.map((item, indice) => (
          <div key={item.name} className="space-y-2">
            <div className="flex items-baseline justify-between gap-3 text-xs">
              <span className="flex items-center gap-2 font-medium">
                <span className="text-muted-foreground w-4 tabular-nums">
                  {String(indice + 1).padStart(2, "0")}
                </span>
                {item.name}
              </span>
              <span className="text-muted-foreground tabular-nums">
                {brlCompacto(item.value)} · {pct(item.value / total, 1)}
              </span>
            </div>
            <Progress value={(item.value / maior) * 100} />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function CartaoPedidos({ pedidos, carregando, disponivel }) {
  return (
    <Card className="gap-0 py-0">
      <CardHeader className="border-b py-4">
        <CardTitle className="text-sm">Últimos pedidos</CardTitle>
        <CardDescription>
          Endpoint <code className="bg-muted rounded px-1 py-0.5 text-[11px]">/api/vendas</code>{" "}
          da API Flask
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-2 pb-4">
        {carregando ? (
          <p className="text-muted-foreground flex items-center gap-2 py-6 text-sm">
            <Loader2 className="h-4 w-4 animate-spin" /> Consultando o backend...
          </p>
        ) : !disponivel ? (
          <p className="text-muted-foreground py-6 text-sm">
            Indisponível sem a API Flask.
          </p>
        ) : (
          <div className="divide-y">
            {pedidos.map((pedido, indice) => (
              <div
                key={`${pedido.data}-${indice}`}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <span className="text-muted-foreground w-20 tabular-nums">{pedido.data}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{pedido.produto}</span>
                <span className="text-muted-foreground hidden w-28 truncate sm:block">
                  {pedido.canal} · {pedido.regiao}
                </span>
                <span className="w-28 text-right font-medium tabular-nums">
                  {brl(pedido.receita)}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const [dados, setDados] = useState(snapshot);
  const [pedidos, setPedidos] = useState([]);
  const [fonte, setFonte] = useState("snapshot");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const [montado, setMontado] = useState(false);
  const [aba, setAba] = useState("visao");
  const [secao, setSecao] = useState("visao");
  const [escuro, setEscuro] = useState(true);

  const buscar = useCallback(async () => {
    setCarregando(true);
    try {
      const [respostaKpis, respostaVendas] = await Promise.all([
        fetch(`${API}/api/kpis`, { cache: "no-store" }),
        fetch(`${API}/api/vendas?limite=5`, { cache: "no-store" }),
      ]);
      if (!respostaKpis.ok) throw new Error(`HTTP ${respostaKpis.status}`);
      if (!respostaVendas.ok) throw new Error(`HTTP ${respostaVendas.status}`);

      const jsonKpis = await respostaKpis.json();
      const jsonVendas = await respostaVendas.json();
      setDados(jsonKpis);
      setPedidos(jsonVendas.linhas ?? []);
      setFonte("api");
      setErro(null);
    } catch (exc) {
      setDados(snapshot);
      setPedidos([]);
      setFonte("snapshot");
      setErro("API Flask indisponível — exibindo o snapshot local.");
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    setMontado(true);
    setEscuro(document.documentElement.classList.contains("dark"));
    buscar();
  }, [buscar]);

  const alternarTema = () => {
    setEscuro((valor) => {
      const novo = !valor;
      document.documentElement.classList.toggle("dark", novo);
      localStorage.setItem("dashboard-tema", novo ? "escuro" : "claro");
      return novo;
    });
  };

  if (!montado) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <Loader2 className="h-4 w-4 animate-spin" /> Iniciando dashboard...
        </p>
      </div>
    );
  }

  const resumo = dados.resumo;

  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r bg-card lg:flex">
        <div className="flex h-14 items-center gap-2 border-b px-5">
          <div className="bg-primary text-primary-foreground flex h-7 w-7 items-center justify-center rounded-md">
            <ChartNoAxesCombined className="h-4 w-4" />
          </div>
          <span className="text-sm font-semibold tracking-tight">Nova Analytics</span>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {navegacao.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSecao(item.id);
                setAba(item.aba);
              }}
              className={cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                secao === item.id
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              <item.icone className="h-4 w-4" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="border-t p-3">
          <div className="flex items-center gap-3 rounded-md px-2 py-2">
            <div className="bg-secondary flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold">
              KQ
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium">Kaique</p>
              <p className="text-muted-foreground truncate text-[11px]">Demo account</p>
            </div>
            <ChevronDown className="text-muted-foreground h-4 w-4" />
          </div>
        </div>
      </aside>

      <div className="lg:pl-60">
        <header className="bg-background/95 supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 flex h-14 items-center gap-3 border-b px-4 backdrop-blur md:px-6">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground hidden sm:inline">Dashboard</span>
            <span className="text-muted-foreground hidden sm:inline">/</span>
            <span className="font-medium">
              {navegacao.find((item) => item.id === secao)?.label ?? "Visão geral"}
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              className="text-muted-foreground hidden h-9 w-56 justify-start font-normal md:flex"
            >
              <Search className="h-4 w-4" />
              Buscar...
              <span className="ml-auto rounded border px-1.5 text-[10px]">⌘K</span>
            </Button>
            <Badge variant="outline" className="hidden sm:inline-flex">
              {dados.periodo.inicio} — {dados.periodo.fim}
            </Badge>
            <Badge variant={fonte === "api" ? "success" : "secondary"}>
              {carregando ? (
                <Loader2 className="mr-1 h-3 w-3 animate-spin" />
              ) : (
                <span className="mr-1 h-1.5 w-1.5 rounded-full bg-current" />
              )}
              {fonte === "api" ? "API Flask" : "Snapshot local"}
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={buscar}
              aria-label="Recarregar dados"
            >
              <RefreshCw className={cn("h-4 w-4", carregando && "animate-spin")} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={alternarTema}
              aria-label="Alternar tema"
            >
              {escuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="icon" aria-label="Ajuda">
              <CircleHelp className="text-muted-foreground h-4 w-4" />
            </Button>
          </div>
        </header>

        <main className="mx-auto max-w-[1400px] p-4 md:p-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">Dashboard de KPIs</h1>
              <p className="text-muted-foreground mt-1 text-sm">
                Next.js consumindo uma API Flask · dados simulados com pandas
              </p>
              {erro && <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">{erro}</p>}
            </div>
            <Badge variant="secondary">Atualizado em {dados.atualizado}</Badge>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              titulo="Receita · 12 meses"
              valor={brl(resumo.receita)}
              delta={resumo.receita_delta}
              comparacao="vs. período anterior"
              icone={DollarSign}
            />
            <KpiCard
              titulo="Pedidos · 12 meses"
              valor={numero(resumo.pedidos)}
              delta={resumo.pedidos_delta}
              comparacao="vs. período anterior"
              icone={ShoppingCart}
            />
            <KpiCard
              titulo="Ticket médio"
              valor={brl(resumo.ticket)}
              delta={resumo.ticket_delta}
              comparacao="vs. período anterior"
              icone={Receipt}
            />
            <KpiCard
              titulo="Margem bruta"
              valor={pct(resumo.margem)}
              delta={resumo.margem_delta}
              comparacao="vs. período anterior"
              icone={TrendingUp}
            />
          </div>

          <Tabs
            value={aba}
            onValueChange={(valor) => {
              setAba(valor);
              setSecao(valor);
            }}
            className="mt-6"
          >
            <TabsList className="max-w-full overflow-x-auto">
              <TabsTrigger value="visao">Visão geral</TabsTrigger>
              <TabsTrigger value="receita">Receita</TabsTrigger>
              <TabsTrigger value="canais">Canais</TabsTrigger>
              <TabsTrigger value="produtos">Produtos</TabsTrigger>
              <TabsTrigger value="regioes">Regiões</TabsTrigger>
            </TabsList>

            <TabsContent value="visao" className="mt-4 space-y-4">
              <div className="grid gap-4 lg:grid-cols-3">
                <CartaoGrafico
                  titulo="Receita mensal"
                  descricao="Receita realizada versus meta, por mês"
                  className="lg:col-span-2"
                >
                  <GraficoReceita dados={dados.mensal} />
                </CartaoGrafico>
                <CartaoGrafico
                  titulo="Receita por canal"
                  descricao="Participação nos últimos 12 meses"
                >
                  <GraficoCanal dados={dados.canal} />
                </CartaoGrafico>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <CartaoGrafico
                  titulo="Top produtos"
                  descricao="Maiores receitas nos últimos 12 meses"
                >
                  <GraficoProdutos dados={dados.produtos} />
                </CartaoGrafico>
                <CartaoGrafico
                  titulo="Receita por região"
                  descricao="Distribuição nos últimos 12 meses"
                >
                  <GraficoRegioes dados={dados.regiao} />
                </CartaoGrafico>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <CartaoGrafico
                  titulo="Receita diária"
                  descricao="Média móvel de 7 dias — últimos 120 dias"
                >
                  <GraficoDiario dados={dados.diario} />
                </CartaoGrafico>
                <CartaoGrafico
                  titulo="Margem bruta"
                  descricao="Percentual de margem mês a mês"
                >
                  <GraficoMargem dados={dados.mensal} />
                </CartaoGrafico>
              </div>
              <CartaoPedidos
                pedidos={pedidos}
                carregando={carregando}
                disponivel={fonte === "api"}
              />
            </TabsContent>

            <TabsContent value="receita" className="mt-4 space-y-4">
              <div className="grid gap-4 lg:grid-cols-3">
                <CartaoGrafico
                  titulo="Receita mensal"
                  descricao="Receita realizada versus meta, por mês"
                  className="lg:col-span-2"
                >
                  <GraficoReceita dados={dados.mensal} />
                </CartaoGrafico>
                <CartaoMeta resumo={resumo} mensal={dados.mensal} />
              </div>
              <CartaoGrafico
                titulo="Receita diária"
                descricao="Média móvel de 7 dias — últimos 120 dias"
              >
                <GraficoDiario dados={dados.diario} />
              </CartaoGrafico>
              <CartaoGrafico titulo="Margem bruta" descricao="Percentual de margem mês a mês">
                <GraficoMargem dados={dados.mensal} />
              </CartaoGrafico>
            </TabsContent>

            <TabsContent value="canais" className="mt-4 space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <CartaoGrafico
                  titulo="Receita por canal"
                  descricao="Participação nos últimos 12 meses"
                >
                  <GraficoCanal dados={dados.canal} />
                </CartaoGrafico>
                <CartaoGrafico
                  titulo="Receita por região"
                  descricao="Distribuição nos últimos 12 meses"
                >
                  <GraficoRegioes dados={dados.regiao} />
                </CartaoGrafico>
              </div>
              <CartaoGrafico
                titulo="Top produtos"
                descricao="Maiores receitas nos últimos 12 meses"
              >
                <GraficoProdutos dados={dados.produtos} />
              </CartaoGrafico>
            </TabsContent>

            <TabsContent value="produtos" className="mt-4 space-y-4">
              <CartaoGrafico
                titulo="Top produtos"
                descricao="Receita de cada produto nos últimos 12 meses"
              >
                <GraficoProdutos dados={dados.produtos} />
              </CartaoGrafico>
              <div className="grid gap-4 lg:grid-cols-3">
                <CartaoRanking
                  titulo="Ranking de produtos"
                  descricao="Receita e participação de cada produto"
                  dados={dados.produtos}
                />
                <CartaoGrafico
                  titulo="Participação por produto"
                  descricao="Distribuição da receita entre os produtos"
                  className="lg:col-span-2"
                >
                  <GraficoCanal dados={dados.produtos} />
                </CartaoGrafico>
              </div>
            </TabsContent>

            <TabsContent value="regioes" className="mt-4 space-y-4">
              <CartaoGrafico
                titulo="Receita por região"
                descricao="Distribuição da receita nos últimos 12 meses"
              >
                <GraficoRegioes dados={dados.regiao} />
              </CartaoGrafico>
              <div className="grid gap-4 lg:grid-cols-3">
                <CartaoRanking
                  titulo="Ranking de regiões"
                  descricao="Receita e participação de cada região"
                  dados={dados.regiao}
                />
                <CartaoGrafico
                  titulo="Participação por região"
                  descricao="Distribuição da receita entre as regiões"
                  className="lg:col-span-2"
                >
                  <GraficoCanal dados={dados.regiao} />
                </CartaoGrafico>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}
