import { Router } from 'express';
import { requireAdmin } from '../../middlewares/requireAdmin.js';
import { requireAuth } from '../../middlewares/requireAuth.js';
import { readImageFile } from './readImageFile.js';
import { uploadImage } from './upload.controller.js';

// Subida de imágenes: solo para admin, que es quien carga los lugares. La sesión se revisa antes de leer
// la imagen: así un pedido sin permiso se rechaza sin recibirla entera.
export const uploadsRouter = Router();

uploadsRouter.post('/images', requireAuth, requireAdmin, readImageFile, uploadImage);
