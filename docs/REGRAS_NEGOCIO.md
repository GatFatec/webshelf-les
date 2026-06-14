=====================================
REGRAS DE NEG�CIO � WEBSHELF
E-Commerce de Livros | LES 2026
=====================================

1. REQUISITOS FUNCIONAIS

1.1 Grupo: Cadastro de Livros
RF0011 - Cadastrar livro
  - O sistema deve manter um cadastro �nico para livros.
RF0012 - Inativar cadastro de livro
  - O sistema deve permitir que livros sejam inativados.
RF0013 - Inativar livro de forma autom�tica
  - O sistema deve inativar livros sem estoque e com valor de venda inferior ao par�metro m�nimo configurado.
RF0014 - Alterar cadastro de livro
  - O sistema deve possibilitar altera��o de dados cadastrais de livros.
RF0015 - Consulta de livros
  - O sistema deve permitir busca de livro por qualquer campo isolado ou combinado.
RF0016 - Ativar cadastro de livros
  - Deve ser poss�vel reativar livro inativado.

1.2 Grupo: Cadastro de Clientes
RF0021 - Cadastrar cliente
  - O sistema deve permitir cadastro de clientes.
RF0022 - Alterar cliente
  - O sistema deve permitir altera��o de dados cadastrais de cliente.
RF0023 - Inativar cadastro de cliente
  - O sistema deve permitir inativa��o de cliente (n�o exclus�o f�sica).
RF0024 - Consulta de clientes
  - Consulta por qualquer campo (nome, e-mail, CPF) isolado ou combinado.
RF0025 - Consulta de transa��es
  - Exibir todas transa��es do cliente no cadastro.
RF0026 - Cadastro de endere�os de entrega
  - Permitir m�ltiplos endere�os com r�tulo curto.
RF0027 - Cadastro de cart�es de cr�dito
  - Permitir m�ltiplos cart�es e um preferencial.
RF0028 - Altera��o apenas de senha
  - Permitir alterar somente senha sem editar demais dados.

1.3 Grupo: Gerenciar Vendas Eletr�nicas
RF0031 - Gerenciar carrinho de compra
  - CRUD de itens no carrinho e visualiza��o.
RF0032 - Definir quantidade de itens no carrinho
  - Editar quantidade de cada item no carrinho.
RF0033 - Realizar compra
  - Finalizar compra a partir do carrinho.
RF0034 - Calcular frete
  - Frete com base itens + endere�o.
RF0035 - Selecionar endere�o de entrega
  - Permitir endere�o cadastrado ou novo (com op��o de salvar).
RF0036 - Selecionar forma de pagamento
  - Pagar com cart�o cadastrado/novo + cupom de troca/promocional (combina��o permitida).
RF0037 - Finalizar compra (status)
  - Status inicial EM PROCESSAMENTO.
RF0038 - Despachar produtos
  - Apenas ADMIN muda status para EM TRANSPORTE.
RF0039 - Confirmar entrega
  - Apenas ADMIN muda status para ENTREGUE.
RF0040 - Solicitar troca
  - Cliente solicita troca via pedidos.
RF0041 - Autorizar trocas
  - Apenas ADMIN autoriza e muda para TROCA AUTORIZADA.
RF0042 - Visualiza��o de trocas
  - ADMIN visualiza pedidos EM TROCA.
RF0043 - Confirmar recebimento de itens troca
  - ADMIN confirma recebimento para troca.
RF0044 - Gerar cupom de troca
  - Ap�s confirma��o de itens de troca, gera cupom automaticamente.

1.4 Grupo: Controle de Estoque
RF0051 - Realizar entrada em estoque
  - Registrar entrada de livros com quantidade.
RF0052 - Calcular valor de venda
  - Valor baseado em custo + grupo de precifica��o e margem.
RF0053 - Dar baixa em estoque
  - Baixa autom�tica ap�s venda finalizada.
RF0054 - Reentrada ap�s troca
  - Reentrada de estoque ao confirmar troca.

1.5 Grupo: An�lise
RF0055 - Analisar hist�rico de vendas
  - Consulta hist�rico por per�odo comparando produtos/categorias.


2. REQUISITOS N�O FUNCIONAIS

2.1 Grupo: Geral
RNF0011 - Tempo de resposta para consultas
  - Todas consultas respondem em = 1 segundo.
RNF0012 - Log de transa��o
  - Registrar data/hora/usu�rio em opera��es de escrita.

2.2 Grupo: Cadastro de Livros
RNF0021 - C�digo de livro
  - Cada livro recebe c�digo �nico.
RNF0013 - Script de dom�nios
  - Script de implanta��o insere dom�nios (grupo de precifica��o, autor, editora, fornecedor).

2.3 Grupo: Cadastro de Clientes
RNF0031 - Senha forte
  - M�nimo 8 caracteres, mai�sculas, min�sculas, caractere especial.
RNF0032 - Confirma��o de senha
  - Digitar senha duas vezes no cadastro.
RNF0033 - Senha criptografada
  - Nunca salvar senha em texto puro (BCrypt).
RNF0034 - Altera��o apenas de endere�os
  - Alterar/adicionar endere�os sem mudar demais dados.
RNF0035 - C�digo de cliente
  - Cada cliente recebe c�digo �nico.

2.4 Grupo: Gerenciar Vendas Eletr�nicas
RNF0042 - Itens retirados do carrinho
  - Exibir itens removidos por prazo esgotado e desabilitar compra.

2.5 Grupo: An�lise
RNF0043 - Gr�fico de linhas
  - Hist�rico de vendas exibido em gr�fico de linhas.

