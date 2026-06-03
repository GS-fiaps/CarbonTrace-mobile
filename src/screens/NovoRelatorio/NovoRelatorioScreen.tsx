import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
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
import { relatorioService } from '../../api/api';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'NovoRelatorio'>;

function aplicarMascaraData(valor: string): string {
  const numeros = valor.replace(/\D/g, '').slice(0, 8);
  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 4) return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
}

function converterParaIso(data: string): string | null {
  const partes = data.split('/');
  if (partes.length !== 3 || partes[2].length !== 4) return null;
  return `${partes[2]}-${partes[1]}-${partes[0]}`;
}

function validarData(data: string): boolean {
  if (data.length !== 10) return false;
  const iso = converterParaIso(data);
  if (!iso) return false;
  const d = new Date(iso);
  return !isNaN(d.getTime());
}

export default function NovoRelatorioScreen({ navigation, route }: Props) {
  const { usuarioId } = route.params;

  const [titulo, setTitulo]                   = useState('');
  const [dataGeracao, setDataGeracao]         = useState('');
  const [periodoInicio, setPeriodoInicio]     = useState('');
  const [periodoFim, setPeriodoFim]           = useState('');
  const [salvando, setSalvando]               = useState(false);
  const [erroGeracao, setErroGeracao]         = useState<string | null>(null);
  const [erroInicio, setErroInicio]           = useState<string | null>(null);
  const [erroFim, setErroFim]                 = useState<string | null>(null);

  const formularioValido =
    titulo.trim().length > 0 &&
    validarData(dataGeracao) &&
    validarData(periodoInicio) &&
    validarData(periodoFim) &&
    !erroGeracao && !erroInicio && !erroFim;

  function handleDataChange(
    valor: string,
    setter: (v: string) => void,
    erroSetter: (e: string | null) => void
  ) {
    const mascarado = aplicarMascaraData(valor);
    setter(mascarado);
    if (mascarado.length === 10) {
      erroSetter(validarData(mascarado) ? null : 'Data inválida.');
    } else {
      erroSetter(null);
    }
  }

  async function handleSalvar() {
    if (!formularioValido) return;

    const isoGeracao = converterParaIso(dataGeracao)!;
    const isoInicio  = converterParaIso(periodoInicio)!;
    const isoFim     = converterParaIso(periodoFim)!;

    if (isoFim < isoInicio) {
      Alert.alert('Atenção', 'A data de fim deve ser maior ou igual à data de início.');
      return;
    }

    try {
      setSalvando(true);
      await relatorioService.criar({
        dataGeracao:   isoGeracao,
        titulo:        titulo.trim(),
        periodoInicio: isoInicio,
        periodoFim:    isoFim,
        usuarioId:     usuarioId,
      });
      Alert.alert('Sucesso', 'Relatório criado com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível criar o relatório. Tente novamente.');
    } finally {
      setSalvando(false);
    }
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
            <Ionicons name="document-text-outline" size={44} color={colors.textOnDark} />
          </View>
          <Text style={styles.headerTitle}>Novo Relatório</Text>
          <Text style={styles.headerSubtitle}>
            Gere um relatório de monitoramento ambiental
          </Text>
        </View>

        {/* ── Formulário ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados do relatório</Text>
          <Text style={styles.cardSubtitle}>
            Preencha as informações para gerar o relatório
          </Text>

          {/* Título */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Título</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="text-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ex: Relatório de Desmatamento - Jan/2026"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="sentences"
                editable={!salvando}
                maxLength={150}
              />
            </View>
            <Text style={styles.charCount}>{titulo.length}/150</Text>
          </View>

          {/* Data de geração */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data de geração</Text>
            <View style={[styles.inputRow, erroGeracao ? styles.inputRowErro : null]}>
              <Ionicons
                name="calendar-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={dataGeracao}
                onChangeText={(v) => handleDataChange(v, setDataGeracao, setErroGeracao)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
                editable={!salvando}
              />
            </View>
            {erroGeracao && <Text style={styles.erroText}>{erroGeracao}</Text>}
          </View>

          {/* Divider período */}
          <View style={styles.periodoDivider}>
            <View style={styles.periodoDividerLine} />
            <Text style={styles.periodoDividerText}>Período analisado</Text>
            <View style={styles.periodoDividerLine} />
          </View>

          {/* Período início */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data de início</Text>
            <View style={[styles.inputRow, erroInicio ? styles.inputRowErro : null]}>
              <Ionicons
                name="play-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={periodoInicio}
                onChangeText={(v) => handleDataChange(v, setPeriodoInicio, setErroInicio)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
                editable={!salvando}
              />
            </View>
            {erroInicio && <Text style={styles.erroText}>{erroInicio}</Text>}
          </View>

          {/* Período fim */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data de fim</Text>
            <View style={[styles.inputRow, erroFim ? styles.inputRowErro : null]}>
              <Ionicons
                name="stop-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={periodoFim}
                onChangeText={(v) => handleDataChange(v, setPeriodoFim, setErroFim)}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
                editable={!salvando}
              />
            </View>
            {erroFim && <Text style={styles.erroText}>{erroFim}</Text>}
          </View>

          {/* Botão salvar */}
          <TouchableOpacity
            style={[
              styles.btnSalvar,
              (!formularioValido || salvando) && styles.btnDesabilitado,
            ]}
            activeOpacity={0.85}
            onPress={handleSalvar}
            disabled={!formularioValido || salvando}
          >
            {salvando ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color={colors.textOnDark} />
                <Text style={styles.btnSalvarText}>Gerar relatório</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Cancelar */}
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

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scroll: {
    flexGrow: 1,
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
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIconWrap: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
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
  fieldGroup: {
    marginBottom: space.md,
  },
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
  inputRowErro: {
    borderColor: colors.danger,
  },
  inputIcon: {
    marginRight: space.sm,
  },
  input: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  charCount: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  erroText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.danger,
    marginTop: 4,
  },
  periodoDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: space.md,
  },
  periodoDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  periodoDividerText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '600',
    color: colors.textMuted,
    marginHorizontal: space.sm,
  },
  btnSalvar: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
    ...shadows.primary,
  },
  btnDesabilitado: {
    backgroundColor: colors.border,
    ...shadows.none,
  },
  btnSalvarText: {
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
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: space.sm,
  },
  btnCancelarText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.textSecondary,
  },
});