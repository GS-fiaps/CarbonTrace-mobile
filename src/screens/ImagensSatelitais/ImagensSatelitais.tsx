import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,  
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/Footer/Footer';
import { imagemSatelitalService } from '../../api/api';
import { ImagemSatelitalResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';


type Props = NativeStackScreenProps<RootStackParamList, 'ImagensSatelitais'>;
type FiltroSatelite = 'TODOS' | string;

//  Imagens de exemplo para simular as imagens satelitais, já que a API não retorna URLs reais
const IMAGENS_LOCAIS = [
  require('../../assets/img/ImagemSatelitalExemplo.png'),
  require('../../assets/img/ImagemSatelitalExemplo2.png'),
  require('../../assets/img/ImagemSatelitalExemplo3.png'),
  require('../../assets/img/ImagemSatelitalExemplo4.png'),
  require('../../assets/img/ImagemSatelitalExemplo5.png'),

];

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
          ? { backgroundColor: colors.primaryDark, borderColor: colors.primaryDark }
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

function ImagemCard({ item }: { item: ImagemSatelitalResponse }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.8}>

      {/* ── Imagem de preview ── */}
      <Image
       source={IMAGENS_LOCAIS[Number(item.idImagem) % IMAGENS_LOCAIS.length]}
       style={styles.cardImage}
       resizeMode="cover"
      />

      {/* ── Badge de resolução sobre a imagem ── */}
      <View style={styles.resolucaoBadgeAbsoluto}>
        <Text style={styles.resolucaoBadgeText}>{item.resolucaoMetros}m</Text>
      </View>

      {/* ── Informações ── */}
      <View style={styles.cardBody}>
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderInfo}>
            <Text style={styles.cardRegiaoNome} numberOfLines={1}>
              {item.regiaoNome}
            </Text>
            <Text style={styles.cardData}>{formatarData(String(item.dataCaptura))}</Text>
          </View>
        </View>

        <View style={styles.cardDivider} />

        <View style={styles.cardMetas}>
          <View style={styles.cardMetaRow}>
            <View style={styles.cardMeta}>
              <Ionicons name="planet-outline" size={13} color={colors.textMuted} />
              <Text style={styles.cardMetaText}>{item.sateliteNome}</Text>
            </View>
            <View style={styles.cardMeta}>
              <Ionicons name="business-outline" size={13} color={colors.textMuted} />
              <Text style={styles.cardMetaText}>{item.sateliteAgencia}</Text>
            </View>
          </View>

          <View style={styles.cardMeta}>
            <Ionicons name="link-outline" size={13} color={colors.textMuted} />
            <Text style={styles.cardUrl} numberOfLines={1}>
              {item.urlImagem}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

// ─── tela principal ───────────────────────────
export default function ImagensSatelitaisScreen({ navigation }: Props) {
  const [imagens, setImagens]   = useState<ImagemSatelitalResponse[]>([]);
  const [loading, setLoading]   = useState(true);
  const [erro, setErro]         = useState<string | null>(null);
  const [filtro, setFiltro]     = useState<FiltroSatelite>('TODOS');

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await imagemSatelitalService.listarTodos();
      setImagens(dados);
    } catch (e) {
      setErro('Não foi possível carregar as imagens satelitais.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const satelitesFiltro: FiltroSatelite[] = [
    'TODOS',
    ...Array.from(new Set(imagens.map((i) => i.sateliteNome))),
  ];

  const imagensFiltradas =
    filtro === 'TODOS'
      ? imagens
      : imagens.filter((i) => i.sateliteNome === filtro);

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
          <Text style={styles.headerTitle}>Imagens Satelitais</Text>
          <Text style={styles.headerSubtitle}>
            {loading
              ? 'Carregando...'
              : `${imagensFiltradas.length} imagem${imagensFiltradas.length !== 1 ? 'ns' : ''} encontrada${imagensFiltradas.length !== 1 ? 's' : ''}`
            }
          </Text>
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="camera-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {/* ── Filtros por satélite ── */}
      <View style={styles.filtrosWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filtrosScroll}
        >
          {satelitesFiltro.map((f) => (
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
            <Text style={styles.resumoValor}>{imagens.length}</Text>
            <Text style={styles.resumoLabel}>Total</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {new Set(imagens.map((i) => i.sateliteNome)).size}
            </Text>
            <Text style={styles.resumoLabel}>Satélites</Text>
          </View>
          <View style={styles.resumoCard}>
            <Text style={styles.resumoValor}>
              {new Set(imagens.map((i) => i.regiaoNome)).size}
            </Text>
            <Text style={styles.resumoLabel}>Regiões</Text>
          </View>
        </View>
      )}

      {/* ── Conteúdo ── */}
      {loading ? (
        <View style={styles.emptyWrap}>
          <ActivityIndicator size="large" color={colors.primaryDark} />
          <Text style={styles.emptySubtitle}>Carregando imagens...</Text>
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
      ) : imagensFiltradas.length === 0 ? (
        <View style={styles.emptyWrap}>
          <Ionicons name="camera-outline" size={64} color={colors.accent} />
          <Text style={styles.emptyTitle}>Nenhuma imagem</Text>
          <Text style={styles.emptySubtitle}>
            Não há imagens para o satélite selecionado.
          </Text>
        </View>
      ) : (
        <FlatList
          data={imagensFiltradas}
          keyExtractor={(item) => String(item.idImagem)}
          renderItem={({ item }) => <ImagemCard item={item} />}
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
    backgroundColor: colors.primaryDark,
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
    color: colors.primaryDark,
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
    overflow: 'hidden',
    ...shadows.sm,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: space.md,
    columnGap: space.sm,
  },
  cardHeaderInfo: {
    flex: 1,
    rowGap: 3,
  },
  cardRegiaoNome: {
    fontSize: typography.body.fontSize,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardData: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  cardImage: {
  width: '100%',
  height: 160,
  backgroundColor: colors.border,
    },
  resolucaoBadgeAbsoluto: {
    position: 'absolute',
    top: space.sm,
    right: space.sm,
    backgroundColor: colors.primaryDark + 'cc',
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  cardMetas: {
    rowGap: space.xs,
  },
  resolucaoBadgeText: {
  fontSize: 10,
  fontWeight: '800',
  color: colors.textOnDark, 
  letterSpacing: 0.5,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginHorizontal: space.md,
  },
  cardBody: {
    padding: space.md,
    rowGap: space.xs,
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
  cardUrl: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.primaryLight,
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
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
  },
  btnRecarregarText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.textOnDark,
  },
});