2.6 Grupo: Recomenda��o personalizada
RNF0044 - IA Generativa
  - Recomenda��o com IA baseada em hist�rico + chatbot interativo.
2.7 Grupo: Novas Regras v0.7
RN0070 - Limite de itens no carrinho
  - O carrinho deve ter limite máximo de itens por cliente; configurável pelo administrador.
RN0071 - Prazo para solicitação de troca
  - Troca pode ser solicitada apenas dentro de prazo máximo pós-entrega; prazo configurável.
RN0072 - Bloqueio por CPF
  - Bloquear compras pelo CPF em fraude; somente ADMIN aplica/remove.
RN0073 - Notificação estoque mínimo
  - Avisar ADMIN quando estoque de livro atingir nível mínimo configurado.
RN0074 - Validade de cupom
  - Todo cupom (promocional ou de troca) deve ter data de validade; vencidos não podem ser usados.
RN0075 - Limite de uso de cupom por cliente
  - Cupom promocional pode ser limitado a número máximo de utilizações por cliente.
RN0076 - Valor mínimo de compra
  - Validar valor mínimo de compra para finalizar pedido; valor configurável.
RN0077 - Ranking de cliente
  - Calcular e manter ranking (Bronze/Silver/Gold/Platinum) com descontos progressivos.

3. REGRAS DE NEG�CIO

3.1 Grupo: Cadastro de Livros
RN0011 - Dados obrigat�rios do livro
  - Autora, categoria, ano, t�tulo, editora, edi��o, ISBN, p�ginas, sinopse, dimens�es, grupo de precifica��o, c�digo de barras.
RN0012 - Associa��o com categorias
  - Livro pode ter mais de uma categoria.
RN0013 - Definir valor de venda
  - Associar ao grupo de precifica��o com margem parametrizada.
RN0014 - Validar margem de lucro
  - Alterar valor s� dentro da margem ou com autoriza��o de gerente.
RN0015 - Justificativa de inativa��o
  - Inativado manualmente requer justificativa e categoria.
RN0016 - Inativa��o autom�tica
  - Inativa��o autom�tica categorizada como FORA DE MERCADO.
RN0017 - Reativa��o com motivo
  - Ativa��o requer justificativa e categoria.

3.2 Grupo: Cadastro de Clientes
RN0021 - Endere�o de cobran�a obrigat�rio
  - Pelo menos um endere�o de cobran�a.
RN0022 - Endere�o de entrega obrigat�rio
  - Pelo menos um endere�o de entrega.
RN0023 - Composi��o de endere�o
  - Tipo resid�ncia, tipo logradouro, logradouro, n�mero, bairro, CEP, cidade, estado, pa�s, observa��es opcional.
RN0024 - Composi��o de cart�o de cr�dito
  - N� do cart�o, nome impresso, bandeira, c�digo de seguran�a.
RN0025 - Bandeiras de cart�o permitidas
  - Apenas bandeiras registradas.
RN0026 - Dados obrigat�rios de cliente
  - G�nero, nome, data nascimento, CPF, telefone (tipo + DDD + n�mero), e-mail, senha, endere�o residencial.
RN0027 - Ranking de cliente
  - Ranking num�rico por perfil de compra.
RN0028 - Validar retorno da operadora
  - Baixa de estoque s� ap�s compra aprovada; liberar estoque em compra n�o aprovada.

3.3 Grupo: Gerenciar Vendas Eletr�nicas
RN0031 - Validar estoque no carrinho
  - N�o adicionar mais que dispon�vel.
RN0032 - Validar estoque na finaliza��o
  - Notificar mudan�as de disponibilidade, atualizar carrinho, remover itens indispon�veis.
RN0033 - Cupom promocional �nico
  - Um cupom promocional por compra.
RN0034 - M�ltiplos cart�es
  - V�rios cart�es podem pagar, m�nimo R$10 por cart�o (exceto regras de cupom).
RN0035 - Cupom + cart�o
  - Considerar valor m�ximo de cupons e permitir combina��o conforme regra.
RN0036 - Gerar cupom de troca
  - Cupom gerado se cupons superarem compra (sem excesso).
RN0037 - Validar forma de pagamento
  - Validar validade/veracidade de cupons e operadora.
RN0038 - Status compra aprovada/reprovada
  - Ap�s valida��o, setar APROVADA ou REPROVADA.
RN0039 - Status para transporte
  - ADMIN define EM TRANSPORTE.
RN0040 - Status ap�s entrega
  - ADMIN define ENTREGUE.
RN0041 - Gerar pedido de troca
  - Item em troca gera pedido EM TROCA.
RN0042 - Status ap�s recebimento troca
  - Mudar para TROCADO.
RN0043 - S� trocar ap�s ENTREGUE
  - Troca s� para pedidos ENTREGUE.
RN0044 - Bloqueio de produtos no carrinho
  - Itens bloqueados, timeout parametrizado e notifica��es de expira��o.
RNF0045 - Remover itens ao desbloquear
  - Itens desbloqueados saem do carrinho original.
RNF0046 - Notifica��o de autoriza��o de troca
  - Notificar cliente ap�s administra��o autorizar.

3.4 Grupo: Controle de Estoque
RN0051 - Dados de entrada em estoque
  - Produto, quantidade, custo, fornecedor, data de entrada.
RN005x - Valor com custos distintos
  - Valor de venda igual para itens com custos distintos, usando maior custo.
RN0061 - Quantidade maior que 0
  - N�o permitir zero.
RN0062 - Valor de custo obrigat�rio
  - Deve informar valor de custo.
RNF0064 - Data de entrada obrigat�ria
  - Pelo menos data de entrada registrada.
