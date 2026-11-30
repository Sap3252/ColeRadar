import { z } from 'zod';

// Sin esto, los errores de Zod que no tienen un mensaje propio (por ejemplo, un campo que falta) salen en inglés.
z.config(z.locales.es());
