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
import { alertaService } from '../../api/api';
import { AlertaResponse } from '../../types/index';
import {
  colors,
  layout,
  nivelColorMap,
  radius,
  shadows,
  space,
  statusColorMap,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'AlertaDetalhe'>;

function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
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

export default function AlertaDetalheScreen({ navigation, route }: Props) {
  const { idAlerta } = route.params;
  const [alerta, setAlerta] = useState<AlertaResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro]       = useState<string | null>(null);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await alertaService.buscarPorId(idAlerta);
      setAlerta(dados);
    } catch (e) {
      setErro('Não foi possível carregar os detalhes do alerta.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    carregar();
  }, []);

  const corNivel  = alerta ? (nivelColorMap[alerta.nivelCriticidade] ?? colors.textMuted) : colors.textMuted;
  const corStatus = alerta ? (statusColorMap[alerta.statusAlerta] ?? colors.textMuted) : colors.textMuted;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      {/* ── Header ── */}
      <View style={[styles.header, alerta ? { borderBottomColor: corNivel } : null]}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
        </TouchableOpacity>

        <View>
          <Text style={styles.headerTitle}>Detalhe do Alerta</Text>
          {alerta && (
            <Text style={styles.headerSubtitle}>#{alerta.idAlerta}</Text>
          )}
        </View>

        <View style={styles.headerIcon}>
          <Ionicons name="notifications-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Carregando alerta...</Text>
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
      ) : alerta ? (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── Badge de nível ── */}
          <View style={styles.badgeWrap}>
            <View style={[styles.nivelBadge, { backgroundColor: corNivel + '22' }]}>
              <View style={[styles.nivelDot, { backgroundColor: corNivel }]} />
              <Text style={[styles.nivelBadgeText, { color: corNivel }]}>
                {alerta.nivelCriticidade}
              </Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: corStatus + '22' }]}>
              <Text style={[styles.statusBadgeText, { color: corStatus }]}>
                {alerta.statusAlerta}
              </Text>
            </View>
          </View>

          {/* ── Informações do Alerta ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações do Alerta</Text>

            <InfoRow
              icon="calendar-outline"
              label="Data de emissão"
              valor={formatarData(alerta.dataEmissao)}
            />
            <InfoRow
              icon="warning-outline"
              label="Nível de criticidade"
              valor={alerta.nivelCriticidade}
              corValor={corNivel}
            />
            <InfoRow
              icon="pulse-outline"
              label="Status do alerta"
              valor={alerta.statusAlerta}
              corValor={corStatus}
            />
          </View>

          {/* ── Informações da Análise ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Análise Vinculada</Text>

            <InfoRow
              icon="analytics-outline"
              label="ID da análise"
              valor={`#${alerta.analiseId}`}
            />
            <InfoRow
              icon="calendar-outline"
              label="Data da análise"
              valor={formatarData(alerta.dataAnalise)}
            />
            <InfoRow
              icon="expand-outline"
              label="Área desmatada"
              valor={`${alerta.areaDesmatadaKm2} km²`}
            />
            <InfoRow
              icon="trending-up-outline"
              label="Percentual de variação"
              valor={`${alerta.percentualVariacao}%`}
            />
          </View>

          {/* ── Botão ver análise ── */}
          <View style={styles.btnWrap}>
            <TouchableOpacity
              style={styles.btnAnalise}
              activeOpacity={0.85}
              onPress={() => navigation.navigate('Analises')}
            >
              <Ionicons name="analytics-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.btnAnaliseText}>Ver todas as análises</Text>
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
    flexDirection: 'row',
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    columnGap: space.sm,
  },
  nivelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.full,
    columnGap: space.xs,
  },
  nivelDot: {
    width: 8,
    height: 8,
    borderRadius: radius.full,
  },
  nivelBadgeText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs + 2,
    borderRadius: radius.full,
  },
  statusBadgeText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 0.5,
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
  },
  btnAnalise: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
  },
  btnAnaliseText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.textOnDark,
  },
});