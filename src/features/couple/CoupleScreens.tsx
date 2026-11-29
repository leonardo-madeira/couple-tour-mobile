import { useEffect, useRef, useState } from "react";

import { FlatList, Image, Text, View } from "react-native";

import { useNavigation } from "@react-navigation/native";

import type {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from "@react-navigation/native-stack";

import { errorMessage } from "../../api/client";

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
