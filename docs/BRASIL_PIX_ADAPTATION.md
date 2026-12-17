# IlustrePG: adaptação para o Brasil com Pix

## Estado atual

Este fork parte do YouPI-PG, um projeto experimental voltado a UPI/INR e a fluxos bancários da Índia. A base original não é compatível com Pix/BRL. A função de BR Code adicionada nesta branch é apenas um componente: o checkout brasileiro completo ainda está em implementação.

## Recebimento pela Ilustre, sem provedor

A decisão desta implantação é que os pagamentos vão para a conta da Ilustre, usando o CNPJ da empresa como chave Pix. O CNPJ deve ser configurado no servidor depois que os dados da conta recebedora forem confirmados. Não use um CNPJ de exemplo em ambiente de produção.

O primeiro modo não exige API de PSP para gerar o QR estático:

1. O backend cria um payload BR Code por pedido, com valor e txid exclusivos, usando o CNPJ recebedor.
2. O checkout renderiza o QR e o código Pix Copia e Cola.
3. O pagamento fica pendente até a conferência manual.
4. O operador verifica o crédito na conta da Ilustre e aprova ou rejeita no painel.
5. Só uma aprovação autenticada atualiza o pedido para pago.

O QR estático não confirma que o dinheiro chegou. O cliente pode apresentar uma alegação ou comprovante, mas isso não deve liquidar o pedido. O manual do Banco Central descreve como gerar QR estático com chave, valor e txid. Para consulta e webhook de QR dinâmico é necessária integração com a instituição recebedora. Consulte o [Manual de Padrões para Iniciação do Pix](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf).

O CNPJ pode ser numérico ou alfanumérico. A Receita Federal prevê o novo formato alfanumérico para novas inscrições desde julho de 2026, sem alterar CNPJs existentes. A chave Pix continua podendo ser esse CNPJ. Consulte as [orientações oficiais do CNPJ alfanumérico](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico).

O código da plataforma pode rodar sem tarifa de software ou gateway no modo manual. O banco pode cobrar tarifas conforme o tipo de conta e contrato; confirme a tabela com a instituição da conta PJ. Consulte as [perguntas frequentes do Banco Central sobre tarifas Pix](https://www.bcb.gov.br/meubc/faqs/p/quais-as-tarifas-relacionadas-ao-pix).

## Regras de segurança

- Gerar o valor e o txid no servidor a partir do pedido salvo.
- Representar BRL em centavos inteiros, nunca em ponto flutuante.
- Não confiar em comprovantes, imagens, retorno do navegador, QR escaneado ou txid informado pelo cliente como confirmação de pagamento.
- Deduplicar txid e identificadores E2E, validar pedido, valor e moeda e registrar toda decisão manual em trilha de auditoria.
- Manter UPI, INR, SMS bancário, notificações e e-mail bancário fora do caminho Pix.
- Guardar o CNPJ como configuração do recebedor; nunca coletar senha bancária, token do app ou credenciais da conta.
- Não habilitar cobrança em nome de terceiros sem revisar os requisitos aplicáveis e a licença do código herdado.

## Evolução opcional

Se a operação precisar de confirmação automática, adicionar um adaptador separado para a API Pix da instituição da conta recebedora. O adaptador deve seguir a documentação e os recursos realmente oferecidos pelo banco/provedor. A interface está definida em `packages/common/src/pix-provider.ts`; nenhuma integração automática foi ativada.

## Etapas

- [x] Criar utilitários de BRL em centavos e contratos iniciais de integração Pix.
- [x] Criar gerador de payload BR Code estático com valor e txid.
- [x] Adicionar validação de CNPJ numérico e alfanumérico.
- [ ] Configurar com segurança o CNPJ, nome cadastrado e cidade da conta da Ilustre.
- [ ] Adicionar o método Pix manual no checkout, com QR e Copia e Cola.
- [ ] Ligar envio de txid/E2E a uma fila de revisão manual, sem confirmação automática.
- [ ] Criar testes sintéticos de CRC, caracteres, duplicidade, valor divergente e revisão.
- [ ] Revisar licença/código herdado antes de distribuir ou publicar o produto.
- [ ] Fazer revisão independente de segurança antes de qualquer cobrança real.
