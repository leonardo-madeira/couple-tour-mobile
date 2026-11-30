import { useEffect, useRef, useState } from "react";
import { FlatList, Image, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";
import { ApiError, errorMessage } from "../../api/client";
import type { LocalPhoto } from "../../api/types";
import {
  Avatar,
  Button,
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
import { PostCard } from "../feed/PostCard";
import { postKey, scoreText } from "../feed/model";
import { birthDate } from "../post/model";
import { appendPhoto, choosePhotos } from "../post/photos";
function useAction() {
  const { session, isCurrent, refresh } = useSession();
  const token = session?.token ?? "";
  const lock = useRef(false);
  const mounted = useRef(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function run(
    action: () => Promise<unknown>,
    message: string,
    after?: () => void,
  ) {
    if (lock.current || !isCurrent(token)) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await action();
      if (mounted.current && isCurrent(token)) {
        refresh();
        setSuccess(message);
        after?.();
      }
    } catch (failure) {
      if (mounted.current && isCurrent(token)) setError(errorMessage(failure));
    } finally {
      lock.current = false;
      if (mounted.current && isCurrent(token)) setBusy(false);
    }
  }
  return { busy, error, success, run };
}
export function LinkScreen() {
  const api = useApi();
  const status = useRemote((signal) => api.link(signal));
  const [code, setCode] = useState("");
  const [confirm, setConfirm] = useState(false);
  const action = useAction();
  return (
    <Page>
      <Text style={s.title}>Juntem os olhares.</Text>
      <Text style={s.subtitle}>
        Cada pessoa cria sua conta. Depois, uma delas informa o código do par
        para conectar os perfis.
      </Text>
      {status.loading && !status.data && <Loading />}
      <Notice message={status.error} error onRetry={status.reload} />
      <Notice message={action.error} error />
      <Notice message={action.success} />
      {status.data && (
        <>
          <View style={s.card}>
            <Text style={s.label}>Seu código de vínculo</Text>
            <Text
              selectable
              style={[
                s.title,
                { letterSpacing: 5, textAlign: "center", color: colors.coral },
              ]}
            >
              {status.data.uniqueToken}
            </Text>
            <Text style={s.caption}>
              Compartilhe apenas com quem vai formar o casal com você.
            </Text>
          </View>
          {status.data.vinculado ? (
            <>
              <Text style={s.text}>
                Você está conectade a {status.data.parceiro?.nome ?? "seu par"}.
              </Text>
              <Button
                title="Desfazer relacionamento"
                danger
                disabled={action.busy}
                onPress={() => setConfirm(true)}
              />
            </>
          ) : (
            <>
              <Field
                label="Código do seu par"
                value={code}
                onChangeText={setCode}
                autoCapitalize="none"
                editable={!action.busy}
              />
              <Button
                title="Conectar nossos perfis"
                disabled={!code.trim()}
                busy={action.busy}
                onPress={() =>
                  action.run(
                    () => api.connect(code.trim()),
                    "Perfis conectados! Vocês já podem registrar seus rolês.",
                    () => {
                      setCode("");
                      status.reload();
                    },
                  )
                }
              />
            </>
          )}
        </>
      )}
      <Confirm
        visible={confirm}
        title="Desfazer relacionamento?"
        message="Os registros conjuntos deixarão de aparecer. As contas individuais serão preservadas."
        busy={action.busy}
        error={action.error}
        onCancel={() => setConfirm(false)}
        onConfirm={() =>
          action.run(
            () => api.disconnect(),
            "Relacionamento desfeito.",
            () => {
              setConfirm(false);
              status.reload();
            },
          )
        }
      />
    </Page>
  );
}
export function CoupleScreen({ publicId }: { publicId?: string }) {
  const api = useApi();
  const { session } = useSession();
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const link = useRemote((signal) => api.link(signal), !publicId);
  const profile = useRemote(
    (signal) => api.couple(publicId, signal),
    !!publicId || link.data?.vinculado === true,
  );
  const action = useAction();
  const data = profile.data;
  const own = data?.podeEditarA || data?.podeEditarB;
  const posts = data?.feedCasal ?? [];
  const average = posts.length
    ? posts.reduce((sum, post) => sum + Number(post.notaMediaCasal ?? 0), 0) /
      posts.length
    : null;
  if (!publicId && link.data && !link.data.vinculado)
    return (
      <Page>
        <Text style={s.title}>O espaço de vocês.</Text>
        <Text style={s.subtitle}>
          Conecte seu perfil ao do seu par para começar a guardar memórias
          juntos.
        </Text>
        <Button
          title="Conectar meu par"
          onPress={() => navigation.navigate("Link")}
        />
      </Page>
    );
  return (
    <View style={s.screen}>
      <FlatList
        data={posts}
        keyExtractor={postKey}
        contentContainerStyle={s.content}
        refreshing={profile.loading || link.loading}
        onRefresh={() => {
          link.reload();
          profile.reload();
        }}
        initialNumToRender={2}
        ListHeaderComponent={
          <View style={{ gap: 18, marginBottom: 20 }}>
            <Notice
              message={link.error ?? profile.error}
              error
              onRetry={() => {
                link.reload();
                profile.reload();
              }}
            />
            {!data && (profile.loading || link.loading) && <Loading />}
            {data && (
              <>
                <View
                  style={{ alignItems: "center", gap: 16, paddingVertical: 18 }}
                >
                  <View style={s.row}>
                    <Avatar name={data.nomeA} uri={data.fotoAUrl} size={90} />
                    <Text style={[s.title, { color: colors.coral }]}>&</Text>
                    <Avatar
                      name={data.nomeB}
                      uri={data.fotoBUrl}
                      size={90}
                      color={colors.orange}
                    />
                  </View>
                  <Text style={[s.title, { textAlign: "center" }]}>
                    {data.nomeA} & {data.nomeB}
                  </Text>
                  <Text style={s.subtitle}>
                    {data.contagemSeguidores}{" "}
                    {data.contagemSeguidores === 1 ? "seguidor" : "seguidores"}
                  </Text>
                </View>
                <View
                  style={[s.card, s.row, { justifyContent: "space-around" }]}
                >
                  {[
                    { title: "Rolês", value: String(posts.length) },
                    {
                      title: "Lugares",
                      value: String(
                        new Set(posts.map((post) => post.lugarId)).size,
                      ),
                    },
                    { title: "Nota média", value: scoreText(average) },
                  ].map((item) => (
                    <View
                      key={item.title}
                      style={{ alignItems: "center", gap: 6 }}
                    >
                      <Text style={s.title}>{item.value}</Text>
                      <Text style={s.caption}>{item.title}</Text>
                    </View>
                  ))}
                </View>
                {own ? (
                  <Button
                    title="Escrever sobre meu par"
                    secondary
                    onPress={() => navigation.navigate("Answers")}
                  />
                ) : (
                  <Button
                    title={data.seguindo ? "Deixar de seguir" : "Seguir casal"}
                    busy={action.busy}
                    onPress={() =>
                      publicId &&
                      action.run(
                        () => api.follow(publicId, !data.seguindo),
                        data.seguindo
                          ? "Você deixou de seguir este casal."
                          : "Agora você acompanha este casal.",
                        profile.reload,
                      )
                    }
                  />
                )}
                <Notice message={action.error} error />
                <Notice message={action.success} />
                {[
                  {
                    name: data.nomeA,
                    labels: [
                      data.label1ParaB,
                      data.label2ParaB,
                      data.label3ParaB,
                    ],
                    answers: [
                      data.respostaA1,
                      data.respostaA2,
                      data.respostaA3,
                    ],
                    color: colors.coral,
                  },
                  {
                    name: data.nomeB,
                    labels: [
                      data.label1ParaA,
                      data.label2ParaA,
                      data.label3ParaA,
                    ],
                    answers: [
                      data.respostaB1,
                      data.respostaB2,
                      data.respostaB3,
                    ],
                    color: colors.orange,
                  },
                ].map((member, side) => (
                  <View
                    key={side}
                    style={[
                      s.card,
                      { borderTopColor: member.color, borderTopWidth: 3 },
                    ]}
                  >
                    <Text style={[s.label, { color: member.color }]}>
                      {member.name} conta…
                    </Text>
                    {member.labels.map((label, index) => (
                      <View key={index} style={{ gap: 6 }}>
                        <Text style={s.caption}>{label}</Text>
                        <Text style={s.text}>
                          {member.answers[index] ||
                            "Essa parte da história ainda vai ser escrita."}
                        </Text>
                      </View>
                    ))}
                  </View>
                ))}
                <Text style={s.title}>Nossos rolês</Text>
              </>
            )}
          </View>
        }
        ListEmptyComponent={
          !profile.loading && data ? (
            <Text style={s.subtitle}>
              As primeiras memórias de vocês vão aparecer aqui.
            </Text>
          ) : undefined
        }
        renderItem={({ item }) => (
          <PostCard
            post={item}
            userId={session?.user.publicId ?? ""}
            onOpenCouple={() => {}}
            onReview={(edit) =>
              navigation.navigate("Compose", {
                placeId: item.lugarId,
                placeName: item.lugarNome,
                edit,
              })
            }
          />
        )}
      />
    </View>
  );
}
export function CoupleProfileScreen({
  route,
}: NativeStackScreenProps<RootStack, "CoupleProfile">) {
  return (
    <CoupleScreen
      key={route.params.publicId}
      publicId={route.params.publicId}
    />
  );
}
export function AnswersScreen() {
  const api = useApi();
  const answers = useRemote((signal) => api.answers(signal));
  const [values, setValues] = useState(["", "", ""]);
  const initialized = useRef(false);
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [picking, setPicking] = useState(false);
  const action = useAction();
  useEffect(() => {
    if (answers.data && !initialized.current) {
      initialized.current = true;
      setValues([
        answers.data.resposta1 ?? "",
        answers.data.resposta2 ?? "",
        answers.data.resposta3 ?? "",
      ]);
    }
  }, [answers.data]);
  async function save() {
    const body = new FormData();
    values.forEach((value, index) =>
      body.append(`resposta${index + 1}`, value.trim()),
    );
    if (photo) await appendPhoto(body, "fotoPerfil", photo);
    return api.saveAnswers(body);
  }
  return (
    <Page>
      <Text style={s.title}>Seu par, pelo seu olhar.</Text>
      <Text style={s.subtitle}>
        Pequenas respostas que contam a história de vocês. Todos os campos são
        opcionais.
      </Text>
      {answers.loading && !initialized.current && <Loading />}
      <Notice message={answers.error} error onRetry={answers.reload} />
      {answers.data && (
        <>
          {[answers.data.label1, answers.data.label2, answers.data.label3].map(
            (label, index) => (
              <Field
                key={index}
                label={label}
                value={values[index] ?? ""}
                onChangeText={(text) =>
                  setValues((current) =>
                    current.map((value, position) =>
                      index === position ? text : value,
                    ),
                  )
                }
                multiline
                editable={!action.busy}
              />
            ),
          )}
          {photo && (
            <Image
              source={{ uri: photo.uri }}
              style={{
                width: 120,
                height: 120,
                borderRadius: 60,
                alignSelf: "center",
              }}
            />
          )}
          <Button
            title={
              photo ? "Trocar foto escolhida" : "Escolher minha foto de perfil"
            }
            secondary
            busy={picking}
            disabled={action.busy}
            onPress={() => {
              setPicking(true);
              void action
                .run(async () => {
                  const images = await choosePhotos(1);
                  setPhoto(images[0] ?? null);
                }, "Seleção de foto concluída. Salve para atualizar o perfil.")
                .finally(() => setPicking(false));
            }}
          />
          <Notice message={action.error} error />
          <Notice message={action.success} />
          <Button
            title="Salvar meu lado"
            busy={action.busy}
            disabled={picking}
            onPress={() =>
              action.run(save, "Seu lado do perfil foi atualizado!")
            }
          />
        </>
      )}
    </Page>
  );
}
export function AccountScreen() {
  const api = useApi();
  const { session, signOut, updateUser } = useSession();
  const navigation = useNavigation<NativeStackNavigationProp<RootStack>>();
  const link = useRemote((signal) => api.link(signal));
  const profileAction = useAction();
  const disconnectAction = useAction();
  const [confirm, setConfirm] = useState(false);
  const [confirmDisconnect, setConfirmDisconnect] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [birthday, setBirthday] = useState("");
  const busy = profileAction.busy || disconnectAction.busy;

  function editProfile() {
    setName(session?.user.nome ?? "");
    setEmail(session?.user.email ?? "");
    setBirthday(
      session?.user.dataNascimento.split("-").reverse().join("/") ?? "",
    );
    setEditing(true);
  }
  async function saveProfile() {
    const date = birthDate(birthday.trim());
    if (!name.trim()) throw new ApiError("Informe seu nome.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      throw new ApiError("Informe um e-mail válido.");
    if (!date)
      throw new ApiError(
        "Informe um nascimento válido em DD/MM/AAAA, sem data futura.",
      );
    const token = session?.token ?? "";
    const user = await api.updateMe({
      nome: name.trim(),
      email: email.trim(),
      dataNascimento: date,
    });
    updateUser(token, user);
  }
  return (
    <Page>
      <Text style={s.title}>Seu cantinho.</Text>
      <View style={s.card}>
        <Avatar name={session?.user.nome ?? ""} size={70} />
        <Text style={s.title}>{session?.user.nome}</Text>
        <Text style={s.text}>{session?.user.email}</Text>
        <Text style={s.caption}>
          Nascimento:{" "}
          {session?.user.dataNascimento.split("-").reverse().join("/")}
        </Text>
      </View>
      {editing ? (
        <View style={s.card}>
          <Text style={[s.title, { fontSize: 23 }]}>
            Editar minhas informações
          </Text>
          <Field
            label="Nome"
            value={name}
            onChangeText={setName}
            maxLength={255}
            editable={!busy}
            autoComplete="name"
          />
          <Field
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            maxLength={255}
            editable={!busy}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
          />
          <Field
            label="Nascimento (DD/MM/AAAA)"
            value={birthday}
            onChangeText={setBirthday}
            maxLength={10}
            editable={!busy}
            placeholder="DD/MM/AAAA"
            keyboardType="numbers-and-punctuation"
          />
          <Notice message={profileAction.error} error />
          <Button
            title="Salvar alterações"
            busy={profileAction.busy}
            disabled={disconnectAction.busy}
            onPress={() =>
              profileAction.run(
                saveProfile,
                "Suas informações foram atualizadas!",
                () => setEditing(false),
              )
            }
          />
          <Button
            title="Cancelar edição"
            secondary
            disabled={busy}
            onPress={() => setEditing(false)}
          />
        </View>
      ) : (
        <>
          <Notice message={profileAction.success} />
          <Button
            title="Editar minhas informações"
            secondary
            disabled={busy}
            onPress={editProfile}
          />
        </>
      )}
      <Notice message={link.error} error onRetry={link.reload} />
      <Notice message={disconnectAction.success} />
      {link.loading && !link.data && <Loading />}
      {link.data?.vinculado ? (
        <View style={s.card}>
          <Text style={s.text}>
            Seu par: {link.data.parceiro?.nome ?? "Par vinculado"}
          </Text>
          <Button
            title="Desvincular do meu par"
            danger
            disabled={busy || link.loading}
            onPress={() => setConfirmDisconnect(true)}
          />
        </View>
      ) : link.data ? (
        <Button
          title="Conectar meu par"
          secondary
          disabled={busy}
          onPress={() => navigation.navigate("Link")}
        />
      ) : null}
      <Button
        title="Sair da minha conta"
        secondary
        disabled={busy}
        onPress={() => setConfirm(true)}
      />
      {confirm && (
        <View style={s.card}>
          <Text style={s.text}>Deseja sair da sua conta?</Text>
          <Button
            title="Continuar no app"
            secondary
            onPress={() => setConfirm(false)}
          />
          <Button title="Confirmar saída" onPress={signOut} />
        </View>
      )}
      <Confirm
        visible={confirmDisconnect}
        title="Desvincular do seu par?"
        message="Os registros conjuntos deixarão de aparecer. As contas individuais serão preservadas."
        confirmLabel="Confirmar desvínculo"
        busy={disconnectAction.busy}
        error={disconnectAction.error}
        onCancel={() => setConfirmDisconnect(false)}
        onConfirm={() =>
          disconnectAction.run(
            () => api.disconnect(),
            "Você se desvinculou do seu par.",
            () => {
              setConfirmDisconnect(false);
              link.reload();
            },
          )
        }
      />
    </Page>
  );
}
