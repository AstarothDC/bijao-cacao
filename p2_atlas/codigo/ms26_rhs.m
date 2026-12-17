function dth = ms26_rhs(~, th, p, q)
%MS26_RHS  Balance hidrico de la zona de raices (cubeta por tramos).
%   Zr*dtheta/dt = P + u*q - ET(theta) - D(theta)
%   ET  = ETmax*min(1, max(0, (theta-thw)/(ths-thw)))   (lineal bajo theta*, constante encima)
%   D   = k*max(0, theta - thfc)                         (drenaje solo sobre capacidad de campo)
%   q   = estado de la bomba (0 apagada, 1 encendida) -> no suavidad tipo rele (Filippov/hibrido)
ET  = p.ETmax * min(1, max(0, (th - p.thw) / (p.ths - p.thw)));
D   = p.k * max(0, th - p.thfc);
dth = (p.P + p.u*q - ET - D) / p.Zr;
end
