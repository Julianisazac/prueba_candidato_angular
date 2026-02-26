📘 Documentación Frontend – Angular

🧾 Descripción General
Este proyecto es el Frontend de la prueba técnica. Fue desarrollado en Angular 17 y consume la API REST en Laravel para gestionar:
🏢 Entidades — empresas u organizaciones
👤 Contactos — personas asociadas a una entidad
La aplicación permite realizar operaciones CRUD completas desde una interfaz moderna, con validaciones, notificaciones y confirmaciones de acciones.


🛠️ Tecnologías que se usaron:
⚡ Angular 17 — Framework principal SPA
📘 TypeScript 5.4 — Lenguaje tipado
🎨 PrimeNG 17 — Librería de componentes UI
📐 PrimeFlex — Utilidades CSS de layout
🔔 PrimeIcons — Iconografía
🔄 RxJS 7.8 — Programación reactiva y Observables
⚡ Angular Signals — Manejo moderno del estado reactivo
🌐 Angular Router — Enrutamiento con lazy loading
🔗 HttpClient — Consumo de la API REST


🏗️ Arquitectura Implementada
Se aplicó una estructura de mdulos funcionales:

✅ Componentes standalone — sin NgModules
✅ Signals para estado reactivo — sin librerías externas
✅ Servicios por módulo — lógica HTTP centralizada
✅ Lazy loading — carga diferida de componentes por ruta
✅ Interfaces TypeScript — tipado estricto de los datos
✅ Formularios reactivos — validaciones en tiempo real

📁 Estructura de Carpetas
src/
├── app/
│   ├── entidades/
│   │   ├── interfaces/
│   │   │   ├── entidad.ts
│   │   │   └── state-entidad.ts
│   │   ├── services/
│   │   │   └── entidades.service.ts
│   │   ├── entidades.component.ts
│   │   ├── entidades.component.html
│   │   └── entidades.component.css
│   ├── contactos/           ← misma estructura
│   ├── app.component.ts
│   ├── app.config.ts        ← providers globales
│   └── app.routes.ts        ← rutas lazy loading
└── environments/
    ├── environment.ts       ← desarrollo
    └── environment.prod.ts  ← producción

⚙️ Variables de Entorno:

typescript// environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://127.0.0.1:8000/api/'
};

🔗 Conexión con el API
URL base: http://127.0.0.1:8000/api/

🏢 Endpoints Entidades
GET    /api/entidades → Listar todas
POST   /api/entidades → Crear nueva
PUT    /api/entidades/{id} → Actualizar
DELETE /api/entidades/{id} → Eliminar

👤 Endpoints Contactos
GET    /api/contactos → Listar todos
POST   /api/contactos → Crear nuevo
PUT    /api/contactos/{id} → Actualizar
DELETE /api/contactos/{id} → Eliminar


📦 Módulos del Sistema
🏢 Módulo Entidades
Campos del formulario:
nombre * — mínimo 3 caracteres
nit * — mínimo 5 caracteres
telefono * — solo números, 7 a 15 dígitos
direccion * — campo obligatorio
email * — formato de email válido

👤 Módulo Contactos
Campos del formulario:
identificacion * — única en la BD, mínimo 5 caracteres
nombre * — mínimo 3 caracteres
email * — formato válido
telefono * — solo números, 7 a 15 dígitos
direccion * — campo obligatorio
entidad_id * — dropdown con entidades del API
fecha_nacimiento * — selector de fecha (calendario)
creado_por * — usuario que registra
notas — campo opcional


🚀 Funcionalidades Implementadas

📊 Tabla con paginación de 10 registros por página
🔍 Búsqueda actual
↕️ Ordenamiento por columnas
☑️ Selección múltiple con checkbox
➕ Modal para crear nuevo registro
✏️ Modal para editar con datos precargados
🗑️ Eliminación individual con confirmación
🗑️ Eliminación múltiple
🔔 Notificaciones de éxito y error
⚠️ confirmación antes de eliminar
🛡️ Manejo de errores 422 del backend
🔗 Dropdown de entidades en formulario de contactos
📅 Calendario para fecha de nacimiento


🛡️ Validaciones
✅ Frontend

required — campo obligatorio
minlength — cantidad mínima de caracteres
email — formato de email válido
pattern — solo números con longitud específica (teléfono)

🔴 Identificación Duplicada
Cuando el backend retorna error 422, el frontend lo intercepta y muestra una notificación toast clara. El modal permanece abierto para corregir el dato:
json{
  "message": "The identificacion has already been taken.",
  "errors": {
    "identificacion": ["The identificacion has already been taken."]
  }
}


▶️ Cómo Ejecutar el Proyecto
1️⃣ Instalar dependencias
npm install

2️⃣ Instalar PrimeNG
npm install primeng@17 primeicons primeflex

3️⃣ Levantar el servidor
ng serve

4️⃣ Abrir en el navegador
http://localhost:4200
⚠️ El backend Laravel debe estar corriendo en http://127.0.0.1:8000 para que el Frontend consuma el API.

🎯 Resultado Final
Se entrega un Frontend:
Funcional y conectado al API de Laravel
Con CRUD completo de Entidades y Contactos
Con validaciones en formularios
Con manejo de errores del backend
Con variables de entorno configuradas

