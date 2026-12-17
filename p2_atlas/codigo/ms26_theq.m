function th = ms26_theq(Pin, p)
%MS26_THEQ  Equilibrio analitico de la cubeta con entrada constante Pin [mm/d].
%   Pin <  ETmax : theta_eq = thw + (ths-thw)*Pin/ETmax     (rama de estres, theta < theta*)
%   Pin == ETmax : continuo de equilibrios en [ths, thfc]   (meseta degenerada -> NaN)
%   Pin >  ETmax : theta_eq = thfc + (Pin-ETmax)/k          (rama de drenaje)
th = nan(size(Pin));
a = Pin < p.ETmax;   th(a) = p.thw + (p.ths - p.thw) * max(Pin(a),0) / p.ETmax;
b = Pin > p.ETmax;   th(b) = p.thfc + (Pin(b) - p.ETmax) / p.k;
end
