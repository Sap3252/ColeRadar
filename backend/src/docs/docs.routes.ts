import { Router } from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './swaggerDocument.js';

// /api/docs: la documentación para leer y probar en el navegador. /api/docs.json: la misma en JSON,
// para importarla en Postman o en otra herramienta.
export const docsRouter = Router();

docsRouter.get('/docs.json', (_req, res) => {
  res.json(swaggerDocument);
});
docsRouter.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, { customSiteTitle: 'API de ColeRadar' }));
