import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/Footer/Footer';
import { sateliteService } from '../../api/api';
import { SateliteResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Satelites'>;

// ─── componentes internos ─────────────────────
function SateliteCard({ item }: { item: SateliteResponse }) {
  return (
    <View style={styles.card}>
      {/* Ícone */}
      <View style={styles.cardIconWrap}>
        <Ionicons name="planet-outline" size={28} color={colors.primary} />
      </View>

      {/* Conteúdo */}
      <View style={styles.cardBody}>
        {/* Nome e agência */}
        <View style={styles.cardHeader}>
          <Text style={styles.cardNome} numberOfLines={1}>
            {item.nome}
          </Text>
          <View style={styles.agenciaBadge}>
            <Text style={styles.agenciaBadgeText}>{item.agencia}</Text>
          </View>
        </View>

        {/* Detalhes */}
        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="arrow-up-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.altitudeKm} km</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>Lançado em {item.anoLancamento}</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

// ─── tela principal ───────────────────────────
export default function SatelitesScreen({ navigation }: Props) {
  const [satelites, setSatelites] = useState<SateliteResponse[]>([]);
  const [loading, setLoading]     = useState(true);
  const [erro, setErro]           = useState<string | null>(null);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await sateliteService.listarTodos();
      setSatelites(dados);
    } catch (e) {
      setErro('Não foi possível carregar os satélites.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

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
          <Text style={styles.headerTitle}>Satélites</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${satelites.length} satélite${satelites.length !== 1 ? 's' : ''} cadastrado${satelites.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="planet-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {/* ── Resumo ── */}
      {!loading && !erro && (
        <View style={styles.resumoRow}>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>{satelites.length}</Text>
            <Text style={styles.resumoLabel}>Total</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {new Set(satelites.map((s) => s.agencia)).size}
            </Text>
            <Text style={styles.resumoLabel}>Agências</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {satelites.length > 0
                ? Math.round(
                    satelites.reduce((acc, s) => acc + s.altitudeKm, 0) / satelites.length
                  )
                : 0}
            </Text>
            <Text style={styles.resumoLabel}>km médio</Text>
          </View>
        </View>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Carregando satélites...</Text>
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
      ) : satelites.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="planet-outline" size={64} color={colors.accent} />
          <Text style={styles.emptyTitle}>Nenhum satélite</Text>
          <Text style={styles.emptySubtitle}>
            Não há satélites cadastrados.
          </Text>
        </View>
      ) : (
        <FlatList
          data={satelites}
          keyExtractor={(item) => String(item.idSatelite)}
          renderItem={({ item }) => <SateliteCard item={item} />}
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
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  cardIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  cardBody: {
    flex: 1,
    rowGap: space.xs,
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
  agenciaBadge: {
    backgroundColor: colors.primary + '22',
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  agenciaBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: 0.5,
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
});