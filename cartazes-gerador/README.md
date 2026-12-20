# Gerador de Cartazes — v112

- Base funcional: v107 estável.
- Mantida a impressão COD v111, incluindo agrupamento por Nome Subcateg., quebra entre linhas completas e paginação.
- Corrigida somente a pré-visualização em tela: cartões em grade com categoria, descrição, SVG Code 39 e PLU.
- Regras específicas limitadas a `@media screen`; não alteram a impressão.
- A6/A7 e demais fluxos preservados.

## v111 — COD: quebra de página e subcategorias

- Base integral: v107 estável.
- A categoria COD passa a usar a coluna `Nome Subcateg.` (com aliases de cabeçalho); no PBi, `NOM_SUBCATEG` tem prioridade.
- Mantida a ordenação alfabética por categoria e por descrição.
- Paginação COD calculada por altura e por linhas completas de cinco cartões.
- Um cartão/linha não é dividido entre páginas.
- Quando uma subcategoria continua na página seguinte, seu título não é repetido.
- Numeração de páginas X/Y preservada.
- Pré-visualização COD da v107 preservada.
- Não foram intencionalmente alteradas importação, tratamento geral ou regras A6/A7.

Validação automatizada: sintaxe JavaScript e integridade do ZIP.


## v113
- Adicionados botões flutuantes de rolagem para topo e fim, visíveis somente na etapa Tratamento.
- “Imprimir todas as páginas” passou a ser a ação azul em destaque; “Imprimir” ficou cinza.
- Dropdown de seleção de páginas padronizado com fundo cinza e bordas arredondadas.
