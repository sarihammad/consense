import { useEffect, useState } from "react";
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { fetchHistory, fetchRun } from "@consense/core/client";
import { tierAllowsExport, type PanelAnswer, type Run, type Tier } from "@consense/core";
import { API_BASE_URL } from "../config";
import { VerdictView } from "../components/VerdictView";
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
  tier,
}: {
  getToken?: () => Promise<string | null>;
  /** Only passed when shown as a modal (legacy path); the tab-bar usage has
   *  nothing to "close" back to, so the close button just doesn't render. */
  onClose?: () => void;
  tier?: Tier;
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
        <DetailView run={selected} tier={tier} getToken={getToken} />
      ) : runs === null ? (
        <ActivityIndicator color="#8b7dff" style={{ marginTop: 40 }} />
      ) : runs.length === 0 ? (
        <Text style={s.empty}>No questions yet. Ask your first one.</Text>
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

function DetailView({
  run,
  tier,
  getToken,
}: {
  run: Run;
  tier?: Tier;
  getToken?: () => Promise<string | null>;
}) {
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
          <VerdictView
            verdict={run.verdict!}
            answers={answers}
            question={run.question}
            mode={run.mode}
            runId={run.id}
            owned
            canExport={tier ? tierAllowsExport(tier) : false}
            getToken={getToken}
          />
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
  question: { color: "#e2e8f0", fontSize: 15, fontFamily: FONT.bold, lineHeight: 20, marginBottom: 14 },
  meta: { color: "#64748b", fontSize: 12, marginTop: 4 },
  confidence: { color: "#c7bfff", fontSize: 18, fontFamily: FONT.bold },
});
