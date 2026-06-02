import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import type { RootStackParamList } from '../../../App';
import Footer from '../../components/footer/Footer';
import {
  colors,
  layout,
  radius,
  shadows,
  space,
  typography,
} from '../../theme/themes';

type Props = NativeStackScreenProps<RootStackParamList, 'Perfil'>;

// ─── helper de data ───────────────────────────
function formatarData(data: string): string {
  if (!data) return '—';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

// ─── cor por tipo de usuário ──────────────────
function corTipo(tipo: string): string {
  switch (tipo) {
    case 'ADMIN':   return colors.danger;
    case 'ANALISTA': return colors.primary;
    case 'FISCAL':  return colors.warning;
    default:        return colors.textMuted;
  }
}

export default function PerfilScreen({ navigation, route }: Props) {
  const { usuario } = route.params;

  function handleLogout() {
    Alert.alert(
      'Sair',
      'Deseja realmente sair da sua conta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () =>
            navigation.reset({
              index: 0,
              routes: [{ name: 'Login' }],
            }),
        },
      ]
    );
  }

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header ── */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Ionicons name="arrow-back" size={22} color={colors.textOnDark} />
          </TouchableOpacity>

          {/* Avatar */}
          <View style={styles.avatarWrap}>
            <Ionicons name="person" size={48} color={colors.textOnDark} />
          </View>

          <Text style={styles.headerNome}>{usuario.nome}</Text>

          <View style={[styles.tipoBadge, { backgroundColor: corTipo(usuario.tipoUsuario) + '33' }]}>
            <Text style={[styles.tipoBadgeText, { color: corTipo(usuario.tipoUsuario) }]}>
              {usuario.tipoUsuario}
            </Text>
          </View>
        </View>

        {/* ── Informações ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações da conta</Text>

          {/* Nome */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="person-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Nome completo</Text>
              <Text style={styles.infoValor}>{usuario.nome}</Text>
            </View>
          </View>

          {/* Email */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="mail-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>E-mail</Text>
              <Text style={styles.infoValor}>{usuario.email}</Text>
            </View>
          </View>

          {/* Tipo */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="shield-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Tipo de usuário</Text>
              <Text style={[styles.infoValor, { color: corTipo(usuario.tipoUsuario) }]}>
                {usuario.tipoUsuario}
              </Text>
            </View>
          </View>

          {/* Data de cadastro */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Membro desde</Text>
              <Text style={styles.infoValor}>{formatarData(usuario.dataCadastro)}</Text>
            </View>
          </View>

          {/* ID */}
          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="finger-print-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>ID do usuário</Text>
              <Text style={styles.infoValor}>#{usuario.idUsuario}</Text>
            </View>
          </View>
        </View>

        {/* ── Sobre o app ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sobre o app</Text>

          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="leaf-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Aplicativo</Text>
              <Text style={styles.infoValor}>CarbonTrace v1.0</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="school-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Projeto</Text>
              <Text style={styles.infoValor}>Global Solution 2026/1 — FIAP</Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <View style={styles.infoIconWrap}>
              <Ionicons name="people-outline" size={20} color={colors.primary} />
            </View>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Turma</Text>
              <Text style={styles.infoValor}>2TDSPG</Text>
            </View>
          </View>
            {/* ── Botão editar ── */}
            <TouchableOpacity
            style={styles.btnEditar}
            onPress={() => navigation.navigate('EditarPerfil', { usuario })}
            activeOpacity={0.85}
            >
            <Ionicons name="create-outline" size={20} color={colors.textOnDark} />
            <Text style={styles.btnEditarText}>Editar perfil</Text>
            </TouchableOpacity>
        </View>


        

        {/* ── Botão logout ── */}
        <View style={styles.logoutWrap}>
          <TouchableOpacity
            style={styles.btnLogout}
            onPress={handleLogout}
            activeOpacity={0.85}
          >
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={styles.btnLogoutText}>Sair da conta</Text>
          </TouchableOpacity>
        </View>

        <Footer />
      </ScrollView>
    </View>
  );
}

// ─── estilos ─────────────────────────────────
const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },

  /* ── Header ── */
  header: {
    backgroundColor: colors.primary,
    paddingTop: space.xxl,
    paddingBottom: space.xl,
    paddingHorizontal: layout.screenPaddingH,
    alignItems: 'center',
    borderBottomLeftRadius: radius['2xl'],
    borderBottomRightRadius: radius['2xl'],
    rowGap: space.sm,
  },
  backBtn: {
    alignSelf: 'flex-start',
    width: 36,
    height: 36,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarWrap: {
    width: 96,
    height: 96,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  headerNome: {
    fontSize: typography.h2.fontSize,
    fontWeight: typography.h2.fontWeight,
    color: colors.textOnDark,
    textAlign: 'center',
  },
  tipoBadge: {
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.full,
  },
  tipoBadgeText: {
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* ── Section ── */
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

  /* ── Info Card ── */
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

  /* ── Editar ── */
  btnEditar: {
  backgroundColor: colors.primary,
  borderRadius: radius.lg,
  height: layout.buttonHeightLg,
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  columnGap: space.sm,
  marginBottom: space.sm,
  ...shadows.primary,
  },
  btnEditarText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.textOnDark,
  },


  /* ── Logout ── */
  logoutWrap: {
    paddingHorizontal: layout.screenPaddingH,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  btnLogout: {
    borderWidth: 1.5,
    borderColor: colors.danger,
    borderRadius: radius.lg,
    height: layout.buttonHeightLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: space.sm,
  },
  btnLogoutText: {
    fontSize: typography.button.fontSize,
    fontWeight: '700',
    color: colors.danger,
  },
});