# Especificação de Caso de Uso

**Cliente:** FATEC – Interno  
**Documento:** Especificação de Caso de Uso: Realizar Venda  
**Data:** 11 de abril de 2026  
**Autor(es):** Equipe WebShelf – LES 2026  

---

## Histórico de Versões

| Data       | Versão | Descrição                          | Autor          | Revisor |
|------------|--------|------------------------------------|----------------|---------|
| 11/04/2026 | 1.0    | Versão inicial – fluxo principal e fluxos alternativos | Equipe WebShelf | —      |

---

## Índice

1. Nome do Caso de Uso
2. Objetivo
3. Descrição
4. Requisitos Funcionais
5. Tipo de Caso de Uso
6. Atores
7. Pré-condições
8. Fluxo Principal
9. Fluxos Alternativos
10. Fluxos de Exceção
11. Protótipos de Tela
12. Pós-condições
13. Requisitos Não Funcionais
14. Ponto de Extensão
15. Critérios de Aceite
16. Observações
17. Referências

---

## 1. Nome do Caso de Uso

**CDU03 – Realizar Venda**

---

## 2. Objetivo

Este caso de uso tem como objetivo prover ao cliente da livraria virtual WebShelf a capacidade de realizar a compra de livros (Comics, Mangá, Graphic Novels), partindo da montagem do carrinho de compras até a finalização do pedido com pagamento. Contempla também os fluxos alternativos de cancelamento, troca (total e parcial), e pagamento com diferentes meios.

---

## 3. Descrição

O processo de venda eletrônica da WebShelf inicia quando o cliente, previamente autenticado, adiciona livros ao carrinho de compras. O sistema valida a disponibilidade em estoque a cada inclusão e reserva os itens pelo tempo configurado pelo administrador.

Ao finalizar o carrinho, o cliente seleciona o endereço de entrega (cadastrado ou novo), informa o meio de pagamento — podendo combinar um ou mais cartões de crédito com cupons promocionais ou de troca — e confirma o pedido. O sistema valida o pagamento junto à operadora e, em caso de aprovação, registra o pedido com status **EM PROCESSAMENTO** e deduz o estoque.

O pedido percorre os estados: **EM PROCESSAMENTO → APROVADO/REPROVADO → EM TRANSPORTE → ENTREGUE**. Após entregue, o cliente pode solicitar troca dentro do prazo configurado. O administrador gerencia as transições de estado restritas (despacho, confirmação de entrega, autorização de troca).

---

## 4. Requisitos Funcionais

| ID     | Descrição                                                    |
|--------|--------------------------------------------------------------|
| RF0031 | Gerenciar carrinho de compra (CRUD de itens e visualização)  |
| RF0032 | Definir quantidade de itens no carrinho                      |
| RF0033 | Realizar compra a partir do carrinho                         |
| RF0034 | Calcular frete com base nos itens e no endereço de entrega   |
| RF0035 | Selecionar endereço de entrega (cadastrado ou novo)          |
| RF0036 | Selecionar forma de pagamento (cartão + cupom)               |
| RF0037 | Finalizar compra com status inicial EM PROCESSAMENTO         |
| RF0038 | Despachar produtos (ADMIN altera para EM TRANSPORTE)         |
| RF0039 | Confirmar entrega (ADMIN altera para ENTREGUE)               |
| RF0040 | Solicitar troca via pedidos                                  |
| RF0041 | Autorizar troca (ADMIN)                                      |
| RF0042 | Visualização de pedidos em troca (ADMIN)                     |
| RF0043 | Confirmar recebimento dos itens de troca (ADMIN)             |
| RF0044 | Gerar cupom de troca automaticamente após confirmação        |

---

## 5. Tipo de Caso de Uso

- [X] **Concreto** (Iniciado diretamente por um Ator)
- [ ] Abstrato (Não iniciado diretamente por um Ator)

---

## 6. Atores

