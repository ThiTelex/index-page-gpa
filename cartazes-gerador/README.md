# Gerador de Cartazes — v118

## v118 — correção de impressão em lote A6/A7
- Corrigida a impressão de todas as páginas para ocultar explicitamente a área de pré-visualização da página atual (`#printArea`) durante a impressão.
- A impressão em lote utiliza exclusivamente as páginas geradas em `#printAllArea`, evitando uma página adicional duplicada.
- A área de pré-visualização e a área temporária de impressão são restauradas após o evento `afterprint`.
- Correção aplicada ao fluxo compartilhado de impressão A6 e A7; demais modos e layouts preservados.

## v117 — melhorias no FORMULÁRIO e layout de entrada
- Cards RESULT, PBi, ZEBRINHA e FORMULÁRIO alinhados em quatro colunas em telas maiores, com adaptação responsiva.
- FORMULÁRIO: adicionada unidade de medida (cada, a unidade, kg, 100g), exibida na coluna UN.; adicionada coluna VAL na tabela.
- Oferta SIM passa a ser a seleção inicial; campos de dinâmica, preço POR e validade são obrigatórios somente quando SIM está selecionado.
- Botões ZERAR CARTAZ e ZERAR REGULAR ocultos exclusivamente no modo FORMULÁRIO.
- Ao reduzir a quantidade do FORMULÁRIO a zero, é solicitada confirmação para excluir o produto; ao manter, a quantidade volta a 1.
- Impressão de ofertas do FORMULÁRIO exibe validade com a data local atual, a data da coluna VAL e o complemento “, ou enquanto durar nossos estoques.”
- Mantidos os fluxos anteriores RESULT, PBi e ZEBRINHA e as regras de impressão A6/A7.

## v116 — Nova modalidade FORMULÁRIO
- Adicionada modalidade independente FORMULÁRIO na entrada.
- Formulário manual na aba Tratamento, com inclusão sucessiva de produtos na tabela padrão.
- PLU/EAN aceita somente dígitos, limitado a 13 caracteres.
- Campos de preço usam digitação bancária da direita para esquerda, com centavos automáticos; aplicado a Preço De e Preço Por.
- Oferta De/Por exige descrição da dinâmica, preço por e validade; sem oferta, esses campos ficam opcionais/ocultos.
- Registros manuais alimentam o mesmo motor de cartazes e etapas de impressão/COD; modalidade Formulário inicia no modelo regular e permite as opções de tratamento já existentes.
- No cartaz do formulário, o código aparece sem prefixo PLU/EAN; o SVG é gerado pelo valor informado.
- Mantidos os fluxos anteriores RESULT, PBi e ZEBRINHA.

## Regra obrigatória para toda nova versão
- Atualizar a primeira linha deste README, `version.json` (`readmeTitle`) e os parâmetros de cache CSS/JS no `index.html`.
- Manter o campo de versão do rodapé vazio no HTML; o JavaScript consulta o JSON local.
- Registrar as alterações sem apagar o histórico e validar sintaxe JavaScript, JSON e integridade do ZIP.

## v115
- Rodapé dividido conforme solicitado: `© 2026 By Thiago Teles ` permanece fixo no HTML.
- O elemento `#footerVersion` inicia vazio; o JavaScript carrega `version.json` e insere nele o texto `# Gerador de Cartazes — v115`.
- Removido o separador `|` do rodapé.
- Atualizados os parâmetros de cache de `style.css` e `app.js` para v115.
- Mantidas as funcionalidades e correções da versão v114.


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

## v114
- Removido o texto externo “Página” ao lado do seletor; o próprio dropdown continua exibindo “Página N”.
- Mantido o nome acessível do seletor para leitores de tela.
- Fundo do dropdown de paginação alterado para branco.
- Rodapé passa a exibir a versão atual, carregada de `version.json`.
- `version.json` mantém o mesmo texto da primeira linha deste README.
- Demais recursos da v113 preservados.

## Regra obrigatória para toda nova versão
1. Atualizar o número da versão na primeira linha deste `README.md`.
2. Atualizar `version.json`, mantendo `readmeTitle` exatamente igual à primeira linha do README.
3. Atualizar o parâmetro de cache do script `app.js?v=...` no `index.html` para a mesma versão.
4. Registrar no README as alterações da versão em uma nova seção, sem apagar o histórico anterior.
5. Validar a sintaxe JavaScript, conferir a integridade do ZIP e testar os fluxos afetados antes de entregar.
6. Não alterar recursos fora do escopo solicitado; preservar como referência a última versão estável.
