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
import Footer from '../../components/footer/Footer';
import { usuarioService } from '../../api/api';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Cadastro'>;

// ─── tipos de usuário disponíveis ────────────
type TipoUsuario = 'ADMIN' | 'ANALISTA' | 'FISCAL';

const TIPOS_USUARIO: TipoUsuario[] = ['ANALISTA', 'FISCAL', 'ADMIN'];

export default function CadastroScreen({ navigation }: Props) {
  const [nome, setNome]                         = useState('');
  const [email, setEmail]                       = useState('');
  const [senha, setSenha]                       = useState('');
  const [confirmarSenha, setConfirmarSenha]     = useState('');
  const [tipoUsuario, setTipoUsuario]           = useState<TipoUsuario>('ANALISTA');
  const [senhaVisivel, setSenhaVisivel]         = useState(false);
  const [confirmarVisivel, setConfirmarVisivel] = useState(false);
  const [mostrarTipos, setMostrarTipos]         = useState(false);
  const [loading, setLoading]                   = useState(false);

  const formularioValido =
    nome.trim().length > 0 &&
    email.trim().length > 0 &&
    senha.length >= 6 &&
    senha === confirmarSenha;

  async function handleCadastrar() {
    if (!formularioValido) return;

    if (!email.includes('@')) {
      Alert.alert('Atenção', 'Digite um e-mail válido.');
      return;
    }

    if (senha !== confirmarSenha) {
      Alert.alert('Atenção', 'As senhas não coincidem.');
      return;
    }

    try {
      setLoading(true);
      await usuarioService.cadastrar({
        nome:        nome.trim(),
        email:       email.trim().toLowerCase(),
        senha:       senha,
        tipoUsuario: tipoUsuario,
      });
      Alert.alert(
        'Sucesso',
        'Conta criada com sucesso! Faça login para continuar.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    } catch (e) {
      Alert.alert('Erro', 'Não foi possível criar a conta. Tente novamente.');
    } finally {
      setLoading(false);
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
        {/* ── Cabeçalho ── */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
          </TouchableOpacity>

          <View style={styles.logoCircle}>
            <Ionicons name="leaf-outline" size={44} color={colors.textOnDark} />
          </View>
          <Text style={styles.appName}>Criar Conta</Text>
          <Text style={styles.appTagline}>
            Junte-se ao monitoramento ambiental
          </Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Seus dados</Text>
          <Text style={styles.cardSubtitle}>
            Preencha as informações para criar sua conta
          </Text>

          {/* Nome */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Nome completo</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="person-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={nome}
                onChangeText={setNome}
                placeholder="Seu nome completo"
                placeholderTextColor={colors.textMuted}
                autoCapitalize="words"
                autoCorrect={false}
                editable={!loading}
              />
            </View>
          </View>

          {/* E-mail */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>E-mail</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="mail-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="seu@email.com"
                placeholderTextColor={colors.textMuted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
              />
            </View>
          </View>

          {/* Tipo de usuário */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Tipo de usuário</Text>
            <TouchableOpacity
              style={styles.inputRow}
              onPress={() => setMostrarTipos(!mostrarTipos)}
              activeOpacity={0.8}
            >
              <Ionicons
                name="shield-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <Text style={[styles.selectText, { color: colors.textPrimary }]}>
                {tipoUsuario}
              </Text>
              <Ionicons
                name={mostrarTipos ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>

            {mostrarTipos && (
              <View style={styles.dropdown}>
                {TIPOS_USUARIO.map((tipo) => (
                  <TouchableOpacity
                    key={tipo}
                    style={[
                      styles.dropdownItem,
                      tipoUsuario === tipo && styles.dropdownItemAtivo,
                    ]}
                    onPress={() => {
                      setTipoUsuario(tipo);
                      setMostrarTipos(false);
                    }}
                  >
                    <Text style={[
                      styles.dropdownItemText,
                      tipoUsuario === tipo && styles.dropdownItemTextAtivo,
                    ]}>
                      {tipo}
                    </Text>
                    {tipoUsuario === tipo && (
                      <Ionicons name="checkmark" size={16} color={colors.primary} />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Senha */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Senha</Text>
            <View style={styles.inputRow}>
              <Ionicons
                name="lock-closed-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, styles.inputFlex]}
                value={senha}
                onChangeText={setSenha}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!senhaVisivel}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setSenhaVisivel(v => !v)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={senhaVisivel ? 'eye-off-outline' : 'eye-outline'}
                  size={layout.iconSizeMd}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            {senha.length > 0 && senha.length < 6 && (
              <Text style={styles.erroText}>A senha deve ter no mínimo 6 caracteres.</Text>
            )}
          </View>

          {/* Confirmar senha */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirmar senha</Text>
            <View style={[
              styles.inputRow,
              confirmarSenha.length > 0 && senha !== confirmarSenha && styles.inputRowErro,
            ]}>
              <Ionicons
                name="shield-checkmark-outline"
                size={layout.iconSizeMd}
                color={colors.textSecondary}
                style={styles.inputIcon}
              />
              <TextInput
                style={[styles.input, styles.inputFlex]}
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                placeholder="Repita a senha"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!confirmarVisivel}
                editable={!loading}
              />
              <TouchableOpacity
                onPress={() => setConfirmarVisivel(v => !v)}
                style={styles.eyeBtn}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons
                  name={confirmarVisivel ? 'eye-off-outline' : 'eye-outline'}
                  size={layout.iconSizeMd}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            {confirmarSenha.length > 0 && senha !== confirmarSenha && (
              <Text style={styles.erroText}>As senhas não coincidem.</Text>
            )}
          </View>

          {/* Botão Cadastrar */}
          <TouchableOpacity
            style={[
              styles.btnCadastrar,
              (!formularioValido || loading) && styles.btnDesabilitado,
            ]}
            activeOpacity={0.85}
            onPress={handleCadastrar}
            disabled={!formularioValido || loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={colors.textOnDark} />
            ) : (
              <>
                <Ionicons name="checkmark-circle-outline" size={20} color={colors.textOnDark} />
                <Text style={styles.btnCadastrarText}>Criar conta</Text>
              </>
            )}
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Voltar para login */}
          <TouchableOpacity
            style={styles.btnLogin}
            activeOpacity={0.85}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.btnLoginText}>Já tenho uma conta</Text>
          </TouchableOpacity>
        </View>

        <Footer />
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
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
    ...shadows.lg,
  },
  appName: {
    fontSize: typography.h1.fontSize,
    fontWeight: typography.h1.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
  },
  appTagline: {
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
  inputFlex: {
    flex: 1,
  },
  eyeBtn: {
    padding: space.xs,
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
    ...shadows.md,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingVertical: space.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownItemAtivo: {
    backgroundColor: colors.background,
  },
  dropdownItemText: {
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    color: colors.textPrimary,
  },
  dropdownItemTextAtivo: {
    fontWeight: '700',
    color: colors.primary,
  },
  btnCadastrar: {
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
  btnCadastrarText: {
    fontSize: typography.buttonLg.fontSize,
    fontWeight: typography.buttonLg.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: space.lg,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textMuted,
    marginHorizontal: space.sm,
  },
  btnLogin: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnLoginText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.primary,
  },
});