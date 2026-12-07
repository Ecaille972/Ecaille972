-- Écaille · 7 décembre 2026
-- On ne peut plus acheter le booster d'un territoire pas encore débloqué.
-- Avant : les perles étaient retirées et le booster restait bloqué dans le stock.
-- Seul changement par rapport à la version en ligne : le contrôle « locked » dans la branche 'pack'.
CREATE OR REPLACE FUNCTION public.eco_buy(p_kind text, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare u uuid := public._need_uid(); s public.saves%rowtype; d jsonb; pr integer; p integer; o public.eco_offers%rowtype;
begin
  s := public._eco_open_save(u);
  d := public._eco_fresh(public._eco_regen(s.data));
  p := public._n(d,'p');
  if p_kind = 'pack' then
    select k.price into pr from public.eco_packs k where k.theme = p_key;
    if pr is null then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
    if not (p_key = any(public._s1_unl(public._s1_norm(d)))) then return jsonb_build_object('ok', false, 'error', 'locked'); end if;
    if p < pr then return jsonb_build_object('ok', false, 'error', 'not_enough_pearls'); end if;
    d := jsonb_set(d, '{p}', to_jsonb(p - pr), true);
    d := jsonb_set(d, array['bs', p_key], to_jsonb(public._n(d->'bs', p_key) + 1), true);
  elsif p_kind = 'offer' then
    select * into o from public.eco_offers o0 where o0.idx = coalesce(nullif(p_key,'')::integer, -1);
    if not found then return jsonb_build_object('ok', false, 'error', 'not_found'); end if;
    if p < o.price then return jsonb_build_object('ok', false, 'error', 'not_enough_pearls'); end if;
    d := jsonb_set(d, '{p}', to_jsonb(p - o.price + o.bonus), true);
    d := jsonb_set(d, '{b}', to_jsonb(public._n(d,'b') + o.boosters), true);
  else
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  return public._eco_save(u, d);
end $function$;
