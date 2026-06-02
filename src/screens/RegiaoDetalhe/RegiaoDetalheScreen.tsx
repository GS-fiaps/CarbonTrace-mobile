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
import Footer from '../../components/footer/Footer';
import { regiaoService } from '../../api/api';
import { RegiaoResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'RegiaoDetalhe'>;

function InfoRow({
  icon,
  label,
  valor,
  corValor,
}: {
  icon: string;
  label: string;
  valor: string;
  corValor?: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={styles.infoIconWrap}>
        <Ionicons name={icon as any} size={20} color={colors.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={[styles.infoValor, corValor ? { color: corValor } : null]}>
          {valor}
        </Text>
      </View>
    </View>
  );
}

export default function RegiaoDetalheScreen({ navigation, route }: Props) {
  const { idRegiao } = route.params;
  const [regiao, setRegiao] = useState<RegiaoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro]       = useState<string | null>(null);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await regiaoService.buscarPorId(idRegiao);
      setRegiao(dados);
    } catch (e) {
      setErro('Não foi possível carregar os detalhes da região.');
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
          <Text style={styles.headerTitle}>
            {loading ? 'Região' : regiao?.nome ?? 'Região'}
          </Text>
          {regiao && (
            <Text style={styles.headerSubtitle}>{regiao.estadoNome} · {regiao.estadoSigla}</Text>
          )}
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="map-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Carregando região...</Text>
        </View>
      ) : erro ? (
        <View style={styles.loadingWrap}>
          <Ionicons name="cloud-offline-outline" size={64} color={colors.danger} />
          <Text style={styles.erroTitle}>Erro ao carregar</Text>
          <Text style={styles.erroText}>{erro}</Text>
          <TouchableOpacity style={styles.btnRecarregar} onPress={carregar}>
            <Text style={styles.btnRecarregarText}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : regiao ? (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── Badge do estado ── */}
          <View style={styles.badgeWrap}>
            <View style={styles.estadoBadge}>
              <Ionicons name="location-outline" size={14} color={colors.primary} />
              <Text style={styles.estadoBadgeText}>
                {regiao.estadoNome} — {regiao.estadoSigla}
              </Text>
            </View>
          </View>

          {/* ── Informações Gerais ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações Gerais</Text>

            <InfoRow
              icon="text-outline"
              label="Nome da região"
              valor={regiao.nome}
            />
            <InfoRow
              icon="location-outline"
              label="Estado"
              valor={`${regiao.estadoNome} (${regiao.estadoSigla})`}
            />
            <InfoRow
              icon="expand-outline"
              label="Área monitorada"
              valor={`${regiao.areaKm2.toLocaleString('pt-BR')} km²`}
            />
          </View>

          {/* ── Coordenadas ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Coordenadas Geográficas</Text>

            <InfoRow
              icon="navigate-outline"
              label="Latitude"
              valor={regiao.latitude.toFixed(6)}
            />
            <InfoRow
              icon="navigate-outline"
              label="Longitude"
              valor={regiao.longitude.toFixed(6)}
            />
            <InfoRow
              icon="globe-outline"
              label="Coordenadas completas"
              valor={`${regiao.latitude.toFixed(4)}, ${regiao.longitude.toFixed(4)}`}
            />
          </View>

          {/* ── Botões ── */}
          <View style={styles.btnWrap}>
            <TouchableOpacity
              style={styles.btnImagens}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('ImagensSatelitais')}
            >
              <Ionicons name="camera-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.btnImagensText}>Ver imagens satelitais</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnOcorrencias}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Ocorrencias')}
            >
              <Ionicons name="location-outline" size={20} color={colors.primary} />
              <Text style={styles.btnOcorrenciasText}>Ver ocorrências</Text>
            </TouchableOpacity>
          </View>

          <Footer />
        </ScrollView>
      ) : null}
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
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    rowGap: space.sm,
    paddingHorizontal: layout.screenPaddingH,
  },
  loadingText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.textSecondary,
  },
  erroTitle: {
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.textPrimary,
  },
  erroText: {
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
  badgeWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
  },
  estadoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.primary + '22',
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.full,
    columnGap: space.xs,
  },
  estadoBadgeText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    color: colors.primary,
  },
  section: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    rowGap: space.sm,
  },
  sectionTitle: {
    fontSize: typography.h4.fontSize,
    fontWeight: typography.h4.fontWeight,
    color: colors.textPrimary,
    marginBottom: space.xs,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  infoIconWrap: {
    width: 40,
    height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  infoContent: {
    flex: 1,
    rowGap: 3,
  },
  infoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  infoValor: {
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  btnWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    rowGap: space.sm,
  },
  btnImagens: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
  },
  btnImagensText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.textOnDark,
  },
  btnOcorrencias: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
  },
  btnOcorrenciasText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.primary,
  },
});