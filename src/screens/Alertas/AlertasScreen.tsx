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
  nivelColorMap,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Alertas'>;

// ─── tipos ───────────────────────────────────
type NivelFiltro = 'TODOS' | 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';

interface AlertaItem {
  id: number;
  descricao: string;
  nivel: NivelFiltro;
  regiao: string;
  data: string;
  areaKm2: number;
  statusAlerta: string;
}

// ─── mock ─────────────────────────────────────
const MOCK_ALERTAS: AlertaItem[] = [
  {
    id: 1,
    descricao: 'Desmatamento acima de 40% detectado na reserva norte',
    nivel: 'CRITICO',
    regiao: 'Pará Norte',
    data: '01/06/2026',
    areaKm2: 125.5,
    statusAlerta: 'EMERGENCIA',
  },
  {
    id: 2,
    descricao: 'Queimada em área de preservação permanente',
    nivel: 'ALTO',
    regiao: 'Mato Grosso Sul',
    data: '31/05/2026',
    areaKm2: 87.3,
    statusAlerta: 'CRITICO',
  },
  {
    id: 3,
    descricao: 'Variação anormal de cobertura vegetal identificada',
    nivel: 'MEDIO',
    regiao: 'Amazonas Leste',
    data: '30/05/2026',
    areaKm2: 45.8,
    statusAlerta: 'ATENCAO',
  },
  {
    id: 4,
    descricao: 'Redução leve de vegetação em área monitorada',
    nivel: 'BAIXO',
    regiao: 'Tocantins Sul',
    data: '29/05/2026',
    areaKm2: 12.2,
    statusAlerta: 'NORMAL',
  },
  {
    id: 5,
    descricao: 'Corte seletivo irregular detectado por satélite',
    nivel: 'ALTO',
    regiao: 'Rondônia Oeste',
    data: '28/05/2026',
    areaKm2: 63.1,
    statusAlerta: 'CRITICO',
  },
  {
    id: 6,
    descricao: 'Expansão agrícola sobre área de proteção',
    nivel: 'CRITICO',
    regiao: 'Maranhão Sul',
    data: '27/05/2026',
    areaKm2: 210.0,
    statusAlerta: 'EMERGENCIA',
  },
  {
    id: 7,
    descricao: 'Monitoramento normal sem alterações significativas',
    nivel: 'BAIXO',
    regiao: 'Acre Norte',
    data: '26/05/2026',
    areaKm2: 5.4,
    statusAlerta: 'NORMAL',
  },
];

const FILTROS: NivelFiltro[] = ['TODOS', 'CRITICO', 'ALTO', 'MEDIO', 'BAIXO'];

// ─── componentes internos ────────────────────
function FiltroChip({
  label,
  ativo,
  cor,
  onPress,
}: {
  label: string;
  ativo: boolean;
  cor: string;
  onPress: () => void;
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

function AlertaCard({ item }: { item: AlertaItem }) {
  const cor = nivelColorMap[item.nivel] ?? colors.textMuted;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      {/* Barra lateral colorida */}
      <View style={[styles.cardAccent, { backgroundColor: cor }]} />

      <View style={styles.cardBody}>
        {/* Cabeçalho do card */}
        <View style={styles.cardHeader}>
          <View style={[styles.nivelBadge, { backgroundColor: cor + '22' }]}>
            <Text style={[styles.nivelBadgeText, { color: cor }]}>
              {item.nivel}
            </Text>
          </View>
          <Text style={styles.cardData}>{item.data}</Text>
        </View>

        {/* Descrição */}
        <Text style={styles.cardDescricao} numberOfLines={2}>
          {item.descricao}
        </Text>

        {/* Rodapé do card */}
        <View style={styles.cardFooter}>
          <View style={styles.cardMeta}>
            <Ionicons name="map-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.regiao}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="expand-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.areaKm2} km²</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ──────────────────────────
export default function AlertasScreen({ navigation }: Props) {
  const [filtro, setFiltro] = useState<NivelFiltro>('TODOS');

  const alertasFiltrados =
    filtro === 'TODOS'
      ? MOCK_ALERTAS
      : MOCK_ALERTAS.filter((a) => a.nivel === filtro);

  const corFiltro = (nivel: NivelFiltro) =>
    nivel === 'TODOS' ? colors.primary : (nivelColorMap[nivel] ?? colors.primary);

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
          <Text style={styles.headerTitle}>Alertas</Text>
          <Text style={styles.headerSubtitle}>
            {alertasFiltrados.length} alerta{alertasFiltrados.length !== 1 ? 's' : ''} encontrado{alertasFiltrados.length !== 1 ? 's' : ''}
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={22} color={colors.textOnDark} />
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

      {/* ── Lista ── */}
      {alertasFiltrados.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="checkmark-circle-outline" size={64} color={colors.success} />
          <Text style={styles.emptyTitle}>Nenhum alerta</Text>
          <Text style={styles.emptySubtitle}>
            Não há alertas para o nível selecionado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={alertasFiltrados}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <AlertaCard item={item} />}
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
    columnGap: space.sm,
    flexDirection: 'row',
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

  /* ── Lista ── */
  lista: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.md,
    rowGap: space.sm,
  },

  /* ── Card ── */
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    ...shadows.sm,
  },
  cardAccent: {
    width: 5,
    alignSelf: 'stretch',
  },
  cardBody: {
    flex: 1,
    padding: space.md,
    rowGap: space.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  cardData: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  cardDescricao: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    columnGap: space.md,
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