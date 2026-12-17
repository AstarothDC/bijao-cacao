function mv = modelo_v1()
%MODELO_V1  BIJAO-Core v1.0.0: v0 con lluvia en aguaceros (Poisson marcado, Laio et al. 2001).
mv = modelo_v0(); mv.id = 'v1'; mv.semver = '1.0.0';
mv.ecuaciones = [mv.ecuaciones ' + pulsos de lluvia: frecuencia λ, lámina exponencial de media P/λ'];
mv.cambios = 'Lluvia en aguaceros con la misma media P (pregunta Manos de la Ficha T1).';
mv.fuente = 'propio, lluvia de Laio et al. (2001)';
mv.params.lam = 0.3; mv.params.seed = 7; mv.lluvia = 'poisson';
end
