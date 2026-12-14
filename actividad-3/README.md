# UniConnect – Actividad 3

## Implementación del patrón Adapter para la integración con el centralizador UniConnect

Este repositorio contiene el avance de la Actividad 3 para `university-a-api`, desarrollado con NestJS y TypeScript.

### Objetivo de la actividad

Implementar el patrón de diseño **Adapter** para transformar los datos propios de Universidad A al contrato consolidado `AcademicRecord` y preparar su comunicación HTTP con el centralizador UniConnect.

### ¿Qué se implementó?

- **Contrato consolidado:** `src/centralizer/interfaces/academic-record.interface.ts`.
- **Contrato del adaptador:** `src/centralizer/interfaces/academic-record-adapter.interface.ts`.
- **Adaptador concreto:** `src/centralizer/adapters/university-a.adapter.ts`.
- **Cliente HTTP:** `src/centralizer/centralizer-http.client.ts`.
- **Servicio de integración:** `src/centralizer/centralizer.service.ts`.
- **Controlador:** `src/centralizer/centralizer.controller.ts`.
- **Módulo NestJS:** `src/centralizer/centralizer.module.ts`.
- **Pruebas unitarias** del adaptador y del servicio.
- **Centralizador simulado local** para verificar el envío HTTP durante las pruebas.

### Transformación de datos

| Modelo local `Student` | Contrato consolidado `AcademicRecord` |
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

El adaptador agrega `institutionCode` e `institutionName`. También normaliza los estados locales: `ACTIVO` → `ACTIVE`, `INACTIVO` → `INACTIVE` y `GRADUADO` → `GRADUATED`.

### Endpoints locales

La API usa el prefijo `/api` y el puerto `3001` por defecto.

| Método | Endpoint | Función |
| --- | --- | --- |
| GET | `/api/students` | Lista estudiantes locales |
| GET | `/api/students/:matricula` | Busca un estudiante por matrícula |
| GET | `/api/centralizer/academic-records/:matricula/preview` | Previsualiza la transformación al contrato |
| POST | `/api/centralizer/academic-records/:matricula/sync` | Transforma y envía un registro |
| POST | `/api/centralizer/academic-records/sync-all` | Envía todos los registros disponibles |

### Instalación y ejecución

Desde la carpeta `university-a-api`:

```bash
npm ci
npm run build
npm test -- --runInBand
npm run start:dev
```

Para previsualizar la transformación:

```text
GET http://localhost:3001/api/centralizer/academic-records/UA-2026-001/preview
```

### Prueba local de comunicación HTTP

La actividad no proporcionó la URL ni la ruta del centralizador oficial. Por esa razón se añadió `tools/mock-centralizer.js`, un receptor local de prueba. Este simulador permite comprobar que el cliente HTTP envía el JSON y recibe una respuesta HTTP `201`. **No representa una conexión al servidor oficial de UniConnect.**

Abrir dos terminales desde `university-a-api`.

Terminal 1:

```bash
npm run mock:centralizer
```

Terminal 2:

```powershell
$env:UNICONNECT_CENTRALIZER_URL = "http://127.0.0.1:3002"
$env:UNICONNECT_CENTRALIZER_PATH = "/api/academic-records"
$env:UNIVERSITY_CODE = "UA"
$env:UNIVERSITY_NAME = "Universidad A"
npm run start:dev
```

En una tercera terminal:

```powershell
Invoke-RestMethod -Method Post -Uri "http://localhost:3001/api/centralizer/academic-records/UA-2026-001/sync"
```

### Verificaciones realizadas

En el entorno local se comprobó:

- `npm ci`: instalación de dependencias completada.
- `npm run build`: compilación NestJS completada sin errores.
- `npm test -- --runInBand`: 3 suites aprobadas y 8 pruebas aprobadas.
- Endpoint de previsualización: transformación comprobada.
- Endpoint de sincronización: el receptor HTTP simulado devolvió `201` y confirmó `received: true`.
- El receptor simulado mostró el registro académico recibido.

### Estructura principal

```text
university-a-api/
├── docs/
│   └── ACTIVIDAD_3_ADAPTER.md
├── src/
│   ├── centralizer/
│   │   ├── adapters/
│   │   ├── interfaces/
│   │   ├── centralizer-http.client.ts
│   │   ├── centralizer.controller.ts
│   │   ├── centralizer.module.ts
│   │   └── centralizer.service.ts
│   └── students/
├── tools/
│   └── mock-centralizer.js
├── package.json
└── package-lock.json
```

### Configuración del centralizador oficial

Para conectar con el centralizador real se debe configurar `UNICONNECT_CENTRALIZER_URL` y, si corresponde, `UNICONNECT_CENTRALIZER_PATH` con los valores proporcionados por el equipo responsable de UniConnect. También se debe confirmar que el contrato `AcademicRecord` coincide con el esperado por ese servicio.

No se deben subir tokens, contraseñas ni archivos `.env` al repositorio.
