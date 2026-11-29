import { useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import {
  Brand,
  Button,
  Chip,
  Field,
  Loading,
  Notice,
} from "../../components/ui";
import { useApi, useSession } from "../../context/SessionContext";
import { useRemote } from "../../hooks/useRemote";
import type { RootStack } from "../../navigation/types";
import { colors, styles as s } from "../../theme";
import { PostCard } from "./PostCard";
import { postKey, selectPosts } from "./model";
import type { SortField } from "./model";
export function FeedScreen({ search = false }: { search?: boolean }) {
  const api = useApi();
  const { session } = useSession();
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const feed = useRemote((signal) => api.feed(signal));
  const [query, setQuery] = useState("");
  const [field, setField] = useState<SortField>("date");
  const [ascending, setAscending] = useState(false);
  const [category, setCategory] = useState("");
  const categories = useMemo(
    () =>
      [...new Set(feed.data?.map((post) => post.categoriaNome) ?? [])].sort(),
    [feed.data],
  );
  const posts = useMemo(
    () => selectPosts(feed.data ?? [], query, field, ascending, category),
    [feed.data, query, field, ascending, category],
  );
  return (
    <View style={s.screen}>
      <FlatList
        data={posts}
        keyExtractor={postKey}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={3}
        refreshing={feed.loading}
        onRefresh={feed.reload}
        ListHeaderComponent={
          <View style={{ gap: 16, marginBottom: 20 }}>
            <Brand />
            <Text style={s.title}>
              {search
                ? "Encontre seu próximo rolê."
                : "Dois olhares, uma memória."}
            </Text>
            <Text style={s.subtitle}>
              {search
                ? "Pesquise pelo nome do lugar e descubra as experiências compartilhadas."
                : "Lugares que viraram histórias. Histórias que merecem ficar."}
            </Text>
            <Button
              title="+ Registrar um rolê"
              onPress={() => navigation.navigate("Compose")}
            />
            <Field
              label="Pesquisar pelo nome do lugar"
              placeholder="Café, parque, restaurante…"
              value={query}
              onChangeText={setQuery}
            />
            <Text style={s.label}>Ordenar por</Text>
            <View style={s.row}>
              {(
                [
                  { id: "name", label: "Nome do lugar" },
                  { id: "date", label: "Data" },
                  { id: "score", label: "Nota" },
                ] as const
              ).map((item) => (
                <Chip
                  key={item.id}
                  title={item.label}
                  selected={field === item.id}
                  onPress={() => setField(item.id)}
                />
              ))}
            </View>
            <View style={s.row}>
              <Chip
                title="↑ Crescente"
                selected={ascending}
                onPress={() => setAscending(true)}
              />
              <Chip
                title="↓ Decrescente"
                selected={!ascending}
                onPress={() => setAscending(false)}
              />
            </View>
            {categories.length > 0 && (
              <View style={s.row}>
                <Chip
                  title="Todas as categorias"
                  selected={!category}
                  onPress={() => setCategory("")}
                />
                {categories.map((item) => (
                  <Chip
                    key={item}
                    title={item}
                    selected={category === item}
                    onPress={() => setCategory(item)}
                  />
                ))}
              </View>
            )}
            <Notice message={feed.error} error onRetry={feed.reload} />
            {feed.data && (
              <Text style={s.caption}>
                {posts.length}{" "}
                {posts.length === 1
                  ? "memória encontrada"
                  : "memórias encontradas"}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          feed.loading ? (
            <Loading />
          ) : (
            <Text style={[s.subtitle, { textAlign: "center", padding: 25 }]}>
              {feed.error
                ? "Não foi possível carregar os rolês."
                : query || category
                  ? "Nenhum rolê encontrado. Tente outro nome ou categoria."
                  : "Ainda não há rolês por aqui. Que tal registrar o primeiro?"}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <PostCard
            post={item}
            userId={session?.user.publicId ?? ""}
            onOpenCouple={() =>
              navigation.navigate("CoupleProfile", {
                publicId: item.usuarioAPublicId,
              })
            }
            onReview={(edit) =>
              navigation.navigate("Compose", {
                placeId: item.lugarId,
                placeName: item.lugarNome,
                edit,
              })
            }
          />
        )}
        ListFooterComponent={
          <View style={{ height: 10, backgroundColor: colors.paper }} />
        }
      />
    </View>
  );
}
export function SearchScreen() {
  return <FeedScreen search />;
}
