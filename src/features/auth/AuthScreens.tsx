import { useRef, useState } from "react";

import { Text, View } from "react-native";

import type { NativeStackScreenProps } from "@react-navigation/native-stack";

import { authService } from "../../api/services";

import { ApiError, errorMessage } from "../../api/client";

import {
  Brand,
  Button,
  Chip,
  Field,
  Loading,
  Notice,
  Page,
} from "../../components/ui";

import { useSession } from "../../context/SessionContext";

import { useRemote } from "../../hooks/useRemote";

import type { RootStack } from "../../navigation/types";

import { styles as s } from "../../theme";

import { birthDate } from "../post/model";

export function LoginScreen({
  navigation,
}: NativeStackScreenProps<RootStack, "Login">) {
  const { signIn } = useSession();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  async function submit() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      if (!email.trim() || !password)
        throw new ApiError("Informe seu e-mail e sua senha.");
      const result = await authService.login(email.trim(), password);
      await signIn(result.token);
      setPassword("");
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return (
    <Page>
      <Brand />
      <View style={{ height: 18 }} />
      <Text style={s.title}>Cada rolê tem{"\n"}dois olhares.</Text>
      <Text style={s.subtitle}>
        Entrem, descubram e guardem as memórias de vocês.
      </Text>
      <Field
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        autoComplete="email"
        editable={!busy}
      />
      <Field
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry={!visible}
        autoCapitalize="none"
        autoComplete="current-password"
        editable={!busy}
        returnKeyType="go"
        onSubmitEditing={submit}
      />
      <Chip
        title={visible ? "Ocultar senha" : "Mostrar senha"}
        selected={visible}
        onPress={() => setVisible((value) => !value)}
      />
      <Notice message={error} error />
      <Button title="Entrar na minha conta" onPress={submit} busy={busy} />
      <Text style={[s.subtitle, { textAlign: "center" }]}>
        A história de vocês começa por aqui.
      </Text>
      <Button
        title="Criar minha conta"
        secondary
        disabled={busy}
        onPress={() => navigation.navigate("Register")}
      />
    </Page>
  );
}
