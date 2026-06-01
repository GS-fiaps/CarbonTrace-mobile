import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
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
import AppFooter from '../../components/footer/Footer';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Cadastro'>;

export default function CadastroScreen({ navigation }: Props) {
  const [nome, setNome]                       = useState('');
  const [email, setEmail]                     = useState('');
  const [senha, setSenha]                     = useState('');
  const [confirmarSenha, setConfirmarSenha]   = useState('');
  const [senhaVisivel, setSenhaVisivel]       = useState(false);
  const [confirmarVisivel, setConfirmarVisivel] = useState(false);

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
              />
            </View>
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
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!senhaVisivel}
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
          </View>

          {/* Confirmar senha */}
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Confirmar senha</Text>
            <View style={styles.inputRow}>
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
                placeholder="••••••••"
                placeholderTextColor={colors.textMuted}
                secureTextEntry={!confirmarVisivel}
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
          </View>

          {/* Botão Cadastrar */}
          <TouchableOpacity
            style={styles.btnCadastrar}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.btnCadastrarText}>Criar conta</Text>
            <Ionicons
              name="checkmark-circle-outline"
              size={20}
              color={colors.textOnDark}
              style={styles.btnIcon}
            />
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
          >
            <Text style={styles.btnLoginText}>Já tenho uma conta</Text>
          </TouchableOpacity>
        </View>

        {/* ── Rodapé ── */}
        <AppFooter />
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

  /* ── Cabeçalho ── */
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

  /* ── Card ── */
  card: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius['3xl'],
    borderTopRightRadius: radius['3xl'],
    flex: 1,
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

  /* ── Campos ── */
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

  /* ── Botão Cadastrar ── */
  btnCadastrar: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primary,
  },
  btnCadastrarText: {
    fontSize: typography.buttonLg.fontSize,
    fontWeight: typography.buttonLg.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
    marginRight: space.sm,
  },
  btnIcon: {
    marginLeft: space.xs,
  },

  /* ── Divider ── */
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

  /* ── Botão Login ── */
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