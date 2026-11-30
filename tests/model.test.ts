import assert from "node:assert/strict";
import test from "node:test";
import {
  criterionScores,
  ownReview,
  photoUrls,
  selectPosts,
} from "../src/features/feed/model.ts";
import { birthDate, parseScore } from "../src/features/post/model.ts";
import type { Post } from "../src/api/types.ts";
const post = (values: Partial<Post>): Post => ({
  relacionamentoId: 1,
  lugarId: 1,
  lugarNome: "Café",
  categoriaNome: "Café",
  notaMediaCasal: 0,
  dataPostagem: "2026-11-01 10:00:00",
  fotosUrls: null,
  usuarioAPublicId: "a",
  usuarioANome: "A",
  usuarioAFotoUrl: null,
  usuarioBPublicId: "b",
  usuarioBNome: "B",
  usuarioBFotoUrl: null,
  notaMediaA: 0,
  notaMediaB: null,
  descA: "",
  descB: null,
  ...values,
});
test("pesquisa ignora acentos e ordenação não altera o feed original", () => {
  const items = [
    post({ lugarId: 2, lugarNome: "Zoológico" }),
    post({ lugarNome: "Café" }),
  ];
  assert.equal(selectPosts(items, "cafe", "name", true).length, 1);
  assert.deepEqual(
    selectPosts(items, "", "name", true).map((p) => p.lugarId),
    [1, 2],
  );
  assert.deepEqual(
    selectPosts(items, "", "name", false).map((p) => p.lugarId),
    [2, 1],
  );
  assert.equal(items[0]?.lugarId, 2);
});
test("data, nota zero, filtro de categoria e desempate estável", () => {
  const items = [
    post({
      lugarId: 2,
      notaMediaCasal: 9,
      dataPostagem: "2026-11-02 10:00:00",
      categoriaNome: "Parque",
    }),
    post({}),
  ];
  assert.equal(selectPosts(items, "", "score", true)[0]?.notaMediaCasal, 0);
  assert.equal(selectPosts(items, "", "date", false)[0]?.lugarId, 2);
  assert.equal(selectPosts(items, "", "name", true, "Café").length, 1);
});
test("identifica autoria mesmo com nota zero, sem inventar metade pendente", () => {
  assert.equal(ownReview(post({}), "a"), true);
  assert.equal(ownReview(post({}), "b"), false);
  assert.equal(ownReview(post({}), "outro"), false);
});
test("notas aceitam zero e vírgula, recusam vazio, infinito e fora da escala", () => {
  assert.equal(parseScore("0"), 0);
  assert.equal(parseScore("5,7"), 5.7);
  for (const value of ["", "11", "-1", "NaN", "Infinity", "5.2.3"])
    assert.equal(parseScore(value), null);
});
test("data real é convertida sem aceitar rollover ou datas futuras", () => {
  assert.equal(birthDate("29/02/2000"), "2000-02-29");
  assert.equal(birthDate("31/02/2000"), null);
  assert.equal(birthDate("01/01/2999"), null);
});
test("fotos descartam conteúdo que não é uma URL HTTP", () => {
  assert.deepEqual(
    photoUrls(
      "https://example.com/a.jpg, javascript:alert(1),http://example.com/b.jpg",
    ),
    ["https://example.com/a.jpg", "http://example.com/b.jpg"],
  );
});

// Nomes observados no JSON real da API Java (FeedProjection/Jackson).
test("notas por questão usam ANota/BNota e preservam zero e metade pendente", () => {
  const item = post({
    ANota1: 0,
    ANota2: 8.5,
    ANota3: 9,
    ANota4: 10,
    BNota1: null,
    BNota2: null,
    BNota3: null,
    BNota4: null,
  });
  assert.deepEqual(criterionScores(item, "a"), [0, 8.5, 9, 10]);
  assert.deepEqual(criterionScores(item, "b"), [null, null, null, null]);
  assert.deepEqual(
    criterionScores(
      post({ BNota1: 7, BNota2: 0, BNota3: 6.5, BNota4: 10 }),
      "b",
    ),
    [7, 0, 6.5, 10],
  );
});
