## v110 — COD A4 horizontal: correção de cache e área de impressão

- Corrigido o versionamento dos assets no index.html: app.js?v=110 e style.css?v=110. A v109 ainda apontava para v108 e podia carregar o JavaScript antigo em cache.
- Regra final de impressão COD consolidada no fim do CSS para sobrepor regras legadas conflitantes.
- A4 paisagem com 5 mm de margem e área útil de 287 × 200 mm.
- Grade de cinco colunas, cartões de 39 mm e paginação X/Y visível.
- Pré-visualização, importação e formatos A6/A7 mantidos sem alteração intencional.

Validação: node --check e integridade do ZIP. A impressão real ainda precisa ser conferida no navegador/PDF.
