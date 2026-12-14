import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  PanResponder,
  GestureResponderEvent,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  Line,
  Circle,
} from "react-native-svg";
import { preventionTheme } from "@/constants/tokens";
import { useGet } from "@/hooks/use-api-methods";

const colors = preventionTheme.colors.light;
const typo = preventionTheme.typography;
const SCREEN_WIDTH = Dimensions.get("window").width;

interface ReportMetric {
  id: string;
  label: string;
  value: string | number;
  unit?: string;
  trend?: string | number | null;
}

interface ReportInsight {
  number: number;
  title: string;
  description?: string;
}

interface DashboardReportResponse {
  actions?: {
    downloadLabel?: string;
    modal?: Record<string, unknown>;
  };
  dailyActivity?: {
    data?: number[];
    period?: string;
    title?: string;
    valueUnit?: string;
  };
  executiveSummary?: string;
  insights?: ReportInsight[];
  meta?: {
    brand?: string;
    generatedDate?: string;
    status?: string;
    unit?: string;
  };
  metrics?: ReportMetric[];
}

// ─── Top Header ─────────────────────────────────────────────────────
function TopHeader() {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
        marginTop: 30,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <TouchableOpacity>
          <Ionicons name="arrow-back" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text
          style={{
            fontFamily: typo.family.semiBold,
            fontSize: typo.size.subheadline,
            lineHeight: typo.lineHeight.subheadline,
            color: colors.textPrimary,
          }}
        >
          Report Preview
        </Text>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 16 }}>
        <TouchableOpacity>
          <Ionicons name="print-outline" size={22} color={colors.textPrimary} />
        </TouchableOpacity>
        <TouchableOpacity>
          <Ionicons
            name="share-social-outline"
            size={22}
            color={colors.textPrimary}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

function ReportHeader({
  brand,
  unit,
  status,
  generatedDate,
}: {
  brand: string;
  unit: string;
  status: string;
  generatedDate: string;
}) {
  const isLowRisk = status.toUpperCase().includes("LOW");
  return (
    <View style={{ marginBottom: 20 }}>
      {/* Brand + Date */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 16,
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: typo.size.subheadlineLg,
              lineHeight: typo.lineHeight.subheadlineLg,
              color: colors.primary,
            }}
          >
            {brand}
          </Text>
          <Text
            style={{
              fontFamily: typo.family.medium,
              fontSize: 10,
              color: colors.textSecondary,
              letterSpacing: 1.5,
              marginTop: 2,
            }}
          >
            {unit}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text
            style={{
              fontFamily: typo.family.body,
              fontSize: typo.size.caption,
              lineHeight: typo.lineHeight.caption,
              color: colors.textSecondary,
            }}
          >
            Generated
          </Text>
          <Text
            style={{
              fontFamily: typo.family.semiBold,
              fontSize: typo.size.body,
              lineHeight: typo.lineHeight.body,
              color: colors.textPrimary,
            }}
          >
            {generatedDate}
          </Text>
        </View>
      </View>

      {/* Title */}
      <Text
        style={{
          fontFamily: typo.family.bold,
          fontSize: 22,
          lineHeight: 28,
          color: colors.textPrimary,
          marginBottom: 14,
        }}
      >
        PERSONAL HEALTH{"\n"}BEHAVIOR INTELLIGENCE{"\n"}REPORT
      </Text>

      {/* Status */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Text
          style={{
            fontFamily: typo.family.body,
            fontSize: typo.size.body,
            lineHeight: typo.lineHeight.body,
            color: colors.textSecondary,
          }}
        >
          Current Status:
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            backgroundColor: isLowRisk ? "#E8F5E9" : "#FEF2F2",
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 14,
          }}
        >
          <Ionicons
            name={isLowRisk ? "checkmark-circle" : "alert-circle"}
            size={16}
            color={isLowRisk ? "#10b981" : colors.error}
          />
          <Text
            style={{
              fontFamily: typo.family.semiBold,
              fontSize: typo.size.caption,
              lineHeight: typo.lineHeight.caption,
              color: isLowRisk ? "#10b981" : colors.error,
            }}
          >
            {status}
          </Text>
        </View>
      </View>

      {/* Divider */}
      <View
        style={{
          height: 1,
          backgroundColor: colors.inputBorder,
          marginTop: 20,
        }}
      />
    </View>
  );
}

