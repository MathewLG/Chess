import type Anthropic from '@anthropic-ai/sdk';
import { describe, expect, it, vi } from 'vitest';
import { esPeticion, interpreta, porServidor } from '../src/analysis/texto-libre.ts';
import { atiende } from '../worker/index.ts';

const env = { ANTHROPIC_API_KEY: 'prueba', CODIGO_ACCESO: 'secreto' };
const body = { pregunta: '¿Por qué?', opciones: [{ id: 'gratis', texto: 'Nadie la defiende' }, { id: 'cambio', texto: 'Gano en el intercambio' }], texto: 'porque nadie la cuida' };
const request = (data: unknown = body, code = 'secreto') =>
  new Request('https://maestro.test/api/razon', { method: 'POST', headers: { authorization: `Bearer ${code}` }, body: typeof data === 'string' ? data : JSON.stringify(data) });
const fake = (text: string, stop_reason = 'end_turn') => {
  const create = vi.fn(async (_params: Record<string, unknown>) => ({ stop_reason, content: [{ type: 'text', text }] }));
  return { create, client: { beta: { messages: { create } } } as unknown as Anthropic };
};

describe('texto libre opcional', () => {
  it('viene apagado', () => expect(interpreta).toBeUndefined());

  it('sin secretos no llama a nadie', async () => {
    const { client, create } = fake('{}');
    expect((await atiende(request(), {}, client)).status).toBe(503);
    expect((await atiende(request(), { ANTHROPIC_API_KEY: 'prueba' }, client)).status).toBe(503);
    expect(create).not.toHaveBeenCalled();
  });

  it('rechaza código equivocado y peticiones mal formadas', async () => {
    const { client, create } = fake('{}');
    expect((await atiende(request(body, 'otro'), env, client)).status).toBe(401);
    for (const bad of ['no es json', { ...body, texto: '' }, { ...body, texto: 'a'.repeat(401) }, { ...body, opciones: [body.opciones[0]] }, { ...body, opciones: [body.opciones[0], body.opciones[0]] }, 'x'.repeat(9000)]) {
      expect((await atiende(request(bad), env, client)).status).toBe(400);
    }
    expect(create).not.toHaveBeenCalled();
    expect(esPeticion(body)).toBe(true);
  });

  it('devuelve solo opciones de la lista', async () => {
    const good = fake('{"opcion":"gratis"}');
    expect(await (await atiende(request(), env, good.client)).json()).toEqual({ opcion: 'gratis' });
    expect(JSON.stringify(good.create.mock.calls[0]![0])).not.toContain('prueba');
    expect(await (await atiende(request(), env, fake('{"opcion":"inventada"}').client)).json()).toEqual({ opcion: null });
    expect(await (await atiende(request(), env, fake('{"opcion":"ninguna-corresponde"}').client)).json()).toEqual({ opcion: null });
  });

  it('una respuesta cortada o rechazada no se usa', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const stop of ['refusal', 'max_tokens', 'schema_enforcement_failed']) expect((await atiende(request(), env, fake('{"opcion":"gratis"}', stop).client)).status).toBe(502);
    expect((await atiende(request(), env, fake('{"opc').client)).status).toBe(502);
    quiet.mockRestore();
  });

  it('el cliente explica los fallos y descarta opciones desconocidas', async () => {
    const answer = (status: number, data: object) => porServidor(() => 'secreto', async () => Response.json(data, { status }))(body, body.texto);
    expect(await answer(200, { opcion: 'gratis' })).toBe('gratis');
    expect(await answer(200, { opcion: 'otra' })).toBeUndefined();
    await expect(answer(401, {})).rejects.toThrow('Ajustes');
    await expect(answer(502, {})).rejects.toThrow('Elige una');
  });
});
