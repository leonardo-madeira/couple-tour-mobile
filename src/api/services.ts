import { request } from "./client";
import type {
  Category,
  Couple,
  CoupleAnswers,
  LinkStatus,
  Place,
  ProfileUpdate,
  Post,
  Pronoun,
  Registration,
  Review,
  TokenResponse,
  User,
} from "./types";
export const authService = {
  login: (email: string, senha: string) =>
    request<TokenResponse>("/auth/login", {
      method: "POST",
      body: { email, senha },
    }),
  register: (body: Registration) =>
    request<TokenResponse>("/auth/cadastro", { method: "POST", body }),
  pronouns: (signal?: AbortSignal) =>
    request<Pronoun[]>("/pronomes", { signal }),
};
export function createServices(token: string) {
  const get = <T>(path: string, signal?: AbortSignal) =>
    request<T>(path, { token, signal });
  const send = <T>(path: string, method: string, body?: unknown) =>
    request<T>(path, { token, method, body });
  return {
    updateMe: (body: ProfileUpdate) => send<User>("/usuarios/me", "PUT", body),
    me: (signal?: AbortSignal) => get<User>("/usuarios/me", signal),
    feed: (signal?: AbortSignal) => get<Post[]>("/feed", signal),
    categories: (signal?: AbortSignal) =>
      get<Category[]>("/categorias", signal),
    places: (query = "", signal?: AbortSignal) =>
      get<Place[]>(`/lugares?busca=${encodeURIComponent(query)}`, signal),
    link: (signal?: AbortSignal) => get<LinkStatus>("/vinculacao", signal),
    connect: (tokenParceiro: string) =>
      send<LinkStatus>("/vinculacao", "POST", { tokenParceiro }),
    disconnect: () => send<void>("/vinculacao", "DELETE"),
    review: (placeId: number, signal?: AbortSignal) =>
      get<Review>(`/postagens/${placeId}`, signal),
    saveReview: (body: FormData, placeId?: number) =>
      send<Review>(
        placeId === undefined ? "/postagens" : `/postagens/${placeId}`,
        placeId === undefined ? "POST" : "PUT",
        body,
      ),
    deleteReview: (placeId: number) =>
      send<void>(`/postagens/${placeId}`, "DELETE"),
    couple: (id?: string, signal?: AbortSignal) =>
      get<Couple>(`/casais/${id ? encodeURIComponent(id) : "me"}`, signal),
    answers: (signal?: AbortSignal) =>
      get<CoupleAnswers>("/casais/me/respostas", signal),
    saveAnswers: (body: FormData) =>
      send<CoupleAnswers>("/casais/me/respostas", "PUT", body),
    follow: (id: string, following: boolean) =>
      send<void>(
        `/casais/${encodeURIComponent(id)}/seguidores`,
        following ? "POST" : "DELETE",
      ),
  };
}