| Nome Ator         | Tipo       | Descrição                                                               |
|-------------------|------------|-------------------------------------------------------------------------|
| Cliente           | Primário   | Usuário autenticado que realiza compras na loja                         |
| Administrador     | Primário   | Usuário com perfil ADMIN que gerencia status do pedido e trocas         |
| Operadora de Cartão | Secundário | Sistema externo que aprova ou reprova transações de cartão de crédito  |

---

## 7. Pré-condições

### 7.1. Permissão de Usuário

- O **cliente** deve estar autenticado no sistema (sessão válida).
- O CPF do cliente **não** pode estar bloqueado por suspeita de fraude (RN0072).
- O sistema deve ter ao menos um livro ativo com estoque disponível.
- O cliente deve ter ao menos um endereço de entrega e um endereço de cobrança cadastrados (RN0021, RN0022).

---

## 8. Fluxo Principal – Registrar Pedido de Venda

**P1. Navegar e selecionar livros**

- P1.1. O cliente acessa o catálogo de livros da WebShelf.
- P1.2. O sistema exibe os livros ativos, permitindo busca por qualquer campo (título, autor, categoria, ISBN) de forma isolada ou combinada (RF0015).
- P1.3. O cliente seleciona um livro e visualiza seus detalhes (título, autor, editora, ano, sinopse, preço, estoque disponível).
- P1.4. O cliente define a quantidade desejada e clica em **"Adicionar ao Carrinho"**.
- P1.5. O sistema valida se a quantidade solicitada está disponível em estoque (RN0031). [FE1]
- P1.6. O sistema adiciona o item ao carrinho e exibe o carrinho atualizado. [FE3]

**P2. Gerenciar carrinho**

- P2.1. O sistema exibe todos os itens do carrinho com quantidade, valor unitário e subtotal.
- P2.2. O sistema valida que o número total de itens não ultrapassa o limite configurado pelo administrador (RN0070). [FE4]
- P2.3. O cliente pode alterar quantidades ou remover itens (RF0031, RF0032).
- P2.4. O sistema recalcula o subtotal a cada alteração.
- P2.5. O cliente clica em **"Ir para Checkout"**.

**P3. Selecionar endereço de entrega**

- P3.1. O sistema exibe os endereços de entrega cadastrados pelo cliente (RF0035).
- P3.2. O cliente seleciona um endereço existente ou informa um novo endereço. Caso novo, o cliente pode optar por salvá-lo no cadastro.
- P3.3. O sistema calcula o frete com base nos itens e no estado do endereço selecionado (RF0034).
- P3.4. O sistema exibe o valor do frete calculado e o valor total atualizado.

**P4. Selecionar forma de pagamento**

- P4.1. O sistema exibe os cartões de crédito cadastrados pelo cliente (RF0036).
- P4.2. O cliente seleciona um ou mais cartões para pagamento (RN0034). Para cada cartão, informa o valor a ser debitado, respeitando o mínimo de R$10,00 por cartão.
- P4.3. O cliente pode informar um cupom promocional (RN0033). O sistema valida validade, código e limite de uso por cliente (RN0074, RN0075). [FE5]
- P4.4. O sistema aplica o desconto do cupom e o desconto de ranking do cliente (RN0077).
- P4.5. O sistema verifica se o valor total após descontos é igual ou superior ao valor mínimo de compra configurado (RN0076). [FE6]
- P4.6. O sistema exibe o resumo: itens, frete, cupom, ranking, total a pagar por cartão.
- P4.7. O cliente confirma o pagamento clicando em **"Finalizar Pedido"**.

**P5. Validar estoque e pagamento**

- P5.1. O sistema revalida a disponibilidade de todos os itens do carrinho (RN0032). [FA5 – se houver alteração de estoque]
- P5.2. O sistema encaminha a solicitação de cobrança para a operadora de cada cartão informado (RN0037).
- P5.3. A operadora retorna aprovação ou reprovação para cada transação. [FE2]
- P5.4. Se todas as transações forem aprovadas, o sistema seta o pedido como **APROVADO** (RN0038).

**P6. Registrar pedido**

