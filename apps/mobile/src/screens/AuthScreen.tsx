import { useCallback, useMemo, useState } from "react";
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
import * as AppleAuthentication from "expo-apple-authentication";
import { useSSO, useSignIn, useSignUp } from "@clerk/expo";
import { useSignInWithApple } from "@clerk/expo/apple";
import { FONT, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";
import { Logo } from "../components/Logo";

// Required once at module scope so the OAuth browser session can hand control
// back to the app after Google/Apple sign-in completes (Clerk Expo quickstart).
WebBrowser.maybeCompleteAuthSession();

type Mode = "sign-in" | "sign-up" | "verify";

/** Standard email/password auth plus Google + Apple OAuth, via Clerk. */
export default function AuthScreen() {
  const { mode: themeMode, colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const [mode, setMode] = useState<Mode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { signIn } = useSignIn();
  const { signUp } = useSignUp();
  const { startSSOFlow } = useSSO();
  const { startAppleAuthenticationFlow } = useSignInWithApple();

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
      const { error } = await signIn.password({ emailAddress: email, password });
      if (error) {
        setError(error.longMessage ?? error.message);
      } else if (signIn.status === "complete") {
        await signIn.finalize();
      } else {
        setError("Additional verification required: check your email.");
      }
    });

  const doSignUp = () =>
    withBusy(async () => {
      const { error } = await signUp.password({ emailAddress: email, password });
      if (error) {
        setError(error.longMessage ?? error.message);
        return;
      }
      await signUp.verifications.sendEmailCode();
      setMode("verify");
    });

  const doVerify = () =>
    withBusy(async () => {
      const { error } = await signUp.verifications.verifyEmailCode({ code });
      if (error) {
        setError(error.longMessage ?? error.message);
      } else if (signUp.status === "complete") {
        await signUp.finalize();
      } else {
        setError("Invalid code. Try again.");
      }
    });

  const doOAuth = (strategy: "oauth_google" | "oauth_apple") =>
    withBusy(async () => {
      const { createdSessionId, setActive } = await startSSOFlow({ strategy });
      if (createdSessionId && setActive) await setActive({ session: createdSessionId });
    });

  // Apple's native sheet first (no browser hop, works the same on iPad); if
  // Clerk's native Apple config rejects it, fall back to the web OAuth flow.
  const doApple = () =>
    withBusy(async () => {
      try {
        const { createdSessionId, setActive } = await startAppleAuthenticationFlow();
        if (createdSessionId && setActive) await setActive({ session: createdSessionId });
      } catch (e: any) {
        if (e?.code === "ERR_REQUEST_CANCELED") return;
        const { createdSessionId, setActive } = await startSSOFlow({ strategy: "oauth_apple" });
        if (createdSessionId && setActive) await setActive({ session: createdSessionId });
      }
    });

  return (
    <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
      <View style={s.titleRow}>
        <Logo size={26} />
        <Text style={s.title}>Consense</Text>
      </View>
      <Text style={s.subtitle}>Big decisions deserve more than one opinion.</Text>

      {mode !== "verify" ? (
        <>
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="Email"
              placeholderTextColor={c.textTertiary}
              keyboardAppearance={themeMode}
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <View style={s.divider} />
            <TextInput
              style={s.input}
              placeholder="Password"
              placeholderTextColor={c.textTertiary}
              keyboardAppearance={themeMode}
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
              <ActivityIndicator color={c.textOnBrand} />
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

          <TouchableOpacity style={s.oauthBtn} onPress={() => doOAuth("oauth_google")}>
            <Text style={s.oauthText}>Continue with Google</Text>
          </TouchableOpacity>
          {Platform.OS === "ios" && (
            <AppleAuthentication.AppleAuthenticationButton
              buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
              buttonStyle={
                themeMode === "dark"
                  ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                  : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
              }
              cornerRadius={12}
              style={s.appleBtn}
              onPress={doApple}
            />
          )}
        </>
      ) : (
        <>
          <TouchableOpacity
            style={s.backBtn}
            onPress={() => {
              setCode("");
              setError(null);
              setMode("sign-up");
            }}
            accessibilityRole="button"
            accessibilityLabel="Back"
          >
            <Text style={s.backText}>‹ Back</Text>
          </TouchableOpacity>
          <Text style={s.helper}>Enter the code we emailed to {email}</Text>
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="Verification code"
              placeholderTextColor={c.textTertiary}
              keyboardAppearance={themeMode}
              keyboardType="number-pad"
              value={code}
              onChangeText={setCode}
            />
          </View>
          <TouchableOpacity style={[s.btn, busy && s.btnDisabled]} disabled={busy} onPress={doVerify}>
            {busy ? <ActivityIndicator color={c.textOnBrand} /> : <Text style={s.btnText}>Verify</Text>}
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

function makeStyles(c: Colors) {
  return StyleSheet.create({
  scroll: { flexGrow: 1, backgroundColor: c.bg, padding: 24, paddingTop: 96, alignItems: "stretch" },
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  title: { color: c.textPrimary, fontSize: 23, fontFamily: FONT.black, textAlign: "center" },
  subtitle: { color: c.textSecondary, fontSize: 13, textAlign: "center", marginTop: 4, marginBottom: 28 },
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: 14,
    marginBottom: 16,
    shadowColor: c.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 2,
  },
  input: { color: c.textPrimary, fontSize: 16, paddingHorizontal: 16, paddingVertical: 14 },
  divider: { height: 1, backgroundColor: c.border },
  btn: { backgroundColor: c.brand, borderRadius: 12, paddingVertical: 14, alignItems: "center" },
  btnDisabled: { opacity: 0.5 },
  btnText: { color: c.textOnBrand, fontFamily: FONT.bold, fontSize: 15 },
  switchText: { color: c.brandText, fontSize: 13, textAlign: "center", marginTop: 14, fontFamily: FONT.bold },
  orRow: { flexDirection: "row", alignItems: "center", gap: 10, marginVertical: 24 },
  orLine: { flex: 1, height: 1, backgroundColor: c.border },
  orText: { color: c.textTertiary, fontSize: 12 },
  oauthBtn: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.borderStrong,
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginBottom: 10,
  },
  oauthText: { color: c.textPrimary, fontFamily: FONT.bold, fontSize: 14 },
  appleBtn: { height: 48, width: "100%" },
  backBtn: { alignSelf: "flex-start", paddingVertical: 8, paddingRight: 12, marginBottom: 8 },
  backText: { color: c.brandText, fontSize: 15, fontFamily: FONT.bold },
  helper: { color: c.textSecondary, fontSize: 13, textAlign: "center", marginBottom: 16 },
  error: { color: c.danger, fontSize: 13, textAlign: "center", marginTop: 16 },
  legal: { color: c.textTertiary, fontSize: 11, textAlign: "center", marginTop: 24, lineHeight: 16 },
  legalLink: { color: c.textSecondary, textDecorationLine: "underline" },
  });
}
