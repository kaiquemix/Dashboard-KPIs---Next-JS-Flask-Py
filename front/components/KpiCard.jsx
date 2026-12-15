import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { cn } from "../lib/utils";

export function KpiCard({ titulo, valor, delta, comparacao, icone: Icone }) {
  const positivo = delta >= 0;
  const Seta = positivo ? ArrowUpRight : ArrowDownRight;

  return (
    <Card className="gap-0 py-0">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 px-6 pt-4 pb-1">
        <CardTitle className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
          {titulo}
        </CardTitle>
        {Icone && <Icone className="text-muted-foreground h-4 w-4" />}
      </CardHeader>
      <CardContent className="px-6 pt-0 pb-1.5">
        <div className="text-2xl font-semibold tracking-tight tabular-nums">
          {valor}
        </div>
      </CardContent>
      <CardFooter className="gap-1.5 px-6 pt-0 pb-4 text-xs">
        <span
          className={cn(
            "flex items-center font-medium",
            positivo ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400",
          )}
        >
          <Seta className="mr-0.5 h-3.5 w-3.5" />
          {Math.abs(delta * 100).toFixed(1).replace(".", ",")}%
        </span>
        <span className="text-muted-foreground truncate">{comparacao}</span>
      </CardFooter>
    </Card>
  );
}
