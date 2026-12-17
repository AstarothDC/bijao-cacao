function p = ms26_params()
%MS26_PARAMS  Parametros nominales del Modelo Semilla (cubeta por tramos + riego por rele).
%   Caso: humedad del suelo en cacao, estribaciones de la Sierra Nevada de Santa Marta.
%   Unidades: humedad volumetrica theta [m3/m3], flujos [mm/d], tiempo [d], Zr [mm].
%   Fuente de cada valor: ver tabla de variables del Reporte V0 (seccion 2).
p.Zr    = 300;    % [mm]    profundidad efectiva de raices activas (0.30 m)      - supuesto / FAO-56
p.thw   = 0.12;   % [m3/m3] punto de marchitez (ET = 0 por debajo)            - supuesto franco (Laio 2001)
p.ths   = 0.22;   % [m3/m3] theta*: inicio de estres hidrico (ET < ETmax)     - supuesto
p.thfc  = 0.30;   % [m3/m3] capacidad de campo (drena por encima)             - supuesto franco
p.ETmax = 4.5;    % [mm/d]  evapotranspiracion maxima del cacao (Kc*ET0)      - FAO-56 aprox.
p.k     = 60;     % [mm/d]  coef. de drenaje: D = k*(theta - thfc) si theta>thfc - supuesto
p.P     = 2.0;    % [mm/d]  lluvia efectiva media (parametro p1)              - sintetico
p.u     = 3.0;    % [mm/d]  lamina de riego cuando la bomba esta ON (p2)      - sintetico
p.thon  = 0.20;   % [m3/m3] umbral de encendido de la bomba (rele)            - sintetico
p.thoff = 0.28;   % [m3/m3] umbral de apagado de la bomba (rele)              - sintetico
end
