# IlustrePG: adaptação para o Brasil com Pix

## Estado atual

Este fork parte do YouPI-PG, um projeto experimental voltado a UPI/INR e a fluxos bancários da Índia. A base original não é compatível com Pix/BRL. A função de BR Code adicionada nesta branch é apenas um componente: o checkout brasileiro completo ainda está em implementação.

## Modo inicial sem provedor

O primeiro modo será para um recebedor que configura a própria chave Pix:

1. O backend cria um payload BR Code estático por pedido, com valor e txid exclusivos, e o checkout renderiza o QR e o código Pix Copia e Cola.
2. O pagamento é iniciado e fica pendente.
3. O cliente pode enviar o identificador E2E como uma alegação, sem confirmar a liquidação.
4. O operador verifica o crédito na conta recebedora e aprova ou rejeita a conferência no painel.
5. Só a aprovação autenticada atualiza o pedido para pago.

Esse fluxo não requer uma API de PSP para gerar o QR estático, mas a confirmação é manual. O manual do Banco Central especifica que um QR estático pode ser montado pela automação do recebedor com chave, valor e txid, e que um txid pode ajudar na conciliação. QR dinâmico com consulta ou webhook depende de integração com o PSP recebedor. Consulte o [Manual de Padrões para Iniciação do Pix](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Regulamento_Pix/II_ManualdePadroesparaIniciacaodoPix.pdf).

O código da plataforma pode rodar sem tarifa de software ou de gateway no modo manual. A instituição da conta recebedora pode cobrar tarifas conforme o perfil e contrato da conta PJ; confirme a tabela diretamente com ela. O Banco Central explica as regras de tarifas em [Perguntas frequentes sobre tarifas Pix](https://www.bcb.gov.br/meubc/faqs/p/quais-as-tarifas-relacionadas-ao-pix).

## Regras de segurança

- Gerar o valor e o txid no servidor a partir do pedido salvo.
- Representar BRL em centavos inteiros, nunca em ponto flutuante.
- Não confiar em comprovantes, imagens, retorno do navegador, QR escaneado ou txid informado pelo cliente como confirmação de pagamento.
- Deduplicar txid e identificadores E2E, validar pedido, valor e moeda e registrar toda decisão manual em trilha de auditoria.
- Manter UPI, INR, SMS bancário, notificações e e-mail bancário fora do caminho Pix.
- Guardar a chave Pix como dado de configuração do recebedor; nunca coletar senha bancária, token do app ou credenciais da conta.
- Não habilitar cobrança em nome de terceiros sem revisar os requisitos aplicáveis e a licença do código herdado.

## Evolução opcional

Se a operação precisar de confirmação automática, adicionar um adaptador separado para a API Pix do PSP recebedor. O adaptador deve seguir a documentação e os recursos realmente oferecidos pelo banco/provedor. A interface está definida em `packages/common/src/pix-provider.ts`; nenhuma integração automática foi ativada.

## Etapas

- [x] Criar utilitários de BRL em centavos e contratos iniciais de integração Pix.
- [x] Criar gerador de payload BR Code estático com valor e txid.
- [ ] Adicionar configuração segura da chave Pix e cidade no painel de recebedor.
- [ ] Adicionar o método de pagamento Pix manual no checkout, com QR e Copia e Cola.
- [ ] Ligar envio de txid/E2E a uma fila de revisão manual, sem confirmação automática.
- [ ] Criar testes sintéticos de CRC, caracteres, duplicidade, valor divergente e revisão.
- [ ] Revisar licença/código herdado antes de distribuir ou publicar o produto.
- [ ] Fazer revisão independente de segurança antes de qualquer cobrança real.
