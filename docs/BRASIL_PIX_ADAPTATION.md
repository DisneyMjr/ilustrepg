# Ilustre: plano de adaptação para pagamentos no Brasil

## Estado atual

Este fork parte do YouPI-PG, um projeto experimental voltado a UPI/INR e a fluxos bancários da Índia. O código herdado não oferece suporte a Pix/BRL pronto para uso. Trocar rótulos de moeda ou gerar um QR visual não converte UPI em Pix.

Este documento define uma direção de implementação. Não significa que a integração Pix, a liquidação, a conformidade ou o uso em produção já estejam implementados ou aprovados.

## Caminho recomendado

Adicionar um adaptador de provedor de pagamentos, mantendo o checkout e o ciclo de pedidos separados do provedor escolhido. A implementação brasileira deve usar a API oficial de um provedor habilitado a operar com Pix, em ambiente de testes primeiro. Não depender da leitura de SMS, notificações ou e-mail bancário para confirmar pagamentos.

A interface proposta deve criar cobranças no servidor e processar eventos autenticados do provedor. Os nomes de campos, assinatura, algoritmos e estados precisam seguir a documentação do provedor escolhido, sem suposições.

## Regras para a implementação

1. Criar cobranças no servidor, usando o valor do pedido calculado no servidor. O navegador nunca escolhe o valor final nem recebe segredos.
2. Representar BRL em centavos inteiros. Validar moeda e valor contra o pedido salvo antes de qualquer baixa ou entrega.
3. Usar chave de idempotência por tentativa e persistir o identificador do provedor.
4. Validar a assinatura do webhook sobre os bytes brutos, conforme a especificação do provedor. Deduplicar eventos por identificador e tratar reenvios com segurança.
5. Confirmar a entrega somente depois de consultar ou receber, por canal autenticado, o estado pago confirmado pelo provedor. Retorno do navegador, QR exibido, comprovante enviado pelo cliente, SMS e e-mail não bastam.
6. Registrar transições, falhas e estornos em trilha auditável. Não marcar um pagamento como pago em timeout ou erro de rede.
7. Manter UPI/INR e os observadores indianos fora do fluxo brasileiro. Não reutilizar parsers de banco nem credenciais dessas integrações.
8. Guardar credenciais no servidor e em gerenciador de segredos. Remover segredos de logs, exemplos, commits e dados de demonstração.

## Etapas de implementação

- [ ] Escolher o provedor Pix que será usado pelos sistemas Ilustre e obter acesso ao ambiente sandbox.
- [ ] Conferir a licença e os avisos do código herdado antes de distribuir ou publicar alterações derivadas.
- [ ] Criar o adaptador do provedor e testes com respostas sintéticas, incluindo duplicidade, atraso, valor divergente, cancelamento e estorno.
- [ ] Atualizar o checkout para exibir QR Code e código Pix Copia e Cola retornados pelo provedor.
- [ ] Ligar webhooks e consulta de status às tabelas de pedidos existentes, com processamento idempotente.
- [ ] Documentar variáveis de ambiente sem valores reais e incluir um roteiro de teste local.
- [ ] Fazer revisão independente de segurança e validar as obrigações aplicáveis antes de qualquer pagamento real.

## Próxima decisão necessária

A implementação depende do provedor Pix escolhido e dos sistemas Ilustre que receberão os eventos. Até essa escolha, este fork deve ser tratado como base de estudo e demonstração, não como gateway Pix operacional.
