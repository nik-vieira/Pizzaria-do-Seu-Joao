# Segurança e LGPD - Pizzaria do Seu João

## Dados pessoais tratados
| Dado | Para quê | Onde fica |
|---|---|---|
| Nome | Identificar o pedido na cozinha e na entrega | pedidos.nome |
| Telefone | Confirmar o pedido pelo WhatsApp | pedidos.telefone |
| Endereço | Entregar o pedido (só quando for entrega) | pedidos.endereco |

Não coletamos CPF, e-mail nem dados de pagamento. Itens, valores e status
do pedido não identificam a pessoa por si só.

## Finalidade e base legal
Os dados servem só para preparar, entregar e confirmar o pedido (execução do
contrato de compra, LGPD art. 7º, V - conferir com o professor). Não são
usados para propaganda nem compartilhados com terceiros.

## Prazo de retenção
Ver docs/decisoes/001-retencao-dados.md.

## Medidas de segurança
- Senhas e configurações em .env, fora do Git
- Consultas parametrizadas (sem concatenar texto do usuário em SQL)
- Banco acessível só pela própria máquina (127.0.0.1)
- Usuário da aplicação sem privilégio de administrador do banco
- Dados fictícios em desenvolvimento e testes
- Logs sem telefone completo
- HTTPS em produção (V7)

## Direitos do titular
O cliente pode pedir acesso, correção ou exclusão dos seus dados ao Seu João,
que localiza o pedido pelo telefone e atende o pedido (no sistema atual, a
exclusão é manual no banco).