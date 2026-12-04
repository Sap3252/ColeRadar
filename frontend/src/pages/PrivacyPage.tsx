import { PageHeader } from '@/components/layout/PageHeader'
import { SECTION_TITLE } from '@/components/layout/typography'

// Política de privacidad: la pide Google para publicar "Continuar con Google" y describe qué datos guarda
// ColeRadar. Si se empieza a guardar algo nuevo, hay que sumarlo acá y cambiar la fecha.

const LAST_UPDATED = '2 de diciembre de 2026'
const ISSUES_URL = 'https://github.com/Sap3252/ColeRadar/issues'

interface PrivacySection {
  title: string
  paragraphs: string[]
}

const SECTIONS: PrivacySection[] = [
  {
    title: 'Quiénes somos',
    paragraphs: [
      'ColeRadar es el trabajo práctico final de Santiago Andrés Passerini e Ignacio Criscenti para la ' +
        'materia Metodologías de Desarrollo Web (UAI, 2026). Muestra el transporte urbano de Rosario y no ' +
        'tiene fines comerciales.',
    ],
  },
  {
    title: 'Qué datos guardamos',
    paragraphs: [
      'Si te registrás con email: tu nombre, tu email y tu contraseña, que se guarda cifrada (nunca en texto).',
      'Si entrás con Google: el nombre, el email y la foto de perfil que Google comparte con tu permiso. No ' +
        'vemos tu contraseña de Google ni ningún otro dato de tu cuenta.',
      'Mientras tenés la sesión iniciada: una cookie de sesión y, junto a la sesión, la dirección IP y el ' +
        'navegador desde los que entraste, para poder cerrarla o revocarla.',
    ],
  },
  {
    title: 'Para qué los usamos',
    paragraphs: [
      'Solo para que puedas iniciar sesión y para saber si tu cuenta es de administrador. No los vendemos, ' +
        'no los compartimos con nadie y no mostramos publicidad.',
    ],
  },
  {
    title: 'Tu ubicación',
    paragraphs: [
      'Solo si nos das permiso, para buscar las paradas cercanas y planificar un viaje. Se usa en el momento ' +
        'y no se guarda.',
    ],
  },
  {
    title: 'Dónde están',
    paragraphs: [
      'La base de datos está en MongoDB Atlas, el servidor en Render y la página en Vercel. Los arribos y el ' +
        'planificador se piden directo a la Municipalidad de Rosario desde tu navegador.',
    ],
  },
  {
    title: 'Borrar tu cuenta',
    paragraphs: [
      'Si querés que borremos tu cuenta y tus datos, pedilo en el repositorio del proyecto y lo hacemos.',
    ],
  },
]

export function PrivacyPage() {
  return (
    <article className="max-w-2xl">
      <PageHeader title="Política de privacidad" description={`Última actualización: ${LAST_UPDATED}`} />
      <div className="space-y-6">
        {SECTIONS.map(({ title, paragraphs }) => (
          <section key={title} className="space-y-2">
            <h2 className={SECTION_TITLE}>{title}</h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-muted-foreground">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <p className="text-muted-foreground">
          Contacto:{' '}
          <a href={ISSUES_URL} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-foreground">
            issues del repositorio de ColeRadar en GitHub
          </a>
          .
        </p>
      </div>
    </article>
  )
}
