import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { fetchHistory, fetchRun } from "@consense/core/client";
import { getModel, type PanelAnswer, type Run } from "@consense/core";
import { API_BASE_URL } from "../config";
import { FONT } from "../theme";

const MODE_LABEL: Record<string, string> = {
  consensus: "Consensus",
  debate: "Debate",
  judge: "Judge",
  board: "Advisory Board",
};

export default function HistoryScreen({
  getToken,
  onClose,
}: {
  getToken?: () => Promise<string | null>;
  /** Only passed when shown as a modal (legacy path); the tab-bar usage has
   *  nothing to "close" back to, so the close button just doesn't render. */
  onClose?: () => void;
}) {
  const [runs, setRuns] = useState<Run[] | null>(null);
  const [selected, setSelected] = useState<Run | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    getToken?.()
      .then((token) => fetchHistory(API_BASE_URL, token ?? undefined))
      .then(setRuns)
      .catch(() => setRuns([]));
  }, []);

  const open = async (run: Run) => {
    if (!run.verdict) return;
    setLoadingDetail(true);
    try {
      const token = await getToken?.();
      const full = await fetchRun(API_BASE_URL, run.id, token ?? undefined);
      setSelected(full ?? run);
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <View style={s.root}>
      <View style={s.header}>
        <Text style={s.title}>{selected ? "Verdict" : "History"}</Text>
        {(selected || onClose) && (
          <TouchableOpacity onPress={() => (selected ? setSelected(null) : onClose?.())}>
            <Text style={s.closeText}>{selected ? "‹ Back" : "✕ Close"}</Text>
          </TouchableOpacity>
        )}
      </View>

      {selected ? (
        <DetailView run={selected} />
      ) : runs === null ? (
        <ActivityIndicator color="#8b7dff" style={{ marginTop: 40 }} />
      ) : runs.length === 0 ? (
        <Text style={s.empty}>No questions yet — ask your first one.</Text>
      ) : (
        <FlatList
          data={runs}
          keyExtractor={(r) => r.id}
          contentContainerStyle={{ padding: 18 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[s.row, !item.verdict && { opacity: 0.5 }]}
              disabled={!item.verdict || loadingDetail}
              onPress={() => open(item)}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.question} numberOfLines={2}>
                  {item.question}
                </Text>
                <Text style={s.meta}>
                  {MODE_LABEL[item.mode] ?? item.mode} ·{" "}
                  {new Date(item.createdAt).toLocaleDateString()}
                </Text>
              </View>
              {item.verdict && <Text style={s.confidence}>{item.verdict.confidence}%</Text>}
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

function DetailView({ run }: { run: Run }) {
  if (!run.verdict) return null;
  const answers: PanelAnswer[] = run.modelIds
    .map((id) => run.answers.find((a) => a.modelId === id))
    .filter((a): a is PanelAnswer => Boolean(a));

  return (
    <FlatList
      contentContainerStyle={{ padding: 18 }}
      data={[0]}
      keyExtractor={() => "detail"}
      renderItem={() => (
        <View>
          <Text style={s.question}>{run.question}</Text>
          <View style={s.card}>
            <Text style={s.recLabel}>RECOMMENDATION</Text>
            <Text style={s.rec}>{run.verdict!.recommendation}</Text>
            <View style={s.meterHeader}>
              <Text style={s.meterLabel}>VERDICT CONFIDENCE</Text>
              <Text style={s.meterValue}>{run.verdict!.confidence}%</Text>
            </View>
            <View style={s.meterTrack}>
              <View style={[s.meterFill, { width: `${run.verdict!.confidence}%` }]} />
            </View>
          </View>
          <View style={s.card}>
            <Text style={s.sectionLabel}>Read every model</Text>
            {answers.map((a) => (
              <View key={a.modelId} style={s.answerRow}>
                <View style={[s.dot, { backgroundColor: getModel(a.modelId)?.color ?? "#94a3b8" }]} />
                <View style={{ flex: 1 }}>
                  <Text style={[s.modelName, { color: getModel(a.modelId)?.color }]}>
                    {getModel(a.modelId)?.label ?? a.modelId}
                  </Text>
                  <Text style={s.answerText}>{a.failed ? "No response." : a.recommendation}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}
    />
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#0b0d12", paddingTop: 56 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: "#1e222c",
  },
  title: { color: "#e7e9ee", fontSize: 18, fontFamily: FONT.bold },
  closeText: { color: "#8b7dff", fontSize: 14 },
  empty: { color: "#64748b", fontSize: 14, textAlign: "center", marginTop: 40 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  question: { color: "#e2e8f0", fontSize: 15, fontFamily: FONT.bold, lineHeight: 20 },
  meta: { color: "#64748b", fontSize: 12, marginTop: 4 },
  confidence: { color: "#c7bfff", fontSize: 18, fontFamily: FONT.bold },
  card: {
    backgroundColor: "rgba(18,21,29,0.7)",
    borderWidth: 1,
    borderColor: "#1e222c",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  recLabel: { color: "#8b7dff", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 2, marginBottom: 8 },
  rec: { color: "#f8fafc", fontSize: 17, fontFamily: FONT.bold, lineHeight: 24 },
  meterHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginTop: 16 },
  meterLabel: { color: "#64748b", fontSize: 11, fontFamily: FONT.bold, letterSpacing: 1 },
  meterValue: { color: "#e7e9ee", fontSize: 20, fontFamily: FONT.bold },
  meterTrack: { height: 8, backgroundColor: "rgba(0,0,0,0.4)", borderRadius: 999, marginTop: 6, overflow: "hidden" },
  meterFill: { height: 8, backgroundColor: "#34d399", borderRadius: 999 },
  sectionLabel: { color: "#94a3b8", fontSize: 13, fontFamily: FONT.bold, marginBottom: 10 },
  answerRow: { flexDirection: "row", gap: 10, paddingVertical: 8, alignItems: "flex-start" },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
  modelName: { fontSize: 14, fontFamily: FONT.bold },
  answerText: { color: "#94a3b8", fontSize: 13, marginTop: 3, lineHeight: 19 },
});
