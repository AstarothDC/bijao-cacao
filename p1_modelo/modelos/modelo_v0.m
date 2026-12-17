function mv = modelo_v0()
%MODELO_V0  BIJAO-Core v0 (Modelo Semilla del Atlas V0). Reutiliza ms26_rhs y ms26_params.
mv.id = 'v0'; mv.semver = '0.1.0';
mv.ecuaciones = 'Zr dθ/dt = P + u q − ET(θ) − D(θ), relé (θon, θoff), lluvia media constante';
mv.supuestos = {'lluvia constante', 'suelo franco homogéneo', 'ET lineal bajo θ*', 'drenaje lineal sobre θfc', 'bomba ideal'};
mv.cambios = 'Versión base (W1).'; mv.fuente = 'propio';
mv.params = ms26_params(); mv.lluvia = 'media';
mv.rhs = @(t, th, p, q) ms26_rhs(t, th, p, q);
end
