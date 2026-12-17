function REG = registro_modelos()
%REGISTRO_MODELOS  Carga todas las versiones del modelo (una línea por versión).
addpath(fullfile(fileparts(mfilename('fullpath')), 'modelos'));
addpath(fullfile(fileparts(mfilename('fullpath')), '..', 'p2_atlas', 'codigo'));
registrar(modelo_v0());
registrar(modelo_v1());
REG = registrar(modelo_lit_Allen1998());
end
