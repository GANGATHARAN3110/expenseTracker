const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'User Management API',
      version: '1.0.0',
      description: 'A simple Express User Management API with authentication',
      contact: {
        name: 'API Support',
        email: 'support@example.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000/api',
        description: 'Development server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              description: 'User ID'
            },
            first_name: {
              type: 'string',
              description: 'First name'
            },
            last_name: {
              type: 'string',
              description: 'Last name'
            },
            username: {
              type: 'string',
              description: 'Username'
            },
            role_id: {
              type: 'integer',
              description: 'Role ID'
            },
            role_name: {
              type: 'string',
              description: 'Role name'
            }
          }
        },
        RegisterRequest: {
          type: 'object',
          required: ['first_name', 'last_name', 'username', 'password'],
          properties: {
            first_name: {
              type: 'string',
              description: 'First name'
            },
            last_name: {
              type: 'string',
              description: 'Last name'
            },
            username: {
              type: 'string',
              description: 'Username (must be unique)'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'Password (minimum 6 characters)'
            },
            role_id: {
              type: 'integer',
              description: 'Role ID (1 for admin, 2 for user)',
              default: 2
            }
          }
        },
        LoginRequest: {
          type: 'object',
          required: ['username', 'password'],
          properties: {
            username: {
              type: 'string',
              description: 'Username'
            },
            password: {
              type: 'string',
              description: 'Password'
            }
          }
        },
        UpdateUserRequest: {
          type: 'object',
          properties: {
            first_name: {
              type: 'string',
              description: 'First name'
            },
            last_name: {
              type: 'string',
              description: 'Last name'
            },
            password: {
              type: 'string',
              minLength: 6,
              description: 'New password'
            },
            role_id: {
              type: 'integer',
              description: 'Role ID'
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            }
          }
        },
        Success: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              description: 'Success message'
            }
          }
        }
      }
    },
    security: []
  },
  apis: ['./controllers/user/userRoutes.js', './controllers/user/userController.js']
};

const specs = swaggerJSDoc(options);
module.exports = specs;