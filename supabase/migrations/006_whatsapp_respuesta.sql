-- 006_whatsapp_respuesta.sql
-- El historial del WhatsApp en el detalle del pedido (pedido de Lorenzo, 2026-12-10): además del mensaje que
-- salió, se guarda lo último que respondió Andrés a ese aviso y a qué hora. Lo escribe el programa de WhatsApp.

alter table public.avisos
  add column respuesta  text,
  add column respondido timestamptz;
