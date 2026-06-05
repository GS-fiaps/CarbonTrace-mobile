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
import { relatorioService } from '../../api/api';
import { RelatorioResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Relatorios'>;

function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function RelatorioCard({ item, onPress }: { item: RelatorioResponse; onPress: () => void }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      {/* Ícone */}
      <View style={styles.cardIconWrap}>
        <Ionicons name="document-text-outline" size={26} color={colors.primary} />
      </View>

      {/* Conteúdo */}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitulo} numberOfLines={2}>
          {item.titulo}
        </Text>

        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="calendar-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>
              {formatarData(String(item.periodoInicio))} → {formatarData(String(item.periodoFim))}
            </Text>
          </View>
        </View>

        <View style={styles.cardMetaRow}>
          <View style={styles.cardMeta}>
            <Ionicons name="person-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.usuarioNome}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="time-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{formatarData(String(item.dataGeracao))}</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

export default function RelatoriosScreen({ navigation, route }: Props) {
  const [relatorios, setRelatorios] = useState<RelatorioResponse[]>([]);
  const [loading, setLoading]       = useState(true);
  const [erro, setErro]             = useState<string | null>(null);

  // Pega o usuarioId dos params se existir
  const usuarioId = (route.params as any)?.usuarioId;

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await relatorioService.listarTodos();
      setRelatorios(dados);
    } catch (e) {
      setErro('Não foi possível carregar os relatórios.');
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
          <Text style={styles.headerTitle}>Relatórios</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${relatorios.length} relatório${relatorios.length !== 1 ? 's' : ''} encontrado${relatorios.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>
          
        <View style={styles.headerIcon}>
          <Ionicons name="document-text-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>
      {/* ── Resumo ── */}
      {!loading && !erro && (
        <View style={styles.resumoRow}>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>{relatorios.length}</Text>
            <Text style={styles.resumoLabel}>Total</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {new Set(relatorios.map((r) => r.usuarioNome)).size}
            </Text>
            <Text style={styles.resumoLabel}>Usuários</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {relatorios.length > 0
                ? formatarData(String(
                    relatorios.sort((a, b) =>
                      String(b.dataGeracao).localeCompare(String(a.dataGeracao))
                    )[0].dataGeracao
                  ))
                : '—'}
            </Text>
            <Text style={styles.resumoLabel}>Mais recente</Text>
          </View>
        </View>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Carregando relatórios...</Text>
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
      ) : relatorios.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="document-text-outline" size={64} color={colors.accent} />
          <Text style={styles.emptyTitle}>Nenhum relatório</Text>
          <Text style={styles.emptySubtitle}>Nenhum relatório foi gerado ainda.</Text>
          <TouchableOpacity
            style={styles.btnNovo}
            onPress={() => navigation.navigate('NovoRelatorio', { usuarioId: usuarioId ?? 1 })}
          >
            <Text style={styles.btnNovoText}>Criar primeiro relatório</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={relatorios}
          keyExtractor={(item) => String(item.idRelatorio)}
          renderItem={({ item }) => (<RelatorioCard item={item}
          onPress={() => navigation.navigate('RelatorioDetalhe', 
          { idRelatorio: item.idRelatorio })}/>
          )}
          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Footer />}
        />
      )}

      {/* ── FAB ── */}
      {!loading && !erro && relatorios.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('NovoRelatorio', { usuarioId: usuarioId ?? 1 })}
          activeOpacity={0.85}
        >
          <Ionicons name="add" size={28} color={colors.textOnDark} />
        </TouchableOpacity>
      )}
    </View>
  );
}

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
  headerIcon: {
  width: 36,
  height: 36,
  borderRadius: radius.full,
  backgroundColor: colors.primaryLight,
  alignItems: 'center',
  justifyContent: 'center',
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
    textAlign: 'center',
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
    width: 52,
    height: 52,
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
  cardTitulo: {
    fontSize: typography.body.fontSize,
    fontWeight: '700',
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
    flex: 1,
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
  btnNovo: {
    marginTop: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
  },
  btnNovoText: {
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