// ─── Executive Summary ──────────────────────────────────────────────
function ExecutiveSummary({ summary }: { summary: string }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text
        style={{
          fontFamily: typo.family.semiBold,
          fontSize: typo.size.caption,
          lineHeight: typo.lineHeight.caption,
          color: colors.primary,
          letterSpacing: 1.5,
          marginBottom: 14,
        }}
      >
        EXECUTIVE SUMMARY
      </Text>
      <Text
        style={{
          fontFamily: typo.family.body,
          fontSize: typo.size.bodyLg,
          lineHeight: 26,
          color: colors.textPrimary,
        }}
      >
        {summary}
      </Text>
    </View>
  );
}

// ─── Metric Cards ───────────────────────────────────────────────────
function MetricCards({ metrics }: { metrics: ReportMetric[] }) {
  const cardW = (SCREEN_WIDTH - 56) / 2;
  const firstMetric = metrics[0] ?? {
    id: "steps",
    label: "STEPS",
    value: 0,
    unit: "",
  };
  const secondMetric = metrics[1] ?? {
    id: "sleep",
    label: "SLEEP",
    value: "0h 0m",
    unit: "",
  };

  return (
    <View
      style={{
        flexDirection: "row",
        gap: 12,
        marginBottom: 28,
      }}
    >
      {/* Stress Markers */}
      <View
        style={{
          width: cardW,
          backgroundColor: "#F0F9FF",
          borderRadius: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: "#D6EAF8",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <Ionicons
            name="shield-checkmark-outline"
            size={14}
            color={colors.primary}
          />
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: 10,
              color: colors.primary,
              letterSpacing: 1,
            }}
          >
            {String(firstMetric.label).toUpperCase()}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "baseline" }}>
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: 36,
              color: colors.textPrimary,
            }}
          >
            {String(firstMetric.value)}
          </Text>
          <Text
            style={{
              fontFamily: typo.family.body,
              fontSize: typo.size.subheadlineLg,
              color: colors.textPrimary,
            }}
          >
            {firstMetric.unit ?? ""}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: typo.family.body,
            fontSize: typo.size.caption,
            lineHeight: typo.lineHeight.caption,
            color: colors.textSecondary,
            marginTop: 6,
          }}
        >
          Current value
        </Text>
      </View>

      {/* Sleep Quality */}
      <View
        style={{
          width: cardW,
          backgroundColor: colors.card,
          borderRadius: 14,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.inputBorder,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            marginBottom: 12,
          }}
        >
          <Ionicons name="moon-outline" size={14} color="#7C3AED" />
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: 10,
              color: colors.textSecondary,
              letterSpacing: 1,
            }}
          >
            {String(secondMetric.label).toUpperCase()}
          </Text>
        </View>
        <View style={{ flexDirection: "row", alignItems: "baseline" }}>
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: 36,
              color: colors.textPrimary,
            }}
          >
            {String(secondMetric.value)}
          </Text>
          <Text
            style={{
              fontFamily: typo.family.body,
              fontSize: typo.size.body,
              color: colors.textSecondary,
              marginLeft: 4,
            }}
          >
            {secondMetric.unit ?? ""}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: typo.family.body,
            fontSize: typo.size.caption,
            lineHeight: typo.lineHeight.caption,
            color: colors.textSecondary,
            marginTop: 6,
          }}
        >
          Current value
        </Text>
      </View>
    </View>
  );
}

