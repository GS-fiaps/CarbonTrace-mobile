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
import { analiseService, relatorioService } from '../../api/api'; 
import { AnaliseResponse, RelatorioResponse } from '../../types/index'; 
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'RelatorioDetalhe'>;

// ─── helpers ─────────────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

// ── evita problema de fuso horário no Android ──
function dataParaTimestamp(data: string): number {
  const [ano, mes, dia] = data.split('-').map(Number);
  return new Date(ano, mes - 1, dia).getTime();
}

// ── Formatador de carbono ─────────────────────────────────────
function formatarCarbono(areaKm2: number): string {
  const ton = areaKm2 * 15000;
  if (ton >= 1_000_000) return (ton / 1_000_000).toFixed(2) + ' Mt CO₂';
  if (ton >= 1_000)     return (ton / 1_000).toFixed(1)     + ' kt CO₂';
  return ton.toLocaleString('pt-BR') + ' t CO₂';
}

function InfoRow({
  icon, label, valor, corValor,
}: {
  icon: string; label: string; valor: string; corValor?: string;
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

export default function RelatorioDetalheScreen({ navigation, route }: Props) {
  const { idRelatorio } = route.params;
  const [relatorio, setRelatorio]   = useState<RelatorioResponse | null>(null);
  const [loading, setLoading]       = useState(true);
  const [erro, setErro]             = useState<string | null>(null);
  // ── NOVO ─────────────────────────────────────
  const [areaTotal, setAreaTotal]         = useState(0);
  const [qtdAnalises, setQtdAnalises]     = useState(0);

  async function carregar() {
    try {
      setLoading(true);
      setErro(null);
      const dados = await relatorioService.buscarPorId(idRelatorio);
      setRelatorio(dados);

      // ── NOVO: buscar análises do período e calcular carbono ──
      const todasAnalises = await analiseService.listarTodos();
      const inicio = dataParaTimestamp(String(dados.periodoInicio));
      const fim    = dataParaTimestamp(String(dados.periodoFim));

      const analisesDoPeriodo = todasAnalises.filter((a: AnaliseResponse) => {
        const ts = dataParaTimestamp(String(a.dataAnalise));
        return ts >= inicio && ts <= fim;
      });

      const km2Total = analisesDoPeriodo.reduce(
        (acc: number, a: AnaliseResponse) => acc + (a.areaDesmatadaKm2 || 0), 0
      );
      setAreaTotal(km2Total);
      setQtdAnalises(analisesDoPeriodo.length);
    } catch (e) {
      setErro('Não foi possível carregar os detalhes do relatório.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { carregar(); }, []);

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
          <Text style={styles.headerTitle}>Detalhe do Relatório</Text>
          {relatorio && (
            <Text style={styles.headerSubtitle}>#{relatorio.idRelatorio}</Text>
          )}
        </View>
        <View style={styles.headerIcon}>
          <Ionicons name="document-text-outline" size={22} color={colors.textOnDark} />
        </View>
      </View>

      {loading ? (
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Carregando relatório...</Text>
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
      ) : relatorio ? (
        <ScrollView showsVerticalScrollIndicator={false}>

          {/* ── Título ── */}
          <View style={styles.tituloWrap}>
            <View style={styles.tituloIconWrap}>
              <Ionicons name="document-text-outline" size={32} color={colors.primary} />
            </View>
            <Text style={styles.titulo}>{relatorio.titulo}</Text>
          </View>

          {/* ── Card de carbono do período ── */}
          <View style={styles.carbonoWrap}>
            <View style={styles.carbonoCard}>
              <View style={styles.carbonoIconWrap}>
                <Ionicons name="leaf" size={28} color={colors.success} />
              </View>
              <View style={styles.carbonoContent}>
                <Text style={styles.carbonoLabel}>CO₂ estimado no período</Text>
                <Text style={styles.carbonoValor}>
                  {qtdAnalises > 0 ? formatarCarbono(areaTotal) : '—'}
                </Text>
                <Text style={styles.carbonoSub}>
                  {qtdAnalises > 0
                    ? `${qtdAnalises} análise${qtdAnalises !== 1 ? 's' : ''} · ${areaTotal.toFixed(1)} km² · Ref. INPE`
                    : 'Nenhuma análise encontrada no período'}
                </Text>
              </View>
            </View>
          </View>

          {/* ── Informações do Relatório ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Informações do Relatório</Text>
            <InfoRow
              icon="calendar-outline"
              label="Data de geração"
              valor={formatarData(String(relatorio.dataGeracao))}
            />
            <InfoRow
              icon="person-outline"
              label="Gerado por"
              valor={relatorio.usuarioNome}
            />
            <InfoRow
              icon="mail-outline"
              label="E-mail do responsável"
              valor={relatorio.usuarioEmail}
            />
          </View>

          {/* ── Período Analisado ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Período Analisado</Text>
            <InfoRow
              icon="play-outline"
              label="Início do período"
              valor={formatarData(String(relatorio.periodoInicio))}
            />
            <InfoRow
              icon="stop-outline"
              label="Fim do período"
              valor={formatarData(String(relatorio.periodoFim))}
            />

            {/* Card visual do período */}
            <View style={styles.periodoCard}>
              <View style={styles.periodoItem}>
                <Text style={styles.periodoLabel}>DE</Text>
                <Text style={styles.periodoData}>
                  {formatarData(String(relatorio.periodoInicio))}
                </Text>
              </View>
              <View style={styles.periodoSeta}>
                <Ionicons name="arrow-forward" size={20} color={colors.textMuted} />
              </View>
              <View style={styles.periodoItem}>
                <Text style={styles.periodoLabel}>ATÉ</Text>
                <Text style={styles.periodoData}>
                  {formatarData(String(relatorio.periodoFim))}
                </Text>
              </View>
            </View>
          </View>

          <Footer />
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root:   { flex: 1, backgroundColor: colors.background },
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
    width: 36, height: 36,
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
  loadingText:  { 
    fontSize: typography.bodySmall.fontSize, 
    fontWeight: typography.bodySmall.fontWeight, 
    color: colors.textSecondary 
  },
  erroTitle:    { 
    fontSize: typography.h3.fontSize, 
    fontWeight: typography.h3.fontWeight, 
    color: colors.textPrimary 
  },
  erroText:     { 
    fontSize: typography.bodySmall.fontSize, 
    fontWeight: typography.bodySmall.fontWeight, 
    color: colors.textSecondary, 
    textAlign: 'center' 
  },
  btnRecarregar: {
    marginTop: space.sm,
    paddingHorizontal: space.lg, paddingVertical: space.sm,
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
  },
  btnRecarregarText: { 
    fontSize: typography.button.fontSize, 
    fontWeight: typography.button.fontWeight, 
    color: colors.textOnDark 
  },
  tituloWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.md,
  },
  tituloIconWrap: {
    width: 56, height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primary + '22',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  titulo: {
    flex: 1,
    fontSize: typography.h3.fontSize,
    fontWeight: typography.h3.fontWeight,
    color: colors.textPrimary,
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
    width: 52, height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.success + '30',
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  carbonoContent: { flex: 1, rowGap: 3 },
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
    marginTop: 1 
  },
  section: { 
    paddingHorizontal: layout.screenPaddingH, 
    paddingTop: space.lg, 
    rowGap: space.sm },
  sectionTitle: { 
    fontSize: typography.h4.fontSize, 
    fontWeight: typography.h4.fontWeight, 
    color: colors.textPrimary, 
    marginBottom: space.xs },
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
    width: 40, height: 40,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  infoContent: { 
    flex: 1,
    rowGap: 3 
    },
  infoLabel:   { 
    fontSize: typography.caption.fontSize, 
    fontWeight: typography.caption.fontWeight, 
    color: colors.textMuted, 
    textTransform: 'uppercase', 
    letterSpacing: 0.5 
  },
  infoValor:   { 
    fontSize: typography.body.fontSize, 
    fontWeight: '600', 
    color: colors.textPrimary 
  },
  periodoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    ...shadows.sm,
  },
  periodoItem:  { 
    alignItems: 'center', 
    rowGap: 4 
  },
  periodoLabel: { 
    fontSize: typography.caption.fontSize, 
    fontWeight: '800', 
    color: colors.textMuted, 
    letterSpacing: 1 
  },
  periodoData:  { 
    fontSize: typography.h4.fontSize, 
    fontWeight: '700', 
    color: colors.primary 
  },
  periodoSeta:  { 
    alignItems: 'center' 
  },
});