# CoupleTour Mobile

Aplicativo da disciplina Laboratório de Programação, CDIA/UEL.
Autores: Leonardo Madeira Alves Pereira e Gabriel Antônio Fabian Dors.

React Native + Expo, estilos com StyleSheet e navegação com React Navigation.
Este cliente utiliza a API Java/Spring Boot + JPA/MySQL do projeto original.

## Executar

1. Instalar Node.js compatível com Expo SDK 58 e pnpm.
2. Executar `pnpm install`.
3. Copiar `.env.example` para `.env` e informar a raiz da API Java, incluindo `/api`.
4. Executar `pnpm start` e abrir no Expo Go compatível. Para túnel, usar
   `pnpm start:tunnel`; para prévia no navegador, `pnpm web`.

No celular, `localhost` é o próprio aparelho. Usar o IP LAN do computador que
executa Spring Boot; no emulador Android padrão, usar `http://10.0.2.2:8080/api`.
Manter computador e aparelho em rede com acesso entre eles. Nunca usar a API Python
oficial como substituta: os contratos são diferentes.

Verificação: `pnpm check`. Exportação: `pnpm exec expo export --platform all`.
Fontes e marca reutilizadas do CoupleTour oficial; licenças em `src/assets`.


## Organização

- `src/api`: contratos Java, transporte HTTP e serviços.
- `src/context`: sessão em memória e invalidação após mudanças.
- `src/hooks`: carregamento cancelável por foco/sessão.
- `src/features`: telas e regras de apresentação de cada funcionalidade.
- `src/navigation`: pilha e abas React Navigation.
- `src/components`, `src/theme`: UI compartilhada e StyleSheet.

A sessão é mantida em memória e não é gravada em arquivos ou armazenamento web.
Reabrir o aplicativo exige login. Tokens e credenciais não devem ser versionados.

Referências técnicas: [React Navigation](https://reactnavigation.org/docs/getting-started/)
e [Expo ImagePicker](https://docs.expo.dev/versions/v58.0.0/sdk/imagepicker/).
