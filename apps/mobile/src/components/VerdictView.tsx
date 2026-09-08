import { useState } from "react";
import { Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { getModel, verdictToMarkdown, type Mode, type PanelAnswer, type Verdict } from "@consense/core";
import { API_BASE_URL } from "../config";
import { FONT } from "../theme";
import { OutcomePrompt } from "./OutcomePrompt";

/**
 * The single verdict renderer, used everywhere a verdict shows up (a fresh
 * ask, and a past run opened from History) — mirrors web's VerdictCard.tsx,
 * one canonical component rather than two screens drifting apart.
 */
export function VerdictView({
  verdict,
  answers,
  question,
  mode,
  runId,
  owned = false,
  canExport = false,
  onFollowUp,
  getToken,
}: {
  verdict: Verdict;
  answers: PanelAnswer[];
  question?: string;
  mode?: Mode;
  runId?: string;
  owned?: boolean;
  canExport?: boolean;
  onFollowUp?: (question: string) => void;
  getToken?: () => Promise<string | null>;
}) {
  const [sharing, setSharing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [followUp, setFollowUp] = useState("");

  const share = async () => {
    if (!runId) return;
    setSharing(true);
    try {
      const token = (await getToken?.()) ?? undefined;
      const res = await fetch(`${API_BASE_URL}/api/runs/${runId}/share`, {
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

  const exportMarkdown = async () => {
    if (!question || !mode) return;
    setExporting(true);
    try {
      const markdown = verdictToMarkdown(question, mode, verdict, answers);
      await Share.share({ message: markdown });
    } catch {
      /* same as share() — cancellation isn't an error */
    } finally {
      setExporting(false);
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

      {owned && runId && <OutcomePrompt runId={runId} getToken={getToken} />}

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
              <Text style={s.answerText}>{a.failed ? "No response." : a.recommendation}</Text>
            </View>
          </View>
        ))}
      </View>

      {owned && runId && onFollowUp && (
        <View style={s.card}>
          <Text style={s.sectionLabel}>Ask a follow-up</Text>
          <TextInput
            style={s.followUpInput}
            placeholder="e.g. What if the budget is half that?"
            placeholderTextColor="#475569"
            value={followUp}
            onChangeText={setFollowUp}
          />
          <TouchableOpacity
            style={[s.btn, !followUp.trim() && s.btnDisabled]}
            disabled={!followUp.trim()}
            onPress={() => {
              const trimmed = followUp.trim();
              if (!trimmed) return;
              onFollowUp(trimmed);
              setFollowUp("");
            }}
          >
            <Text style={s.btnText}>Ask →</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 4 }}>
        {runId && (
          <TouchableOpacity style={s.ghostBtn} onPress={share} disabled={sharing}>
            <Text style={s.ghostBtnText}>{sharing ? "Sharing…" : "Share verdict"}</Text>
          </TouchableOpacity>
        )}
        {canExport && question && mode && (
          <TouchableOpacity style={s.ghostBtn} onPress={exportMarkdown} disabled={exporting}>
            <Text style={s.ghostBtnText}>{exporting ? "Exporting…" : "Export"}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  recLabel: { color: "#8b7dff", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 2, marginBottom: 8 },
  rec: { color: "#f8fafc", fontSize: 19, fontFamily: FONT.bold, lineHeight: 26 },
  meterHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 18 },
  meterLabel: { color: "#64748b", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
  meterValue: { color: "#e7e9ee", fontSize: 24, fontFamily: FONT.bold },
  meterTrack: { height: 10, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 999, marginTop: 6, overflow: "hidden" },
  meterFill: { height: 10, backgroundColor: "#34d399", borderRadius: 999 },
  aligned: { color: "#94a3b8", fontSize: 12, marginTop: 10 },
  majority: { color: "#64748b", fontSize: 12, marginTop: 2 },
  sectionLabel: { color: "#94a3b8", fontSize: 13, fontFamily: FONT.bold, marginBottom: 10 },
  bullet: { color: "#cbd5e1", fontSize: 14, lineHeight: 21, marginBottom: 6 },
  answerRow: { flexDirection: "row", gap: 10, paddingVertical: 8, alignItems: "flex-start" },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  modelName: { fontSize: 14, fontFamily: FONT.bold },
  answerText: { color: "#94a3b8", fontSize: 13, marginTop: 3, lineHeight: 19 },
  summaryText: { color: "#94a3b8", fontSize: 13, lineHeight: 19, marginBottom: 8 },
  followUpInput: {
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 12,
    color: "#e7e9ee",
    fontSize: 14,
    padding: 12,
    marginBottom: 10,
  },
  btn: { backgroundColor: "#6d5efc", borderRadius: 12, paddingVertical: 13, alignItems: "center" },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: "#fff", fontFamily: FONT.bold, fontSize: 15 },
  ghostBtn: {
    borderWidth: 1,
    borderColor: "#1e222c",
    backgroundColor: "rgba(18,21,29,0.7)",
    borderRadius: 12,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  ghostBtnText: { color: "#c7bfff", fontFamily: FONT.bold, fontSize: 14 },
});
