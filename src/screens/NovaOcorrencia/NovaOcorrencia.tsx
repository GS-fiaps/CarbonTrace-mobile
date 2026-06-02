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
import { ocorrenciaService, regiaoService, usuarioService } from '../../api/api';
import { RegiaoResponse, UsuarioResponse } from '../../types/index';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'NovaOcorrencia'>;

// ─── helpers de data ──────────────────────────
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
  return !isNaN(d.getTime()) && d <= new Date();
}

export default function NovaOcorrenciaScreen({ navigation }: Props) {
  const [descricao, setDescricao]                   = useState('');
  const [areaKm2, setAreaKm2]                       = useState('');
  const [dataOcorrencia, setDataOcorrencia]         = useState('');
  const [regiaoSelecionada, setRegiaoSelecionada]   = useState<RegiaoResponse | null>(null);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<UsuarioResponse | null>(null);
  const [mostrarRegioes, setMostrarRegioes]         = useState(false);
  const [mostrarUsuarios, setMostrarUsuarios]       = useState(false);
  const [regioes, setRegioes]                       = useState<RegiaoResponse[]>([]);
  const [usuarios, setUsuarios]                     = useState<UsuarioResponse[]>([]);
  const [loadingDados, setLoadingDados]             = useState(true);
  const [salvando, setSalvando]                     = useState(false);
  const [erroData, setErroData]                     = useState<string | null>(null);

  useEffect(() => {
    async function carregarDados() {
      try {
        setLoadingDados(true);
        const [dadosRegioes, dadosUsuarios] = await Promise.all([
          regiaoService.listarTodos(),
          usuarioService.listarTodos(),
        ]);
        setRegioes(dadosRegioes);
        setUsuarios(dadosUsuarios);
      } catch (e) {
        Alert.alert('Erro', 'Não foi possível carregar regiões e usuários.');
      } finally {
        setLoadingDados(false);
      }
    }
    carregarDados();
  }, []);

  const formularioValido =
    descricao.trim().length > 0 &&
    areaKm2.trim().length > 0 &&
    regiaoSelecionada !== null &&
    usuarioSelecionado !== null &&
    validarData(dataOcorrencia);

  async function handleRegistrar() {
    if (!formularioValido) return;
    const iso = converterParaIso(dataOcorrencia);
    if (!iso) return;
    try {
      setSalvando(true);
      await ocorrenciaService.criar({
        dataOcorrencia:  iso,
        descricao:       descricao.trim(),
        areaEstimadaKm2: parseFloat(areaKm2.replace(',', '.')),
        regiaoId:        regiaoSelecionada!.idRegiao,
        usuarioId:       usuarioSelecionado!.idUsuario,
      });
      Alert.alert('Sucesso', 'Ocorrência registrada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível registrar a ocorrência. Tente novamente.');
    } finally {
      setSalvando(false);
    }
  }

  function handleDataChange(valor: string) {
    const mascarado = aplicarMascaraData(valor);
    setDataOcorrencia(mascarado);
    if (mascarado.length === 10) {
      setErroData(validarData(mascarado) ? null : 'Data inválida ou futura.');
    } else {
      setErroData(null);
    }
  }

  if (loadingDados) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Carregando dados...</Text>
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
            <Ionicons name="alert-circle-outline" size={44} color={colors.textOnDark} />
          </View>
          <Text style={styles.headerTitle}>Nova Ocorrência</Text>
          <Text style={styles.headerSubtitle}>
            Registre uma ocorrência ambiental em campo
          </Text>
        </View>

        {/* ── Formulário ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dados da ocorrência</Text>
          <Text style={styles.cardSubtitle}>
            Preencha as informações sobre a ocorrência identificada
          </Text>

          {/* Data */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Data da ocorrência</Text>
            <View style={[styles.inputRow, erroData ? styles.inputRowErro : null]}>
              <Ionicons
                name="calendar-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={dataOcorrencia}
                onChangeText={handleDataChange}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={colors.textMuted}
                keyboardType="numeric"
                maxLength={10}
              />
            </View>
            {erroData && <Text style={styles.erroText}>{erroData}</Text>}
          </View>

          {/* Região */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Região</Text>
            <TouchableOpacity
              style={styles.inputRow}
              onPress={() => {
                setMostrarRegioes(!mostrarRegioes);
                setMostrarUsuarios(false);
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="map-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <Text style={[
                styles.selectText,
                { color: regiaoSelecionada ? colors.textPrimary : colors.textMuted },
              ]}>
                {regiaoSelecionada ? regiaoSelecionada.nome : 'Selecione uma região'}
              </Text>
              <Ionicons
                name={mostrarRegioes ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {mostrarRegioes && (
              <View style={styles.dropdown}>
                {regioes.map((r) => (
                  <TouchableOpacity
                    key={r.idRegiao}
                    style={[
                      styles.dropdownItem,
                      regiaoSelecionada?.idRegiao === r.idRegiao && styles.dropdownItemAtivo,
                    ]}
                    onPress={() => {
                      setRegiaoSelecionada(r);
                      setMostrarRegioes(false);
                    }}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      regiaoSelecionada?.idRegiao === r.idRegiao && styles.dropdownItemTextAtivo,
                    ]}>
                      {r.nome}
                    </Text>
                    <Text style={styles.dropdownItemSub}>{r.estadoSigla}</Text>
                    {regiaoSelecionada?.idRegiao === r.idRegiao && (
                      <Ionicons name="checkmark" size={16} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Usuário */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Responsável</Text>
            <TouchableOpacity
              style={styles.inputRow}
              onPress={() => {
                setMostrarUsuarios(!mostrarUsuarios);
                setMostrarRegioes(false);
              }}
              activeOpacity={0.8}
            >
              <Ionicons
                name="person-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <Text style={[
                styles.selectText,
                { color: usuarioSelecionado ? colors.textPrimary : colors.textMuted },
              ]}>
                {usuarioSelecionado ? usuarioSelecionado.nome : 'Selecione um responsável'}
              </Text>
              <Ionicons
                name={mostrarUsuarios ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {mostrarUsuarios && (
              <View style={styles.dropdown}>
                {usuarios.map((u) => (
                  <TouchableOpacity
                    key={u.idUsuario}
                    style={[
                      styles.dropdownItem,
                      usuarioSelecionado?.idUsuario === u.idUsuario && styles.dropdownItemAtivo,
                    ]}
                    onPress={() => {
                      setUsuarioSelecionado(u);
                      setMostrarUsuarios(false);
                    }}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      usuarioSelecionado?.idUsuario === u.idUsuario && styles.dropdownItemTextAtivo,
                    ]}>
                      {u.nome}
                    </Text>
                    <Text style={styles.dropdownItemSub}>{u.tipoUsuario}</Text>
                    {usuarioSelecionado?.idUsuario === u.idUsuario && (
                      <Ionicons name="checkmark" size={16} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Área estimada */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Área estimada (km²)</Text>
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
                placeholder="Ex: 45.8"
                placeholderTextColor={colors.textMuted}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          {/* Descrição */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Descrição</Text>
            <View style={[styles.inputRow, styles.inputRowTextArea]}>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={descricao}
                onChangeText={setDescricao}
                placeholder="Descreva a ocorrência ambiental identificada..."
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
              {salvando ? 'Registrando...' : 'Registrar ocorrência'}
            </Text>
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

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  scroll: {
    flexGrow: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  inputRowTextArea: {
    height: 'auto',
    paddingVertical: space.sm,
    alignItems: 'flex-start',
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
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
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
  dropdownItemAtivo: {
    backgroundColor: colors.background,
  },
  dropdownItemText: {
    flex: 1,
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  dropdownItemTextAtivo: {
    fontWeight: '700',
    color: colors.primary,
  },
  dropdownItemSub: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
  },
  btnRegistrar: {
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