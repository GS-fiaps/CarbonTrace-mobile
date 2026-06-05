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
import { analiseService, imagemSatelitalService } from '../../api/api';
import { AnaliseResponse, ImagemSatelitalResponse, StatusAlerta } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  statusColorMap,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'NovaAnalise'>;

// ─── helpers ─────────────────────────────────
function aplicarMascaraData(valor: string): string {
  const n = valor.replace(/\D/g, '').slice(0, 8);
  if (n.length <= 2) return n;
  if (n.length <= 4) return `${n.slice(0, 2)}/${n.slice(2)}`;
  return `${n.slice(0, 2)}/${n.slice(2, 4)}/${n.slice(4)}`;
}

function converterParaIso(data: string): string | null {
  const p = data.split('/');
  if (p.length !== 3 || p[2].length !== 4) return null;
  return `${p[2]}-${p[1]}-${p[0]}`;
}

function validarData(data: string): boolean {
  if (data.length !== 10) return false;
  const iso = converterParaIso(data);
  if (!iso) return false;
  const d = new Date(iso);
  return !isNaN(d.getTime());
}

function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function dataHoje(): string {
  const hoje = new Date();
  const dia = String(hoje.getDate()).padStart(2, '0');
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const ano = hoje.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

// ─── cálculo de status (mesma lógica do SP_CADASTRAR_ANALISE) ──
function calcularStatus(percentual: number): StatusAlerta {
  if (percentual < 5)  return 'NORMAL';
  if (percentual < 10) return 'ATENCAO';
  if (percentual < 20) return 'CRITICO';
  return 'EMERGENCIA';
}

function calcularPercentual(areaAnterior: number, areaNova: number): number {
  if (areaAnterior === 0) return 0;
  return parseFloat(
    (((areaNova - areaAnterior) / areaAnterior) * 100).toFixed(2)
  );
}

function formatarCarbono(areaKm2: number): string {
  const ton = areaKm2 * 15000;
  if (ton >= 1_000_000) return (ton / 1_000_000).toFixed(2) + ' Mt CO₂';
  if (ton >= 1_000)     return (ton / 1_000).toFixed(1)     + ' kt CO₂';
  return ton.toLocaleString('pt-BR') + ' t CO₂';
}

// ─── tela ────────────────────────────────────
export default function NovaAnaliseScreen({ navigation }: Props) {
  const [imagens, setImagens]                         = useState<ImagemSatelitalResponse[]>([]);
  const [analises, setAnalises]                       = useState<AnaliseResponse[]>([]);
  const [imagemSelecionada, setImagemSelecionada]     = useState<ImagemSatelitalResponse | null>(null);
  const [areaKm2, setAreaKm2]                         = useState('');
  const [dataAnalise, setDataAnalise]                 = useState(dataHoje());
  const [mostrarImagens, setMostrarImagens]           = useState(false);
  const [loadingDados, setLoadingDados]               = useState(true);
  const [salvando, setSalvando]                       = useState(false);
  const [erroData, setErroData]                       = useState<string | null>(null);

  // ── preview calculado automaticamente ────────
  const areaNum       = parseFloat(areaKm2.replace(',', '.')) || 0;
  const areaAnterior  = (() => {
    if (!imagemSelecionada) return 0;
    const analisesDaRegiao = analises
      .filter((a) => a.regiaoId === imagemSelecionada.regiaoId)
      .sort((a, b) => b.dataAnalise.localeCompare(a.dataAnalise));
    return analisesDaRegiao[0]?.areaDesmatadaKm2 ?? 0;
  })();
  const percentual    = calcularPercentual(areaAnterior, areaNum);
  const statusPreview = areaNum > 0 ? calcularStatus(percentual) : null;
  const corStatus     = statusPreview ? (statusColorMap[statusPreview] ?? colors.textMuted) : colors.textMuted;

  useEffect(() => {
    async function carregarDados() {
      try {
        setLoadingDados(true);
        const [dadosImagens, dadosAnalises] = await Promise.all([
          imagemSatelitalService.listarTodos(),
          analiseService.listarTodos(),
        ]);
        setImagens(dadosImagens);
        setAnalises(dadosAnalises);
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível carregar as imagens satelitais.');
      } finally {
        setLoadingDados(false);
      }
    }
    carregarDados();
  }, []);

  const formularioValido =
    imagemSelecionada !== null &&
    areaNum > 0 &&
    validarData(dataAnalise);

  async function handleRegistrar() {
    if (!formularioValido || !imagemSelecionada) return;
    const iso = converterParaIso(dataAnalise);
    if (!iso) return;

    try {
      setSalvando(true);
      await analiseService.criar({
        dataAnalise:        iso,
        areaDesmatadaKm2:   areaNum,
        percentualVariacao: percentual,
        statusAlerta:       calcularStatus(percentual),
        imagemSatelitalId:  imagemSelecionada.idImagem,
      });
      Alert.alert('Sucesso', 'Análise registrada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível registrar a análise. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  function handleDataChange(valor: string) {
    const mascarado = aplicarMascaraData(valor);
    setDataAnalise(mascarado);
    if (mascarado.length === 10)
      setErroData(validarData(mascarado) ? null : 'Data inválida.');
    else
      setErroData(null);
  }

  if (loadingDados) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.primaryDark} />
        <Text style={styles.loadingText}>Carregando imagens satelitais...</Text>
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
            <Ionicons name="analytics-outline" size={44} color={colors.textOnDark} />
          </View>
          <Text style={styles.headerTitle}>Nova Análise</Text>
          <Text style={styles.headerSubtitle}>
            Registre uma nova análise de imagem satelital
          </Text>
        </View>

        {/* ── Formulário ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados da análise</Text>
          <Text style={styles.cardSubtitle}>
            Selecione a imagem e informe a área desmatada identificada
          </Text>

          {/* Imagem Satelital */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Imagem Satelital</Text>
            <TouchableOpacity
              style={styles.inputRow}
              onPress={() => setMostrarImagens(!mostrarImagens)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="camera-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <Text style={[
                styles.selectText,
                { color: imagemSelecionada ? colors.textPrimary : colors.textMuted },
              ]}>
                {imagemSelecionada
                  ? `${imagemSelecionada.regiaoNome} · ${formatarData(imagemSelecionada.dataCaptura)}`
                  : 'Selecione uma imagem satelital'}
              </Text>
              <Ionicons
                name={mostrarImagens ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {mostrarImagens && (
              <View style={styles.dropdown}>
                {imagens.map((img) => (
                  <TouchableOpacity
                    key={img.idImagem}
                    style={[
                      styles.dropdownItem,
                      imagemSelecionada?.idImagem === img.idImagem && styles.dropdownItemAtivo,
                    ]}
                    onPress={() => {
                      setImagemSelecionada(img);
                      setMostrarImagens(false);
                    }}
                  >
                    <View style={styles.dropdownItemTexts}>
                      <Text style={[
                        styles.dropdownItemText,
                        imagemSelecionada?.idImagem === img.idImagem && styles.dropdownItemTextAtivo,
                      ]}>
                        {img.regiaoNome}
                      </Text>
                      <Text style={styles.dropdownItemSub}>
                        {img.sateliteNome} · {formatarData(img.dataCaptura)}
                      </Text>
                    </View>
                    {imagemSelecionada?.idImagem === img.idImagem && (
                      <Ionicons name="checkmark" size={16} color={colors.primaryDark} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Data da análise */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data da análise</Text>
            <View style={[styles.inputRow, erroData ? styles.inputRowErro : null]}>
              <Ionicons
                name="calendar-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={dataAnalise}
                onChangeText={handleDataChange}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
            {erroData && <Text style={styles.erroText}>{erroData}</Text>}
          </View>

          {/* Área desmatada */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Área desmatada (km²)</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="expand-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={areaKm2}
                onChangeText={setAreaKm2}
                placeholder="Ex: 145.75"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputSuffix}>km²</Text>
            </View>
          </View>

          {/* ── Preview automático ── */}
          {imagemSelecionada && areaNum > 0 && statusPreview && (
            <View style={[styles.previewCard, { borderLeftColor: corStatus }]}>
              <Text style={styles.previewTitulo}>Prévia calculada</Text>

              <View style={styles.previewRow}>
                <View style={styles.previewItem}>
                  <Text style={styles.previewLabel}>Variação</Text>
                  <Text style={[styles.previewValor, { color: corStatus }]}>
                    {percentual > 0 ? '+' : ''}{percentual}%
                  </Text>
                </View>
                <View style={styles.previewDivider} />
                <View style={styles.previewItem}>
                  <Text style={styles.previewLabel}>Status</Text>
                  <View style={[styles.statusPill, { backgroundColor: corStatus + '22' }]}>
                    <Text style={[styles.statusPillText, { color: corStatus }]}>
                      {statusPreview}
                    </Text>
                  </View>
                </View>
                <View style={styles.previewDivider} />
                <View style={styles.previewItem}>
                  <Text style={styles.previewLabel}>CO₂ est.</Text>
                  <Text style={[styles.previewValor, { color: colors.success }]}>
                    {formatarCarbono(areaNum)}
                  </Text>
                </View>
              </View>

              {areaAnterior > 0 && (
                <Text style={styles.previewSub}>
                  Análise anterior da região: {areaAnterior} km²
                </Text>
              )}
              {areaAnterior === 0 && (
                <Text style={styles.previewSub}>
                  Primeira análise desta região — variação será 0%
                </Text>
              )}
            </View>
          )}

          {/* Botão registrar */}
          <TouchableOpacity
            style={[
              styles.btnRegistrar,
              (!formularioValido || salvando) && styles.btnDesabilitado,
            ]}
            activeOpacity={0.85}
            onPress={handleRegistrar}
            disabled={!formularioValido || salvando}
          >
            {salvando ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <Ionicons name="checkmark-circle-outline" size={20} color={colors.textOnDark} />
            )}
            <Text style={styles.btnRegistrarText}>
              {salvando ? 'Registrando...' : 'Registrar análise'}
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
  root:  { flex: 1, backgroundColor: colors.primaryDark },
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
  inputRowErro: { borderColor: colors.danger },
  inputIcon:    { marginRight: space.sm },
  input: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  inputSuffix: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.textMuted,
    marginLeft: space.xs,
  },
  selectText: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
  },
  erroText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.danger,
    marginTop: 4,
  },
  dropdown: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    marginTop: space.xs,
    maxHeight: 240,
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
  dropdownItemTextAtivo: { fontWeight: '700', color: colors.primaryDark },
  dropdownItemSub: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },

  // ── preview ───────────────────────────────────
  previewCard: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    borderLeftWidth: 4,
    padding: space.md,
    marginBottom: space.md,
    rowGap: space.sm,
  },
  previewTitulo: {
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  previewItem:   { alignItems: 'center', rowGap: 4, flex: 1 },
  previewDivider: { width: 1, height: 36, backgroundColor: colors.border },
  previewLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewValor: {
    fontSize: typography.h4.fontSize,
    fontWeight: '800',
  },
  statusPill: {
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  statusPillText: { fontSize: 11, fontWeight: '800', letterSpacing: 0.5 },
  previewSub: {
    fontSize: 10,
    color: colors.textMuted,
    textAlign: 'center',
  },

  // ── botões ────────────────────────────────────
  btnRegistrar: {
    backgroundColor: colors.primaryDark,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center', justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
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