- P6.1. O sistema registra o pedido com status **EM PROCESSAMENTO** e, após aprovação, **APROVADO**.
- P6.2. O sistema realiza a baixa de estoque dos itens vendidos (RF0053, RN0028).
- P6.3. O sistema exibe a confirmação do pedido ao cliente com número, itens, endereço de entrega, valor total e prazo estimado.
- P6.4. O sistema registra data, hora e usuário da operação (RNF0012).

---

## 9. Fluxos Alternativos

---

### FA1 – Pagar com Múltiplos Cartões

**Condição de entrada:** No passo P4.2, o cliente opta por dividir o pagamento em mais de um cartão.

- FA1.1. O cliente seleciona o primeiro cartão e informa o valor a ser debitado (mínimo R$10,00).
- FA1.2. O cliente adiciona um segundo cartão (e subsequentes), informando o valor de cada um.
- FA1.3. O sistema valida que a soma dos valores dos cartões é igual ao total do pedido (incluindo frete e descontos).
- FA1.4. O sistema valida que nenhum cartão tem valor inferior a R$10,00 (RN0034). [FE7]
- FA1.5. Retorna ao passo P4.7 para confirmação.

---

### FA2 – Utilizar Cupom de Troca

**Condição de entrada:** No passo P4.3, o cliente informa um cupom de troca em vez de (ou além de) um cupom promocional.

- FA2.1. O cliente informa o código do cupom de troca.
- FA2.2. O sistema valida: código existente, tipo **TROCA**, dentro da validade, não utilizado (RN0074).  [FE5]
- FA2.3. O sistema aplica o valor do cupom ao total do pedido.
- FA2.4. Se o valor do cupom for maior que o total do pedido, o sistema aplica apenas o valor necessário e **não** gera novo cupom pelo excedente (RN0036).
- FA2.5. Se ainda houver saldo a pagar, o cliente complementa com cartão (mínimo R$10,00 por cartão).
- FA2.6. Retorna ao passo P4.7 para confirmação.

---

### FA3 – Cancelar Pedido

**Condição de entrada:** O cliente solicita o cancelamento de um pedido com status **EM PROCESSAMENTO** ou **APROVADO**.

- FA3.1. O cliente acessa "Meus Pedidos" e seleciona o pedido desejado.
- FA3.2. O cliente clica em **"Cancelar Pedido"** e confirma a ação.
- FA3.3. O sistema verifica se o pedido ainda permite cancelamento (status EM PROCESSAMENTO ou APROVADO). [FE8]
- FA3.4. O sistema altera o status do pedido para **CANCELADO**.
- FA3.5. O sistema estorna o estoque dos itens do pedido (reentrada).
- FA3.6. O sistema estorna o pagamento: solicita estorno à operadora para os cartões cobrados. Cupons utilizados são reativados.
- FA3.7. O sistema exibe confirmação do cancelamento ao cliente.
- FA3.8. Fim do fluxo.

---

### FA4 – Solicitar Troca Total

**Condição de entrada:** No passo P6 (após pedido ENTREGUE), o cliente solicita a troca de todos os itens do pedido dentro do prazo configurado (RN0071).

- FA4.1. O cliente acessa "Meus Pedidos", seleciona o pedido com status **ENTREGUE** e clica em **"Solicitar Troca"**.
- FA4.2. O sistema verifica se o pedido está dentro do prazo máximo para troca (RN0043, RN0071). [FE9]
- FA4.3. O cliente seleciona todos os itens para troca e informa o motivo.
- FA4.4. O sistema registra o pedido de troca com status **EM TROCA**.
- FA4.5. O administrador acessa a fila de trocas (RF0042) e avalia a solicitação.
- FA4.6. O administrador autoriza a troca: o sistema altera o status para **TROCA AUTORIZADA** e notifica o cliente (RNF0046, RF0041).
- FA4.7. O cliente devolve os itens fisicamente.
- FA4.8. O administrador confirma o recebimento dos itens (RF0043): o sistema altera o status para **TROCADO**.
- FA4.9. O sistema realiza a reentrada dos itens no estoque (RF0054).
- FA4.10. O sistema gera automaticamente um cupom de troca no valor dos itens devolvidos, com data de validade (RF0044, RN0074).
- FA4.11. O sistema notifica o cliente com o código do cupom gerado.
- FA4.12. Fim do fluxo.

