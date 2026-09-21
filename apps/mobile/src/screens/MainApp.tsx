import { useEffect, useMemo, useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  getModel,
  tierAllowsExport,
  tierAllowsMode,
  type Mode,
  type PanelAnswer,
  type Tier,
} from "@consense/core";
import { useConsense, type PanelState } from "../useConsense";
import { VerdictView } from "../components/VerdictView";
import { ImageAttach } from "../components/ImageAttach";
import { ModelAvatar } from "../components/ModelAvatar";
import { Logo } from "../components/Logo";
import { ThemeToggle } from "../components/ThemeToggle";
import { useTheme } from "../ThemeContext";
import { CARD_SHADOW, FONT, RADIUS, SPACING, type Colors } from "../theme";

const MODES: { id: Mode; label: string }[] = [
  { id: "consensus", label: "Consensus" },
  { id: "debate", label: "Debate" },
  { id: "judge", label: "Judge" },
  { id: "board", label: "Advisory Board" },
];

const MODE_LABEL: Record<Mode, string> = Object.fromEntries(
  MODES.map((m) => [m.id, m.label])
) as Record<Mode, string>;

export interface MainAppProps {
  getToken?: () => Promise<string | null>;
  onUpgradePress?: () => void;
  /** Whether the tagline/subhead shows — hidden once signed in, ChatGPT-style:
   *  a returning, authenticated user doesn't need the pitch every time. */
  signedIn?: boolean;
  tier: Tier;
  tierLabel: string | null;
  credits: number | null;
  monthlyCredits: number | null;
  /** Credits change server-side once a run settles — the parent owns the
   *  fetch (see useMe) since Account needs the same data. */
  onRunSettled?: () => void;
}