// ─── Daily Activity Chart ───────────────────────────────────────────
function DailyActivityChart({
  chartData,
  title,
  period,
  valueUnit,
}: {
  chartData: number[];
  title: string;
  period: string;
  valueUnit: string;
}) {
  const data = chartData.length > 1 ? chartData : [28, 25, 32, 38, 35, 42, 40];
  const labels = [
    "Mon",
    "",
    "Wed",
    "",
    "Fri",
    "",
    "Sun",
    "",
    "Tue",
    "",
    "Thu",
    "Sat",
  ];
  const chartW = SCREEN_WIDTH - 72;
  const chartH = 140;
  const tooltipAreaH = 30;
  const svgH = chartH + tooltipAreaH;
  const maxVal = 60;
  const minVal = 10;
  const range = maxVal - minVal;

  const [activeIdx, setActiveIdx] = useState<number | null>(null);

  const points = data.map((v, i) => ({
    x: (i / (data.length - 1)) * chartW,
    y: tooltipAreaH + (chartH - ((v - minVal) / range) * chartH),
  }));

  // Build smooth curve
  let linePath = `M ${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const cpx1 = (points[i - 1].x + points[i].x) / 2;
    const cpy1 = points[i - 1].y;
    const cpx2 = (points[i - 1].x + points[i].x) / 2;
    const cpy2 = points[i].y;
    linePath += ` C ${cpx1} ${cpy1}, ${cpx2} ${cpy2}, ${points[i].x} ${points[i].y}`;
  }

  // Area fill path
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${svgH} L ${points[0].x} ${svgH} Z`;

  const findNearest = useCallback(
    (touchX: number) => {
      let closest = 0;
      let minDist = Infinity;
      for (let i = 0; i < points.length; i++) {
        const dist = Math.abs(points[i].x - touchX);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
      }
      return closest;
    },
    [points],
  );

  const chartRef = useRef<View>(null);
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        const touchX = evt.nativeEvent.locationX - 16; // account for padding
        setActiveIdx(findNearest(touchX));
      },
      onPanResponderMove: (evt: GestureResponderEvent) => {
        const touchX = evt.nativeEvent.locationX - 16;
        setActiveIdx(findNearest(touchX));
      },
      onPanResponderRelease: () => {
        // Keep the tooltip visible for a moment then hide
        setTimeout(() => setActiveIdx(null), 1500);
      },
    }),
  ).current;

  const activePoint = activeIdx !== null ? points[activeIdx] : null;
  const activeValue = activeIdx !== null ? data[activeIdx] : null;

  return (
    <View style={{ marginBottom: 28 }}>
      {/* Header */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 14,
        }}
      >
        <Text
          style={{
            fontFamily: typo.family.bold,
            fontSize: typo.size.bodyLg,
            lineHeight: typo.lineHeight.bodyLg,
            color: colors.textPrimary,
          }}
        >
          {title}
        </Text>
        <View
          style={{
            backgroundColor: "#FEF2F2",
            paddingHorizontal: 10,
            paddingVertical: 4,
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              fontFamily: typo.family.medium,
              fontSize: typo.size.caption,
              lineHeight: typo.lineHeight.caption,
              color: colors.error,
            }}
          >
            {period}
          </Text>
        </View>
      </View>

      {/* Chart Card */}
      <View
        ref={chartRef}
        style={{
          backgroundColor: colors.card,
          borderRadius: 16,
          padding: 16,
          borderWidth: 1,
          borderColor: colors.inputBorder,
        }}
        {...panResponder.panHandlers}
      >
        <Svg width={chartW} height={svgH}>
          <Defs>
            <LinearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={colors.primary} stopOpacity={0.2} />
              <Stop offset="1" stopColor={colors.primary} stopOpacity={0.02} />
            </LinearGradient>
          </Defs>
          <Path d={areaPath} fill="url(#areaGrad)" />
          <Path
            d={linePath}
            fill="none"
            stroke={colors.primary}
            strokeWidth={2.5}
          />
          {/* Static dots */}
          {points.map((pt, idx) => (
            <Circle
              key={idx}
              cx={pt.x}
              cy={pt.y}
              r={activeIdx === idx ? 6 : 3.5}
              fill={activeIdx === idx ? colors.primary : colors.card}
              stroke={colors.primary}
              strokeWidth={activeIdx === idx ? 2.5 : 1.5}
            />
          ))}
          {/* Vertical guide line on active */}
          {activePoint && (
            <Line
              x1={activePoint.x}
              y1={tooltipAreaH}
              x2={activePoint.x}
              y2={svgH}
              stroke={colors.primary}
              strokeWidth={1}
              strokeDasharray="4,3"
              opacity={0.5}
            />
          )}
        </Svg>

        {/* Tooltip overlay */}
        {activePoint && activeValue !== null && (
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              left: Math.min(Math.max(activePoint.x + 16 - 28, 8), chartW - 40),
              top: 10,
              backgroundColor: colors.textPrimary,
              borderRadius: 8,
              paddingHorizontal: 10,
              paddingVertical: 5,
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.15,
              shadowRadius: 4,
              elevation: 4,
            }}
          >
            <Text
              style={{
                fontFamily: typo.family.semiBold,
                fontSize: typo.size.caption,
                color: "#FFFFFF",
              }}
            >
              {activeValue} {valueUnit}
            </Text>
            {labels[activeIdx!] ? (
              <Text
                style={{
                  fontFamily: typo.family.body,
                  fontSize: 10,
                  color: "#FFFFFFAA",
                  marginTop: 1,
                }}
              >
                {labels[activeIdx!]}
              </Text>
            ) : null}
          </View>
        )}

        {/* Tap hint text */}
        {activeIdx === null && (
          <Text
            style={{
              textAlign: "center",
              fontFamily: typo.family.body,
              fontSize: 10,
              color: colors.textSecondary,
              marginTop: 6,
              opacity: 0.6,
            }}
          >
            Tap or drag to explore
          </Text>
        )}
      </View>
    </View>
  );
}

