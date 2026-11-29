import assert from "node:assert/strict";
import test from "node:test";
import { ApiError, apiRoot, request } from "../src/api/client.ts";
test("URL da API exige HTTP e não aceita credenciais nem query", () => {
  assert.equal(
    apiRoot("http://localhost:8080/api/"),
    "http://localhost:8080/api",
  );
  for (const value of [
    undefined,
    "localhost:8080",
    "ftp://host/api",
    "https://a:b@host/api",
    "https://host/api?token=x",
  ])
    assert.throws(() => apiRoot(value), ApiError);
});
test("JWT vai no header e JSON usa o contrato português", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, "http://localhost:8080/api/auth/login");
      assert.equal(
        new Headers(options?.headers).get("Authorization"),
        "Bearer test-token",
      );
      assert.deepEqual(JSON.parse(String(options?.body)), {
        email: "a@example.test",
        senha: "segredo-fixture",
      });
      return new Response(
        JSON.stringify({ token: "new-token", tipo: "Bearer" }),
        { status: 200 },
      );
    };
    const result = await request<{ token: string }>("/auth/login", {
      baseUrl: "http://localhost:8080/api",
      token: "test-token",
      method: "POST",
      body: { email: "a@example.test", senha: "segredo-fixture" },
    });
    assert.equal(result.token, "new-token");
  } finally {
    globalThis.fetch = original;
  }
});
test("multipart não define boundary manualmente e DELETE 204 aceita corpo vazio", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (_, options) => {
      assert.equal(new Headers(options?.headers).get("Content-Type"), null);
      assert.ok(options?.body instanceof FormData);
      return new Response(null, { status: 204 });
    };
    const body = new FormData();
    body.append("nota1", "0");
    assert.equal(
      await request("/postagens", {
        baseUrl: "http://localhost:8080/api",
        method: "POST",
        body,
      }),
      undefined,
    );
  } finally {
    globalThis.fetch = original;
  }
});
test("erro de validação preserva campos, erro 500 oculta mensagem interna e HTML não vira sucesso", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          mensagem: "Dados inválidos",
          campos: { email: "E-mail inválido" },
        }),
        { status: 400 },
      );
    await assert.rejects(
      request("/auth/cadastro", { baseUrl: "http://localhost:8080/api" }),
      (error: unknown) =>
        error instanceof ApiError && error.fields.email === "E-mail inválido",
    );
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ mensagem: "senha-do-banco" }), {
        status: 500,
      });
    await assert.rejects(
      request("/feed", { baseUrl: "http://localhost:8080/api" }),
      (error: unknown) =>
        error instanceof ApiError && !error.message.includes("senha-do-banco"),
    );
    globalThis.fetch = async () =>
      new Response("<html>Thymeleaf</html>", { status: 200 });
    await assert.rejects(
      request("/feed", { baseUrl: "http://localhost:8080/api" }),
      /não retornou JSON/,
    );
  } finally {
    globalThis.fetch = original;
  }
});
