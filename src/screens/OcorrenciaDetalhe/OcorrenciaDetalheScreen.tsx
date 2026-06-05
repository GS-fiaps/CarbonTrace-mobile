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

type Props = NativeStackScreenProps<RootStackParamList, 'OcorrenciaDetalhe'>;

function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarCarbono(areaKm2: number): string {
  const toneladas = areaKm2 * 15000;
  if (toneladas >= 1_000_000) return (toneladas / 1_000_000).toFixed(2) + ' Mt CO₂';
  if (toneladas >= 1_000)     return (toneladas / 1_000).toFixed(1)     + ' kt CO₂';
  return toneladas.toLocaleString('pt-BR') + ' t CO₂';
}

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
        <Ionicons name={icon as any} size={20} color={colors.warning} />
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

export default function OcorrenciaDetalheScreen({ navigation, route }: Props) {
  const { idOcorrencia } = route.params;
  const [ocorrencia, setOcorrencia] = useState<OcorrenciaResponse | null>(null);
  const [loading, setLoading]       = useState(true);
  const [erro, setErro]             = useState<string | null>(null);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await ocorrenciaService.buscarPorId(idOcorrencia);
      setOcorrencia(dados);
    } catch (e) {
      setErro('Não foi possível carregar os detalhes da ocorrência.');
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
          <Text style={styles.headerTitle}>Detalhe da Ocorrência</Text>
          {ocorrencia && (
            <Text style={styles.headerSubtitle}>#{ocorrencia.idOcorrencia}</Text>
          )}
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="alert-circle-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.warning} />
          <Text style={styles.loadingText}>Carregando ocorrência...</Text>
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
      ) : ocorrencia ? (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── Cards de área e carbono ── */}
          <View style={styles.areaWrap}>

            {/* Área estimada — original */}
            <View style={styles.areaCard}>
              <Ionicons name="expand-outline" size={32} color={colors.warning} />
              <View>
                <Text style={styles.areaValor}>{ocorrencia.areaEstimadaKm2} km²</Text>
                <Text style={styles.areaLabel}>Área estimada afetada</Text>
              </View>
            </View>

            {/* ── Card de carbono estimado ── */}
            <View style={styles.carbonoCard}>
              <View style={styles.carbonoIconWrap}>
                <Ionicons name="leaf" size={28} color={colors.success} />
              </View>
              <View style={styles.carbonoContent}>
                <Text style={styles.carbonoLabel}>CO₂ estimado liberado</Text>
                <Text style={styles.carbonoValor}>
                  {formatarCarbono(ocorrencia.areaEstimadaKm2)}
                </Text>
                <Text style={styles.carbonoSub}>
                  Ref. INPE · 150 tC/ha · {(ocorrencia.areaEstimadaKm2 * 100).toLocaleString('pt-BR')} hectares
                </Text>
              </View>
            </View>

          </View>

          {/* ── Informações da Ocorrência ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações da Ocorrência</Text>
            <InfoRow
              icon="calendar-outline"
              label="Data da ocorrência"
              valor={formatarData(String(ocorrencia.dataOcorrencia))}
            />
            <InfoRow
              icon="map-outline"
              label="Região afetada"
              valor={ocorrencia.regiaoNome}
            />
          </View>

          {/* ── Descrição ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Descrição</Text>
            <View style={styles.descricaoCard}>
              <Text style={styles.descricaoText}>{ocorrencia.descricao}</Text>
            </View>
          </View>

          {/* ── Responsável ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Responsável</Text>
            <InfoRow
              icon="person-outline"
              label="Nome"
              valor={ocorrencia.usuarioNome}
            />
            <InfoRow
              icon="mail-outline"
              label="E-mail"
              valor={ocorrencia.usuarioEmail}
            />
          </View>

          {/* ── Botão ver região ── */}
          <View style={styles.btnWrap}>
            <TouchableOpacity
              style={styles.btnRegiao}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Regioes')}
            >
              <Ionicons name="map-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.btnRegiaoText}>Ver regiões monitoradas</Text>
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
  areaWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    rowGap: space.sm,          // ← espaço entre os dois cards
  },
  areaCard: {
    backgroundColor: colors.warningBg,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.md,
    ...shadows.sm,
  },
  areaValor: {
    fontSize: typography.h2.fontSize,
    fontWeight: '800',
    color: colors.warning,
  },
  areaLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    marginTop: 2,
  },
  carbonoCard: {
    backgroundColor: colors.success + '18',
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
    ...shadows.sm,
  },
  carbonoIconWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.success + '30',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  carbonoContent: {
    flex: 1,
    rowGap: 3,
  },
  carbonoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  carbonoValor: {
    fontSize: typography.h2.fontSize,
    fontWeight: '800',
    color: colors.success,
  },
  carbonoSub: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 1,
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
    backgroundColor: colors.warningBg,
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
  descricaoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    ...shadows.sm,
  },
  descricaoText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
    lineHeight: 22,
  },
  btnWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  btnRegiao: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
  },
  btnRegiaoText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.textOnDark,
  },
});