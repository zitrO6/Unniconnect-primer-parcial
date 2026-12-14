const http = require('node:http');

const PORT = Number(process.env.MOCK_CENTRALIZER_PORT || 3002);
const EXPECTED_PATH = '/api/academic-records';

const server = http.createServer((request, response) => {
  if (request.method !== 'POST' || request.url !== EXPECTED_PATH) {
    response.writeHead(404, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ message: 'Ruta no encontrada en el centralizador simulado' }));
    return;
  }

  let body = '';
  request.on('data', (chunk) => {
    body += chunk;
  });

  request.on('end', () => {
    let academicRecord;

    try {
      academicRecord = JSON.parse(body);
    } catch {
      response.writeHead(400, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ message: 'El cuerpo recibido no es JSON válido' }));
      return;
    }

    console.log('\nRegistro académico recibido por el centralizador simulado:');
    console.log(JSON.stringify(academicRecord, null, 2));

    response.writeHead(201, { 'Content-Type': 'application/json' });
    response.end(
      JSON.stringify({
        received: true,
        message: 'Registro académico recibido correctamente por el centralizador simulado',
        enrollmentNumber: academicRecord.enrollmentNumber ?? null,
      }),
    );
  });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Centralizador simulado escuchando en http://127.0.0.1:${PORT}`);
  console.log(`Endpoint receptor: POST ${EXPECTED_PATH}`);
});