export default function MainApp({
  getToken,
  onUpgradePress,
  signedIn,
  tier,
  tierLabel,
  credits,
  monthlyCredits,
  onRunSettled,
}: MainAppProps) {
  const { mode: themeMode, colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const { state, ask, reset } = useConsense(getToken);
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("consensus");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);

  useEffect(() => {
    if (state.status === "complete" || state.status === "error") onRunSettled?.();
  }, [state.status, onRunSettled]);

  const busy = state.status === "running" || state.status === "synthesizing";
  const showResult = state.status === "complete" && state.verdict;
  const upgradeError = state.errorCode === "tier_locked" || state.errorCode === "no_credits";

  const submit = () => {
    const q = question.trim();
    if (!q || busy) return;
    ask(q, mode, undefined, imageUrls);
  };

  const followUp = (q: string) => {
    const parentRunId = state.runId;
    setQuestion(q);
    // Follow-ups can't attach new images, so carry forward whatever was on
    // the run being followed up on rather than silently dropping it.
    ask(q, mode, parentRunId, imageUrls);
  };

  return (
    <View style={s.root}>
      <StatusBar style={themeMode === "dark" ? "light" : "dark"} />
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <Logo size={22} />
          <Text style={s.brand}>Consense</Text>
          <View style={s.headerRight}>
            {credits !== null && (
              <Text style={s.creditsPill}>
                {tierLabel ? `${tierLabel} · ` : ""}
                {credits >= 100000
                  ? "∞ left"
                  : tier === "free" && monthlyCredits !== null && credits >= monthlyCredits
                    ? `${credits} free`
                    : `${credits} left`}
              </Text>
            )}
            <ThemeToggle />
          </View>
        </View>

        {state.status === "idle" && !signedIn && (
          <>
            <Text style={s.tagline}>
              Big decisions deserve{" "}
              <Text style={{ color: c.brandText }}>more than one opinion.</Text>
            </Text>
            <Text style={s.subtagline}>
              Multiple LLMs reason independently. Consense compares their
              reasoning and gives you one clear recommendation.
            </Text>
          </>
        )}

        {(state.status === "idle" || busy) && (
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="What would you like help deciding?"
              placeholderTextColor={c.textTertiary}
              keyboardAppearance={themeMode}
              multiline
              value={question}
              editable={!busy}
              onChangeText={setQuestion}
            />
            <View style={s.modeRow}>
              {MODES.filter((m) => advancedOpen || m.id === "consensus").map((m) => {
                const locked = !tierAllowsMode(tier, m.id);
                return (
                  <TouchableOpacity
                    key={m.id}
                    disabled={busy}
                    // Always selectable, same as the web dropdown — the
                    // upgrade prompt comes from the server's tier_locked
                    // error on submit, not a client-side dead end.
                    onPress={() => setMode(m.id)}
                    style={[s.modeChip, mode === m.id && s.modeChipActive]}
                  >
                    <Text style={[s.modeText, mode === m.id && s.modeTextActive]}>
                      {m.label}
                      {locked ? " · 🔒" : ""}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {!advancedOpen && (
              <TouchableOpacity onPress={() => setAdvancedOpen(true)} disabled={busy}>
                <Text style={s.advancedLink}>Need deeper analysis? Debate, Judge, Advisory Board →</Text>
              </TouchableOpacity>
            )}
            <View style={s.attachRow}>
              <ImageAttach onChange={setImageUrls} tier={tier} disabled={busy} getToken={getToken} />
            </View>
            <TouchableOpacity
              style={[s.btn, (busy || !question.trim()) && s.btnDisabled]}
              onPress={submit}
              disabled={busy || !question.trim()}
            >
              <Text style={s.btnText}>{busy ? "Asking…" : "Ask Consense"}</Text>
            </TouchableOpacity>
          </View>
        )}

        {!busy && state.status !== "idle" && (
          <View style={s.qEcho}>
            <Text style={s.qLabel}>
              QUESTION · {MODE_LABEL[mode].toUpperCase()}
              {imageUrls.length > 0 ? ` · ${imageUrls.length} IMAGE${imageUrls.length === 1 ? "" : "S"}` : ""}
            </Text>
            <Text style={s.qText}>{question}</Text>
            <TouchableOpacity
              onPress={() => {
                reset();
                setQuestion("");
                setImageUrls([]);
              }}
            >
              <Text style={s.link}>New question</Text>
            </TouchableOpacity>
          </View>
        )}

        {busy && <Panel state={state} />}
        {state.status === "error" && (
          <View style={[s.card, { borderColor: c.danger, backgroundColor: c.dangerSoft }]}>
            <Text style={{ color: c.danger }}>{state.error || "Something went wrong."}</Text>
            {upgradeError && onUpgradePress && (
              <TouchableOpacity style={[s.btn, { marginTop: 12 }]} onPress={onUpgradePress}>
                <Text style={s.btnText}>See plans</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {showResult && state.verdict && (
          <VerdictView
            verdict={state.verdict}
            answers={state.order
              .map((id) => state.answers[id])
              .filter((a): a is PanelAnswer => Boolean(a))}
            question={question}
            mode={mode}
            runId={state.runId}
            owned
            canExport={tierAllowsExport(tier)}
            onFollowUp={followUp}
            getToken={getToken}
          />
        )}

        {state.status === "idle" && !signedIn && (
          <View style={s.legalRow}>
            <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/terms")}>
              <Text style={s.legalLink}>Terms</Text>
            </TouchableOpacity>
            <Text style={s.legalDot}>·</Text>
            <TouchableOpacity onPress={() => Linking.openURL("https://www.consense.pro/privacy")}>
              <Text style={s.legalLink}>Privacy</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function Panel({ state }: { state: ReturnType<typeof useConsense>["state"] }) {
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
  const DOT: Record<PanelState, string> = {
    waiting: c.textTertiary,
    thinking: c.warning,
    done: c.success,
    failed: c.danger,
  };
  return (
    <View style={s.card}>
      <Text style={s.sectionLabel}>Convening the panel</Text>
      {state.order.map((id) => {
        const m = getModel(id);
        const st = state.panel[id] ?? "waiting";
        return (
          <View key={id} style={s.panelRow}>
            <ModelAvatar label={m?.short ?? id} color={m?.color ?? c.textTertiary} size={30} />
            <Text style={[s.modelName, { color: m?.color ?? c.textPrimary }]}>{m?.label ?? id}</Text>
            <View style={[s.stateDot, { backgroundColor: DOT[st] }]} />
            <Text style={s.panelState}>{st === "thinking" ? "reasoning…" : st}</Text>
          </View>
        );
      })}
      <Text style={[s.synth, { color: state.status === "synthesizing" ? c.brandText : c.textTertiary }]}>
        {state.status === "synthesizing" ? "Synthesizing the verdict…" : "Synthesis"}
      </Text>
    </View>
  );
}

function makeStyles(c: Colors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: c.bg },
    scroll: { padding: SPACING.lg + 2, paddingTop: 64, paddingBottom: 48 },
    header: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
    brand: { color: c.textPrimary, fontSize: 18, fontFamily: FONT.black },
    headerRight: { marginLeft: "auto", flexDirection: "row", alignItems: "center", gap: 12 },
    creditsPill: {
      color: c.brandText,
      fontSize: 12,
      fontFamily: FONT.bold,
      backgroundColor: c.brandSoft,
      borderRadius: 999,
      paddingHorizontal: 10,
      paddingVertical: 4,
      overflow: "hidden",
    },
    tagline: { color: c.textPrimary, fontSize: 27, fontFamily: FONT.black, marginBottom: 8, lineHeight: 33 },
    subtagline: { color: c.textSecondary, fontSize: 14, lineHeight: 20, marginBottom: 18 },
    card: {
      backgroundColor: c.surface,
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: RADIUS.lg,
      padding: SPACING.lg,
      marginBottom: SPACING.md,
      ...CARD_SHADOW,
    },
    input: { color: c.textPrimary, fontSize: 17, minHeight: 70, textAlignVertical: "top" },
    modeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14, marginBottom: 14 },
    modeChip: {
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.surfaceAlt,
      borderRadius: 999,
      paddingHorizontal: 13,
      paddingVertical: 8,
    },
    modeChipActive: { borderColor: c.brand, backgroundColor: c.brand },
    modeText: { color: c.textSecondary, fontSize: 12, fontFamily: FONT.bold },
    modeTextActive: { color: c.textOnBrand },
    btn: {
      backgroundColor: c.brand,
      borderRadius: RADIUS.md,
      paddingVertical: 14,
      alignItems: "center",
    },
    btnDisabled: { opacity: 0.4 },
    btnText: { color: c.textOnBrand, fontFamily: FONT.bold, fontSize: 15 },
    qEcho: { marginBottom: 12 },
    qLabel: { color: c.textTertiary, fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
    qText: { color: c.textPrimary, fontSize: 18, fontFamily: FONT.bold, marginTop: 4, marginBottom: 6 },
    link: { color: c.brandText, fontSize: 13, fontFamily: FONT.bold },
    sectionLabel: { color: c.textSecondary, fontSize: 13, fontFamily: FONT.bold, marginBottom: 10 },
    panelRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 6 },
    stateDot: { width: 8, height: 8, borderRadius: 4 },
    modelName: { fontSize: 14, fontFamily: FONT.bold, flex: 1 },
    panelState: { color: c.textTertiary, fontSize: 12 },
    synth: { marginTop: 12, fontSize: 13, borderTopWidth: 1, borderTopColor: c.border, paddingTop: 12, fontFamily: FONT.bold },
    advancedLink: { color: c.textTertiary, fontSize: 12, marginTop: 4, marginBottom: 14 },
    attachRow: { marginBottom: 14 },
    legalRow: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 28 },
    legalLink: { color: c.textTertiary, fontSize: 12 },
    legalDot: { color: c.borderStrong, fontSize: 12 },
  });
}
