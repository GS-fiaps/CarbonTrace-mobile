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
import { orgaoAmbientalService } from '../../api/api';
import { OrgaoAmbientalResponse, TipoOrgao } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'OrgaosAmbientais'>;
type FiltroTipo = 'TODOS' | TipoOrgao;

const FILTROS: FiltroTipo[] = ['TODOS', 'FEDERAL', 'ESTADUAL', 'MUNICIPAL', 'ONG'];

// ─── cor por tipo de órgão ────────────────────
function corTipo(tipo: string): string {
  switch (tipo) {
    case 'FEDERAL':   return colors.danger;
    case 'ESTADUAL':  return colors.primary;
    case 'MUNICIPAL': return colors.warning;
    case 'ONG':       return colors.success;
    default:          return colors.textMuted;
  }
}

// ─── componentes internos ─────────────────────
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
      <Text style={[
        styles.chipText,
        { color: ativo ? colors.textOnDark : colors.textSecondary },
      ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

function OrgaoCard({ item }: { item: OrgaoAmbientalResponse }) {
  const cor = corTipo(String(item.tipo));

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>
      {/* Barra lateral colorida */}
      <View style={[styles.cardAccent, { backgroundColor: cor }]} />

      <View style={styles.cardBody}>
        {/* Nome e tipo */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <View style={[styles.tipoBadge, { backgroundColor: cor + '22' }]}>
            <Text style={[styles.tipoBadgeText, { color: cor }]}>
              {String(item.tipo)}
            </Text>
          </View>
        </View>

        {/* Estado */}
        <View style={styles.cardMeta}>
          <Ionicons name="location-outline" size={13} color={colors.textMuted} />
          <Text style={styles.cardMetaText}>
            {item.estadoNome} ({item.estadoSigla})
          </Text>
        </View>

        {/* Email */}
        <View style={styles.cardMeta}>
          <Ionicons name="mail-outline" size={13} color={colors.textMuted} />
          <Text style={styles.cardMetaText} numberOfLines={1}>
            {item.emailContato}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ───────────────────────────
export default function OrgaosAmbientaisScreen({ navigation }: Props) {
  const [orgaos, setOrgaos]   = useState<OrgaoAmbientalResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro]       = useState<string | null>(null);
  const [filtro, setFiltro]   = useState<FiltroTipo>('TODOS');

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await orgaoAmbientalService.listarTodos();
      setOrgaos(dados);
    } catch (e) {
      setErro('Não foi possível carregar os órgãos ambientais.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const orgaosFiltrados =
    filtro === 'TODOS'
      ? orgaos
      : orgaos.filter((o) => String(o.tipo) === filtro);

  const corFiltro = (tipo: FiltroTipo) =>
    tipo === 'TODOS' ? colors.primary : corTipo(tipo);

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
          <Text style={styles.headerTitle}>Órgãos Ambientais</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${orgaosFiltrados.length} órgão${orgaosFiltrados.length !== 1 ? 's' : ''} encontrado${orgaosFiltrados.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="business-outline" size={22} color={colors.textOnDark} />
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
        <View style={styles.resumoRow}>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>{orgaos.length}</Text>
            <Text style={styles.resumoLabel}>Total</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={[styles.resumoValor, { color: colors.danger }]}>
              {orgaos.filter((o) => String(o.tipo) === 'FEDERAL').length}
            </Text>
            <Text style={styles.resumoLabel}>Federal</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={[styles.resumoValor, { color: colors.primary }]}>
              {orgaos.filter((o) => String(o.tipo) === 'ESTADUAL').length}
            </Text>
            <Text style={styles.resumoLabel}>Estadual</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={[styles.resumoValor, { color: colors.success }]}>
              {orgaos.filter((o) => String(o.tipo) === 'ONG').length}
            </Text>
            <Text style={styles.resumoLabel}>ONG</Text>
          </View>
        </View>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Carregando órgãos...</Text>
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
      ) : orgaosFiltrados.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="business-outline" size={64} color={colors.accent} />
          <Text style={styles.emptyTitle}>Nenhum órgão</Text>
          <Text style={styles.emptySubtitle}>
            Não há órgãos para o tipo selecionado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={orgaosFiltrados}
          keyExtractor={(item) => String(item.idOrgao)}
          renderItem={({ item }) => <OrgaoCard item={item} />}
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
    color: colors.primary,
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
  cardAccent: {
    width: 5,
    alignSelf: 'stretch',
  },
  cardBody: {
    flex: 1,
    padding: space.md,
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
  tipoBadge: {
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  tipoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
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
    flex: 1,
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
});