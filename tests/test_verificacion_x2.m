function tests = test_verificacion_x2
%TEST_VERIFICACION_X2  Verificación ×2 y pruebas contra artefactos (S3*). Ejecutar: runtests('tests')
tests = functiontests(localfunctions);
end
function setupOnce(tc)
raiz = fileparts(fileparts(mfilename('fullpath')));
addpath(fullfile(raiz, 'p1_modelo')); addpath(fullfile(raiz, 'p2_atlas', 'codigo'));
tc.TestData.REG = registro_modelos();
end
function test_periodo_x2(tc)
p = ms26_params(); Ta = ms26_periodo_analitico(p);
[T, ~, Q] = ms26_sim(p, 0.26, 0, [0 2000], 1e-10);
on = T(find(diff(Q) == 1) + 1); Tn = (on(end) - on(end-3))/3;
verifyLessThan(tc, abs(Tn - Ta)/Ta, 1e-3);
end
function test_equilibrio_seco_x2(tc)
p = ms26_params(); p.thon = 0.13;
[~, TH] = ms26_sim(p, 0.25, 0, [0 400]);
verifyLessThan(tc, abs(TH(end) - ms26_theq(p.P, p)), 1e-4);
end
function test_tolerancias(tc)
p = ms26_params(); T = zeros(1,2); tol = [1e-6 1e-10];
for i = 1:2
    [t, ~, Q] = ms26_sim(p, 0.26, 0, [0 2000], tol(i)); on = t(find(diff(Q) == 1) + 1);
    T(i) = (on(end) - on(end-3))/3;
end
verifyLessThan(tc, abs(diff(T))/T(2), 1e-3);
end
function test_tres_condiciones_iniciales(tc)
p = ms26_params(); T = zeros(1,3); c0 = [0.15 0.25 0.29];
for i = 1:3
    [t, ~, Q] = ms26_sim(p, c0(i), 0, [0 2000], 1e-10); on = t(find(diff(Q) == 1) + 1);
    T(i) = (on(end) - on(end-3))/3;
end
verifyLessThan(tc, max(T) - min(T), 0.05);
end
function test_salto_meseta(tc)
p = ms26_params();
verifyEqual(tc, ms26_theq(p.ETmax - 1e-6, p), p.ths, 'AbsTol', 1e-5);
verifyEqual(tc, ms26_theq(p.ETmax + 1e-6, p), p.thfc, 'AbsTol', 1e-5);
end
function test_registro_corre(tc)
k = keys(tc.TestData.REG);
for i = 1:numel(k)
    mv = tc.TestData.REG(k{i});
    [~, TH] = ms26_sim(mv.params, 0.26, 0, [0 200]);
    verifyTrue(tc, all(isfinite(TH)), k{i});
end
end
