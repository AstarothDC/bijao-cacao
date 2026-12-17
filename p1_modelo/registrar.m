function REG = registrar(mv)
%REGISTRAR  Registro de versiones de BIJAO-Core (M0). Agregar una versión = un archivo en
%   modelos/ + una línea en registro_modelos.m. Sin argumentos devuelve el registro.
persistent R
if isempty(R), R = containers.Map(); end
if nargin == 1, R(mv.id) = mv; end
REG = R;
end
