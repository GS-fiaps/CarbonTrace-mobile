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
import { ocorrenciaService } from '../../api/api';
import { OcorrenciaResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Ocorrencias'>;
type FiltroRegiao = 'TODOS' | string;

// ─── helper de data ───────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

// ─── componentes internos ─────────────────────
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
          ? { backgroundColor: colors.warning, borderColor: colors.warning }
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

function OcorrenciaCard({item,onPress,}: {item: OcorrenciaResponse; onPress: () => void;
}) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      <View style={styles.cardIconWrap}>
        <Ionicons name="alert-circle-outline" size={24} color={colors.warning} />
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.cardDescricao} numberOfLines={2}>
          {item.descricao}
        </Text>

        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="map-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.regiaoNome}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="expand-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.areaEstimadaKm2} km²</Text>
          </View>
        </View>

        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="person-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.usuarioNome}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{formatarData(item.dataOcorrencia)}</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ───────────────────────────
export default function OcorrenciasScreen({ navigation }: Props) {
  const [ocorrencias, setOcorrencias] = useState<OcorrenciaResponse[]>([]);
  const [loading, setLoading]         = useState(true);
  const [erro, setErro]               = useState<string | null>(null);
  const [filtro, setFiltro]           = useState<FiltroRegiao>('TODOS');

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await ocorrenciaService.listarTodos();
      setOcorrencias(dados);
    } catch (e) {
      setErro('Não foi possível carregar as ocorrências.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const regioesFiltro: FiltroRegiao[] = [
    'TODOS',
    ...Array.from(new Set(ocorrencias.map((o) => o.regiaoNome))),
  ];

  const ocorrenciasFiltradas =
    filtro === 'TODOS'
      ? ocorrencias
      : ocorrencias.filter((o) => o.regiaoNome === filtro);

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
          <Text style={styles.headerTitle}>Ocorrências</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${ocorrenciasFiltradas.length} ocorrência${ocorrenciasFiltradas.length !== 1 ? 's' : ''} encontrada${ocorrenciasFiltradas.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>

        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('NovaOcorrencia')}
        >
          <Ionicons name="add" size={22} color={colors.textOnDark} />
        </TouchableOpacity>
      </View>

      {/* ── Filtros ── */}
      <View style={styles.filtrosWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosScroll}
        >
          {regioesFiltro.map((f) => (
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
      {!loading && !erro && (
        <View style={styles.resumoRow}>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>{ocorrencias.length}</Text>
            <Text style={styles.resumoLabel}>Total</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {ocorrencias.reduce((acc, o) => acc + o.areaEstimadaKm2, 0).toFixed(1)}
            </Text>
            <Text style={styles.resumoLabel}>km² afetados</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {new Set(ocorrencias.map((o) => o.regiaoNome)).size}
            </Text>
            <Text style={styles.resumoLabel}>Regiões</Text>
          </View>
        </View>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.warning} />
          <Text style={styles.emptySubtitle}>Carregando ocorrências...</Text>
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
      ) : ocorrenciasFiltradas.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="checkmark-circle-outline" size={64} color={colors.success} />
          <Text style={styles.emptyTitle}>Nenhuma ocorrência</Text>
          <Text style={styles.emptySubtitle}>
            Não há ocorrências para a região selecionada.
          </Text>
        </View>
      ) : (
        <FlatList
          data={ocorrenciasFiltradas}
          keyExtractor={(item) => String(item.idOcorrencia)}
          renderItem={({ item }) => ( <OcorrenciaCard item={item}
          onPress={() => navigation.navigate('OcorrenciaDetalhe',
          { idOcorrencia: item.idOcorrencia })}/>
        )}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Footer />}
        />
      )}

      {/* ── FAB ── */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NovaOcorrencia')}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={28} color={colors.textOnDark} />
      </TouchableOpacity>
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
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
  addBtn: {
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
    color: colors.warning,
  },
  resumoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    marginTop: 2,
  },
  lista: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.sm,
    paddingBottom: space.xxl + space.xl,
  },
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
    backgroundColor: colors.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardBody: {
    flex: 1,
    rowGap: 4,
  },
  cardDescricao: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  cardMetaRow: {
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
  btnRecarregar: {
    marginTop: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
  },
  btnRecarregarText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.textOnDark,
  },
  fab: {
    position: 'absolute',
    bottom: space.xl,
    right: space.lg,
    width: 56,
    height: 56,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
});