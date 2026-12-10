-- La función de evento que activa RLS no debe ser invocable por RPC.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
