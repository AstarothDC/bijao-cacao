function S = ms26_atractor(p, th0, q0, Ttr, Trec, rtol)
%MS26_ATRACTOR  Descarta el transitorio y caracteriza el regimen de largo plazo.
%   S.thmin, S.thmax : rango de theta en la ventana de registro
%   S.nsw            : conmutaciones de la bomba en la ventana
%   S.per            : periodo medio del ciclo de rele [d] (NaN si no hay ciclo)
%   S.fstress        : fraccion del tiempo con theta < theta* (estres)
%   S.duty           : fraccion del tiempo con la bomba encendida
%   S.reg            : 1 eq. sin estres | 2 eq. con estres, bomba OFF | 3 bomba siempre ON | 4 ciclo de rele
%   S.thf, S.qf      : estado final (para continuar el barrido)
if nargin < 6, rtol = 1e-8; end
[T1, TH1, Q1] = ms26_sim(p, th0, q0, [0 Ttr], rtol);
[T, TH, Q]    = ms26_sim(p, TH1(end), Q1(end), [0 Trec], rtol);
dt = diff(T);
S.thmin = min(TH);  S.thmax = max(TH);
on = find(diff(Q) == 1);                       % encendidos de la bomba
S.nsw = sum(diff(Q) ~= 0);
if numel(on) >= 2, S.per = mean(diff(T(on))); else, S.per = NaN; end
S.fstress = sum(dt .* (TH(1:end-1) < p.ths)) / sum(dt);
S.duty    = sum(dt .* Q(1:end-1)) / sum(dt);
if S.nsw >= 2
    S.reg = 4;
elseif Q(end) == 1
    S.reg = 3;
elseif TH(end) < p.ths - 1e-6
    S.reg = 2;
else
    S.reg = 1;
end
S.thf = TH(end); S.qf = Q(end);
end
