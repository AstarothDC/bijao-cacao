%% MS26_E12_Atlas_pruebas_artefactos.m  ·  Cuatro pruebas contra artefactos numericos (guia 4.3)
clear; p = ms26_params(); p.P = 2; p.u = 3;
% (1) Reducir la tolerancia: el periodo no debe cambiar
S1 = ms26_atractor(p, 0.29, 0, 2000, 800, 1e-6);
S2 = ms26_atractor(p, 0.29, 0, 2000, 800, 1e-10);
Tan = ms26_periodo_analitico(p);
fprintf('(1) Periodo RelTol 1e-6: %.4f d | 1e-10: %.4f d | analitico: %.4f d\n', S1.per, S2.per, Tan);
% (2) Eventos frente a paso fijo a ciegas (Euler, dt = 1 d) -> error en el instante de conmutacion
dt = 1; th = 0.29; q = 0; t = 0; on = [];
for n = 1:3000
    if q == 0 && th <= p.thon, q = 1; on(end+1) = t; end %#ok<SAGROW>
    if q == 1 && th >= p.thoff, q = 0; end
    th = th + dt*ms26_rhs(t, th, p, q); t = t + dt;
end
fprintf('(2) Periodo con Euler paso fijo 1 d: %.4f d (error %.2f %%)\n', mean(diff(on(end-10:end))), 100*(mean(diff(on(end-10:end)))-Tan)/Tan);
% (3) Alargar el transitorio: el regimen no debe cambiar
S3 = ms26_atractor(p, 0.29, 0, 8000, 800, 1e-8);
fprintf('(3) Regimen con Ttr 2000 d: %d | con Ttr 8000 d: %d\n', S2.reg, S3.reg);
% (4) Dominio fisico: theta debe quedar en [thw, ths_sat] y la lamina debe cerrar el balance
[T, TH, Q] = ms26_sim(p, 0.29, 0, [0 1000]);
fprintf('(4) min theta = %.4f (>= thw = %.2f), max theta = %.4f\n', min(TH), p.thw, max(TH));
