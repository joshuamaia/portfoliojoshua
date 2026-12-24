import { Obj } from '../../core/openapi';

/** Contratos de exemplo (fictícios; servidores em domínios reservados example.com) */
export const ORDERS_API: Obj = {
  openapi: '3.0.3',
  info: {
    title: 'API de Pedidos (fictícia)',
    version: '1.2.0',
    description: 'Contrato de exemplo para demonstrar o API Contract Studio. Nenhum servidor real responde neste endereço.',
  },
  servers: [{ url: 'https://api.example.com/v1', description: 'Exemplo' }],
  tags: [
    { name: 'pedidos', description: 'Criação e consulta de pedidos' },
    { name: 'clientes', description: 'Cadastro de clientes' },
  ],
  security: [{ bearerAuth: [] }],
  paths: {
    '/pedidos': {
      get: {
        tags: ['pedidos'],
        summary: 'Lista pedidos',
        operationId: 'listarPedidos',
        parameters: [
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['aberto', 'pago', 'enviado', 'cancelado'] } },
          { name: 'pagina', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'tamanho', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 100, default: 20 } },
        ],
        responses: {
          '200': {
            description: 'Página de pedidos',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/PaginaPedidos' } } },
          },
          '401': { $ref: '#/components/responses/NaoAutorizado' },
        },
      },
      post: {
        tags: ['pedidos'],
        summary: 'Cria um pedido',
        operationId: 'criarPedido',
        parameters: [{ name: 'Idempotency-Key', in: 'header', required: true, schema: { type: 'string', format: 'uuid' } }],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/NovoPedido' } } },
        },
        responses: {
          '201': { description: 'Pedido criado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          '400': { $ref: '#/components/responses/RequisicaoInvalida' },
          '401': { $ref: '#/components/responses/NaoAutorizado' },
        },
      },
    },
    '/pedidos/{pedidoId}': {
      parameters: [{ name: 'pedidoId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } }],
      get: {
        tags: ['pedidos'],
        summary: 'Detalha um pedido',
        operationId: 'obterPedido',
        responses: {
          '200': { description: 'Pedido', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          '404': { description: 'Pedido não encontrado', content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/Problema' } } } },
        },
      },
      patch: {
        tags: ['pedidos'],
        summary: 'Atualiza o status',
        operationId: 'atualizarStatus',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { type: 'object', required: ['status'], properties: { status: { $ref: '#/components/schemas/StatusPedido' } }, additionalProperties: false } } },
        },
        responses: {
          '200': { description: 'Pedido atualizado', content: { 'application/json': { schema: { $ref: '#/components/schemas/Pedido' } } } },
          '409': { description: 'Transição de status não permitida' },
        },
      },
      delete: {
        tags: ['pedidos'],
        summary: 'Cancela um pedido',
        operationId: 'cancelarPedido',
        responses: { '204': { description: 'Cancelado' } },
      },
    },
    '/clientes/{clienteId}': {
      get: {
        tags: ['clientes'],
        summary: 'Detalha um cliente',
        operationId: 'obterCliente',
        parameters: [{ name: 'clienteId', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } }],
        responses: {
          '200': {
            description: 'Cliente',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Cliente' },
                example: { id: 42, nome: 'Pessoa Exemplo', email: 'pessoa@example.com', criadoEm: '2026-03-10T14:00:00Z' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    responses: {
      NaoAutorizado: { description: 'Credencial ausente ou inválida', content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/Problema' } } } },
      RequisicaoInvalida: { description: 'Dados inválidos', content: { 'application/problem+json': { schema: { $ref: '#/components/schemas/Problema' } } } },
    },
    schemas: {
      StatusPedido: { type: 'string', enum: ['aberto', 'pago', 'enviado', 'cancelado'] },
      Item: {
        type: 'object',
        required: ['sku', 'quantidade', 'precoUnitario'],
        properties: {
          sku: { type: 'string', pattern: '^SKU-[0-9]{5}$', example: 'SKU-01234' },
          quantidade: { type: 'integer', minimum: 1, maximum: 99 },
          precoUnitario: { type: 'number', minimum: 0.01 },
        },
      },
      NovoPedido: {
        type: 'object',
        required: ['clienteId', 'itens'],
        properties: {
          clienteId: { type: 'integer', minimum: 1 },
          itens: { type: 'array', minItems: 1, items: { $ref: '#/components/schemas/Item' } },
          observacao: { type: 'string', maxLength: 200, nullable: true },
        },
        additionalProperties: false,
      },
      Pedido: {
        type: 'object',
        required: ['id', 'clienteId', 'status', 'itens', 'total', 'criadoEm'],
        properties: {
          id: { type: 'string', format: 'uuid', readOnly: true },
          clienteId: { type: 'integer' },
          status: { $ref: '#/components/schemas/StatusPedido' },
          itens: { type: 'array', items: { $ref: '#/components/schemas/Item' } },
          total: { type: 'number' },
          criadoEm: { type: 'string', format: 'date-time' },
        },
      },
      PaginaPedidos: {
        type: 'object',
        required: ['itens', 'pagina', 'total'],
        properties: {
          itens: { type: 'array', items: { $ref: '#/components/schemas/Pedido' } },
          pagina: { type: 'integer' },
          total: { type: 'integer' },
        },
      },
      Cliente: {
        type: 'object',
        required: ['id', 'nome', 'email'],
        properties: {
          id: { type: 'integer' },
          nome: { type: 'string', minLength: 2 },
          email: { type: 'string', format: 'email' },
          criadoEm: { type: 'string', format: 'date-time' },
        },
      },
      Problema: {
        type: 'object',
        description: 'Problem Details (RFC 9457)',
        properties: { type: { type: 'string' }, title: { type: 'string' }, status: { type: 'integer' }, detail: { type: 'string' } },
      },
    },
  },
};

export const MINIMAL_31: Obj = {
  openapi: '3.1.0',
  info: { title: 'Agenda (fictícia)', version: '0.1.0' },
  paths: {
    '/eventos': {
      get: {
        summary: 'Lista eventos',
        operationId: 'listarEventos',
        responses: {
          '200': { description: 'Eventos', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/Evento' } } } } },
        },
      },
    },
  },
  components: {
    schemas: {
      Evento: {
        type: 'object',
        required: ['id', 'titulo', 'inicio'],
        properties: { id: { type: 'integer' }, titulo: { type: 'string' }, inicio: { type: 'string', format: 'date-time' }, local: { type: ['string', 'null'] } },
      },
    },
  },
};

/** Contrato com erros propositais, para demonstrar a validação */
export const BROKEN_API: Obj = {
  openapi: '3.0.3',
  info: { title: 'Contrato com erros (exemplo)' },
  paths: {
    'pedidos/{id}': {
      get: {
        operationId: 'obter',
        parameters: [{ name: 'id', in: 'path', schema: { type: 'string' } }],
        responses: { '200': { content: { 'application/json': { schema: { $ref: '#/components/schemas/NaoExiste' } } } }, '2000': { description: 'x' } },
        security: [{ chaveInexistente: [] }],
      },
    },
    '/itens/{itemId}': {
      get: { operationId: 'obter', responses: {} },
    },
  },
};
