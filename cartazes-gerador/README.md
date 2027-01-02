# Gerador de Cartazes — v137

## v137 — refinamentos finais do BOLSÃO
- REGULAR (dinâmica 10) com preço único recebe aumento moderado de fonte, sem alterar cartazes DE/POR.
- Código de barras do BOLSÃO reduzido moderadamente em largura e altura para facilitar a leitura pelo coletor.
- Preservadas as correções aprovadas da v136 e as regras dos formatos A4, A6 e A7.

# Gerador de Cartazes — v136

## v136 — ajustes específicos do BOLSÃO
- Dinâmicas no SVG do BOLSÃO permanecem em uma única linha, sem quebra automática.
- Até 18 caracteres usam a mesma escala de fonte de OFERTA; acima disso a fonte diminui progressivamente para caber no retângulo.
- REGULAR (dinâmica 10): descrição ocupa toda a largura útil do cartaz.
- Preço único e seus tracejados ocupam toda a largura útil, em vez de ficarem limitados à metade esquerda.
- Mantidos os ajustes aprovados do SVG e dos preços DE/POR da v135.
- Preservadas as regras dos formatos A4, A6 e A7.

# Gerador de Cartazes — v135

## v135 — ajustes BOLSÃO após teste visual
- Preço POR restaurado à proporção anterior à v134 (76 pt na impressão).
- Preço DE reduzido também no BOLSÃO, somente em cartazes com DE/POR.
- Fundo preto do SVG passa a preencher o wrapper alinhado à coluna do preço POR, sem depender da proporção interna do retângulo SVG.
- Dinâmica REGULAR 10 passa a usar toda a largura útil para descrição e linhas do preço.
- Preservadas as demais regras dos formatos A4, A6 e A7.

# Gerador de Cartazes — v130

## v130 — alinhamento final do quadro de dinâmica A4
- SVG preto da dinâmica permanece na segunda coluna e usa exatamente a mesma grade, largura útil e espaçamento horizontal do card POR abaixo, reforçando o alinhamento vertical entre os dois elementos na prévia e na impressão.
- Removidos deslocamentos e margens internas que poderiam alterar o alinhamento do SVG em relação ao card POR.
- Valores com cinco ou mais algarismos no preço DE/POR recebem redução tipográfica moderada para caber no quadro sem alterar a fonte dos demais preços.
- Preservadas as regras de quebra de linha e dimensionamento das dinâmicas curtas e compostas.
- Mantidas as demais configurações de impressão A4, A6 e A7 da v126.


## v126 — refinamento do cartaz A4
- SVG preto da dinâmica alinhado em largura com a coluna do preço POR e com a largura dos quadros de preço, removendo a pequena margem interna do retângulo SVG.
- Fonte da dinâmica dimensionada pelo JavaScript passa a prevalecer sobre a regra CSS fixa; textos curtos como “OFERTA” ficam visivelmente maiores.
- Fontes dos preços DE e POR ampliadas para 72 pt no A4, mantendo a proporção e a regra de preço DE riscado.
- Mantidos os ajustes de impressão A4 e os modelos A6/A7 da v124.


## v124 — correção da impressão e das margens do A4
- Corrigida a impressão individual A4 para usar somente a página atualmente selecionada, sem exibir a área auxiliar de impressão de todas as páginas.
- Removida a quebra de página final da impressão individual, evitando folha adicional em branco.
- Impressão de todas as páginas A4 permanece isolada na área auxiliar, com quebra entre cartazes e sem página extra no final.
- Blocos DE e POR passam a dividir a largura disponível em duas colunas iguais, com margens externas simétricas e sem ultrapassar a área útil.
- Limitada a largura interna dos preços e ajustada a tipografia para evitar que valores longos alarguem o quadro.
- Mantidos os conteúdos, SVGs, validade e demais regras dos modelos A4, A6 e A7.


## v123 — refinamentos finais do cartaz A4
- Dinâmicas curtas em uma linha recebem fonte maior, com dimensionamento proporcional ao comprimento do texto; dinâmicas compostas mantêm quebra de linha e centralização.
- SVG preto da dinâmica ocupa a largura integral da coluna correspondente ao quadro preto do preço POR.
- Em ofertas DE/POR, o preço DE passa a usar cinza, seguindo a referência visual dos modelos A6 e A7.
- Mantida a apresentação preta do preço único na dinâmica 10 (Regular).
- Preservadas as demais regras de impressão e os modelos A6 e A7.


