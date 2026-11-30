import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { PropsWithChildren } from "react";
import type { TextInputProps } from "react-native";
import { colors, fonts, styles as s } from "../theme";
export function Brand() {
  return (
    <View style={u.brand}>
      <Image
        source={require("../assets/app-icon.png")}
        style={{ width: 46, height: 46 }}
      />
      <Text style={u.brandName}>CoupleTour</Text>
    </View>
  );
}
export function Page({ children }: PropsWithChildren) {
  return (
    <KeyboardAvoidingView
      style={s.screen}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={s.content}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        accessibilityLabel={label}
        {...props}
        style={[
          s.input,
          props.multiline && { minHeight: 110, textAlignVertical: "top" },
          props.style,
        ]}
      />
    </View>
  );
}
export function Button({
  title,
  onPress,
  busy = false,
  disabled = false,
  secondary = false,
  danger = false,
}: {
  title: string;
  onPress: () => void;
  busy?: boolean;
  disabled?: boolean;
  secondary?: boolean;
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={({ pressed }) => [
        u.button,
        secondary && u.secondary,
        danger && { backgroundColor: colors.danger },
        (busy || disabled) && { opacity: 0.5 },
        pressed && { opacity: 0.75 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? colors.coral : "white"} />
      ) : (
        <Text style={[u.buttonText, secondary && { color: colors.coral }]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}
export function Chip({
  title,
  selected,
  onPress,
}: {
  title: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        u.chip,
        selected && { borderColor: colors.coral, backgroundColor: colors.rose },
      ]}
    >
      <Text
        style={[
          s.caption,
          { fontFamily: fonts.medium },
          selected && { color: colors.coral },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}
export function Notice({
  message,
  error = false,
  onRetry,
}: {
  message?: string | null;
  error?: boolean;
  onRetry?: () => void;
}) {
  if (!message) return null;
  return (
    <View
      accessibilityLiveRegion="polite"
      style={[u.notice, { backgroundColor: error ? colors.rose : "#EAF5EE" }]}
    >
      <Text style={[s.text, { color: error ? colors.danger : colors.green }]}>
        {message}
      </Text>
      {onRetry && (
        <Button title="Tentar novamente" secondary onPress={onRetry} />
      )}
    </View>
  );
}
export function Loading() {
  return (
    <View style={{ padding: 36 }}>
      <ActivityIndicator
        size="large"
        color={colors.coral}
        accessibilityLabel="Carregando"
      />
    </View>
  );
}
export function Avatar({
  name,
  uri,
  size = 40,
  color = colors.coral,
}: {
  name: string;
  uri?: string | null;
  size?: number;
  color?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.rose,
        borderColor: color,
        borderWidth: 2,
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {uri && !failed ? (
        <Image
          source={{ uri }}
          style={{ width: "100%", height: "100%" }}
          onError={() => setFailed(true)}
          accessibilityLabel={name}
        />
      ) : (
        <Text style={{ fontFamily: fonts.heading, color, fontSize: size / 3 }}>
          {name.trim().charAt(0).toUpperCase() || "?"}
        </Text>
      )}
    </View>
  );
}
export function Confirm({
  visible,
  title,
  message,
  busy,
  onCancel,
  onConfirm,
  error,
  confirmLabel = "Confirmar exclusão",
}: {
  visible: boolean;
  title: string;
  message: string;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  error?: string | null;
  confirmLabel?: string;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!busy) onCancel();
      }}
    >
      <View style={u.backdrop}>
        <View
          accessibilityViewIsModal
          style={[s.card, { width: "100%", maxWidth: 440 }]}
        >
          <Text style={[s.title, { fontSize: 23 }]}>{title}</Text>
          <Text style={s.text}>{message}</Text>
          <Notice message={error} error />
          <Button
            title="Cancelar"
            secondary
            onPress={onCancel}
            disabled={busy}
          />
          <Button title={confirmLabel} danger onPress={onConfirm} busy={busy} />
        </View>
      </View>
    </Modal>
  );
}
const u = StyleSheet.create({
  brand: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    marginVertical: 12,
  },
  brandName: { fontFamily: fonts.heading, color: colors.ink, fontSize: 28 },
  button: {
    minHeight: 50,
    borderRadius: 14,
    backgroundColor: colors.coral,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  secondary: {
    backgroundColor: colors.rose,
    borderWidth: 1,
    borderColor: "#F3CCD3",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: fonts.bold,
    textAlign: "center",
  },
  chip: {
    borderRadius: 99,
    minHeight: 44,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    justifyContent: "center",
  },
  notice: { padding: 14, borderRadius: 12, gap: 10 },
  backdrop: {
    flex: 1,
    backgroundColor: "#261D2D99",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
});
