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
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

import Footer from '../../components/footer/Footer';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail]               = useState('');
  const [senha, setSenha]               = useState('');
  const [senhaVisivel, setSenhaVisivel] = useState(false);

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
          <View style={styles.logoCircle}>
            <Ionicons name="earth-outline" size={48} color={colors.textOnDark} />
          </View>
          <Text style={styles.appName}>CarbonTrace</Text>
          <Text style={styles.appTagline}>
            Monitoramento de Desmatamento via Satélite
          </Text>
        </View>

        {/* ── Card ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bem-vindo de volta</Text>
          <Text style={styles.cardSubtitle}>Acesse sua conta para continuar</Text>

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

          {/* Esqueceu a senha */}
          <TouchableOpacity style={styles.forgotRow}>
            <Text style={styles.forgotText}>Esqueceu a senha?</Text>
          </TouchableOpacity>

          {/* Botão Entrar */}
          <TouchableOpacity
            style={styles.btnEntrar}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.btnEntrarText}>Entrar</Text>
            <Ionicons name="arrow-forward" size={20} color={colors.textOnDark} />
          </TouchableOpacity>

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Criar conta */}
          <TouchableOpacity
            style={styles.btnCriar}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('Cadastro')}
          >
            <Text style={styles.btnCriarText}>Criar conta</Text>
          </TouchableOpacity>
        </View>
        {/* ── Rodapé ── */}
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
    justifyContent: 'space-between',
  },

  /* ── Cabeçalho ── */
  header: {
    alignItems: 'center',
    paddingTop: space.xxl + space.md,
    paddingBottom: space.xl,
    paddingHorizontal: layout.screenPaddingH,
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
    ...shadows.lg,
  },
  appName: {
    fontSize: typography.display.fontSize,
    fontWeight: typography.display.fontWeight,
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

  /* ── Esqueceu ── */
  forgotRow: {
    alignSelf: 'flex-end',
    marginBottom: space.lg,
    marginTop: -space.xs,
  },
  forgotText: {
    fontSize: typography.bodySmall.fontSize,
    fontWeight: '600',
    color: colors.primaryLight,
  },

  /* ── Botão Entrar ── */
  btnEntrar: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.primary,
  },
  btnEntrarText: {
    fontSize: typography.buttonLg.fontSize,
    fontWeight: typography.buttonLg.fontWeight,
    color: colors.textOnDark,
    letterSpacing: 0.5,
    marginRight: space.sm,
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

  /* ── Botão Criar conta ── */
  btnCriar: {
    borderWidth: 1.5,
    borderColor: colors.primary,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnCriarText: {
    fontSize: typography.button.fontSize,
    fontWeight: typography.button.fontWeight,
    color: colors.primary,
  },
});