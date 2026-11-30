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
import { birthDate, formatBirthDate } from "../post/model";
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
export function RegisterScreen({
  navigation,
}: NativeStackScreenProps<RootStack, "Register">) {
  const { signIn } = useSession();
  const pronouns = useRemote((signal) => authService.pronouns(signal));
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [pronoun, setPronoun] = useState<number>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lock = useRef(false);
  async function submit() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      const dataNascimento = birthDate(date);
      if (
        !name.trim() ||
        !/^\S+@\S+\.\S+$/.test(email.trim()) ||
        !dataNascimento ||
        !pronoun
      )
        throw new ApiError(
          "Preencha nome, e-mail, pronome e uma data válida em DD/MM/AAAA.",
        );
      if (password.length < 6 || password !== confirmation)
        throw new ApiError(
          "Use pelo menos seis caracteres na senha e repita a mesma senha.",
        );
      const result = await authService.register({
        nome: name.trim(),
        email: email.trim(),
        senha: password,
        pronomeId: pronoun,
        dataNascimento,
      });
      setPassword("");
      setConfirmation("");
      await signIn(result.token);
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
      <Text style={s.title}>Vamos começar?</Text>
      <Text style={s.subtitle}>
        Sua conta é individual. Depois, conecte seu perfil ao do seu par.
      </Text>
      <Field
        label="Nome completo *"
        value={name}
        onChangeText={setName}
        editable={!busy}
        autoComplete="name"
      />
      <Field
        label="E-mail *"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={!busy}
      />
      <Field
        label="Nascimento (DD/MM/AAAA) *"
        value={date}
        onChangeText={(value) => setDate(formatBirthDate(value))}
        keyboardType="number-pad"
        maxLength={10}
        placeholder="25/08/2000"
        editable={!busy}
      />
      <Text style={s.label}>Como você prefere ser chamade? *</Text>
      {pronouns.loading && <Loading />}
      <Notice message={pronouns.error} error onRetry={pronouns.reload} />
      <View style={s.row}>
        {pronouns.data?.map((item) => (
          <Chip
            key={item.id}
            title={item.textoExibicao}
            selected={pronoun === item.id}
            onPress={() => {
              if (!busy) setPronoun(item.id);
            }}
          />
        ))}
      </View>
      <Field
        label="Senha (mínimo 6 caracteres) *"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        editable={!busy}
      />
      <Field
        label="Confirmar senha *"
        value={confirmation}
        onChangeText={setConfirmation}
        secureTextEntry
        autoCapitalize="none"
        editable={!busy}
      />
      <Notice message={error} error />
      <Button title="Criar minha conta" onPress={submit} busy={busy} />
      <Button
        title="Já tenho uma conta"
        secondary
        disabled={busy}
        onPress={() => navigation.goBack()}
      />
    </Page>
  );
}
