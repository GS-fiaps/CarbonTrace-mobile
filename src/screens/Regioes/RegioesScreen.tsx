import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/footer/Footer';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Regioes'>;

// ─── tipos baseados na API Java ──────────────
interface RegiaoItem {
  idRegiao: number;
  nome: string;
  latitude: number;
  longitude: number;
  areaKm2: number;
  estadoId: number;
  estadoNome: string;
  estadoSigla: string;
}

type FiltroEstado = 'TODOS' | string;

// ─── mock baseado no modelo da API ───────────
const MOCK_REGIOES: RegiaoItem[] = [
  {
    idRegiao: 1,
    nome: 'Amazônia Central',
    latitude: -3.465305,
    longitude: -62.215881,
    areaKm2: 15420.50,
    estadoId: 1,
    estadoNome: 'Amazonas',
    estadoSigla: 'AM',
  },
  {
    idRegiao: 2,
    nome: 'Pará Norte',
    latitude: -1.455305,
    longitude: -48.502300,
    areaKm2: 8750.00,
    estadoId: 2,
    estadoNome: 'Pará',
    estadoSigla: 'PA',
  },
  {
    idRegiao: 3,
    nome: 'Mato Grosso Sul',
    latitude: -15.601411,
    longitude: -56.097892,
    areaKm2: 5320.75,
    estadoId: 3,
    estadoNome: 'Mato Grosso',
    estadoSigla: 'MT',
  },
  {
    idRegiao: 4,
    nome: 'Rondônia Oeste',
    latitude: -11.505560,
    longitude: -63.580650,
    areaKm2: 4180.30,
    estadoId: 4,
    estadoNome: 'Rondônia',
    estadoSigla: 'RO',
  },
  {
    idRegiao: 5,
    nome: 'Tocantins Sul',
    latitude: -10.184990,
    longitude: -48.333870,
    areaKm2: 3250.90,
    estadoId: 5,
    estadoNome: 'Tocantins',
    estadoSigla: 'TO',
  },
  {
    idRegiao: 6,
    nome: 'Maranhão Sul',
    latitude: -5.362700,
    longitude: -44.374300,
    areaKm2: 6890.20,
    estadoId: 6,
    estadoNome: 'Maranhão',
    estadoSigla: 'MA',
  },
  {
    idRegiao: 7,
    nome: 'Acre Norte',
    latitude: -9.975700,
    longitude: -67.824500,
    areaKm2: 2980.60,
    estadoId: 7,
    estadoNome: 'Acre',
    estadoSigla: 'AC',
  },
  {
    idRegiao: 8,
    nome: 'Roraima Central',
    latitude: 2.819700,
    longitude: -60.673900,
    areaKm2: 7640.10,
    estadoId: 8,
    estadoNome: 'Roraima',
    estadoSigla: 'RR',
  },
];

// ─── estados únicos para filtro ──────────────
const ESTADOS_FILTRO: FiltroEstado[] = [
  'TODOS',
  ...Array.from(new Set(MOCK_REGIOES.map((r) => r.estadoSigla))),
];

// ─── componentes internos ────────────────────
function FiltroChip({
  label,
  ativo,
  onPress,
}: {
  label: string;
  ativo: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[
        styles.chip,
        ativo
          ? { backgroundColor: colors.primary, borderColor: colors.primary }
          : { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Text
        style={[
          styles.chipText,
          { color: ativo ? colors.textOnDark : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function RegiaoCard({ item }: { item: RegiaoItem }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      {/* Ícone */}
      <View style={styles.cardIconWrap}>
        <Ionicons name="map" size={24} color={colors.primary} />
      </View>

      {/* Conteúdo */}
      <View style={styles.cardBody}>
        {/* Nome e estado */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <View style={styles.estadoBadge}>
            <Text style={styles.estadoBadgeText}>{item.estadoSigla}</Text>
          </View>
        </View>

        {/* Estado completo */}
        <View style={styles.cardMeta}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.cardMetaText}>{item.estadoNome}</Text>
        </View>

        {/* Coordenadas e área */}
        <View style={styles.cardInfoRow}>
          <View style={styles.cardInfo}>
            <Ionicons name="navigate-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>
              {item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}
            </Text>
          </View>
          <View style={styles.cardInfo}>
            <Ionicons name="expand-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.areaKm2.toLocaleString('pt-BR')} km²</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ──────────────────────────
export default function RegioesScreen({ navigation }: Props) {
  const [filtro, setFiltro] = useState<FiltroEstado>('TODOS');

  const regioesFiltradas =
    filtro === 'TODOS'
      ? MOCK_REGIOES
      : MOCK_REGIOES.filter((r) => r.estadoSigla === filtro);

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
          <Text style={styles.headerTitle}>Regiões</Text>
          <Text style={styles.headerSubtitle}>
            {regioesFiltradas.length} região{regioesFiltradas.length !== 1 ? 'ões' : ''} monitorada{regioesFiltradas.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="map-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {/* ── Filtros por estado ── */}
      <View style={styles.filtrosWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosScroll}
        >
          {ESTADOS_FILTRO.map((f) => (
            <FiltroChip
              key={f}
              label={f}
              ativo={filtro === f}
              onPress={() => setFiltro(f)}
            />
          ))}
        </ScrollView>
      </View>

      {/* ── Resumo ── */}
      <View style={styles.resumoRow}>
        <View style={styles.resumoCard}>
          <Text style={styles.resumoValor}>{MOCK_REGIOES.length}</Text>
          <Text style={styles.resumoLabel}>Total</Text>
        </View>
        <View style={styles.resumoCard}>
          <Text style={styles.resumoValor}>
            {MOCK_REGIOES.reduce((acc, r) => acc + r.areaKm2, 0).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}
          </Text>
          <Text style={styles.resumoLabel}>km² total</Text>
        </View>
        <View style={styles.resumoCard}>
          <Text style={styles.resumoValor}>
            {new Set(MOCK_REGIOES.map((r) => r.estadoSigla)).size}
          </Text>
          <Text style={styles.resumoLabel}>Estados</Text>
        </View>
      </View>

      {/* ── Lista ── */}
      {regioesFiltradas.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="map-outline" size={64} color={colors.accent} />
          <Text style={styles.emptyTitle}>Nenhuma região</Text>
          <Text style={styles.emptySubtitle}>
            Não há regiões cadastradas para este estado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={regioesFiltradas}
          keyExtractor={(item) => String(item.idRegiao)}
          renderItem={({ item }) => <RegiaoCard item={item} />}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Footer />}
        />
      )}
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  /* ── Header ── */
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
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /* ── Filtros ── */
  filtrosWrap: {
    backgroundColor: colors.surface,
    ...shadows.sm,
  },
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

  /* ── Resumo ── */
  resumoRow: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenPaddingH,
    paddingVertical: space.md,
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
  },

  /* ── Lista ── */
  lista: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
    paddingBottom: space.sm,
  },

  /* ── Card ── */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  cardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardBody: {
    flex: 1,
    rowGap: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardNome: {
    fontSize: typography.body.fontSize,
    fontWeight: '700',
    color: colors.textPrimary,
    flex: 1,
    marginRight: space.sm,
  },
  estadoBadge: {
    backgroundColor: colors.primary + '22',
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  estadoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.5,
  },
  cardMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
  },
  cardMetaText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  cardInfoRow: {
    flexDirection: 'row',
    columnGap: space.md,
  },
  cardInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 4,
  },

  /* ── Empty state ── */
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
  },
  emptyTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.textPrimary,
  },
  emptySubtitle: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});