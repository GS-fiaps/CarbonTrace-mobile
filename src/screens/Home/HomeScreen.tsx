import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/Footer/Footer';
import { alertaService, ocorrenciaService, regiaoService } from '../../api/api';
import { AlertaResponse, OcorrenciaResponse, RegiaoResponse } from '../../types/index';
import {
  colors,
  layout,
  nivelColorMap,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Home'>;
type IoniconName = keyof typeof Ionicons.glyphMap;

// ─── helpers ─────────────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function dataAtual(): string {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

// ─── tipos locais ────────────────────────────
interface StatCardProps {
  icon: IoniconName;
  label: string;
  value: string | number;
  accentColor: string;
  onPress?: () => void;
}

interface AcaoRapida {
  icon: IoniconName;
  label: string;
  bg: string;
  rota?: keyof RootStackParamList;
}

const ACOES: AcaoRapida[] = [
  { icon: 'add-circle-outline',    label: 'Nova\nOcorrência', bg: colors.primary,      rota: 'NovaOcorrencia' },
  { icon: 'notifications-outline', label: 'Ver\nAlertas',     bg: colors.primaryLight, rota: 'Alertas' },
  { icon: 'map-outline',           label: 'Regiões',          bg: colors.accent,       rota: 'Regioes' },
  { icon: 'analytics-outline',     label: 'Análises',         bg: colors.primaryDark,  rota: 'Analises' },
];

// ─── componentes internos ────────────────────
function StatCard({ icon, label, value, accentColor, onPress }: StatCardProps) {
  return (
    <TouchableOpacity
      style={[styles.statCard, { borderLeftColor: accentColor }]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={[styles.statIconWrap, { backgroundColor: accentColor + '22' }]}>
        <Ionicons name={icon} size={layout.iconSizeMd} color={accentColor} />
      </View>
      <Text style={[styles.statValue, { color: accentColor }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

function NivelDot({ nivel }: { nivel: string }) {
  const cor = nivelColorMap[nivel] ?? colors.textMuted;
  return <View style={[styles.nivelDot, { backgroundColor: cor }]} />;
}

function SectionHeader({
  title,
  actionLabel,
  onAction,
}: {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {actionLabel && (
        <TouchableOpacity onPress={onAction}>
          <Text style={styles.sectionAction}>{actionLabel}</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

// ─── tela principal ──────────────────────────
export default function HomeScreen({ navigation, route }: Props) {
  const { usuario } = route.params;
  const [alertas, setAlertas]         = useState<AlertaResponse[]>([]);
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaResponse[]>([]);
  const [regioes, setRegioes]         = useState<RegiaoResponse[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    async function carregar() {
      try {
        const [dadosAlertas, dadosOcorrencias, dadosRegioes] = await Promise.all([
          alertaService.listarTodos(),
          ocorrenciaService.listarTodos(),
          regiaoService.listarTodos(),
        ]);
        setAlertas(dadosAlertas);
        setOcorrencias(dadosOcorrencias);
        setRegioes(dadosRegioes);
      } catch (e) {
        // silencioso — mostra dados vazios
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, []);

  const alertasCriticos = alertas.filter(
    (a) => a.nivelCriticidade === 'CRITICO' || a.nivelCriticidade === 'ALTO'
  ).length;

  const STATS: { icon: IoniconName; label: string; value: number; accentColor: string }[] = [
    { icon: 'warning-outline',   label: 'Alertas Críticos', value: alertasCriticos,    accentColor: colors.danger },
    { icon: 'location-outline',  label: 'Ocorrências',      value: ocorrencias.length, accentColor: colors.warning },
    { icon: 'map-outline',       label: 'Regiões',          value: regioes.length,     accentColor: colors.primary },
    { icon: 'analytics-outline', label: 'Alertas Total',    value: alertas.length,     accentColor: colors.primaryLight },
  ];

  const alertasRecentes  = alertas.slice(0, 3);
  const ocorrenciasRecentes = ocorrencias.slice(0, 2);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Banner ── */}
        <View style={styles.banner}>
          <View style={styles.bannerTop}>
            <View>
              {/*  Usar o nome do usuário logado */}
              <Text style={styles.bannerGreeting}>
                Olá, {usuario.nome.split(' ')[0]}
              </Text>
              <Text style={styles.bannerDate}>{dataAtual()}</Text>
            </View>

            {/* Botão de perfil navega para PerfilScreen */}
            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => navigation.navigate('Perfil', { usuario })}
            >
              <Ionicons name="person-circle-outline" size={40} color={colors.textOnDark} />
            </TouchableOpacity>
          </View>

          {/* Card de destaque */}
          <View style={styles.highlightCard}>
            <View style={styles.highlightLeft}>
              <View style={styles.highlightIconWrap}>
                <Ionicons name="earth" size={28} color={colors.primary} />
              </View>
              <View>
                <Text style={styles.highlightLabel}>Monitoramento ativo</Text>
                <Text style={styles.highlightValue}>
                  {loading ? '...' : `${regioes.length} regiões via satélite`}
                </Text>
              </View>
            </View>
            <View style={styles.activeDot} />
          </View>
        </View>

        {/* ── Grade de estatísticas ── */}
        {loading ? (
          <View style={styles.statsLoading}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : (
          <View style={styles.statsGrid}>
            {STATS.map((s) => (
              <StatCard key={s.label} {...s} />
            ))}
          </View>
        )}

        {/* ── Alertas recentes ── */}
        <SectionHeader
          title="Alertas Recentes"
          actionLabel="Ver todos"
          onAction={() => navigation.navigate('Alertas')}
        />

        {loading ? (
          <View style={styles.listLoading}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        ) : alertasRecentes.length === 0 ? (
          <View style={styles.emptyInline}>
            <Text style={styles.emptyInlineText}>Nenhum alerta registrado.</Text>
          </View>
        ) : (
          <View style={styles.listGroup}>
            {alertasRecentes.map((a) => (
              <TouchableOpacity
                key={a.idAlerta}
                style={styles.alertaCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Alertas')}
              >
                <NivelDot nivel={a.nivelCriticidade} />
                <View style={styles.alertaContent}>
                  <Text style={styles.alertaDescricao} numberOfLines={1}>
                    {a.descricao}
                  </Text>
                  <View style={styles.alertaMeta}>
                    <Ionicons name="calendar-outline" size={12} color={colors.textMuted} />
                    <Text style={styles.alertaMetaText}> {formatarData(a.dataEmissao)}</Text>
                    <Text style={styles.alertaMetaDivider}> · </Text>
                    <Text style={styles.alertaMetaText}>{a.statusAlerta}</Text>
                  </View>
                </View>
                <View style={[
                  styles.nivelBadge,
                  { backgroundColor: (nivelColorMap[a.nivelCriticidade] ?? colors.textMuted) + '22' },
                ]}>
                  <Text style={[
                    styles.nivelBadgeText,
                    { color: nivelColorMap[a.nivelCriticidade] ?? colors.textMuted },
                  ]}>
                    {a.nivelCriticidade}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ── Ações rápidas ── */}
        <SectionHeader title="Ações Rápidas" />

        <View style={styles.acoesGrid}>
          {ACOES.map((a) => (
            <TouchableOpacity
              key={a.label}
              style={styles.acaoBtn}
              activeOpacity={0.8}
              onPress={() => {
                if (a.rota) navigation.navigate(a.rota);
              }}
            >
              <View style={[styles.acaoIconWrap, { backgroundColor: a.bg }]}>
                <Ionicons name={a.icon} size={24} color={colors.textOnDark} />
              </View>
              <Text style={styles.acaoLabel}>{a.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Ocorrências recentes ── */}
        <SectionHeader
          title="Ocorrências Recentes"
          actionLabel="Ver todas"
          onAction={() => navigation.navigate('Ocorrencias')}
        />

        {loading ? (
          <View style={styles.listLoading}>
            <ActivityIndicator size="small" color={colors.warning} />
          </View>
        ) : ocorrenciasRecentes.length === 0 ? (
          <View style={styles.emptyInline}>
            <Text style={styles.emptyInlineText}>Nenhuma ocorrência registrada.</Text>
          </View>
        ) : (
          <View style={styles.listGroupBottom}>
            {ocorrenciasRecentes.map((o) => (
              <TouchableOpacity
                key={o.idOcorrencia}
                style={styles.ocorrenciaCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate('Ocorrencias')}
              >
                <View style={styles.ocorrenciaIconWrap}>
                  <Ionicons name="location-outline" size={20} color={colors.primary} />
                </View>
                <View style={styles.ocorrenciaContent}>
                  <Text style={styles.ocorrenciaDescricao} numberOfLines={1}>
                    {o.descricao}
                  </Text>
                  <View style={styles.alertaMeta}>
                    <Ionicons name="map-outline" size={12} color={colors.textMuted} />
                    <Text style={styles.alertaMetaText}> {o.regiaoNome}</Text>
                    <Text style={styles.alertaMetaDivider}> · </Text>
                    <Text style={styles.alertaMetaText}>{formatarData(o.dataOcorrencia)}</Text>
                  </View>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Footer />
      </ScrollView>
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  banner: {
    backgroundColor: colors.primary,
    paddingTop: space.xxl,
    paddingBottom: space.xl,
    paddingHorizontal: layout.screenPaddingH,
    borderBottomLeftRadius: radius['2xl'],
    borderBottomRightRadius: radius['2xl'],
    rowGap: space.md,
  },
  bannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bannerGreeting: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.textOnDark,
  },
  bannerDate: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.accentLight,
    marginTop: 2,
  },
  avatarBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...shadows.md,
  },
  highlightLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
  },
  highlightIconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  highlightValue: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.textPrimary,
    marginTop: 2,
  },
  activeDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    backgroundColor: colors.success,
    ...shadows.sm,
  },
  statsLoading: {
    paddingVertical: space.xl,
    alignItems: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    rowGap: space.sm,
    columnGap: space.sm,
  },
  statCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    width: '47.5%',
    borderLeftWidth: 4,
    ...shadows.sm,
  },
  statIconWrap: {
    width: 38,
    height: 38,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
  statValue: {
    fontSize: 30,
    fontWeight: '800',
    marginBottom: space.xs,
  },
  statLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: layout.screenPaddingH,
    marginTop: space.lg,
    marginBottom: space.sm,
  },
  sectionTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.textPrimary,
  },
  sectionAction: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: '600',
    color: colors.primaryLight,
  },
  listLoading: {
    paddingVertical: space.lg,
    alignItems: 'center',
  },
  emptyInline: {
    paddingHorizontal: layout.screenPaddingH,
    paddingVertical: space.md,
  },
  emptyInlineText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.textMuted,
  },
  listGroup: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
  },
  listGroupBottom: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
    marginBottom: space.xl,
  },
  alertaCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  nivelDot: {
    width: 10,
    height: 10,
    borderRadius: radius.full,
    flexShrink: 0,
  },
  alertaContent: {
    flex: 1,
    rowGap: 3,
  },
  alertaDescricao: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  alertaMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  alertaMetaText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  alertaMetaDivider: {
    fontSize: typography.caption.fontSize,
    color: colors.textMuted,
  },
  nivelBadge: {
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  nivelBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  acoesGrid: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenPaddingH,
    columnGap: space.sm,
  },
  acaoBtn: {
    flex: 1,
    alignItems: 'center',
    rowGap: space.xs,
  },
  acaoIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  acaoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  ocorrenciaCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  ocorrenciaIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ocorrenciaContent: {
    flex: 1,
    rowGap: 3,
  },
  ocorrenciaDescricao: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});