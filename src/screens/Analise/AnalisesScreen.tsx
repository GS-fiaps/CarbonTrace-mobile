import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/Footer/Footer';
import { analiseService } from '../../api/api';
import { AnaliseResponse, StatusAlerta } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  statusColorMap,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Analises'>;
type FiltroStatus = 'TODOS' | StatusAlerta;

// ─── helpers ─────────────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarCarbono(areaKm2: number): string {
  const ton = areaKm2 * 15000;
  if (ton >= 1_000_000) return (ton / 1_000_000).toFixed(2) + ' Mt CO₂';
  if (ton >= 1_000)     return (ton / 1_000).toFixed(1)     + ' kt CO₂';
  return ton.toLocaleString('pt-BR') + ' t CO₂';
}

const FILTROS: FiltroStatus[] = ['TODOS', 'EMERGENCIA', 'CRITICO', 'ATENCAO', 'NORMAL'];

// ─── componentes internos ────────────────────
function FiltroChip({
  label, ativo, cor, onPress,
}: {
  label: string; ativo: boolean; cor: string; onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        ativo
          ? { backgroundColor: cor, borderColor: cor }
          : { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text style={[
        styles.chipText,
        { color: ativo ? colors.textOnDark : colors.textSecondary },
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

// ── recebe onPress para navegação ───────
function AnaliseCard({ item, onPress }: { item: AnaliseResponse; onPress: () => void }) {
  const cor = statusColorMap[item.statusAlerta] ?? colors.textMuted;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {/* Barra lateral colorida */}
      <View style={[styles.cardAccent, { backgroundColor: cor }]} />

      <View style={styles.cardBody}>
        {/* Cabeçalho */}
        <View style={styles.cardHeader}>
          <View style={[styles.statusBadge, { backgroundColor: cor + '22' }]}>
            <Text style={[styles.statusBadgeText, { color: cor }]}>
              {item.statusAlerta}
            </Text>
          </View>
          <Text style={styles.cardData}>{formatarData(item.dataAnalise)}</Text>
        </View>

        {/* Região e satélite */}
        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="map-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText} numberOfLines={1}>{item.regiaoNome}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="planet-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.sateliteNome}</Text>
          </View>
        </View>

        {/* Área e variação */}
        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="expand-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.areaDesmatadaKm2} km²</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="trending-up-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.percentualVariacao}% variação</Text>
          </View>
        </View>

        {/* Imagem capturada */}
        <View style={styles.cardMeta}>
          <Ionicons name="camera-outline" size={13} color={colors.textMuted} />
          <Text style={styles.cardMetaText}>
            Imagem capturada em {formatarData(item.dataCapturaImagem)}
          </Text>
        </View>

        {/* ── linha de carbono ── */}
        <View style={styles.carbonoRow}>
          <Ionicons name="leaf-outline" size={13} color={colors.success} />
          <Text style={styles.carbonoText}>
            {formatarCarbono(item.areaDesmatadaKm2)} estimados
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ──────────────────────────
export default function AnalisesScreen({ navigation }: Props) {
  const [analises, setAnalises] = useState<AnaliseResponse[]>([]);
  const [loading, setLoading]   = useState(true);
  const [erro, setErro]         = useState<string | null>(null);
  const [filtro, setFiltro]     = useState<FiltroStatus>('TODOS');

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await analiseService.listarTodos();
      setAnalises(dados);
    } catch (e) {
      setErro('Não foi possível carregar as análises.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  const analisesFiltradas =
    filtro === 'TODOS'
      ? analises
      : analises.filter((a) => a.statusAlerta === filtro);

  const corFiltro = (status: FiltroStatus) =>
    status === 'TODOS' ? colors.primaryDark : (statusColorMap[status] ?? colors.primaryDark);

  const totalAreaDesmatada = analises
    .reduce((acc, a) => acc + a.areaDesmatadaKm2, 0)
    .toFixed(1);

  const carbonoTotalTon = analises.reduce((acc, a) => acc + a.areaDesmatadaKm2, 0) * 15000;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Análises</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${analisesFiltradas.length} análise${analisesFiltradas.length !== 1 ? 's' : ''} encontrada${analisesFiltradas.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="analytics-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {/* ── Filtros ── */}
      <View style={styles.filtrosWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosScroll}
        >
          {FILTROS.map((f) => (
            <FiltroChip
              key={f}
              label={f}
              ativo={filtro === f}
              cor={corFiltro(f)}
              onPress={() => setFiltro(f)}
            />
          ))}
        </ScrollView>
      </View>

      {/* ── Resumo ── */}
      {!loading && !erro && (
        <>
          <View style={styles.resumoRow}>
            <View style={styles.resumoCard}>
              <Text style={styles.resumoValor}>{analises.length}</Text>
              <Text style={styles.resumoLabel}>Total</Text>
            </View>
            <View style={styles.resumoCard}>
              <Text style={styles.resumoValor}>{totalAreaDesmatada}</Text>
              <Text style={styles.resumoLabel}>km² desmatados</Text>
            </View>
            <View style={styles.resumoCard}>
              <Text style={styles.resumoValor}>
                {new Set(analises.map((a) => a.regiaoNome)).size}
              </Text>
              <Text style={styles.resumoLabel}>Regiões</Text>
            </View>
          </View>

          {/* ── card de carbono total ── */}
          <View style={styles.carbonoResumoCard}>
            <View style={styles.carbonoResumoIcon}>
              <Ionicons name="leaf" size={18} color={colors.success} />
            </View>
            <View style={styles.carbonoResumoTexts}>
              <Text style={styles.carbonoResumoLabel}>CO₂ estimado total das análises</Text>
              <Text style={styles.carbonoResumoValor}>
                {formatarCarbono(carbonoTotalTon / 15000)}
              </Text>
            </View>
            <Text style={styles.carbonoResumoSub}>Ref. INPE</Text>
          </View>
        </>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primaryDark} />
          <Text style={styles.emptySubtitle}>Carregando análises...</Text>
        </View>
      ) : erro ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="cloud-offline-outline" size={64} color={colors.danger} />
          <Text style={styles.emptyTitle}>Erro ao carregar</Text>
          <Text style={styles.emptySubtitle}>{erro}</Text>
          <TouchableOpacity style={styles.btnRecarregar} onPress={carregar}>
            <Text style={styles.btnRecarregarText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : analisesFiltradas.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="checkmark-circle-outline" size={64} color={colors.success} />
          <Text style={styles.emptyTitle}>Nenhuma análise</Text>
          <Text style={styles.emptySubtitle}>
            Não há análises para o status selecionado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={analisesFiltradas}
          keyExtractor={(item) => String(item.idAnalise)}
          renderItem={({ item }) => (
            <AnaliseCard
              item={item}
              onPress={() => navigation.navigate('AnaliseDetalhe', { idAnalise: item.idAnalise })}
            />
          )}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Footer />}
        />
      )}

      {/* ── FAB ── */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('NovaAnalise')}
      >
        <Ionicons name="add" size={28} color={colors.textOnDark} />
      </TouchableOpacity>
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root:               { flex: 1, backgroundColor: colors.background },
  header: {
    backgroundColor: colors.primary,
    paddingTop: space.xxl,
    paddingBottom: space.lg,
    paddingHorizontal: layout.screenPaddingH,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: radius['2xl'],
    borderBottomRightRadius: radius['2xl'],
  },
  backBtn: {
    width: 36, height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.textOnDark,
    textAlign: 'center',
  },
  headerSubtitle: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.accentLight,
    textAlign: 'center',
    marginTop: 2,
  },
  headerIcon: {
    width: 36, height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  filtrosWrap:   { backgroundColor: colors.surface, ...shadows.sm },
  filtrosScroll: {
    paddingHorizontal: layout.screenPaddingH,
    paddingVertical: space.sm,
    flexDirection: 'row',
    columnGap: space.sm,
  },
  chip: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resumoRow: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.md,
    paddingBottom: space.xs,
    columnGap: space.sm,
  },
  resumoCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.sm,
    alignItems: 'center',
    ...shadows.xs,
  },
  resumoValor: {
    fontSize: typography.h4.fontSize,
    fontWeight: '800',
    color: colors.primary,
  },
  resumoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    marginTop: 2,
    textAlign: 'center',
  },
  fab: {
  position: 'absolute',
  bottom: space.xl + 16,
  right: layout.screenPaddingH,
  width: 56,
  height: 56,
  borderRadius: radius.full,
  backgroundColor: colors.primary,
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
  ...shadows.lg,
},
  carbonoResumoCard: {
    marginHorizontal: layout.screenPaddingH,
    marginBottom: space.xs,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.xs,
  },
  carbonoResumoIcon: {
    width: 34, height: 34,
    borderRadius: radius.sm,
    backgroundColor: colors.success + '22',
    alignItems: 'center', justifyContent: 'center',
  },
  carbonoResumoTexts: { flex: 1, rowGap: 2 },
  carbonoResumoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  carbonoResumoValor: {
    fontSize: typography.h4.fontSize,
    fontWeight: '800',
    color: colors.success,
  },
  carbonoResumoSub: {
    fontSize: 10,
    color: colors.textMuted,
  },
  carbonoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
    marginTop: 2,
  },
  carbonoText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.success,
  },

  lista: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
    paddingBottom: space.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...shadows.sm,
  },
  cardAccent:  { width: 5, alignSelf: 'stretch' },
  cardBody:    { flex: 1, padding: space.md, rowGap: space.xs },
  cardHeader:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statusBadge: { paddingHorizontal: space.sm, paddingVertical: 3, borderRadius: radius.full },
  statusBadgeText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  cardData:    { fontSize: typography.caption.fontSize, fontWeight: typography.caption.fontWeight, color: colors.textMuted },
  cardMetaRow: { flexDirection: 'row', columnGap: space.md },
  cardMeta:    { flexDirection: 'row', alignItems: 'center', columnGap: 4 },
  cardMetaText: { fontSize: typography.caption.fontSize, fontWeight: typography.caption.fontWeight, color: colors.textMuted },

  emptyWrap: {
    flex: 1,
    alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
  },
  emptyTitle:    { fontSize: typography.h3.fontSize, fontWeight: typography.h3.fontWeight, color: colors.textPrimary },
  emptySubtitle: { fontSize: typography.bodySmall.fontSize, fontWeight: typography.bodySmall.fontWeight, color: colors.textSecondary, textAlign: 'center' },
  btnRecarregar: {
    marginTop: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
  },
  btnRecarregarText: { fontSize: typography.button.fontSize, fontWeight: typography.button.fontWeight, color: colors.textOnDark },
});