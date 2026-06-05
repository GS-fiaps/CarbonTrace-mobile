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
import Footer from '../../components/Footer/Footer';
import { analiseService } from '../../api/api';
import { AnaliseResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  statusColorMap,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'AnaliseDetalhe'>;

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

function InfoRow({
  icon, label, valor, corValor, iconColor,
}: {
  icon: string; label: string; valor: string; corValor?: string; iconColor?: string;
}) {
  return (
    <View style={styles.infoCard}>
      <View style={[styles.infoIconWrap, { backgroundColor: (iconColor ?? colors.primaryDark) + '18' }]}>
        <Ionicons name={icon as any} size={20} color={iconColor ?? colors.primaryDark} />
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

// ─── tela ────────────────────────────────────
export default function AnaliseDetalheScreen({ navigation, route }: Props) {
  const { idAnalise } = route.params;
  const [analise, setAnalise] = useState<AnaliseResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro]       = useState<string | null>(null);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await analiseService.buscarPorId(idAnalise);
      setAnalise(dados);
    } catch (e) {
      setErro('Não foi possível carregar os detalhes da análise.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, []);

  const corStatus = analise
    ? (statusColorMap[analise.statusAlerta] ?? colors.primaryDark)
    : colors.primaryDark;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* ── Header ── */}
      <View style={[styles.header, { backgroundColor: colors.primaryDark }]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerTitle}>Detalhe da Análise</Text>
          {analise && (
            <Text style={styles.headerSubtitle}>#{analise.idAnalise}</Text>
          )}
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="analytics-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primaryDark} />
          <Text style={styles.loadingText}>Carregando análise...</Text>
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
      ) : analise ? (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── Badge de status ── */}
          <View style={styles.statusWrap}>
            <View style={[styles.statusBanner, { backgroundColor: corStatus + '18', borderColor: corStatus }]}>
              <View style={[styles.statusDot, { backgroundColor: corStatus }]} />
              <Text style={[styles.statusText, { color: corStatus }]}>
                {analise.statusAlerta}
              </Text>
            </View>
          </View>

          {/* ── Cards de métricas ── */}
          <View style={styles.metricsRow}>
            {/* Área desmatada */}
            <View style={[styles.metricCard, { borderTopColor: colors.warning, borderTopWidth: 3 }]}>
              <Ionicons name="expand-outline" size={22} color={colors.warning} />
              <Text style={[styles.metricValor, { color: colors.warning }]}>
                {analise.areaDesmatadaKm2}
              </Text>
              <Text style={styles.metricUnidade}>km²</Text>
              <Text style={styles.metricLabel}>Área desmatada</Text>
            </View>

            {/* Variação percentual */}
            <View style={[styles.metricCard, { borderTopColor: corStatus, borderTopWidth: 3 }]}>
              <Ionicons
                name={analise.percentualVariacao >= 0 ? 'trending-up-outline' : 'trending-down-outline'}
                size={22}
                color={corStatus}
              />
              <Text style={[styles.metricValor, { color: corStatus }]}>
                {analise.percentualVariacao > 0 ? '+' : ''}{analise.percentualVariacao}
              </Text>
              <Text style={styles.metricUnidade}>%</Text>
              <Text style={styles.metricLabel}>Variação</Text>
            </View>
          </View>

          {/* ── Card de carbono ── */}
          <View style={styles.carbonoWrap}>
            <View style={styles.carbonoCard}>
              <View style={styles.carbonoIconWrap}>
                <Ionicons name="leaf" size={28} color={colors.success} />
              </View>
              <View style={styles.carbonoContent}>
                <Text style={styles.carbonoLabel}>CO₂ estimado liberado</Text>
                <Text style={styles.carbonoValor}>
                  {formatarCarbono(analise.areaDesmatadaKm2)}
                </Text>
                <Text style={styles.carbonoSub}>
                  {(analise.areaDesmatadaKm2 * 100).toLocaleString('pt-BR')} ha · Ref. INPE (150 tC/ha)
                </Text>
              </View>
            </View>
          </View>

          {/* ── Informações da análise ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações da Análise</Text>
            <InfoRow
              icon="calendar-outline"
              label="Data da análise"
              valor={formatarData(analise.dataAnalise)}
            />
            <InfoRow
              icon="map-outline"
              label="Região monitorada"
              valor={analise.regiaoNome}
            />
            <InfoRow
              icon="analytics-outline"
              label="Status do alerta"
              valor={analise.statusAlerta}
              corValor={corStatus}
            />
          </View>

          {/* ── Dados da imagem satelital ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Imagem Satelital</Text>
            <InfoRow
              icon="planet-outline"
              label="Satélite"
              valor={analise.sateliteNome}
              iconColor={colors.primaryLight}
            />
            <InfoRow
              icon="camera-outline"
              label="Data de captura"
              valor={formatarData(analise.dataCapturaImagem)}
              iconColor={colors.primaryLight}
            />
          </View>

          {/* ── Botões de ação ── */}
          <View style={styles.btnWrap}>
            <TouchableOpacity
              style={styles.btnPrimario}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Regioes')}
            >
              <Ionicons name="map-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.btnText}>Ver regiões monitoradas</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btnSecundario}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('ImagensSatelitais')}
            >
              <Ionicons name="images-outline" size={20} color={colors.primaryDark} />
              <Text style={[styles.btnText, { color: colors.primaryDark }]}>
                Ver imagens satelitais
              </Text>
            </TouchableOpacity>
          </View>

          <Footer />
        </ScrollView>
      ) : null}
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: { 
    flex: 1, 
    backgroundColor: colors.background
},
  header: {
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
  loadingWrap: {
    flex: 1,
    alignItems: 'center', justifyContent: 'center',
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
    color: colors.textPrimary 
    },
  erroText:  { 
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.textSecondary, textAlign: 'center'
    },
  btnRecarregar: {
    marginTop: space.sm,
    paddingHorizontal: space.lg, paddingVertical: space.sm,
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
  },
  btnRecarregarText: { 
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.textOnDark
    },
  statusWrap: { 
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg 
    },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    columnGap: space.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.full,
    borderWidth: 1.5,
  },
  statusDot:  { 
    width: 10,
     height: 10,
      borderRadius: radius.full 
    },
  statusText: { 
    fontSize: typography.h4.fontSize,
    fontWeight: '800',
    letterSpacing: 0.5
    },
  metricsRow: {
    flexDirection: 'row',
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.md,
    columnGap: space.sm,
  },
  metricCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    alignItems: 'center',
    rowGap: 3,
    ...shadows.sm,
  },
  metricValor:   { 
    fontSize: 28, 
    fontWeight: '800' 
    },
  metricUnidade: { 
    fontSize: typography.caption.fontSize,
     fontWeight: '600', color: colors.textSecondary,
      marginTop: -4 
    },
  metricLabel:   { 
    fontSize: typography.caption.fontSize, 
    fontWeight: typography.caption.fontWeight, 
    color: colors.textMuted, 
    textAlign: 'center' 
    },
  carbonoWrap: { 
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.md 
},
  carbonoCard: {
    backgroundColor: colors.success + '18',
    borderRadius: radius.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.md,
    ...shadows.sm,
  },
  carbonoIconWrap: {
    width: 52, 
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.success + '30',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  carbonoContent: { 
    flex: 1, 
    rowGap: 3 
    },
  carbonoLabel:   { 
    fontSize: typography.caption.fontSize, 
    fontWeight: typography.caption.fontWeight, color: 
    colors.textSecondary, 
    textTransform: 'uppercase', 
    letterSpacing: 0.6 
    },
  carbonoValor:   { 
    fontSize: typography.h2.fontSize,
    fontWeight: '800',
    color: colors.success 
    },
  carbonoSub:     { 
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1 
    },
  section: { 
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    rowGap: space.sm 
    },
  sectionTitle: { 
    fontSize: typography.h4.fontSize,
     fontWeight: typography.h4.fontWeight,
      color: colors.textPrimary,
       marginBottom: space.xs 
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
  infoIconWrap: { width: 40,
    height: 40,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0 
    },
  infoContent:  { 
    flex: 1,
    rowGap: 3 
    },
  infoLabel:    { 
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5 
    },
  infoValor:    { 
    fontSize: typography.body.fontSize,
    fontWeight: '600',
    color: colors.textPrimary 
    },
  btnWrap: { 
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    paddingBottom: space.xl,
    rowGap: space.sm },
  btnPrimario: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
  },
  btnSecundario: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    columnGap: space.sm,
    borderWidth: 1.5,
    borderColor: colors.primaryDark,
    ...shadows.sm,
  },
  btnText: { 
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.textOnDark 
},
});