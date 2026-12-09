# ADR-001 - Prazo de retenção dos dados dos clientes

Contexto: nome, telefone e endereço só são necessários enquanto o pedido
está em andamento e para resolver reclamações logo depois.

Alternativas: 1) apagar ao entregar; 2) guardar 90 dias e depois anonimizar
(apagar nome, telefone e endereço, mantendo itens e total); 3) guardar por
tempo indeterminado.

Decisão: 2) guardar 90 dias e depois anonimizar
(apagar nome, telefone e endereço, mantendo itens e total);

Consequências: menos risco em caso de vazamento e dados de venda preservados
para relatórios. Em compensação, é preciso criar uma rotina de limpeza, que
ainda não existe na V4 (fica como pendência registrada).