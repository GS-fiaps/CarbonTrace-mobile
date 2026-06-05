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
import { alertaService } from '../../api/api';
import { AlertaResponse, NivelCriticidade } from '../../types/index';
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

// ─── tipos locais ────────────────────────────
type NivelFiltro = 'TODOS' | NivelCriticidade;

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

function AlertaCard({item, onPress,}: {item: AlertaResponse;onPress: () => void;}) {
  const cor = nivelColorMap[item.nivelCriticidade] ?? colors.textMuted;
  const [ano, mes, dia] = item.dataEmissao.split('-');
  const dataFormatada = `${dia}/${mes}/${ano}`;

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
      <View style={[styles.cardAccent, { backgroundColor: cor }]} />

      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View style={[styles.nivelBadge, { backgroundColor: cor + '22' }]}>
            <Text style={[styles.nivelBadgeText, { color: cor }]}>
              {item.nivelCriticidade}
            </Text>
          </View>
          <Text style={styles.cardData}>{dataFormatada}</Text>
        </View>

        <Text style={styles.cardDescricao} numberOfLines={2}>
          {item.descricao}
        </Text>

        <View style={styles.cardFooter}>
          <View style={styles.cardMeta}>
            <Ionicons name="analytics-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.statusAlerta}</Text>
          </View>
          <View style={styles.cardMeta}>
            <Ionicons name="expand-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardMetaText}>{item.areaDesmatadaKm2} km²</Text>
          </View>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </TouchableOpacity>
  );
}

// ─── tela principal ──────────────────────────
export default function AlertasScreen({ navigation }: Props) {
  const [alertas, setAlertas]   = useState<AlertaResponse[]>([]);
  const [loading, setLoading]   = useState(true);
  const [erro, setErro]         = useState<string | null>(null);
  const [filtro, setFiltro]     = useState<NivelFiltro>('TODOS');

  useEffect(() => {
    async function carregar() {
      try {
        setLoading(true);
        setErro(null);
        const dados = await alertaService.listarTodos();
        setAlertas(dados);
      } catch (e) {
        setErro('Não foi possível carregar os alertas.');
      } finally {
        setLoading(false);
      }
    }
    carregar();
  }, []);

  const alertasFiltrados =
    filtro === 'TODOS'
      ? alertas
      : alertas.filter((a) => a.nivelCriticidade === filtro);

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
            {loading
              ? 'Carregando...'
              : `${alertasFiltrados.length} alerta${alertasFiltrados.length !== 1 ? 's' : ''} encontrado${alertasFiltrados.length !== 1 ? 's' : ''}`
            }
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

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.emptySubtitle}>Carregando alertas...</Text>
        </View>
      ) : erro ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="cloud-offline-outline" size={64} color={colors.danger} />
          <Text style={styles.emptyTitle}>Erro ao carregar</Text>
          <Text style={styles.emptySubtitle}>{erro}</Text>
          <TouchableOpacity
            style={styles.btnRecarregar}
            onPress={() => {
              setErro(null);
              setLoading(true);
              alertaService.listarTodos()
                .then(setAlertas)
                .catch(() => setErro('Não foi possível carregar os alertas.'))
                .finally(() => setLoading(false));
            }}
          >
            <Text style={styles.btnRecarregarText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : alertasFiltrados.length === 0 ? (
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
          keyExtractor={(item) => String(item.idAlerta)}
          
          renderItem={({ item }) => (<AlertaCard item={item}
          onPress={() => navigation.navigate('AlertaDetalhe', { idAlerta: item.idAlerta })}/>)}

          contentContainerStyle={styles.lista}
          showsVerticalScrollIndicator={false}
          ListFooterComponent={<Footer />}
        />
      )}
      {/* ── FAB Novo Alerta ── */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => navigation.navigate('NovoAlerta')}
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
  lista: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.md,
    rowGap: space.sm,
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
});