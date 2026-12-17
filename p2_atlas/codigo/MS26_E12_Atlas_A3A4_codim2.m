%% MS26_E12_Atlas_A3A4_codim2.m  ·  Laminas A3 y A4 · planos de dos parametros
% A3 (suave + rele): plano (P, u) con theta_on = 0.20, theta_off = 0.28.
% A4 (no suave)    : plano (P, theta_on) con u = 3 mm/d, theta_off = 0.28.
% Cada punto se simula desde DOS condiciones iniciales (seco con bomba ON, humedo con bomba OFF);
% si los regimenes difieren se marca BIESTABLE (memoria del rele).
% Regimenes: 1 eq. sin estres | 2 eq. con estres (bomba OFF) | 3 bomba siempre ON | 4 ciclo de rele | 5 biestable
clear; close all; p0 = ms26_params();
N   = 50;                        % malla N x N (la guia sugiere 50x50 primero y medir el tiempo)
Ttr = 1500; Trec = 400;
cmap = [0.30 0.69 0.29; 0.99 0.75 0.44; 0.89 0.10 0.11; 0.22 0.49 0.72; 0.60 0.31 0.64];
etiquetas = {'eq. sin estres','eq. con estres (bomba OFF)','bomba siempre ON','ciclo de rele','biestable'};

%% ---------- A3: plano (P, u) ----------
Pv = linspace(0.05, 6, N); uv = linspace(0, 6, N);
REG = zeros(N); FS = zeros(N); tic
for i = 1:N
    for j = 1:N
        p = p0; p.P = Pv(j); p.u = uv(i);
        S1 = ms26_atractor(p, p.thw + 0.005, 1, Ttr, Trec, 1e-7);
        S2 = ms26_atractor(p, 0.35, 0, Ttr, Trec, 1e-7);
        if S1.reg ~= S2.reg, REG(i,j) = 5; else, REG(i,j) = S1.reg; end
        FS(i,j) = S1.fstress;
    end
end
fprintf('A3 (%dx%d) listo en %.1f s\n', N, N, toc);
Pon = p0.ETmax*(p0.thon - p0.thw)/(p0.ths - p0.thw);
fig = figure('Color','w','Position',[50 50 1250 480]);
ax1 = subplot(1,2,1); imagesc(Pv, uv, REG, [0.5 5.5]); axis xy; colormap(ax1, cmap); hold on
cb = colorbar('Ticks',1:5,'TickLabels',etiquetas); cb.FontSize = 7;
xline(Pon,'w--','LineWidth',1.5); xline(p0.ETmax,'w-','LineWidth',1.5);
plot(Pv, p0.ETmax - Pv, 'w-.', 'LineWidth',1.5);
plot(Pon, p0.ETmax - Pon, 'kp', 'MarkerSize',14, 'MarkerFaceColor','y');
text(Pon+0.1, p0.ETmax - Pon + 0.35, 'C_2', 'FontWeight','bold');
xlabel('P lluvia efectiva [mm/d]'); ylabel('u riego [mm/d]'); ylim([0 6]);
title('A3 · regimenes en (P, u) · curvas analiticas en blanco');
ax2 = subplot(1,2,2); imagesc(Pv, uv, FS, [0 1]); axis xy; colormap(ax2, flipud(hot)); colorbar; hold on
xline(Pon,'k--'); xline(p0.ETmax,'k-'); plot(Pv, p0.ETmax - Pv, 'k-.'); ylim([0 6]);
xlabel('P [mm/d]'); ylabel('u [mm/d]'); title('A3 · fraccion del tiempo en estres (\theta < \theta^*)');
exportgraphics(fig, '../figuras/A3_codim2_P_u.png', 'Resolution', 300);
save('../figuras/A3_codim2.mat', 'Pv', 'uv', 'REG', 'FS');

%% ---------- A4: plano (P, theta_on) ----------
Pv = linspace(0.05, 5.5, N); tv = linspace(0.13, 0.27, N);
REG = zeros(N); FS = zeros(N); tic
for i = 1:N
    for j = 1:N
        p = p0; p.P = Pv(j); p.thon = tv(i); p.u = 3;
        S1 = ms26_atractor(p, p.thw + 0.005, 1, Ttr, Trec, 1e-7);
        S2 = ms26_atractor(p, 0.35, 0, Ttr, Trec, 1e-7);
        if S1.reg ~= S2.reg, REG(i,j) = 5; else, REG(i,j) = S1.reg; end
        FS(i,j) = S1.fstress;
    end
end
fprintf('A4 (%dx%d) listo en %.1f s\n', N, N, toc);
p = p0; p.u = 3; Pf = linspace(0, 5.5, 400);
fig = figure('Color','w','Position',[50 50 1250 480]);
ax1 = subplot(1,2,1); imagesc(Pv, tv, REG, [0.5 5.5]); axis xy; colormap(ax1, cmap); hold on
cb = colorbar('Ticks',1:5,'TickLabels',etiquetas); cb.FontSize = 7;
plot(Pf, ms26_theq(Pf, p), 'w--', 'LineWidth',1.5);              % theta_on = theta_eq(P): colision con el borde
xline(p.ETmax - p.u, 'w-.', 'LineWidth',1.5);                     % P + u = ETmax
yline(p.ths, 'w-', 'LineWidth',1.2);                              % theta_on = theta*
xline(p.ETmax, 'w-', 'LineWidth',1.2);
P1 = p.ETmax - p.u; plot(P1, ms26_theq(P1, p), 'kp', 'MarkerSize',14, 'MarkerFaceColor','y');
text(P1+0.1, ms26_theq(P1,p) - 0.007, 'N_1', 'FontWeight','bold', 'Color','w');
xlabel('P [mm/d]'); ylabel('\theta_{on} [m^3/m^3]'); ylim([0.13 0.27]);
title('A4 · regimenes en (P, \theta_{on}) · u = 3 mm/d');
ax2 = subplot(1,2,2); imagesc(Pv, tv, FS, [0 1]); axis xy; colormap(ax2, flipud(hot)); colorbar; hold on
plot(Pf, ms26_theq(Pf, p), 'k--'); xline(p.ETmax - p.u, 'k-.'); yline(p.ths, 'b-', '\theta^*');
xlabel('P [mm/d]'); ylabel('\theta_{on}'); ylim([0.13 0.27]); title('A4 · fraccion del tiempo en estres');
exportgraphics(fig, '../figuras/A4_codim2_P_thon.png', 'Resolution', 300);
save('../figuras/A4_codim2.mat', 'Pv', 'tv', 'REG', 'FS');
