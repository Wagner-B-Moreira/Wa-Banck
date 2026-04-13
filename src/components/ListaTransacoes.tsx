import { TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";

interface Transaction {
  id: string;
  type: "deposit" | "withdraw" | "transfer";
  amount: number;
  description: string | null;
  created_at: string;
  sender_id: string | null;
  receiver_id: string | null;
}

interface ListaTransacoesProps {
  transactions: Transaction[];
  userId: string;
  loading: boolean;
}

const typeConfig = {
  deposit: { icon: TrendingUp, label: "Depósito", color: "text-primary" },
  withdraw: { icon: TrendingDown, label: "Saque", color: "text-destructive" },
  transfer: { icon: ArrowLeftRight, label: "Transferência", color: "text-accent" },
};

export default function ListaTransacoes({ transactions, userId, loading }: ListaTransacoesProps) {
  if (loading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-16 bg-secondary rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <ArrowLeftRight className="h-12 w-12 mx-auto mb-3 opacity-30" />
        <p>Nenhuma transação ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {transactions.map((tx, i) => {
        const config = typeConfig[tx.type];
        const Icon = config.icon;
        const isReceiving = tx.type === "transfer" && tx.receiver_id === userId;
        const sign = tx.type === "deposit" || isReceiving ? "+" : "-";

        return (
          <div
            key={tx.id}
            className="flex items-center justify-between p-4 rounded-lg bg-secondary/50 border border-border hover:bg-secondary/80 transition-colors animate-fade-in"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg bg-card ${config.color}`}>
                <Icon className="h-4 w-4" />
              </div>
              <div>
                <p className="font-medium text-foreground text-sm">{config.label}</p>
                <p className="text-xs text-muted-foreground">
                  {tx.description || new Date(tx.created_at).toLocaleDateString("pt-BR", {
                    day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
                  })}
                </p>
              </div>
            </div>
            <span className={`font-display font-semibold ${sign === "+" ? "text-primary" : "text-destructive"}`}>
              {sign} {new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(tx.amount)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