## v122 — ajustes finais de composição do cartaz A4
- Texto da dinâmica centralizado verticalmente dentro do SVG preto, com maior respiro interno.
- SVG preto alinhado à mesma largura da coluna do preço POR.
- Na dinâmica 10 (Regular), removido o SVG da dinâmica e ampliada a descrição do produto em toda a largura do cabeçalho.
- Na dinâmica 10 (Regular), removido o rótulo DE: acima do preço único.
- Preservadas as regras dos modelos A6 e A7.


## v121 — correções visuais e de composição do cartaz A4
- Removida a faixa vermelha do cabeçalho; a descrição do produto fica preta sobre fundo transparente, respeitando a cor amarela do papel físico.
- Texto da dinâmica centralizado no SVG preto com espaçamento interno e alinhamento vertical aprimorados.
- Unidade de medida alinhada abaixo da parte decimal do preço.
- Cartaz regular exibe somente DE:, com preço ampliado e centralizado; o bloco POR: aparece somente quando há oferta real DE/POR.
- Mantidas as regras de validade, identificação e código de barras, sem alterar os modelos A6 e A7.


## v120 — refinamento visual do cartaz A4
- Removidos os fundos amarelo e vermelho do layout A4; o modelo fica sem impressão de fundo colorido, considerando o papel físico amarelo.
- Tipografia do A4 alinhada à família Montserrat utilizada no projeto e aos modelos A6/A7.
- Quadro SVG preto da dinâmica ampliado em altura, com quebra automática em múltiplas linhas para textos longos.
- Rótulos dos preços simplificados para DE: e POR:.
- Preço DE riscado quando há preço POR, seguindo o padrão A6/A7.
- Unidade de medida mantida abaixo do valor de cada preço.
- Código de barras reduzido para dimensão compacta de consulta por coletor, semelhante ao A7.
- Preservadas as regras e estruturas dos modelos A6 e A7.


## v118 — novo modelo de cartaz A4
- Adicionado formato A4 horizontal, com um cartaz por folha.
- Layout A4 com descrição, SVG preto da dinâmica/operação, preços DE/POR, unidade de medida, validade da oferta e código de barras SVG.
- No fluxo RESULT, o código usa o EAN (com PLU identificado); no FORMULÁRIO, usa o PLU/EAN informado.
- Os modelos A6 e A7 permanecem disponíveis com as regras anteriores.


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


## v130 — ajustes A4
- Quebra do texto da dinâmica em linhas quando ultrapassa 12 caracteres por linha (respeitando palavras).
- Redução do limite máximo da fonte de uma única linha para evitar que “OFERTA” ocupe excessivamente o quadro.
- Manutenção do SVG na segunda coluna, alinhado horizontalmente com o card de preço POR, inclusive na impressão.
- Mantida a redução tipográfica dos preços longos DE/POR já existente na v127.


## v130 — correção da primeira página na impressão em lote
- A impressão em lote agora isola explicitamente `#printAllArea` como única origem de páginas.
- `#printArea` (pré-visualização da página selecionada) é ocultado com estilo inline prioritário durante a impressão de todas as páginas.
- Na impressão individual, a situação é invertida: somente `#printArea` fica visível.
- A restauração dos estilos ocorre no evento `afterprint`, preservando a pré-visualização na tela.
- Regra final de CSS impede que seletores antigos de A4/A6/A7 reexibam a página de pré-visualização ou acrescentem uma folha antes da sequência.


## v131 — Formato BOLSÃO
- Adicionado o formato BOLSÃO após A4, com proporção 2000 × 800 px (2,5:1).
- Reutiliza o modelo visual A4 e adapta o layout ao formato horizontal alongado.
- Uma unidade por página; impressão em tamanho personalizado de 529,167 × 211,667 mm.
- A4, A6 e A7 permanecem com seus fluxos e dimensões existentes.


## v132 — correção da pré-visualização BOLSÃO
- Corrigida a herança da grade 4×2 do A4/A7 que limitava o cartaz BOLSÃO a uma pequena célula no canto superior esquerdo.
- O contêiner BOLSÃO passa a usar uma única área contínua na proporção 2,5:1 (2000 × 800 px).
- Reorganizada a composição interna em faixas proporcionais para descrição/dinâmica, preços, validade e código de barras.
- Aplicadas regras equivalentes na impressão no tamanho personalizado 529,167 × 211,667 mm.
- Mantidos os formatos A4, A6 e A7 sem alterações.


## v134 — refinamentos de layout BOLSÃO e hierarquia DE/POR
- SVG da dinâmica alinhado à coluna do card POR no BOLSÃO, tanto na pré-visualização quanto na impressão.
- Dinâmica 10 regular: descrição e linhas do preço único ocupam toda a largura útil.
- Preço DE ligeiramente menor que o preço POR em cartazes com oferta DE/POR, no A4 e no BOLSÃO.
- Preço único permanece com sua tipografia original.
