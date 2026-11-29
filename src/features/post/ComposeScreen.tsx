import { useEffect, useRef, useState } from "react";
import { Image, Switch, Text, View } from "react-native";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import { ApiError, errorMessage } from "../../api/client";
import type { LocalPhoto, SavedPhoto } from "../../api/types";
import {
  Button,
  Chip,
  Confirm,
  Field,
  Loading,
  Notice,
  Page,
} from "../../components/ui";
import { useApi, useSession } from "../../context/SessionContext";
import { useRemote } from "../../hooks/useRemote";
import type { RootStack } from "../../navigation/types";
import { colors, styles as s } from "../../theme";
import { parseScore } from "./model";
import { reviewQuestions } from "../feed/model";
import { appendPhoto, choosePhotos } from "./photos";
export function ComposeScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootStack, "Compose">) {
  const api = useApi();
  const { session, isCurrent, refresh } = useSession();
  const token = session?.token ?? "";
  const editing = route.params?.edit === true;
  const targetId = route.params?.placeId;
  const places = useRemote((signal) => api.places("", signal));
  const link = useRemote((signal) => api.link(signal));
  const original = useRemote(
    (signal) => api.review(targetId!, signal),
    editing && targetId !== undefined,
  );
  const initialized = useRef(false);
  const lock = useRef(false);
  const mounted = useRef(true);
  const [placeId, setPlaceId] = useState<number | undefined>(targetId);
  const [query, setQuery] = useState("");
  const [scores, setScores] = useState(["", "", "", ""]);
  const [description, setDescription] = useState("");
  const [visibility, setVisibility] = useState(true);
  const [saved, setSaved] = useState<SavedPhoto[]>([]);
  const [removed, setRemoved] = useState<number[]>([]);
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (original.data && !initialized.current) {
      initialized.current = true;
      const review = original.data;
      setScores(
        [review.nota1, review.nota2, review.nota3, review.nota4].map((value) =>
          value == null ? "" : String(value),
        ),
      );
      setDescription(review.descricao ?? "");
      setVisibility(review.postVisibility);
      setSaved(review.fotosExistentes ?? []);
    }
  }, [original.data]);
  const active = () => mounted.current && isCurrent(token);
  const selected = places.data?.find((place) => place.id === placeId);
  async function addPhotos() {
    if (picking || lock.current) return;
    setPicking(true);
    setError(null);
    try {
      const result = await choosePhotos(8 - photos.length - saved.length);
      if (active()) setPhotos((current) => [...current, ...result]);
    } catch (failure) {
      if (active()) setError(errorMessage(failure));
    } finally {
      if (active()) setPicking(false);
    }
  }
  async function save() {
    if (lock.current || !active()) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const values = scores.map(parseScore);
      if (!placeId || values.some((value) => value === null))
        throw new ApiError(
          "Escolha um lugar e informe as quatro notas de 0 a 10. Zero também é uma nota.",
        );
      if (!description.trim())
        throw new ApiError("Escreva um relato sobre a experiência de vocês.");
      const body = new FormData();
      body.append("lugarId", String(placeId));
      values.forEach((value, index) =>
        body.append(`nota${index + 1}`, String(value)),
      );
      body.append("descricao", description.trim());
      body.append("postVisibility", String(visibility));
      removed.forEach((id) => body.append("fotosRemovidas", String(id)));
      for (const photo of photos) await appendPhoto(body, "fotos", photo);
      if (!active()) return;
      await api.saveReview(body, editing ? placeId : undefined);
      if (active()) {
        refresh();
        setSuccess(
          editing
            ? "Sua avaliação foi atualizada!"
            : "Seu olhar foi guardado com sucesso!",
        );
        setPhotos([]);
        setRemoved([]);
      }
    } catch (failure) {
      if (active()) setError(errorMessage(failure));
    } finally {
      lock.current = false;
      if (active()) setBusy(false);
    }
  }
  async function remove() {
    if (lock.current || !placeId || !active()) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await api.deleteReview(placeId);
      if (active()) {
        refresh();
        setConfirmDelete(false);
        setSuccess(
          "Sua avaliação foi excluída. A avaliação do seu par, se existir, foi preservada.",
        );
      }
    } catch (failure) {
      if (active()) setError(errorMessage(failure));
    } finally {
      lock.current = false;
      if (active()) setBusy(false);
    }
  }
  if (success)
    return (
      <Page>
        <Text style={s.title}>Memória de vocês</Text>
        <Notice message={success} />
        <Button
          title="Voltar aos rolês"
          onPress={() => navigation.popTo("Main", { screen: "Feed" })}
        />
      </Page>
    );
  if (link.data && !link.data.vinculado)
    return (
      <Page>
        <Text style={s.title}>Um rolê, dois olhares.</Text>
        <Text style={s.subtitle}>
          Conecte seu perfil ao do seu par para registrar avaliações.
        </Text>
        <Button
          title="Conectar meu par"
          onPress={() => navigation.navigate("Link")}
        />
      </Page>
    );
  const waiting =
    link.loading || (editing && original.loading && !initialized.current);
  return (
    <Page>
      <Text style={s.title}>
        {editing ? "Seu olhar, atualizado." : "Vamos guardar esse rolê?"}
      </Text>
      <Text style={s.subtitle}>
        Escolha o lugar, conte sua experiência e dê suas notas. As fotos são
        opcionais.
      </Text>
      <Notice message={link.error} error onRetry={link.reload} />
      <Notice message={places.error} error onRetry={places.reload} />
      {editing && (
        <Notice message={original.error} error onRetry={original.reload} />
      )}
      {waiting ? (
        <Loading />
      ) : (
        <>
          <Text style={s.label}>1. O lugar *</Text>
          {targetId !== undefined ? (
            <View style={s.card}>
              <Text style={s.title}>
                {route.params?.placeName ??
                  selected?.nome ??
                  `Lugar ${targetId}`}
              </Text>
              <Text style={s.caption}>
                A avaliação mantém o lugar original.
              </Text>
            </View>
          ) : (
            <>
              <Field
                label="Buscar lugar no catálogo"
                value={query}
                onChangeText={setQuery}
                editable={!busy}
                placeholder="Nome ou categoria"
              />
              {places.loading && <Loading />}
              <View style={s.row}>
                {places.data
                  ?.filter((place) =>
                    `${place.nome} ${place.categoria.nome}`
                      .toLocaleLowerCase("pt-BR")
                      .includes(query.toLocaleLowerCase("pt-BR")),
                  )
                  .map((place) => (
                    <Chip
                      key={place.id}
                      title={place.nome}
                      selected={placeId === place.id}
                      onPress={() => {
                        if (!busy) setPlaceId(place.id);
                      }}
                    />
                  ))}
              </View>
              {places.data?.length === 0 && (
                <Text style={s.subtitle}>Nenhum lugar cadastrado na API.</Text>
              )}
            </>
          )}
          <Text style={s.label}>2. Seu olhar *</Text>
          {reviewQuestions.map((question, index) => (
            <Field
              key={question}
              label={`${index + 1}. ${question} (0 a 10)`}
              value={scores[index] ?? ""}
              onChangeText={(value) =>
                setScores((current) =>
                  current.map((score, position) =>
                    position === index ? value : score,
                  ),
                )
              }
              keyboardType="decimal-pad"
              editable={!busy}
              placeholder="Ex.: 8,5"
            />
          ))}
          <Field
            label="3. Conte como foi *"
            value={description}
            onChangeText={setDescription}
            multiline
            editable={!busy}
            placeholder="O que tornou esse lugar especial?"
          />
          <Text style={s.label}>Fotos (opcionais, até 8)</Text>
          <View style={s.row}>
            {saved.map((photo) => (
              <View key={photo.id} style={{ width: 130, gap: 6 }}>
                <Image
                  source={{ uri: photo.url }}
                  style={{ width: 130, height: 82, borderRadius: 12 }}
                />
                <Button
                  title="Remover"
                  secondary
                  disabled={busy}
                  onPress={() => {
                    setSaved((current) =>
                      current.filter((item) => item.id !== photo.id),
                    );
                    setRemoved((current) => [...current, photo.id]);
                  }}
                />
              </View>
            ))}
            {photos.map((photo, index) => (
              <View
                key={`${photo.uri}:${index}`}
                style={{ width: 130, gap: 6 }}
              >
                <Image
                  source={{ uri: photo.uri }}
                  style={{ width: 130, height: 82, borderRadius: 12 }}
                />
                <Button
                  title="Remover"
                  secondary
                  disabled={busy}
                  onPress={() =>
                    setPhotos((current) =>
                      current.filter((_, position) => position !== index),
                    )
                  }
                />
              </View>
            ))}
          </View>
          <Button
            title="Adicionar fotos"
            secondary
            onPress={addPhotos}
            busy={picking}
            disabled={busy || saved.length + photos.length >= 8}
          />
          <View style={[s.card, s.row, { justifyContent: "space-between" }]}>
            <View style={{ flex: 1 }}>
              <Text style={s.label}>
                {visibility ? "Público" : "Só nós dois"}
              </Text>
              <Text style={s.caption}>
                {visibility
                  ? "Pode aparecer no feed de outros casais."
                  : "Fica no perfil do casal."}
              </Text>
            </View>
            <Switch
              accessibilityLabel="Publicar avaliação no feed público"
              value={visibility}
              onValueChange={setVisibility}
              disabled={busy}
              trackColor={{ true: colors.coral }}
            />
          </View>
          <Notice message={error} error />
          <Button
            title={editing ? "Salvar alterações" : "Publicar meu olhar"}
            onPress={save}
            busy={busy}
            disabled={
              picking || !!link.error || (editing && !initialized.current)
            }
          />
          {editing && (
            <Button
              title="Excluir minha avaliação"
              danger
              onPress={() => {
                setError(null);
                setConfirmDelete(true);
              }}
              disabled={busy}
            />
          )}
        </>
      )}
      <Confirm
        visible={confirmDelete}
        title="Excluir sua avaliação?"
        message="Suas notas, relato e fotos serão removidos desta avaliação. A metade do seu par será preservada, se existir."
        busy={busy}
        error={error}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={remove}
      />
    </Page>
  );
}
