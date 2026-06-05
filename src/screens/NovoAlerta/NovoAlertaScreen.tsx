import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import { alertaService, analiseService } from '../../api/api';
import { AnaliseResponse, StatusAlerta } from '../../types/index';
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

type Props = NativeStackScreenProps<RootStackParamList, 'NovoAlerta'>;

// ─── helpers ─────────────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function statusParaNivel(status: StatusAlerta): string {
  if (status === 'ATENCAO')    return 'MEDIO';
  if (status === 'CRITICO')    return 'ALTO';
  if (status === 'EMERGENCIA') return 'CRITICO';
  return 'BAIXO';
}

function dataHojeIso(): string {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${ano}-${mes}-${dia}`;
}

// ─── tela ────────────────────────────────────
export default function NovoAlertaScreen({ navigation }: Props) {
  const [analises, setAnalises]                     = useState<AnaliseResponse[]>([]);
  const [analiseSelecionada, setAnaliseSelecionada] = useState<AnaliseResponse | null>(null);
  const [descricao, setDescricao]                   = useState('');
  const [mostrarAnalises, setMostrarAnalises]       = useState(false);
  const [loadingDados, setLoadingDados]             = useState(true);
  const [salvando, setSalvando]                     = useState(false);

  useEffect(() => {
    async function carregarDados() {
      try {
        setLoadingDados(true);
        const [todasAnalises, todosAlertas] = await Promise.all([
          analiseService.listarTodos(),
          alertaService.listarTodos(),
        ]);
        // filtra só análises não-NORMAL e sem alerta já emitido
        const idsComAlerta = new Set(todosAlertas.map((a) => a.analiseId));
        const analisesValidas = todasAnalises.filter(
          (a) => a.statusAlerta !== 'NORMAL' && !idsComAlerta.has(a.idAnalise)
        );
        setAnalises(analisesValidas);
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível carregar as análises.');
      } finally {
        setLoadingDados(false);
      }
    }
    carregarDados();
  }, []);

  const nivelCalculado = analiseSelecionada
    ? statusParaNivel(analiseSelecionada.statusAlerta)
    : null;

  const corNivel = nivelCalculado
    ? (nivelColorMap[nivelCalculado] ?? colors.textMuted)
    : colors.textMuted;

  const formularioValido =
    analiseSelecionada !== null &&
    descricao.trim().length > 0;

  async function handleRegistrar() {
    if (!formularioValido || !analiseSelecionada || !nivelCalculado) return;
    try {
      setSalvando(true);
      await alertaService.criar({
        descricao:        descricao.trim(),
        nivelCriticidade: nivelCalculado,
        analiseId:        analiseSelecionada.idAnalise,
        dataEmissao:      dataHojeIso(),
      });
      Alert.alert('Sucesso', 'Alerta registrado com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível registrar o alerta. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  if (loadingDados) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando análises...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
          </TouchableOpacity>

          <View style={styles.headerIconWrap}>
            <Ionicons name="warning-outline" size={44} color={colors.textOnDark} />
          </View>
          <Text style={styles.headerTitle}>Novo Alerta</Text>
          <Text style={styles.headerSubtitle}>
            Emita um alerta para uma análise de desmatamento
          </Text>
        </View>

        {/* ── Formulário ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados do alerta</Text>
          <Text style={styles.cardSubtitle}>
            Selecione a análise e descreva o alerta a ser emitido
          </Text>

          {/* Análise */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Análise</Text>

            {analises.length === 0 ? (
              <View style={styles.semAnaliseCard}>
                <Ionicons name="checkmark-circle-outline" size={22} color={colors.success} />
                <Text style={styles.semAnaliseText}>
                  Todas as análises críticas já possuem alertas emitidos.
                </Text>
              </View>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.inputRow}
                  onPress={() => setMostrarAnalises(!mostrarAnalises)}
                  activeOpacity={0.8}
                >
                  <Ionicons
                    name="analytics-outline"
                    size={layout.iconSizeMd}
                    color={colors.textSecondary}
                    style={styles.inputIcon}
                  />
                  <Text style={[
                    styles.selectText,
                    { color: analiseSelecionada ? colors.textPrimary : colors.textMuted },
                  ]}>
                    {analiseSelecionada
                      ? `${analiseSelecionada.regiaoNome} · ${formatarData(analiseSelecionada.dataAnalise)}`
                      : 'Selecione uma análise'}
                  </Text>
                  <Ionicons
                    name={mostrarAnalises ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>

                {mostrarAnalises && (
                  <View style={styles.dropdown}>
                    {analises.map((a) => {
                      const cor = statusColorMap[a.statusAlerta] ?? colors.textMuted;
                      return (
                        <TouchableOpacity
                          key={a.idAnalise}
                          style={[
                            styles.dropdownItem,
                            analiseSelecionada?.idAnalise === a.idAnalise && styles.dropdownItemAtivo,
                          ]}
                          onPress={() => {
                            setAnaliseSelecionada(a);
                            setMostrarAnalises(false);
                            if (!descricao.trim()) {
                              setDescricao(
                                `Área de ${a.areaDesmatadaKm2} km² com variação de ${a.percentualVariacao}% identificada na região ${a.regiaoNome}. Ação imediata necessária.`
                              );
                            }
                          }}
                        >
                          <View style={styles.dropdownItemTexts}>
                            <Text style={[
                              styles.dropdownItemText,
                              analiseSelecionada?.idAnalise === a.idAnalise && styles.dropdownItemTextAtivo,
                            ]}>
                              {a.regiaoNome}
                            </Text>
                            <Text style={styles.dropdownItemSub}>
                              {formatarData(a.dataAnalise)} · {a.areaDesmatadaKm2} km²
                            </Text>
                          </View>
                          <View style={[styles.statusPill, { backgroundColor: cor + '22' }]}>
                            <Text style={[styles.statusPillText, { color: cor }]}>
                              {a.statusAlerta}
                            </Text>
                          </View>
                          {analiseSelecionada?.idAnalise === a.idAnalise && (
                            <Ionicons name="checkmark" size={16} color={colors.primary} />
                          )}
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                )}
              </>
            )}
          </View>

          {/* Nível calculado automaticamente */}
          {analiseSelecionada && nivelCalculado && (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Nível de Criticidade</Text>
              <View style={[styles.nivelCard, { borderLeftColor: corNivel }]}>
                <View style={[styles.nivelIconWrap, { backgroundColor: corNivel + '22' }]}>
                  <Ionicons name="alert-circle-outline" size={22} color={corNivel} />
                </View>
                <View style={styles.nivelTexts}>
                  <Text style={[styles.nivelValor, { color: corNivel }]}>{nivelCalculado}</Text>
                  <Text style={styles.nivelSub}>
                    Calculado automaticamente com base no status {analiseSelecionada.statusAlerta}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Descrição */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Descrição</Text>
            <View style={[styles.inputRow, styles.inputRowTextArea]}>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Descreva o alerta ambiental..."
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
                maxLength={500}
              />
            </View>
            <Text style={styles.charCount}>{descricao.length}/500</Text>
          </View>

          {/* Botão registrar */}
          <TouchableOpacity
            style={[
              styles.btnRegistrar,
              (!formularioValido || salvando || analises.length === 0) && styles.btnDesabilitado,
            ]}
            activeOpacity={0.85}
            onPress={handleRegistrar}
            disabled={!formularioValido || salvando || analises.length === 0}
          >
            {salvando ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <Ionicons name="warning-outline" size={20} color={colors.textOnDark} />
            )}
            <Text style={styles.btnRegistrarText}>
              {salvando ? 'Registrando...' : 'Registrar alerta'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnCancelar}
            activeOpacity={0.85}
            onPress={() => navigation.goBack()}
            disabled={salvando}
          >
            <Text style={styles.btnCancelarText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root:  { flex: 1, backgroundColor: colors.primary },
  scroll: { flexGrow: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: colors.background,
    rowGap: space.sm,
  },
  loadingText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textSecondary,
  },
  header: {
    alignItems: 'center',
    paddingTop: space.xxl,
    paddingBottom: space.xl,
    paddingHorizontal: layout.screenPaddingH,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: space.md,
    width: 36, height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
  },
  headerIconWrap: {
    width: 80, height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: space.md,
    ...shadows.lg,
  },
  headerTitle: {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.accentLight,
    textAlign: 'center',
    marginTop: space.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    paddingHorizontal: space.lg + space.sm,
    paddingTop: space.xl,
    paddingBottom: space.lg,
    ...shadows.xl,
  },
  cardTitle: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.textPrimary,
    marginBottom: space.xs,
  },
  cardSubtitle: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: typography.bodySmall.fontWeight,
    color: colors.textSecondary,
    marginBottom: space.lg,
  },
  fieldGroup:   { marginBottom: space.md },
  label: {
    fontSize: typography.label.fontSize,
    fontWeight: typography.label.fontWeight,
    color: colors.textPrimary,
    marginBottom: space.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    paddingHorizontal: space.sm + space.xs,
    height: layout.inputHeight,
  },
  inputRowTextArea: {
    height: 'auto',
    paddingVertical: space.sm,
    alignItems: 'flex-start',
  },
  inputIcon: { marginRight: space.sm },
  input: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  textArea:  { minHeight: 100, textAlignVertical: 'top' },
  selectText: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
  },
  charCount: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  dropdown: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginTop: space.xs,
    maxHeight: 280,
    overflow: 'hidden',
    ...shadows.md,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    columnGap: space.xs,
  },
  dropdownItemAtivo:     { backgroundColor: colors.background },
  dropdownItemTexts:     { flex: 1, rowGap: 2 },
  dropdownItemText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  dropdownItemTextAtivo: { fontWeight: '700', color: colors.primary },
  dropdownItemSub: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  statusPill: {
    paddingHorizontal: space.xs + 2,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusPillText: { fontSize: 10, fontWeight: '800' },

  // nível calculado
  nivelCard: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: space.md,
  },
  nivelIconWrap: {
    width: 44, height: 44,
    borderRadius: radius.sm,
    alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  nivelTexts:  { flex: 1, rowGap: 3 },
  nivelValor:  { fontSize: typography.h3.fontSize, fontWeight: '800' },
  nivelSub:    { fontSize: typography.caption.fontSize, fontWeight: typography.caption.fontWeight, color: colors.textMuted },

  // sem análises disponíveis
  semAnaliseCard: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.sm,
    backgroundColor: colors.success + '18',
    borderRadius: radius.md,
    padding: space.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.success,
  },
  semAnaliseText: {
    flex: 1,
    fontSize: typography.bodySmall.fontSize,
    fontWeight: '600',
    color: colors.success,
  },

  btnRegistrar: {
    backgroundColor: colors.danger,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.sm,
  },
  btnDesabilitado: { backgroundColor: colors.border, ...shadows.none },
  btnRegistrarText: {
    fontSize: typography.buttonLg.fontSize,
    fontWeight: typography.buttonLg.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
  },
  btnCancelar: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    alignItems: 'center', justifyContent: 'center',
    marginTop: space.sm,
  },
  btnCancelarText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.textSecondary,
  },
});