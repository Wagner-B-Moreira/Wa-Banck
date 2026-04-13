
CREATE OR REPLACE FUNCTION public.perform_transfer(
  p_sender_id UUID,
  p_receiver_id UUID,
  p_amount NUMERIC,
  p_description TEXT DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_sender_balance NUMERIC;
BEGIN
  IF auth.uid() != p_sender_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  IF p_amount <= 0 THEN
    RAISE EXCEPTION 'Amount must be positive';
  END IF;

  IF p_sender_id = p_receiver_id THEN
    RAISE EXCEPTION 'Cannot transfer to yourself';
  END IF;

  SELECT balance INTO v_sender_balance FROM accounts WHERE user_id = p_sender_id FOR UPDATE;
  
  IF v_sender_balance IS NULL THEN
    RAISE EXCEPTION 'Sender account not found';
  END IF;

  IF v_sender_balance < p_amount THEN
    RAISE EXCEPTION 'Insufficient balance';
  END IF;

  UPDATE accounts SET balance = balance - p_amount WHERE user_id = p_sender_id;
  UPDATE accounts SET balance = balance + p_amount WHERE user_id = p_receiver_id;

  INSERT INTO transactions (type, amount, sender_id, receiver_id, description)
  VALUES ('transfer', p_amount, p_sender_id, p_receiver_id, p_description);
END;
$$;