---

### FA5 – Solicitar Troca Parcial

**Condição de entrada:** No passo P6 (após pedido ENTREGUE), o cliente solicita a troca de apenas parte dos itens do pedido.

- FA5.1. O cliente acessa "Meus Pedidos", seleciona o pedido com status **ENTREGUE** e clica em **"Solicitar Troca"**.
- FA5.2. O sistema verifica se o pedido está dentro do prazo máximo para troca (RN0071). [FE9]
- FA5.3. O cliente seleciona **apenas alguns itens** para troca e informa o motivo.
- FA5.4. O sistema registra o pedido de troca parcial com status **EM TROCA**, referenciando os itens selecionados.
- FA5.5. O administrador avalia e autoriza: status passa para **TROCA AUTORIZADA**, cliente é notificado (RNF0046).
- FA5.6. O cliente devolve os itens selecionados.
- FA5.7. O administrador confirma recebimento (RF0043): status passa para **TROCADO** nos itens envolvidos.
- FA5.8. O sistema realiza reentrada de estoque apenas dos itens devolvidos (RF0054).
- FA5.9. O sistema gera cupom de troca no valor proporcional aos itens devolvidos, com validade (RF0044).
- FA5.10. O sistema notifica o cliente com o código do cupom gerado.
- FA5.11. Fim do fluxo.

---

### FA6 – Despachar Produtos (ADMIN)

**Condição de entrada:** O pedido está com status **APROVADO** e o administrador despacha os produtos.

- FA6.1. O administrador acessa a gestão de pedidos e localiza pedidos com status **APROVADO**.
- FA6.2. O administrador seleciona o pedido e clica em **"Despachar"**.
- FA6.3. O sistema altera o status do pedido para **EM TRANSPORTE** (RF0038, RN0039).
- FA6.4. O sistema notifica o cliente sobre o despacho.
- FA6.5. Fim do fluxo.

---

### FA7 – Confirmar Entrega (ADMIN)

**Condição de entrada:** O pedido está com status **EM TRANSPORTE** e o administrador confirma a entrega.

- FA7.1. O administrador acessa a gestão de pedidos e localiza pedidos com status **EM TRANSPORTE**.
- FA7.2. O administrador seleciona o pedido e clica em **"Confirmar Entrega"**.
- FA7.3. O sistema altera o status do pedido para **ENTREGUE** (RF0039, RN0040).
- FA7.4. O sistema registra a data de entrega, que serve como referência para o prazo de troca (RN0071).
- FA7.5. Fim do fluxo.

---

### FA8 – Estoque Alterado na Finalização

**Condição de entrada:** No passo P5.1, o sistema detecta que um ou mais itens do carrinho tiveram sua disponibilidade alterada desde a adição.

- FA8.1. O sistema exibe uma notificação ao cliente informando quais itens foram afetados (RN0032).
- FA8.2. Para itens com estoque reduzido mas ainda disponível: o sistema atualiza a quantidade máxima permitida.
- FA8.3. Para itens sem estoque: o sistema remove o item do carrinho e informa o cliente (RNF0042).
- FA8.4. O cliente revisa o carrinho atualizado e pode prosseguir ou desistir da compra.
- FA8.5. Se o cliente prosseguir, retorna ao passo P3.

---

## 10. Fluxos de Exceção

