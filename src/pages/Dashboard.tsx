import { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/Navbar";
import CardSaldo from "@/components/CardSaldo";
import ListaTransacoes from "@/components/ListaTransacoes";
import Operacoes from "@/components/Operacoes";

export default function Dashboard() {
  const { user } = useAuth();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [loadingTx, setLoadingTx] = useState(true);

  const fetchData = useCallback(async () => {
    if (!user) return;

    const [accountRes, txRes] = await Promise.all([
      supabase.from("accounts").select("balance").eq("user_id", user.id).single(),
      supabase
        .from("transactions")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: false })
        .limit(20),
    ]);

    if (accountRes.data) setBalance(accountRes.data.balance);
    setLoadingBalance(false);

    if (txRes.data) setTransactions(txRes.data);
    setLoadingTx(false);
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="mb-8">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Olá, bem-vindo! 👋
          </h2>
          <p className="text-muted-foreground text-sm">Gerencie suas finanças com facilidade</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <CardSaldo balance={balance} loading={loadingBalance} />
          <Operacoes onSuccess={fetchData} balance={balance} />
        </div>

        <div className="gradient-card rounded-xl border border-border p-6 animate-fade-in" style={{ animationDelay: "200ms" }}>
          <h3 className="font-display text-lg font-semibold text-foreground mb-4">
            Histórico de transações
          </h3>
          <ListaTransacoes transactions={transactions} userId={user?.id || ""} loading={loadingTx} />
        </div>
      </main>
    </div>
  );
}
