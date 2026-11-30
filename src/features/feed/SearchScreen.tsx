import { useMemo, useState } from "react";
import { FlatList, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Brand, Button, Field, Loading, Notice } from "../../components/ui";
import { useApi } from "../../context/SessionContext";
import { useRemote } from "../../hooks/useRemote";
import type { RootStack } from "../../navigation/types";
import { styles as s } from "../../theme";

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR");

export function SearchScreen() {
  const api = useApi();
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const [query, setQuery] = useState("");
  const searching = query.trim().length > 0;
  const places = useRemote((signal) => api.places("", signal), searching);
  const results = useMemo(() => {
    if (!searching) return [];
    const term = normalize(query.trim());
    return (places.data ?? [])
      .filter((place) => normalize(place.nome).includes(term))
      .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
  }, [places.data, query, searching]);

  return (
    <View style={s.screen}>
      <FlatList
        data={results}
        keyExtractor={(place) => String(place.id)}
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        ListHeaderComponent={
          <View style={{ gap: 16 }}>
            <Brand />
            <Text style={s.title}>Encontre seu próximo rolê.</Text>
            <Field
              label="Pesquisar pelo nome do lugar"
              placeholder="Café, parque, restaurante…"
              value={query}
              onChangeText={setQuery}
              returnKeyType="search"
              autoCorrect={false}
            />
            {searching && (
              <Notice message={places.error} error onRetry={places.reload} />
            )}
            {searching && places.data && !places.loading && !places.error && (
              <Text style={s.caption}>
                {results.length}{" "}
                {results.length === 1
                  ? "lugar encontrado"
                  : "lugares encontrados"}
              </Text>
            )}
          </View>
        }
        ListEmptyComponent={
          searching && places.loading ? (
            <Loading />
          ) : (
            <Text style={s.subtitle}>
              {!searching
                ? "Digite o nome de um lugar para pesquisar."
                : places.error
                  ? "Não foi possível pesquisar os lugares."
                  : "Nenhum lugar encontrado. Tente outro nome."}
            </Text>
          )
        }
        renderItem={({ item }) => (
          <View style={s.card}>
            <Text style={s.caption}>{item.categoria.nome}</Text>
            <Text style={[s.title, { fontSize: 22 }]}>{item.nome}</Text>
            <Button
              title="Registrar um rolê aqui"
              secondary
              onPress={() =>
                navigation.navigate("Compose", {
                  placeId: item.id,
                  placeName: item.nome,
                })
              }
            />
          </View>
        )}
      />
    </View>
  );
}
