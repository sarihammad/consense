import { useMemo, useState } from "react";
import { Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { getModel, verdictToMarkdown, type Mode, type PanelAnswer, type Verdict } from "@consense/core";
import { API_BASE_URL } from "../config";
import { CARD_SHADOW, FONT, RADIUS, SPACING, type Colors } from "../theme";
import { useTheme } from "../ThemeContext";
import { OutcomePrompt } from "./OutcomePrompt";
import { ModelAvatar } from "./ModelAvatar";
import { ConfidenceRing } from "./ConfidenceRing";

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
  const { colors: c } = useTheme();
  const s = useMemo(() => makeStyles(c), [c]);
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

        <View style={s.confidenceRow}>
          <ConfidenceRing value={verdict.confidence} />
          <View style={s.confidenceMeta}>
            <Text style={s.meterLabel}>PANEL AGREEMENT</Text>
            <Text style={s.aligned}>{verdict.agreementScore}% of models aligned</Text>
            {verdict.majority && <Text style={s.majority}>{verdict.majority}</Text>}
          </View>
        </View>
      </View>

      {owned && runId && <OutcomePrompt runId={runId} getToken={getToken} />}

      {verdict.missingInfo.length > 0 && (
        <View style={s.card}>
          <View style={s.sectionHeader}>
            <View style={[s.sectionIcon, { backgroundColor: c.infoSoft }]}>
              <Text style={[s.sectionIconText, { color: c.info }]}>?</Text>
            </View>
            <Text style={s.sectionTitle}>What would change this answer</Text>
          </View>
          {verdict.missingInfo.map((m, i) => (
            <Text key={i} style={s.bullet}>
              •  {m}
            </Text>
          ))}
        </View>
      )}

      {verdict.disagreements.length > 0 && (
        <View style={s.card}>
          <View style={s.sectionHeader}>
            <View style={[s.sectionIcon, { backgroundColor: c.warningSoft }]}>
              <Text style={[s.sectionIconText, { color: c.warning }]}>!</Text>
            </View>
            <Text style={s.sectionTitle}>Where they split</Text>
          </View>
          {verdict.disagreementSummary && (
            <Text style={s.summaryText}>{verdict.disagreementSummary}</Text>
          )}
          {verdict.disagreements.map((d, i) => (
            <Text key={i} style={s.bullet}>
              <Text style={{ color: getModel(d.modelId)?.color ?? c.textPrimary, fontFamily: FONT.bold }}>
                {getModel(d.modelId)?.short ?? d.modelId}:{" "}
              </Text>
              {d.position}
            </Text>
          ))}
        </View>
      )}

      {verdict.agreements.length > 0 && (
        <View style={s.card}>
          <View style={s.sectionHeader}>
            <View style={[s.sectionIcon, { backgroundColor: c.successSoft }]}>
              <Text style={[s.sectionIconText, { color: c.success }]}>✓</Text>
            </View>
            <Text style={s.sectionTitle}>Where they agreed</Text>
          </View>
          {verdict.agreements.map((a, i) => (
            <Text key={i} style={s.bullet}>
              •  {a.statement}
            </Text>
          ))}
        </View>
      )}

      {verdict.risks.length > 0 && (
        <View style={s.card}>
          <View style={s.sectionHeader}>
            <View style={[s.sectionIcon, { backgroundColor: c.dangerSoft }]}>
              <Text style={[s.sectionIconText, { color: c.danger }]}>⚑</Text>
            </View>
            <Text style={s.sectionTitle}>Risks to watch</Text>
          </View>
          {verdict.risks.map((r, i) => (
            <Text key={i} style={s.bullet}>
              •  {r}
            </Text>
          ))}
        </View>
      )}

      <View style={s.card}>
        <Text style={s.sectionLabel}>Read every model</Text>
        {answers.map((a) => (
          <View key={a.modelId} style={s.answerRow}>
            <ModelAvatar label={getModel(a.modelId)?.short ?? a.modelId} color={getModel(a.modelId)?.color ?? c.textTertiary} />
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
            placeholderTextColor={c.textTertiary}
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

function makeStyles(c: Colors) {
  return StyleSheet.create({
  card: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    ...CARD_SHADOW,
  },
  recLabel: { color: c.brandText, fontSize: 11, fontFamily: FONT.bold, letterSpacing: 2, marginBottom: 8 },
  rec: { color: c.textPrimary, fontSize: 20, fontFamily: FONT.black, lineHeight: 27 },
  confidenceRow: { flexDirection: "row", alignItems: "center", gap: 18, marginTop: 18 },
  confidenceMeta: { flex: 1 },
  meterLabel: { color: c.textTertiary, fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
  aligned: { color: c.textPrimary, fontSize: 14, fontFamily: FONT.bold, marginTop: 6 },
  majority: { color: c.textSecondary, fontSize: 12, marginTop: 4 },
  sectionLabel: { color: c.textSecondary, fontSize: 13, fontFamily: FONT.bold, marginBottom: 10 },
  sectionHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  sectionIcon: { width: 26, height: 26, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  sectionIconText: { fontSize: 13, fontFamily: FONT.black },
  sectionTitle: { color: c.textPrimary, fontSize: 15, fontFamily: FONT.bold, flex: 1 },
  bullet: { color: c.textSecondary, fontSize: 14, lineHeight: 21, marginBottom: 6 },
  answerRow: { flexDirection: "row", gap: 12, paddingVertical: 8, alignItems: "flex-start" },
  modelName: { fontSize: 14, fontFamily: FONT.bold },
  answerText: { color: c.textSecondary, fontSize: 13, marginTop: 3, lineHeight: 19 },
  summaryText: { color: c.textSecondary, fontSize: 13, lineHeight: 19, marginBottom: 8 },
  followUpInput: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surfaceAlt,
    borderRadius: RADIUS.md,
    color: c.textPrimary,
    fontSize: 14,
    padding: 12,
    marginBottom: 10,
  },
  btn: { backgroundColor: c.brand, borderRadius: RADIUS.md, paddingVertical: 13, alignItems: "center" },
  btnDisabled: { opacity: 0.4 },
  btnText: { color: c.textOnBrand, fontFamily: FONT.bold, fontSize: 15 },
  ghostBtn: {
    borderWidth: 1,
    borderColor: c.border,
    backgroundColor: c.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: "center",
  },
  ghostBtnText: { color: c.brandText, fontFamily: FONT.bold, fontSize: 14 },
  });
}
