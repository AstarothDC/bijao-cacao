%% MS26_E12_Atlas_A2_nosuave.m  ·  Lamina A2 · Codim 1 no suave: umbral de encendido theta_on
% Temporada seca (P = 2 mm/d), riego u = 3 mm/d, theta_off = 0.28 fijos.
% Firma no suave: cuando theta_on supera al equilibrio theta_eq(P) (colision equilibrio-borde),
% el ciclo de rele nace de golpe con AMPLITUD FINITA (theta_off - theta_on) y periodo que diverge
% como -tau*ln(theta_on - theta_eq): no hay rama en raiz cuadrada como en una Hopf suave.
clear; close all; p = ms26_params(); p.P = 2; p.u = 3;
the = ms26_theq(p.P, p); tau = p.Zr*(p.ths - p.thw)/p.ETmax;
tv  = linspace(0.13, 0.275, 146);
R = nan(numel(tv), 5);  A = nan(numel(tv), 3);
tic
for j = 1:numel(tv)
    p.thon = tv(j);
    S = ms26_atractor(p, 0.29, 0, 3000, 1500, 1e-9);
    R(j,:) = [S.thmin S.thmax S.per S.fstress S.duty];
    [Tp, ~, ~, Ts] = ms26_periodo_analitico(p);
    A(j,:) = [Tp Ts/Tp NaN];
end
fprintf('A2 listo en %.1f s\n', toc);
fig = figure('Color','w','Position',[50 50 1250 420]);
subplot(1,3,1); hold on; box on
plot(tv, R(:,1), 'b.', tv, R(:,2), 'r.');
plot(tv, tv, 'k:'); yline(p.thoff,'k:'); yline(p.ths,'r-','\theta^*');
xline(the, 'm--', sprintf('\\theta_{eq}(P)=%.3f', the));
xlabel('\theta_{on} [m^3/m^3]'); ylabel('\theta min / max'); title('A2a · amplitud: salto finito (no \surd\mu)');
legend({'\theta_{min}','\theta_{max}'},'Location','northwest');
subplot(1,3,2); hold on; box on
plot(tv, R(:,3), 'ko', 'MarkerSize',4); plot(tv, A(:,1), 'r-', 'LineWidth',1.2);
xline(the,'m--'); xlabel('\theta_{on}'); ylabel('periodo del ciclo de riego [d]');
title('A2b · periodo: numerico (o) vs analitico (—)'); ylim([0 200]);
subplot(1,3,3); hold on; box on
plot(tv, R(:,4), 'ko', 'MarkerSize',4); plot(tv, A(:,2), 'r-', 'LineWidth',1.2);
plot(tv, R(:,5), 'g.'); xline(the,'m--'); xline(p.ths,'r-','\theta^*');
xlabel('\theta_{on}'); ylabel('fraccion del tiempo'); legend({'estres num.','estres analit.','bomba ON'},'Location','northeast');
title('A2c · estres desaparece si \theta_{on} \geq \theta^*');
exportgraphics(fig, '../figuras/A2_nosuave_codim1.png', 'Resolution', 300);
% Pendiente logaritmica cerca del borde (prueba de la firma no suave)
k = tv > the & tv < the + 0.02 & ~isnan(R(:,3))';
c = polyfit(log(tv(k) - the), R(k,3)', 1);
fprintf('Pendiente periodo vs ln(theta_on - theta_eq): %.3f d  (analitico -tau = %.3f d)\n', c(1), -tau);
save('../figuras/A2_nosuave.mat', 'tv', 'R', 'A', 'p', 'c', 'tau');
