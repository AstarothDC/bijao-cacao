function [Tper, Toff, Ton, Tstress] = ms26_periodo_analitico(p)
%MS26_PERIODO_ANALITICO  Periodo exacto del ciclo de rele (modelo lineal por tramos).
%   Valido si thw < thon < thoff <= thfc, P < ETmax (la bomba llega a encenderse) y P+u > ETmax.
%   En la banda de estres (theta < theta*) la dinamica es exponencial con tau = Zr(ths-thw)/ETmax;
%   en la meseta (theta* < theta < thfc) la ET es constante y theta varia linealmente.
tau = p.Zr*(p.ths - p.thw)/p.ETmax;
te1 = p.thw + (p.ths - p.thw)*p.P/p.ETmax;             % equilibrio (virtual) bomba OFF
te2 = p.thw + (p.ths - p.thw)*(p.P + p.u)/p.ETmax;     % equilibrio (virtual) bomba ON, > ths
Toff = NaN; Ton = NaN; Tper = NaN; Tstress = NaN;
if p.thon <= te1 || p.P + p.u <= p.ETmax, return, end  % no hay ciclo
if p.thon < p.ths
    Toff = p.Zr*(p.thoff - p.ths)/(p.ETmax - p.P) + tau*log((p.ths - te1)/(p.thon - te1));
    Ton  = tau*log((te2 - p.thon)/(te2 - p.ths)) + p.Zr*(p.thoff - p.ths)/(p.P + p.u - p.ETmax);
    Tstress = tau*log((p.ths - te1)/(p.thon - te1)) + tau*log((te2 - p.thon)/(te2 - p.ths));
else
    Toff = p.Zr*(p.thoff - p.thon)/(p.ETmax - p.P);
    Ton  = p.Zr*(p.thoff - p.thon)/(p.P + p.u - p.ETmax);
    Tstress = 0;
end
Tper = Toff + Ton;
end
