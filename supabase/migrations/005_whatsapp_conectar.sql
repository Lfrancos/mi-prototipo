-- 005_whatsapp_conectar.sql
-- Conectar y desconectar WhatsApp desde la pantalla «WhatsApp» (pedido de Lorenzo, 2026-12-10).
-- La app deja la orden («conectar» o «desconectar»); el programa de WhatsApp la lee, la cumple y la borra.
-- Mientras espera que escaneen, el programa deja aquí el código QR y la pantalla lo dibuja.

alter table public.whatsapp_estado
  add column qr    text,
  add column orden text check (orden in ('conectar', 'desconectar'));
