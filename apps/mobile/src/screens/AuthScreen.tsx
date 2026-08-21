import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import * as WebBrowser from "expo-web-browser";
import { useOAuth, useSignIn, useSignUp } from "@clerk/clerk-expo";
import { FONT } from "../theme";

// Required once at module scope so the OAuth browser session can hand control
// back to the app after Google/Apple sign-in completes (Clerk Expo quickstart).
WebBrowser.maybeCompleteAuthSession();

type Mode = "sign-in" | "sign-up" | "verify";

/** Standard email/password auth plus Google + Apple OAuth, via Clerk. */
export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn, setActive: setActiveSignIn, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setActiveSignUp, isLoaded: signUpLoaded } = useSignUp();
  const { startOAuthFlow: startGoogleFlow } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startAppleFlow } = useOAuth({ strategy: "oauth_apple" });

  const withBusy = useCallback(async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
    } catch (e: any) {
      setError(e?.errors?.[0]?.message ?? e?.message ?? "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }, []);

  const doSignIn = () =>
    withBusy(async () => {
      if (!signInLoaded) return;
      const result = await signIn.create({ identifier: email, password });
      if (result.status === "complete") await setActiveSignIn({ session: result.createdSessionId });
      else setError("Additional verification required — check your email.");
    });

  const doSignUp = () =>
    withBusy(async () => {
      if (!signUpLoaded) return;
      await signUp.create({ emailAddress: email, password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setMode("verify");
    });

  const doVerify = () =>
    withBusy(async () => {
      if (!signUpLoaded) return;
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") await setActiveSignUp({ session: result.createdSessionId });
      else setError("Invalid code — try again.");
    });

  const doOAuth = (flow: typeof startGoogleFlow) =>
    withBusy(async () => {
      const { createdSessionId, setActive } = await flow();
      if (createdSessionId && setActive) await setActive({ session: createdSessionId });
    });

  return (
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <View style={s.logo}>
        <Text style={s.logoText}>C</Text>
      </View>
      <Text style={s.title}>Consense</Text>
      <Text style={s.subtitle}>Big decisions deserve more than one opinion.</Text>

      {mode !== "verify" ? (
        <>
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="Email"
              placeholderTextColor="#475569"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <View style={s.divider} />
            <TextInput
              style={s.input}
              placeholder="Password"
              placeholderTextColor="#475569"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />
          </View>

          <TouchableOpacity
            style={[s.btn, busy && s.btnDisabled]}
            disabled={busy}
            onPress={mode === "sign-in" ? doSignIn : doSignUp}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={s.btnText}>{mode === "sign-in" ? "Sign in" : "Create account"}</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
            <Text style={s.switchText}>
              {mode === "sign-in" ? "New here? Create an account" : "Already have an account? Sign in"}
            </Text>
          </TouchableOpacity>

          <View style={s.orRow}>
            <View style={s.orLine} />
            <Text style={s.orText}>or</Text>
            <View style={s.orLine} />
          </View>

          <TouchableOpacity style={s.oauthBtn} onPress={() => doOAuth(startGoogleFlow)}>
            <Text style={s.oauthText}>Continue with Google</Text>
          </TouchableOpacity>
          {Platform.OS === "ios" && (
            <TouchableOpacity style={s.oauthBtnDark} onPress={() => doOAuth(startAppleFlow)}>
              <Text style={s.oauthTextLight}>Continue with Apple</Text>
            </TouchableOpacity>
          )}
        </>
      ) : (
        <>
          <Text style={s.helper}>Enter the code we emailed to {email}</Text>
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="Verification code"
              placeholderTextColor="#475569"
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
            />
          </View>
          <TouchableOpacity style={[s.btn, busy && s.btnDisabled]} disabled={busy} onPress={doVerify}>
            {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Verify</Text>}
          </TouchableOpacity>
        </>
      )}

      {error && <Text style={s.error}>{error}</Text>}

      {mode !== "verify" && (
        <Text style={s.legal}>
          By continuing, you agree to Consense&apos;s{" "}
          <Text
            style={s.legalLink}
            onPress={() => Linking.openURL("https://www.consense.pro/terms")}
          >
            Terms
          </Text>{" "}
          and{" "}
          <Text
            style={s.legalLink}
            onPress={() => Linking.openURL("https://www.consense.pro/privacy")}
          >
            Privacy Policy
          </Text>
          .
        </Text>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: "#0b0d12", padding: 24, paddingTop: 96, alignItems: "stretch" },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: "#6d5efc",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 14,
  },
  logoText: { color: "#fff", fontFamily: FONT.black, fontSize: 20 },
  title: { color: "#e7e9ee", fontSize: 22, fontFamily: FONT.bold, textAlign: "center" },
  subtitle: { color: "#64748b", fontSize: 13, textAlign: "center", marginTop: 4, marginBottom: 28 },
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 14,
    marginBottom: 16,
  },
  input: { color: "#e7e9ee", fontSize: 16, paddingHorizontal: 16, paddingVertical: 14 },
  divider: { height: 1, backgroundColor: "#1e222c" },
  btn: { backgroundColor: "#6d5efc", borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: "#fff", fontFamily: FONT.bold, fontSize: 15 },
  switchText: { color: "#8b7dff", fontSize: 13, textAlign: "center", marginTop: 14 },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 24 },
  orLine: { flex: 1, height: 1, backgroundColor: "#1e222c" },
  orText: { color: "#475569", fontSize: 12 },
  oauthBtn: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginBottom: 10,
  },
  oauthText: { color: "#111827", fontFamily: FONT.bold, fontSize: 14 },
  oauthBtnDark: {
    backgroundColor: "#000",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#333",
  },
  oauthTextLight: { color: "#fff", fontFamily: FONT.bold, fontSize: 14 },
  helper: { color: "#94a3b8", fontSize: 13, textAlign: "center", marginBottom: 16 },
  error: { color: "#fca5a5", fontSize: 13, textAlign: "center", marginTop: 16 },
  legal: { color: "#475569", fontSize: 11, textAlign: "center", marginTop: 24, lineHeight: 16 },
  legalLink: { color: "#64748b", textDecorationLine: "underline" },
});
