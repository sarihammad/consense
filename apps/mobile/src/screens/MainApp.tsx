import { useEffect, useState } from "react";
import {
  Linking,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import {
  getModel,
  tierAllowsMode,
  type Mode,
  type PanelAnswer,
  type Tier,
  type Verdict,
} from "@consense/core";
import { useConsense, type PanelState } from "../useConsense";
import { API_BASE_URL } from "../config";
import { FONT } from "../theme";

const MODES: { id: Mode; label: string }[] = [
  { id: "consensus", label: "Consensus" },
  { id: "debate", label: "Debate" },
  { id: "judge", label: "Judge" },
  { id: "board", label: "Advisory Board" },
];

const MODE_LABEL: Record<Mode, string> = Object.fromEntries(
  MODES.map((m) => [m.id, m.label])
) as Record<Mode, string>;

const DOT: Record<PanelState, string> = {
  waiting: "#475569",
  thinking: "#fbbf24",
  done: "#34d399",
  failed: "#f43f5e",
};

export interface MainAppProps {
  getToken?: () => Promise<string | null>;
  onUpgradePress?: () => void;
  onSignOutPress?: () => void;
  onHistoryPress?: () => void;
}

export default function MainApp({
  getToken,
  onUpgradePress,
  onSignOutPress,
  onHistoryPress,
}: MainAppProps) {
  const { state, ask, reset } = useConsense(getToken);
  const [question, setQuestion] = useState("");
  const [mode, setMode] = useState<Mode>("consensus");
  const [tier, setTier] = useState<Tier>("free");
  const [tierLabel, setTierLabel] = useState<string | null>(null);
  const [credits, setCredits] = useState<number | null>(null);
  const [monthlyCredits, setMonthlyCredits] = useState<number | null>(null);
  const [advancedOpen, setAdvancedOpen] = useState(false);

  const refreshMe = async () => {
    try {
      const token = await getToken?.();
      const res = await fetch(`${API_BASE_URL}/api/me`, {
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      setTier(data.tier ?? "free");
      setTierLabel(data.label ?? null);
      setCredits(data.creditsRemaining ?? null);
      setMonthlyCredits(data.monthlyCredits ?? null);
    } catch {
      /* ignore — mode gating just stays permissive at "free" */
    }
  };

  useEffect(() => {
    refreshMe();
  }, []);

  // Credits change server-side once a run settles — refetch right after.
  useEffect(() => {
    if (state.status === "complete" || state.status === "error") refreshMe();
  }, [state.status]);

  const busy = state.status === "running" || state.status === "synthesizing";
  const showResult = state.status === "complete" && state.verdict;
  const upgradeError = state.errorCode === "tier_locked" || state.errorCode === "no_credits";

  const submit = () => {
    const q = question.trim();
    if (!q || busy) return;
    ask(q, mode);
  };

  return (
    <View style={s.root}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">
        <View style={s.header}>
          <View style={s.logo}>
            <Text style={s.logoText}>C</Text>
          </View>
          <Text style={s.brand}>Consense</Text>
          {onHistoryPress && (
            <TouchableOpacity
              onPress={onHistoryPress}
              style={{ marginLeft: "auto", marginRight: 12 }}
              accessibilityLabel="View question history"
            >
              <Text style={s.link}>History</Text>
            </TouchableOpacity>
          )}
          {onUpgradePress && tier === "free" && (
            <TouchableOpacity
              onPress={onUpgradePress}
              style={[s.upgradeBtn, onHistoryPress && { marginLeft: 0 }]}
              accessibilityLabel="Upgrade to Pro"
            >
              <Text style={s.upgradeBtnText}>Upgrade</Text>
            </TouchableOpacity>
          )}
          {credits !== null && (
            <Text
              style={[
                s.creditsPill,
                (onHistoryPress || (onUpgradePress && tier === "free")) && { marginLeft: 0 },
              ]}
            >
              {tierLabel ? `${tierLabel} · ` : ""}
              {credits >= 100000
                ? "∞ left"
                : tier === "free" && monthlyCredits !== null && credits >= monthlyCredits
                  ? `${credits} free`
                  : `${credits} left`}
            </Text>
          )}
          {onSignOutPress && (
            <TouchableOpacity onPress={onSignOutPress} style={{ marginLeft: 8 }}>
              <Text style={s.link}>Sign out</Text>
            </TouchableOpacity>
          )}
        </View>

        {state.status === "idle" && (
          <>
            <Text style={s.tagline}>
              Big decisions deserve{" "}
              <Text style={{ color: "#8b7dff" }}>more than one opinion.</Text>
            </Text>
            <Text style={s.subtagline}>
              Multiple frontier AI models reason independently. Consense compares their
              reasoning and gives you one clear recommendation.
            </Text>
          </>
        )}

        {(state.status === "idle" || busy) && (
          <View style={s.card}>
            <TextInput
              style={s.input}
              placeholder="What would you like help deciding?"
              placeholderTextColor="#475569"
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
            <Text style={s.qLabel}>QUESTION · {MODE_LABEL[mode].toUpperCase()}</Text>
            <Text style={s.qText}>{question}</Text>
            <TouchableOpacity
              onPress={() => {
                reset();
                setQuestion("");
              }}
            >
              <Text style={s.link}>New question</Text>
            </TouchableOpacity>
          </View>
        )}

        {busy && <Panel state={state} />}
        {state.status === "error" && (
          <View style={[s.card, { borderColor: "#7f1d1d" }]}>
            <Text style={{ color: "#fca5a5" }}>{state.error || "Something went wrong."}</Text>
            {upgradeError && onUpgradePress && (
              <TouchableOpacity style={[s.btn, { marginTop: 12 }]} onPress={onUpgradePress}>
                <Text style={s.btnText}>See plans</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        {showResult && state.verdict && (
          <VerdictView verdict={state.verdict} state={state} getToken={getToken} />
        )}

        {state.status === "idle" && (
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
  return (
    <View style={s.card}>
      <Text style={s.sectionLabel}>Convening the panel</Text>
      {state.order.map((id) => {
        const m = getModel(id);
        const st = state.panel[id] ?? "waiting";
        return (
          <View key={id} style={s.panelRow}>
            <View style={[s.dot, { backgroundColor: DOT[st] }]} />
            <Text style={[s.modelName, { color: m?.color ?? "#cbd5e1" }]}>{m?.label ?? id}</Text>
            <Text style={s.panelState}>{st === "thinking" ? "reasoning…" : st}</Text>
          </View>
        );
      })}
      <Text style={[s.synth, { color: state.status === "synthesizing" ? "#8b7dff" : "#475569" }]}>
        {state.status === "synthesizing" ? "Synthesizing the verdict…" : "Synthesis"}
      </Text>
    </View>
  );
}

function VerdictView({
  verdict,
  state,
  getToken,
}: {
  verdict: Verdict;
  state: ReturnType<typeof useConsense>["state"];
  getToken?: () => Promise<string | null>;
}) {
  const [sharing, setSharing] = useState(false);
  const answers: PanelAnswer[] = state.order
    .map((id) => state.answers[id])
    .filter((a): a is PanelAnswer => Boolean(a));

  const share = async () => {
    if (!state.runId) return;
    setSharing(true);
    try {
      const token = await getToken?.();
      const res = await fetch(`${API_BASE_URL}/api/runs/${state.runId}/share`, {
        method: "POST",
        headers: token ? { authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      await Share.share({ message: `https://www.consense.pro${data.url}` });
    } catch {
      /* the share sheet itself reports cancellation; a network failure just
         means nothing opens, no need for a dedicated error state here */
    } finally {
      setSharing(false);
    }
  };

  return (
    <View>
      <View style={s.card}>
        <Text style={s.recLabel}>RECOMMENDATION</Text>
        <Text style={s.rec}>{verdict.recommendation}</Text>
        <View style={s.meterHeader}>
          <Text style={s.meterLabel}>VERDICT CONFIDENCE</Text>
          <Text style={s.meterValue}>{verdict.confidence}%</Text>
        </View>
        <View style={s.meterTrack}>
          <View style={[s.meterFill, { width: `${verdict.confidence}%` }]} />
        </View>
        <Text style={s.aligned}>Models aligned · {verdict.agreementScore}%</Text>
        {verdict.majority && <Text style={s.majority}>{verdict.majority}</Text>}
      </View>

      {verdict.missingInfo.length > 0 && (
        <View style={s.card}>
          <Text style={[s.sectionLabel, { color: "#38bdf8" }]}>◐ What would change this answer</Text>
          {verdict.missingInfo.map((m, i) => (
            <Text key={i} style={s.bullet}>
              • {m}
            </Text>
          ))}
        </View>
      )}

      {verdict.disagreements.length > 0 && (
        <View style={s.card}>
          <Text style={[s.sectionLabel, { color: "#fbbf24" }]}>⚠ Where they split</Text>
          {verdict.disagreementSummary && (
            <Text style={s.summaryText}>{verdict.disagreementSummary}</Text>
          )}
          {verdict.disagreements.map((d, i) => (
            <Text key={i} style={s.bullet}>
              <Text style={{ color: getModel(d.modelId)?.color ?? "#cbd5e1" }}>
                {getModel(d.modelId)?.short ?? d.modelId}:{" "}
              </Text>
              {d.position}
            </Text>
          ))}
        </View>
      )}

      {verdict.agreements.length > 0 && (
        <View style={s.card}>
          <Text style={[s.sectionLabel, { color: "#34d399" }]}>✓ Where they agreed</Text>
          {verdict.agreements.map((a, i) => (
            <Text key={i} style={s.bullet}>
              • {a.statement}
            </Text>
          ))}
        </View>
      )}

      {verdict.risks.length > 0 && (
        <View style={s.card}>
          <Text style={[s.sectionLabel, { color: "#f43f5e" }]}>⚑ Risks to watch</Text>
          {verdict.risks.map((r, i) => (
            <Text key={i} style={s.bullet}>
              • {r}
            </Text>
          ))}
        </View>
      )}

      <View style={s.card}>
        <Text style={s.sectionLabel}>Read every model</Text>
        {answers.map((a) => (
          <View key={a.modelId} style={s.answerRow}>
            <View style={[s.dot, { backgroundColor: getModel(a.modelId)?.color ?? "#94a3b8" }]} />
            <View style={{ flex: 1 }}>
              <Text style={[s.modelName, { color: getModel(a.modelId)?.color }]}>
                {getModel(a.modelId)?.label ?? a.modelId}
                {a.role ? ` · ${a.role}` : ""}
              </Text>
              <Text style={s.answerText}>
                {a.failed ? "No response." : a.recommendation}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {state.runId && (
        <TouchableOpacity style={s.shareBtn} onPress={share} disabled={sharing}>
          <Text style={s.shareBtnText}>{sharing ? "Sharing…" : "Share verdict"}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0d12" },
  scroll: { padding: 18, paddingTop: 64, paddingBottom: 48 },
  header: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 20 },
  logo: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#6d5efc",
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: { color: "#fff", fontFamily: FONT.black, fontSize: 15 },
  brand: { color: "#e7e9ee", fontSize: 17, fontFamily: FONT.bold },
  creditsPill: {
    marginLeft: "auto",
    color: "#c7bfff",
    fontSize: 12,
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  upgradeBtn: {
    marginLeft: "auto",
    backgroundColor: "rgba(109,94,252,0.15)",
    borderWidth: 1,
    borderColor: "rgba(109,94,252,0.4)",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  upgradeBtnText: { color: "#c7bfff", fontFamily: FONT.bold, fontSize: 12 },
  tagline: { color: "#e7e9ee", fontSize: 26, fontFamily: FONT.bold, marginBottom: 8, lineHeight: 32 },
  subtagline: { color: "#94a3b8", fontSize: 14, lineHeight: 20, marginBottom: 18 },
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  input: { color: "#e7e9ee", fontSize: 17, minHeight: 70, textAlignVertical: "top" },
  modeRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 14, marginBottom: 14 },
  modeChip: {
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  modeChipActive: { borderColor: "rgba(109,94,252,0.6)", backgroundColor: "rgba(109,94,252,0.15)" },
  modeText: { color: "#94a3b8", fontSize: 12 },
  modeTextActive: { color: "#c7bfff" },
  btn: {
    backgroundColor: "#6d5efc",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
  },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: "#fff", fontFamily: FONT.bold, fontSize: 15 },
  qEcho: { marginBottom: 12 },
  qLabel: { color: "#475569", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
  qText: { color: "#e2e8f0", fontSize: 18, fontFamily: FONT.bold, marginTop: 4, marginBottom: 6 },
  link: { color: "#8b7dff", fontSize: 13 },
  sectionLabel: { color: "#94a3b8", fontSize: 13, fontFamily: FONT.bold, marginBottom: 10 },
  panelRow: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 5 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  modelName: { fontSize: 14, fontFamily: FONT.bold },
  panelState: { color: "#64748b", fontSize: 12, marginLeft: "auto" },
  synth: { marginTop: 12, fontSize: 13, borderTopWidth: 1, borderTopColor: "#1e222c", paddingTop: 12 },
  recLabel: { color: "#8b7dff", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 2, marginBottom: 8 },
  rec: { color: "#f8fafc", fontSize: 19, fontFamily: FONT.bold, lineHeight: 26 },
  meterHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 18 },
  meterLabel: { color: "#64748b", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
  meterValue: { color: "#e7e9ee", fontSize: 24, fontFamily: FONT.bold },
  meterTrack: { height: 10, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 999, marginTop: 6, overflow: "hidden" },
  meterFill: { height: 10, backgroundColor: "#34d399", borderRadius: 999 },
  aligned: { color: "#94a3b8", fontSize: 12, marginTop: 10 },
  majority: { color: "#64748b", fontSize: 12, marginTop: 2 },
  bullet: { color: "#cbd5e1", fontSize: 14, lineHeight: 21, marginBottom: 6 },
  answerRow: { flexDirection: "row", gap: 10, paddingVertical: 8, alignItems: "flex-start" },
  answerText: { color: "#94a3b8", fontSize: 13, marginTop: 3, lineHeight: 19 },
  advancedLink: { color: "#64748b", fontSize: 12, marginTop: 4, marginBottom: 2 },
  summaryText: { color: "#94a3b8", fontSize: 13, lineHeight: 19, marginBottom: 8 },
  legalRow: { flexDirection: "row", justifyContent: "center", gap: 8, marginTop: 28 },
  legalLink: { color: "#475569", fontSize: 12 },
  legalDot: { color: "#334155", fontSize: 12 },
  shareBtn: {
    borderWidth: 1,
    borderColor: "#1e222c",
    backgroundColor: "rgba(18,21,29,0.7)",
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  shareBtnText: { color: "#c7bfff", fontFamily: FONT.bold, fontSize: 14 },
});