// ─── Actionable Insights ────────────────────────────────────────────
function ActionableInsights({ insights }: { insights: ReportInsight[] }) {
  const list =
    insights.length > 0
      ? insights
      : [
          {
            number: 1,
            title: "No insights available yet",
            description: "Continue tracking to generate personalized guidance.",
          },
        ];

  return (
    <View style={{ marginBottom: 28 }}>
      <Text
        style={{
          fontFamily: typo.family.semiBold,
          fontSize: typo.size.caption,
          lineHeight: typo.lineHeight.caption,
          color: colors.textSecondary,
          letterSpacing: 1.5,
          marginBottom: 16,
        }}
      >
        ACTIONABLE INSIGHTS
      </Text>

      {list.map((item, index) => (
        <View
          key={index}
          style={{
            backgroundColor: colors.card,
            borderRadius: 14,
            padding: 16,
            marginBottom: 10,
            borderWidth: 1,
            borderColor: colors.inputBorder,
            flexDirection: "row",
            gap: 14,
          }}
        >
          {/* Number badge */}
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "#EAF6FC",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 2,
            }}
          >
            <Text
              style={{
                fontFamily: typo.family.semiBold,
                fontSize: typo.size.body,
                color: colors.primary,
              }}
            >
              {item.number}
            </Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{
                fontFamily: typo.family.semiBold,
                fontSize: typo.size.body,
                lineHeight: typo.lineHeight.body,
                color: colors.textPrimary,
                marginBottom: 4,
              }}
            >
              {item.title}
            </Text>
            <Text
              style={{
                fontFamily: typo.family.body,
                fontSize: typo.size.caption,
                lineHeight: 18,
                color: colors.textSecondary,
              }}
            >
              {item.description || ""}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
}

// ─── Download Button ────────────────────────────────────────────────
function DownloadButton({
  onPress,
  label,
  isLoading,
}: {
  onPress: () => void;
  label: string;
  isLoading?: boolean;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      disabled={isLoading}
      style={{
        backgroundColor: isLoading ? colors.primary + "80" : colors.primary,
        borderRadius: 16,
        paddingVertical: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        marginBottom: 35,
        opacity: isLoading ? 0.6 : 1,
      }}
    >
      <Ionicons
        name={isLoading ? "cloud-download-outline" : "download-outline"}
        size={20}
        color="#FFFFFF"
      />
      <Text
        style={{
          fontFamily: typo.family.semiBold,
          fontSize: typo.size.bodyLg,
          lineHeight: typo.lineHeight.bodyLg,
          color: "#FFFFFF",
        }}
      >
        {isLoading ? "Downloading..." : label}
      </Text>
    </TouchableOpacity>
  );
}

// ─── Report Ready Modal ─────────────────────────────────────────────
function ReportReadyModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "rgba(0,0,0,0.35)",
        }}
      >
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            paddingHorizontal: 28,
            paddingTop: 24,
            paddingBottom: 32,
            alignItems: "center",
          }}
        >
          {/* Close button */}
          <TouchableOpacity
            onPress={onClose}
            style={{ position: "absolute", top: 20, right: 24 }}
          >
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          {/* Checkmark circle */}
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: "#E8F5E9",
              justifyContent: "center",
              alignItems: "center",
              marginTop: 12,
              marginBottom: 20,
            }}
          >
            <Ionicons name="checkmark" size={40} color="#10b981" />
          </View>

          {/* Title */}
          <Text
            style={{
              fontFamily: typo.family.bold,
              fontSize: typo.size.headline,
              lineHeight: typo.lineHeight.headline,
              color: colors.textPrimary,
              marginBottom: 12,
              textAlign: "center",
            }}
          >
            Report ready!
          </Text>

          {/* Description */}
          <Text
            style={{
              fontFamily: typo.family.body,
              fontSize: typo.size.bodyLg,
              lineHeight: 24,
              color: colors.textSecondary,
              textAlign: "center",
              marginBottom: 28,
              paddingHorizontal: 8,
            }}
          >
            Your weekly wellness analysis has been successfully exported. You
            can now save it to your device or share it with your provider.
          </Text>

          {/* Download PDF button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{
              backgroundColor: colors.primary,
              borderRadius: 28,
              paddingVertical: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              width: "100%",
              marginBottom: 12,
            }}
          >
            <Ionicons name="download-outline" size={20} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: typo.family.semiBold,
                fontSize: typo.size.bodyLg,
                lineHeight: typo.lineHeight.bodyLg,
                color: "#FFFFFF",
              }}
            >
              Download PDF
            </Text>
          </TouchableOpacity>

          {/* Share button */}
          <TouchableOpacity
            activeOpacity={0.85}
            style={{
              backgroundColor: "#6FD9A6",
              borderRadius: 28,
              paddingVertical: 16,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              width: "100%",
              marginBottom: 16,
            }}
          >
            <Ionicons name="share-social-outline" size={20} color="#FFFFFF" />
            <Text
              style={{
                fontFamily: typo.family.semiBold,
                fontSize: typo.size.bodyLg,
                lineHeight: typo.lineHeight.bodyLg,
                color: "#FFFFFF",
              }}
            >
              Share
            </Text>
          </TouchableOpacity>

          {/* Done */}
          <TouchableOpacity onPress={onClose} activeOpacity={0.7}>
            <Text
              style={{
                fontFamily: typo.family.medium,
                fontSize: typo.size.bodyLg,
                lineHeight: typo.lineHeight.bodyLg,
                color: colors.textSecondary,
              }}
            >
              Done
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Main Screen ───────────────────────────────────────────────────
export default function ReportsTabScreen() {
  const [modalVisible, setModalVisible] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadFeedbackError, setDownloadFeedbackError] = useState<
    string | null
  >(null);
  const {
    data: reportData,
    loading: isReportLoading,
    error: reportError,
    execute: fetchReport,
  } = useGet<DashboardReportResponse>("/dashboard/report");
  const {
    error: downloadError,
    execute: fetchDownload,
  } = useGet<string>("/reports/download?format=csv&include_insights=true");

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadFeedbackError(null);
    try {
      const downloadResult = await fetchDownload();
      if (downloadResult) {
        // Show success modal after download completes
        setModalVisible(true);
      } else {
        setDownloadFeedbackError("Unable to download report. Please try again.");
      }
    } catch {
      setDownloadFeedbackError("Unable to download report. Please try again.");
    } finally {
      setIsDownloading(false);
    }
  };

  const visibleDownloadError = downloadFeedbackError || downloadError;

  const generatedDate =
    reportData?.meta?.generatedDate?.trim() ||
    new Date().toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });

  const reportTitle =
    reportData?.dailyActivity?.title || "Daily Activity vs. Rest";
  const reportPeriod = reportData?.dailyActivity?.period || "Last 7 Days";
  const reportValueUnit = reportData?.dailyActivity?.valueUnit || "min";
  const reportChartData = reportData?.dailyActivity?.data ?? [];

  const reportInsights = reportData?.insights ?? [];
  const reportExecutiveSummary =
    reportData?.executiveSummary?.trim() ||
    reportInsights[0]?.title ||
    "No executive summary available.";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        <TopHeader />
        {reportError ? (
          <View
            style={{
              backgroundColor: colors.error + "15",
              borderColor: colors.error + "30",
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
              marginBottom: 16,
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontFamily: typo.family.medium,
                  fontSize: typo.size.body,
                  lineHeight: typo.lineHeight.body,
                  color: colors.error,
                }}
              >
                {reportError}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => {
                fetchReport();
              }}
              disabled={isReportLoading}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  fontFamily: typo.family.semiBold,
                  fontSize: typo.size.body,
                  lineHeight: typo.lineHeight.body,
                  color: colors.error,
                  opacity: isReportLoading ? 0.6 : 1,
                }}
              >
                {isReportLoading ? "Retrying..." : "Retry"}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
        <ReportHeader
          brand={reportData?.meta?.brand || "Prevention AI"}
          unit={reportData?.meta?.unit || "HEALTH INTELLIGENCE UNIT"}
          status={reportData?.meta?.status || "LOW RISK"}
          generatedDate={generatedDate}
        />
        <ExecutiveSummary summary={reportExecutiveSummary} />
        <MetricCards metrics={reportData?.metrics ?? []} />
        <DailyActivityChart
          chartData={reportChartData}
          title={reportTitle}
          period={reportPeriod}
          valueUnit={reportValueUnit}
        />
        <ActionableInsights insights={reportInsights} />
        {visibleDownloadError ? (
          <View
            style={{
              backgroundColor: colors.error + "15",
              borderColor: colors.error + "30",
              borderWidth: 1,
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 12,
              marginBottom: 16,
            }}
          >
            <Text
              style={{
                fontFamily: typo.family.medium,
                fontSize: typo.size.body,
                lineHeight: typo.lineHeight.body,
                color: colors.error,
              }}
            >
              {visibleDownloadError}
            </Text>
          </View>
        ) : null}
        <DownloadButton
          onPress={handleDownload}
          isLoading={isDownloading}
          label={reportData?.actions?.downloadLabel || "Get Full PDF"}
        />
      </ScrollView>

      <ReportReadyModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
      />
    </SafeAreaView>
  );
}
