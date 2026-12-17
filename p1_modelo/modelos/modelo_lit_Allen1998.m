function mv = modelo_lit_Allen1998()
%MODELO_LIT_ALLEN1998  Versión externa: balance FAO-56 (Allen et al., 1998), cacao Zr = 0,7 m, p = 0,30.
mv = modelo_v0(); mv.id = 'lit-Allen1998'; mv.semver = 'externo';
p = mv.params; p.Zr = 700; p.pdep = 0.30; p.k = 500;
p.ths = p.thfc - p.pdep*(p.thfc - p.thw);   % θ* = θfc − p(θfc − θw) = 0,246
p.thon = p.ths; p.thoff = p.thfc;           % regla clásica: regar al agotar RAW, llenar a θfc
mv.params = p;
mv.cambios = 'Versión externa para el contraste M6.';
mv.fuente = 'Allen, Pereira, Raes y Smith (1998). FAO Irrigation and Drainage Paper 56. FAO, Roma.';
end
