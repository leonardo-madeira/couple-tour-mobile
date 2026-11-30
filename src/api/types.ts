// Contratos do backend Java 253854f. Manter os nomes da borda HTTP.
export interface User {
  publicId: string;
  nome: string;
  email: string;
  dataNascimento: string;
  pronomeId: number | null;
  uniqueToken: string;
}
export interface TokenResponse {
  token: string;
  tipo: string;
}
export interface Pronoun {
  id: number;
  textoExibicao: string;
}
export interface Category {
  id: number;
  nome: string;
}
export interface Place {
  id: number;
  publicId: string;
  nome: string;
  categoria: Category;
}
export interface LinkStatus {
  uniqueToken: string;
  vinculado: boolean;
  parceiro: { publicId: string; nome: string } | null;
}
export interface Registration {
  nome: string;
  email: string;
  senha: string;
  pronomeId: number;
  dataNascimento: string;
}
export interface Post {
  relacionamentoId: number;
  lugarId: number;
  lugarNome: string;
  categoriaNome: string;
  notaMediaCasal: number | null;
  dataPostagem: string | null;
  fotosUrls: string | null;
  usuarioAPublicId: string;
  usuarioANome: string;
  usuarioAFotoUrl: string | null;
  usuarioBPublicId: string;
  usuarioBNome: string;
  usuarioBFotoUrl: string | null;
  notaMediaA: number | null;
  notaMediaB: number | null;
  descA: string | null;
  descB: string | null;
  ANota1?: number | null;
  ANota2?: number | null;
  ANota3?: number | null;
  ANota4?: number | null;
  BNota1?: number | null;
  BNota2?: number | null;
  BNota3?: number | null;
  BNota4?: number | null;
}
export interface SavedPhoto {
  id: number;
  url: string;
}
export interface Review {
  lugarId: number;
  nota1: number | null;
  nota2: number | null;
  nota3: number | null;
  nota4: number | null;
  descricao: string | null;
  postVisibility: boolean;
  fotosExistentes: SavedPhoto[] | null;
}
export interface Couple {
  nomeA: string;
  nomeB: string;
  fotoAUrl: string | null;
  fotoBUrl: string | null;
  label1ParaB: string;
  label2ParaB: string;
  label3ParaB: string;
  label1ParaA: string;
  label2ParaA: string;
  label3ParaA: string;
  respostaA1: string | null;
  respostaA2: string | null;
  respostaA3: string | null;
  respostaB1: string | null;
  respostaB2: string | null;
  respostaB3: string | null;
  podeEditarA: boolean;
  podeEditarB: boolean;
  seguindo: boolean;
  contagemSeguidores: number;
  feedCasal: Post[];
  casaisSeguidos: { publicId: string; nomeA: string; nomeB: string }[];
}
export interface CoupleAnswers {
  resposta1: string | null;
  resposta2: string | null;
  resposta3: string | null;
  label1: string;
  label2: string;
  label3: string;
}
export interface LocalPhoto {
  uri: string;
  name: string;
  type: string;
}

export type ProfileUpdate = Pick<User, "nome" | "email" | "dataNascimento">;