| ID  | Condição                                          | Mensagem ao Usuário                                                     | Ação do Sistema                                         |
|-----|---------------------------------------------------|-------------------------------------------------------------------------|---------------------------------------------------------|
| FE1 | Quantidade solicitada maior que estoque disponível | "Quantidade indisponível. Estoque disponível: X unidade(s)."           | Não adiciona ao carrinho; exibe estoque atual           |
| FE2 | Pagamento reprovado pela operadora                | "Pagamento não aprovado. Verifique os dados do cartão ou tente outro." | Seta pedido como REPROVADO; libera estoque reservado    |
| FE3 | Limite de itens no carrinho atingido              | "O carrinho atingiu o limite máximo de X itens."                        | Bloqueia adição; informa o limite configurado           |
| FE4 | Valor do pedido abaixo do mínimo                  | "O valor mínimo para finalizar o pedido é R$ X,XX."                    | Bloqueia finalização; exibe valor mínimo                |
| FE5 | Cupom inválido, vencido ou limite atingido        | "Cupom inválido ou expirado."                                           | Não aplica desconto; solicita novo cupom                |
| FE6 | CPF do cliente bloqueado                          | "Sua conta está temporariamente bloqueada. Entre em contato."           | Bloqueia finalização; não permite compra (RN0072)       |
| FE7 | Valor por cartão inferior a R$10,00               | "O valor mínimo por cartão é R$10,00."                                  | Bloqueia confirmação; solicita redistribuição           |
| FE8 | Pedido não pode ser cancelado (status inválido)   | "Este pedido não pode ser cancelado no estado atual."                  | Mantém status atual; exibe estado atual do pedido       |
| FE9 | Prazo de troca expirado                           | "O prazo para solicitação de troca expirou."                            | Bloqueia solicitação; exibe prazo e data de entrega     |

---

## 11. Protótipos de Tela

### 11.1. Tela do Carrinho de Compras

```
+----------------------------------------------------------+
|  WEBSHELF – Meu Carrinho                                  |
+----------------------------------------------------------+
|  Item             | Qtd | Preço Unit. | Subtotal | Ação   |
|  O Monge e o Robô |  2  |  R$ 45,00   | R$ 90,00 | [Rem.] |
|  Saga Vol.1       |  1  |  R$ 38,00   | R$ 38,00 | [Rem.] |
+----------------------------------------------------------+
|  Subtotal: R$ 128,00     Frete: R$ 15,00                 |
|  Total: R$ 143,00                                        |
|                          [Continuar Comprando] [Checkout] |
+----------------------------------------------------------+
```

### 11.2. Tela de Checkout – Pagamento

```
+----------------------------------------------------------+
|  WEBSHELF – Finalizar Pedido                              |
+----------------------------------------------------------+
|  Endereço: Rua das Flores, 100 – SP  [Alterar]           |
+----------------------------------------------------------+
|  Pagamento:                                              |
|  [ ] Cartão Visa **** 1234   Valor: R$ [_____]           |
|  [ ] Cartão Mastercard **** 5678   Valor: R$ [_____]     |
|  Cupom: [_______________] [Aplicar]                      |
+----------------------------------------------------------+
|  Ranking: OURO – Desconto 5%                             |
|  Total com descontos: R$ 131,85                          |
|                                          [Finalizar]     |
+----------------------------------------------------------+
```

---

## 12. Pós-condições

### 12.1. Pedido Registrado com Sucesso
- Um novo pedido é persistido no banco de dados com status **EM PROCESSAMENTO → APROVADO**.
- O estoque dos livros vendidos é decrementado (RF0053).
- O cliente pode visualizar o pedido em "Meus Pedidos".
- O ranking do cliente é atualizado com base no valor da compra (RN0077).

### 12.2. Pedido Cancelado
- O pedido tem seu status alterado para **CANCELADO**.
- O estoque é restaurado.
- Os cartões são estornados e cupons reativados.

### 12.3. Troca Concluída
- O pedido de troca tem status **TROCADO**.
- Os itens devolvidos são reincorporados ao estoque.
- Um cupom de troca com validade é gerado e enviado ao cliente.

---

## 13. Requisitos Não Funcionais

