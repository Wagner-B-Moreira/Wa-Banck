import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";

interface OperacoesProps {
  onSuccess: () => void;
  balance: number;
}

type Tab = "deposit" | "withdraw" | "transfer";

export default function Operacoes({ onSuccess, balance }: OperacoesProps) {
  const [tab, setTab] = useState<Tab>("deposit");
  const [amount, setAmount] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const parsedAmount = parseFloat(amount.replace(",", "."));

  const handleDeposit = async () => {
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Informe um valor válido");
      return;
    }
    setLoading(true);
    try {
      const { error: txError } = await supabase.from("transactions").insert({
        type: "deposit" as const,
        amount: parsedAmount,
        receiver_id: user!.id,
        description: "Depósito",
      });
      if (txError) throw txError;

      const { error: accError } = await supabase
        .from("accounts")
        .update({ balance: balance + parsedAmount })
        .eq("user_id", user!.id);
      if (accError) throw accError;

      toast.success(`Depósito de R$ ${parsedAmount.toFixed(2)} realizado!`);
      setAmount("");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Erro ao depositar");
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Informe um valor válido");
      return;
    }
    if (parsedAmount > balance) {
      toast.error("Saldo insuficiente");
      return;
    }
    setLoading(true);
    try {
      const { error: txError } = await supabase.from("transactions").insert({
        type: "withdraw" as const,
        amount: parsedAmount,
        sender_id: user!.id,
        description: "Saque",
      });
      if (txError) throw txError;

      const { error: accError } = await supabase
        .from("accounts")
        .update({ balance: balance - parsedAmount })
        .eq("user_id", user!.id);
      if (accError) throw accError;

      toast.success(`Saque de R$ ${parsedAmount.toFixed(2)} realizado!`);
      setAmount("");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Erro ao sacar");
    } finally {
      setLoading(false);
    }
  };

  const handleTransfer = async () => {
    if (!parsedAmount || parsedAmount <= 0) {
      toast.error("Informe um valor válido");
      return;
    }
    if (parsedAmount > balance) {
      toast.error("Saldo insuficiente");
      return;
    }
    if (!recipientEmail.trim()) {
      toast.error("Informe o email do destinatário");
      return;
    }
    if (recipientEmail === user!.email) {
      toast.error("Você não pode transferir para si mesmo");
      return;
    }
    setLoading(true);
    try {
      // Find recipient
      const { data: profiles, error: profileError } = await supabase
        .from("profiles")
        .select("user_id")
        .eq("email", recipientEmail.trim())
        .limit(1);
      if (profileError) throw profileError;
      if (!profiles || profiles.length === 0) {
        toast.error("Destinatário não encontrado");
        setLoading(false);
        return;
      }

      const receiverId = profiles[0].user_id;

      // Use secure RPC for atomic transfer
      const { error: transferError } = await supabase.rpc("perform_transfer", {
        p_sender_id: user!.id,
        p_receiver_id: receiverId,
        p_amount: parsedAmount,
        p_description: `Transferência para ${recipientEmail}`,
      });
      if (transferError) throw transferError;

      toast.success(`Transferência de R$ ${parsedAmount.toFixed(2)} realizada!`);
      setAmount("");
      setRecipientEmail("");
      onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Erro na transferência");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (tab === "deposit") handleDeposit();
    else if (tab === "withdraw") handleWithdraw();
    else handleTransfer();
  };

  const tabs: { key: Tab; label: string; icon: typeof TrendingUp }[] = [
    { key: "deposit", label: "Depositar", icon: TrendingUp },
    { key: "withdraw", label: "Sacar", icon: TrendingDown },
    { key: "transfer", label: "Transferir", icon: ArrowLeftRight },
  ];

  return (
    <div className="gradient-card rounded-xl border border-border p-6 animate-fade-in" style={{ animationDelay: "100ms" }}>
      <div className="flex gap-1 mb-6 bg-secondary rounded-lg p-1">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-md text-sm font-medium transition-all ${
              tab === key
                ? "gradient-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {tab === "transfer" && (
          <div className="space-y-2">
            <Label>Email do destinatário</Label>
            <Input
              type="email"
              placeholder="destinatario@email.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              className="bg-secondary border-border"
            />
          </div>
        )}

        <div className="space-y-2">
          <Label>Valor (R$)</Label>
          <Input
            type="text"
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="bg-secondary border-border text-lg font-display"
          />
        </div>

        <Button
          type="submit"
          className="w-full gradient-primary text-primary-foreground font-semibold"
          disabled={loading}
        >
          {loading ? <Loader2 className="animate-spin" /> : tabs.find((t) => t.key === tab)?.label}
        </Button>
      </form>
    </div>
  );
}
