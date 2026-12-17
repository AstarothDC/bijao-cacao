%% MS26_E12_Atlas_A1_codim1.m  ·  Lamina A1 · Codim 1: humedad del suelo theta vs lluvia P
% Barrido HACIA ADELANTE y HACIA ATRAS continuando desde el ultimo estado (theta, bomba).
% Se superponen los umbrales analiticos de ms26_theq. Dos laminas de riego: u = 3 y u = 0.6 mm/d.
clear; close all; p0 = ms26_params();
Pv  = linspace(0, 7, 141);            % parametro p1: lluvia efectiva [mm/d]
Ttr = 2000; Trec = 400;               % transitorio >> 10 constantes de tiempo (tau ~ 6.7 d)
uv  = [3 0.6];
fig = figure('Color','w','Position',[50 50 1250 720]);
tic
for c = 1:2
    p = p0; p.u = uv(c);
    Pon = p.ETmax*(p.thon - p.thw)/(p.ths - p.thw);      % theta_eq(P) = thon
    F = struct('thmin',{},'thmax',{}); B = F;
    th = p.thw; q = 1;                                     % ida: arranca seco, bomba ON
    for j = 1:numel(Pv)
        p.P = Pv(j); S = ms26_atractor(p, th, q, Ttr, Trec);
        F(j).thmin = S.thmin; F(j).thmax = S.thmax; F(j).fs = S.fstress; F(j).duty = S.duty;
        th = S.thf; q = S.qf;
    end
    th = 0.40; q = 0;                                      % vuelta: arranca humedo, bomba OFF
    for j = numel(Pv):-1:1
        p.P = Pv(j); S = ms26_atractor(p, th, q, Ttr, Trec);
        B(j).thmin = S.thmin; B(j).thmax = S.thmax; B(j).fs = S.fstress; B(j).duty = S.duty;
        th = S.thf; q = S.qf;
    end
    % --- panel superior: diagrama de bifurcacion
    subplot(2,2,c); hold on; box on
    plot(Pv, [F.thmin], 'o', 'Color',[0 .45 .74], 'MarkerSize',4);
    plot(Pv, [F.thmax], 'o', 'Color',[0 .45 .74], 'MarkerSize',4, 'HandleVisibility','off');
    plot(Pv, [B.thmin], '.', 'Color',[.85 .33 .1], 'MarkerSize',9);
    plot(Pv, [B.thmax], '.', 'Color',[.85 .33 .1], 'MarkerSize',9, 'HandleVisibility','off');
    Pf = linspace(0,7,2001);
    plot(Pf, ms26_theq(Pf, p), 'k--', 'LineWidth',1);                 % rama bomba OFF
    plot(Pf, ms26_theq(Pf + p.u, p), 'k:', 'LineWidth',1.2);          % rama bomba ON
    yline(p.ths,'r-','\theta^* (estres)','LabelHorizontalAlignment','left');
    yline(p.thon,'-','\theta_{on}','Color',[.5 .5 .5]); yline(p.thoff,'-','\theta_{off}','Color',[.5 .5 .5]);
    xline(Pon,'m--',sprintf('P_{on}=%.2f',Pon)); xline(p.ETmax,'m-',sprintf('ET_{max}=%.1f',p.ETmax));
    if p.ETmax - p.u > 0, xline(p.ETmax - p.u,'m-.',sprintf('ET_{max}-u=%.1f',p.ETmax-p.u)); end
    ylim([0.1 0.36]); xlabel('P lluvia efectiva [mm/d]'); ylabel('\theta [m^3/m^3] (min y max)');
    title(sprintf('A1 · Codim 1 · u = %.1f mm/d, \\theta_{on}=%.2f, \\theta_{off}=%.2f', p.u, p.thon, p.thoff));
    legend({'ida (P creciente)','vuelta (P decreciente)','\theta_{eq}(P) bomba OFF','\theta_{eq}(P+u) bomba ON'}, 'Location','southeast','FontSize',7);
    % --- panel inferior: fraccion de tiempo en estres y uso de bomba
    subplot(2,2,c+2); hold on; box on
    plot(Pv, [F.fs], 'o-', 'Color',[0 .45 .74], 'MarkerSize',3);
    plot(Pv, [B.fs], '.-', 'Color',[.85 .33 .1]);
    plot(Pv, [F.duty], 's:', 'Color',[.2 .6 .2], 'MarkerSize',3);
    xline(Pon,'m--'); xline(p.ETmax,'m-'); if p.ETmax - p.u > 0, xline(p.ETmax - p.u,'m-.'); end
    ylim([-0.05 1.05]); xlabel('P [mm/d]'); ylabel('fraccion del tiempo');
    legend({'estres (ida)','estres (vuelta)','bomba ON (ida)'}, 'Location','northeast','FontSize',7);
    save(sprintf('../figuras/A1_codim1_u%.1f.mat', p.u), 'Pv', 'F', 'B', 'p');
end
fprintf('A1 listo en %.1f s\n', toc);
exportgraphics(fig, '../figuras/A1_codim1.png', 'Resolution', 300);
