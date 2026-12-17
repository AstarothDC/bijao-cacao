%% MS26_E12_Atlas_ejecutar_todo.m  ·  Reproduce todo el Atlas V0 desde una carpeta limpia
% Requisitos: MATLAB R2023a o posterior (o MATLAB Online), sin toolboxes adicionales.
% Ejecutar desde la carpeta "codigo". Las figuras y .mat quedan en "../figuras".
if ~exist('../figuras', 'dir'), mkdir('../figuras'); end
diary('../figuras/registro_ejecucion.txt'); diary on
fprintf('Atlas V0 · %s · MATLAB %s\n', datestr(now), version);
MS26_E12_Atlas_pruebas_artefactos
MS26_E12_Atlas_A5_galeria
MS26_E12_Atlas_A2_nosuave
MS26_E12_Atlas_A1_codim1
MS26_E12_Atlas_A3A4_codim2
diary off
