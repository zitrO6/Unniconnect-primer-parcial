import {
  Injectable,
  ServiceUnavailableException,
  BadGatewayException,
} from '@nestjs/common';
import {
  AcademicRecord,
  CentralizerResult,
} from './interfaces/academic-record.interface';

/** Cliente HTTP encargado únicamente de enviar el contrato al centralizador. */
@Injectable()
export class CentralizerHttpClient {
  async sendAcademicRecord(
    record: AcademicRecord,
  ): Promise<CentralizerResult> {
    const baseUrl = process.env.UNICONNECT_CENTRALIZER_URL;

    if (!baseUrl) {
      throw new ServiceUnavailableException(
        'Falta configurar UNICONNECT_CENTRALIZER_URL para conectar con UniConnect',
      );
    }

    const endpointPath =
      process.env.UNICONNECT_CENTRALIZER_PATH || '/api/academic-records';
    let endpoint: URL;

    try {
      endpoint = new URL(
        endpointPath,
        `${baseUrl.replace(/\/+$/, '')}/`,
      );
    } catch {
      throw new ServiceUnavailableException(
        'La URL configurada para el centralizador UniConnect no es válida',
      );
    }

    const timeoutValue = Number(
      process.env.UNICONNECT_CENTRALIZER_TIMEOUT_MS || 10000,
    );
    const timeoutMs =
      Number.isFinite(timeoutValue) && timeoutValue > 0
        ? timeoutValue
        : 10000;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    };
    const token = process.env.UNICONNECT_CENTRALIZER_TOKEN;

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;

    try {
      response = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(record),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Error desconocido';
      throw new ServiceUnavailableException(
        `No fue posible comunicarse con el centralizador UniConnect: ${detail}`,
      );
    }

    let responseBody: unknown = null;
    let responseText = '';

    try {
      responseText = await response.text();
    } catch {
      throw new ServiceUnavailableException(
        'No se pudo leer la respuesta del centralizador UniConnect',
      );
    }

    if (responseText.trim()) {
      try {
        responseBody = JSON.parse(responseText) as unknown;
      } catch {
        responseBody = responseText;
      }
    }

    if (!response.ok) {
      throw new BadGatewayException({
        message: 'El centralizador UniConnect rechazó la solicitud',
        centralizerStatusCode: response.status,
        centralizerResponse: responseBody,
      });
    }

    return {
      statusCode: response.status,
      body: responseBody,
    };
  }
}
