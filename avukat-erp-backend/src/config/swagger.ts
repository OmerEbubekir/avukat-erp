import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Avukat ERP API',
            version: '1.0.0',
            description: 'Avukatlar için geliştirilen ERP sisteminin API dokümantasyonu',
        },
        servers: [
            {
                url: 'http://localhost:3000/api',
                description: 'Lokal Sunucu',
            },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    },
    // Hangi dosyalardaki yorumları okuyacak?
    apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);