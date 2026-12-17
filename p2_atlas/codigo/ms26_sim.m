function [T, TH, Q] = ms26_sim(p, th0, q0, tspan, rtol)
%MS26_SIM  Simulacion hibrida con deteccion de eventos (rele con histeresis).
%   La bomba se ENCIENDE cuando theta cruza thon bajando y se APAGA cuando cruza thoff subiendo.
%   Nunca se integra a paso fijo a ciegas: cada conmutacion se localiza con odeset Events.
if nargin < 5, rtol = 1e-8; end
q = q0;
if q == 0 && th0 <= p.thon,  q = 1; end
if q == 1 && th0 >= p.thoff, q = 0; end
t0 = tspan(1); tf = tspan(2); y0 = th0;
T = t0; TH = th0; Q = q;
nmax = 20000; n = 0;
while t0 < tf && n < nmax
    opts = odeset('RelTol', rtol, 'AbsTol', rtol*1e-2, 'MaxStep', 5, ...
                  'Events', @(t, y) evento(t, y, p, q));
    [t, y, te] = ode45(@(t, y) ms26_rhs(t, y, p, q), [t0 tf], y0, opts);
    T  = [T;  t(2:end)];  TH = [TH; y(2:end)];  Q = [Q; q*ones(numel(t)-1, 1)];
    if isempty(te), break, end
    t0 = t(end); y0 = y(end);
    q = 1 - q;  n = n + 1;              % conmutacion de la bomba (reinicio del modo)
end
end

function [val, term, dir] = evento(~, y, p, q)
if q == 0, val = y - p.thon;  dir = -1;   % bomba apagada: vigila el umbral de encendido
else,      val = y - p.thoff; dir = +1;   % bomba encendida: vigila el umbral de apagado
end
term = 1;
end
