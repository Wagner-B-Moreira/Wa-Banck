import { TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";

interface CardSaldoProps {
  balance: number;
  loading: boolean;
}

export default function CardSaldo({ balance, loading }: CardSaldoProps) {
  return (
    <div className="gradient-card rounded-xl border border-border p-6 glow-primary animate-fade-in">
      <p className="text-muted-foreground text-sm font-medium mb-1">Saldo disponível</p>
      {loading ? (
        <div className="h-10 w-48 bg-secondary rounded animate-pulse" />
      ) : (
        <h2 className="font-display text-4xl font-bold text-gradient">
          {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(balance)}
        </h2>
      )}
      <div className="flex gap-6 mt-4">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <TrendingUp className="h-4 w-4 text-primary" />
          <span>Depósitos</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <TrendingDown className="h-4 w-4 text-destructive" />
          <span>Saques</span>
        </div>
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <ArrowLeftRight className="h-4 w-4 text-accent" />
          <span>Transferências</span>
        </div>
      </div>
    </div>
  );
}