| ID       | Descrição                                                                           |
|----------|-------------------------------------------------------------------------------------|
| RNF0012  | Todas as operações de escrita registram data, hora e usuário (log de transação)     |
| RNF0042  | Itens expirados no carrinho são exibidos como indisponíveis e bloqueiam a compra    |
| RNF0045  | Itens desbloqueados (timeout) são removidos do carrinho original                   |
| RNF0046  | Cliente é notificado após administrador autorizar a troca                           |
| RN0070   | Limite de itens no carrinho é configurável pelo administrador                       |
| RN0071   | Prazo para solicitação de troca é configurável (padrão: 72h após entrega)           |
| RN0074   | Todo cupom (promocional ou de troca) deve ter data de validade                      |
| RN0075   | Cupom promocional pode ter limite de utilizações por cliente                        |
| RN0076   | Valor mínimo de compra para finalização é configurável pelo administrador           |
| RN0077   | Descontos progressivos são aplicados conforme ranking: Bronze 0%, Silver 2%, Gold 5%, Platinum 10% |

---

## 14. Ponto de Extensão

| Ponto              | Caso de Uso Estendido         | Condição de Ativação                               |
|--------------------|-------------------------------|----------------------------------------------------|
| Validar Pagamento  | PE1 – Validar Operadora       | Sempre que cartão de crédito for utilizado (P5.2)  |
| Calcular Ranking   | PE2 – Atualizar Ranking       | Após pedido aprovado (P6.2)                        |
| Notificar Estoque  | PE3 – Notificar Estoque Mínimo | Após baixa de estoque atingir nível mínimo (RN0073)|

---

## 15. Critérios de Aceite

| #  | Critério                                                                                   |
|----|--------------------------------------------------------------------------------------------|
| 1  | O sistema não permite finalizar pedido com item sem estoque                                |
| 2  | O sistema não permite finalizar pedido abaixo do valor mínimo configurado                 |
| 3  | O sistema não permite ao cliente bloqueado (CPF) realizar compras                         |
| 4  | O sistema aceita no máximo 1 cupom promocional por pedido                                 |
| 5  | O sistema aceita pagamento dividido entre múltiplos cartões, com mínimo R$10,00 por cartão|
| 6  | O status do pedido segue o fluxo: EM PROCESSAMENTO → APROVADO → EM TRANSPORTE → ENTREGUE |
| 7  | Somente o ADMIN pode alterar status para EM TRANSPORTE e ENTREGUE                         |
| 8  | Troca só pode ser solicitada para pedidos com status ENTREGUE                             |
| 9  | Troca só pode ser solicitada dentro do prazo configurado após a entrega                   |
| 10 | O cupom de troca é gerado automaticamente após ADMIN confirmar recebimento dos itens      |
| 11 | O desconto de ranking é aplicado automaticamente conforme a categoria do cliente           |
| 12 | Todas as operações de escrita registram log com data, hora e usuário                      |

---

## 16. Observações

### 16.1. Prioridade de Desenvolvimento

Os fluxos estão ordenados por criticidade para entrega:

1. **Alta:** Fluxo Principal (P1–P6), FA1 (múltiplos cartões), FA2 (cupom de troca), FE1–FE6
2. **Média:** FA3 (cancelamento), FA6 (despacho), FA7 (confirmação entrega), FA8 (estoque alterado)
3. **Baixa:** FA4 (troca total), FA5 (troca parcial), geração de cupom de troca

### 16.2. Regras de Negócio Críticas

- **RN0028:** A baixa de estoque ocorre somente após aprovação da operadora; em caso de reprovação, o estoque reservado é liberado.
- **RN0034:** Cada cartão deve cobrir no mínimo R$10,00, sem limite de quantidade de cartões.
- **RN0043:** Não é possível iniciar troca se o pedido não estiver com status ENTREGUE.

---

## 17. Referências

- Documento de Requisitos Funcionais e Regras de Negócio – WEBSHELF LES 2026 (`docs/REGRAS_NEGOCIO.md`)
- Template UC_FATEC.doc – Especificação de Caso de Uso FATEC
- RF0031–RF0044: Grupo Gerenciar Vendas Eletrônicas
- RN0031–RN0044: Regras de Negócio – Vendas
- RN0070–RN0077: Regras de Negócio v0.7
