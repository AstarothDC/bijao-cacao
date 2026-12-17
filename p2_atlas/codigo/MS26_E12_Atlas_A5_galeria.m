%% MS26_E12_Atlas_A5_galeria.m  ·  Lamina A5 · galeria de regimenes + dias de anticipacion
% Una serie de tiempo por region del Atlas (u = 3 mm/d, theta_on = 0.20, theta_off = 0.28)
% y la respuesta directa a la Pregunta Faro: dias de anticipacion antes del estres.
clear; close all; p0 = ms26_params();
casos = { 5.0, 'P = 5.0: lluvioso, equilibrio sin estres';
          4.0, 'P = 4.0: estres SIN que la bomba encienda';
          2.0, 'P = 2.0: ciclo de riego (rele)';
          0.5, 'P = 0.5: bomba siempre ON y aun asi estres'};
fig = figure('Color','w','Position',[50 50 1250 720]);
for c = 1:4
    p = p0; p.P = casos{c,1};
    [T, TH, Q] = ms26_sim(p, 0.30, 0, [0 240]);
    subplot(3,2,c); hold on; box on
    yyaxis left; plot(T, TH, 'b-', 'LineWidth',1.3); ylim([0.12 0.34]); ylabel('\theta [m^3/m^3]');
    yline(p.ths,'r-','\theta^*'); yline(p.thon,'k:'); yline(p.thoff,'k:');
    yyaxis right; stairs(T, Q, 'Color',[.2 .6 .2]); ylim([-0.1 3]); ylabel('bomba');
    xlabel('t [d]'); title(casos{c,2}, 'FontSize',9);
end
% --- Dias de anticipacion (Pregunta Faro)
% Si el sensor marca theta_a en la meseta (theta* < theta_a <= thfc) y no llueve mas de P,
% el estres llega en L = Zr*(theta_a - theta*)/(ETmax - P)  [d].
p = p0; p.u = 0;
Pv = linspace(0, 4, 9); Lnum = nan(size(Pv)); tha = 0.28;
for j = 1:numel(Pv)
    p.P = Pv(j);
    [T, TH] = ms26_sim(p, tha, 0, [0 400]);
    k = find(TH < p.ths, 1);
    if ~isempty(k), Lnum(j) = interp1(TH(k-1:k), T(k-1:k), p.ths); end
end
Pf = linspace(0, 4.2, 300);
L  = @(th) p.Zr*(th - p.ths)./(p.ETmax - Pf);
subplot(3,2,[5 6]); hold on; box on
fill([Pf fliplr(Pf)], [L(tha+0.03) fliplr(L(tha-0.03))], [.85 .9 1], 'EdgeColor','none');
plot(Pf, L(tha), 'b-', 'LineWidth',1.5); plot(Pv, Lnum, 'ko', 'MarkerFaceColor','y');
plot(Pf, L(p.thfc), 'b--');
ylim([0 60]); xlabel('lluvia efectiva esperada P [mm/d]'); ylabel('dias hasta el estres');
legend({'banda error del sensor \pm0.03 m^3/m^3','analitico, \theta_a = 0.28','simulado (ode45 + eventos)','analitico, \theta_a = \theta_{fc} = 0.30'}, 'Location','northwest');
title('A5 · Dias de anticipacion: L = Z_r(\theta_a - \theta^*)/(ET_{max} - P)');
exportgraphics(fig, '../figuras/A5_galeria.png', 'Resolution', 300);
fprintf('Dias de anticipacion con theta_a=0.28: P=0 -> %.1f d (analitico %.1f d); P=2 -> %.1f d (analitico %.1f d)\n', ...
    Lnum(1), p.Zr*(tha-p.ths)/p.ETmax, Lnum(Pv==2), p.Zr*(tha-p.ths)/(p.ETmax-2));
save('../figuras/A5_galeria.mat', 'Pv', 'Lnum');
