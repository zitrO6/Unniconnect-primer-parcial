# Actividad 3 – Patrón Adapter para UniConnect

## Objetivo

Adaptar el modelo local `Student` de Universidad A al contrato consolidado `AcademicRecord` y enviar ese contrato al centralizador UniConnect mediante HTTP.

## Estructura implementada

- `src/centralizer/interfaces/academic-record.interface.ts`: contrato común que se envía al centralizador.
- `src/centralizer/interfaces/academic-record-adapter.interface.ts`: contrato del Adapter que define la conversión hacia `AcademicRecord`.
- `src/centralizer/adapters/university-a.adapter.ts`: Adapter concreto. Convierte nombres de campos locales en los nombres del contrato y normaliza el estado académico.
- `src/centralizer/centralizer-http.client.ts`: cliente HTTP que envía el JSON al centralizador.
- `src/centralizer/centralizer.service.ts`: coordina la búsqueda del estudiante, la conversión y el envío.
- `src/centralizer/centralizer.controller.ts`: expone endpoints para previsualizar y sincronizar registros.
- `src/students/students.service.ts`: proporciona los registros locales al servicio de sincronización.

## Transformación de datos

| Modelo local `Student` | Contrato `AcademicRecord` |
| --- | --- |
| `id` | `studentId` |
| `matricula` | `enrollmentNumber` |
| `nombres` | `firstName` |
| `apellidos` | `lastName` |
| `carrera` | `degreeProgram` |
| `semestre` | `semester` |
| `promedio` | `average` |
| `documento` | `identificationNumber` |
| `email` | `institutionalEmail` |
| `estado` | `status` |

El Adapter también agrega `institutionCode` e `institutionName`, configurables mediante variables de entorno. Los estados se normalizan así: `ACTIVO` → `ACTIVE`, `INACTIVO` → `INACTIVE`, `GRADUADO` → `GRADUATED`.

## Endpoints locales

La API tiene el prefijo `/api` y usa el puerto `3001` por defecto.

- `GET /api/students`: lista los estudiantes locales.
- `GET /api/students/:matricula`: busca un estudiante por matrícula.
- `GET /api/centralizer/academic-records/:matricula/preview`: muestra la transformación sin enviar nada.
- `POST /api/centralizer/academic-records/:matricula/sync`: transforma y envía un estudiante.
- `POST /api/centralizer/academic-records/sync-all`: envía secuencialmente todos los estudiantes cargados.

Ejemplo de previsualización (no necesita que el centralizador esté encendido):

```http
GET http://localhost:3001/api/centralizer/academic-records/UA-2026-001/preview
```

Ejemplo de sincronización (sí necesita la URL real del centralizador):

```http
POST http://localhost:3001/api/centralizer/academic-records/UA-2026-001/sync
```

## Configuración de comunicación

La consigna recibida no especifica la URL ni la ruta HTTP real del centralizador. Por eso se dejaron configurables:

- `UNICONNECT_CENTRALIZER_URL`: URL base del centralizador (obligatoria para enviar).
- `UNICONNECT_CENTRALIZER_PATH`: ruta receptora. Por defecto `/api/academic-records`.
- `UNICONNECT_CENTRALIZER_TOKEN`: token Bearer opcional.
- `UNICONNECT_CENTRALIZER_TIMEOUT_MS`: tiempo máximo de espera; por defecto `10000` ms.
- `UNIVERSITY_CODE`: código de Universidad A; por defecto `UA`.
- `UNIVERSITY_NAME`: nombre de Universidad A; por defecto `Universidad A`.

Ejemplo PowerShell (reemplazar la URL y ruta por los datos reales del centralizador):

```powershell
$env:UNICONNECT_CENTRALIZER_URL = "http://localhost:3000"
$env:UNICONNECT_CENTRALIZER_PATH = "/api/academic-records"
$env:UNIVERSITY_CODE = "UA"
$env:UNIVERSITY_NAME = "Universidad A"
npm run start:dev
```

No se debe considerar que la URL/ruta de ejemplo existe: deben coincidir con el endpoint implementado por el centralizador real.

## Datos locales

`src/students/data/students.data.ts` contiene un único registro ficticio de demostración para probar los endpoints. Reemplazarlo por registros reales/de prueba de la asignatura antes de usar la sincronización en un entorno real.

## Pruebas

- `university-a.adapter.spec.ts` verifica el mapeo de campos y estados.
- `centralizer.service.spec.ts` verifica la previsualización, el envío a través del cliente y el caso de matrícula inexistente.

Comandos:

```bash
npm ci
npm run build
npm test -- --runInBand
```

## Cómo se aplica Adapter

El controlador y el servicio de sincronización no dependen del formato específico que usa Universidad A para sus estudiantes. `UniversityAAdapter` encapsula esa conversión y produce el contrato `AcademicRecord`. Si cambia el modelo local, se modifica el Adapter; si se cambia el formato común, se modifica el contrato y su Adapter, manteniendo aislada la integración HTTP.


## Verificación local de la comunicación HTTP

Como la consigna recibida no incluye la URL ni el contrato de respuesta del centralizador oficial, se incluye un receptor HTTP simulado para probar el flujo de envío de extremo a extremo en el equipo local. Este simulador **no es el centralizador oficial**.

Abrir dos terminales dentro de `university-a-api`.

**Terminal 1 – iniciar el centralizador simulado:**

```powershell
npm run mock:centralizer
```

El simulador escucha en `http://127.0.0.1:3002` y recibe `POST /api/academic-records`.

**Terminal 2 – configurar e iniciar Universidad A:**

```powershell
$env:UNICONNECT_CENTRALIZER_URL = "http://127.0.0.1:3002"
$env:UNICONNECT_CENTRALIZER_PATH = "/api/academic-records"
$env:UNIVERSITY_CODE = "UA"
$env:UNIVERSITY_NAME = "Universidad A"
npm run start:dev
```

**Terminal 3 – solicitar la sincronización:**

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/centralizer/academic-records/UA-2026-001/sync"
```

Resultado esperado: la API devuelve el registro `academicRecord` enviado y un objeto `centralizer` con `statusCode: 201` y `body.received: true`. En la Terminal 1 se imprime el JSON recibido.

También se puede probar el envío masivo:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/centralizer/academic-records/sync-all"
```

Esta prueba valida el Adapter y el cliente HTTP contra un receptor local controlado. Para conectar con el centralizador oficial, se deben sustituir la URL y la ruta por las proporcionadas por el equipo de UniConnect y confirmar que el contrato coincide con el esperado por ese servidor.
