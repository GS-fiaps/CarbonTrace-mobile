import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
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

type IoniconName = keyof typeof Ionicons.glyphMap;

interface AcaoRapida {
  icon: IoniconName;
  label: string;
  bg: string;
  rota?: keyof RootStackParamList;
}

interface AcoesRapidasProps {
  onNavigate: (rota: keyof RootStackParamList) => void;
}

const ACOES: AcaoRapida[] = [
  { icon: 'add-circle-outline',    label: 'Nova\nOcorrência',    bg: colors.primary,      rota: 'NovaOcorrencia' },
  { icon: 'notifications-outline', label: 'Ver\nAlertas',        bg: colors.primaryLight, rota: 'Alertas' },
  { icon: 'map-outline',           label: 'Regiões',             bg: colors.accent,       rota: 'Regioes' },
  { icon: 'analytics-outline',     label: 'Análises',            bg: colors.primaryDark,  rota: 'Analises' },
  { icon: 'camera-outline',        label: 'Imagens\nSatelitais', bg: colors.info,         rota: 'ImagensSatelitais' },
  { icon: 'planet-outline',        label: 'Satélites',           bg: colors.primaryDark,  rota: 'Satelites' },
  { icon: 'document-text-outline', label: 'Relatórios',          bg: colors.warning,      rota: 'Relatorios' },
  { icon: 'location-outline',      label: 'Ocorrências',         bg: colors.danger,       rota: 'Ocorrencias' },
];

export default function AcoesRapidas({ onNavigate }: AcoesRapidasProps) {
  const linha1 = ACOES.slice(0, 4);
  const linha2 = ACOES.slice(4);

  return (
    <View style={styles.wrap}>
      <View style={styles.acoesGrid}>
        {linha1.map((a) => (
          <AcaoBtn key={a.label} acao={a} onNavigate={onNavigate} />
        ))}
      </View>
      <View style={styles.acoesGrid}>
        {linha2.map((a) => (
          <AcaoBtn key={a.label} acao={a} onNavigate={onNavigate} />
        ))}
      </View>
    </View>
  );
}

function AcaoBtn({
  acao,
  onNavigate,
}: {
  acao: AcaoRapida;
  onNavigate: (rota: keyof RootStackParamList) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.acaoBtn}
      activeOpacity={0.8}
      onPress={() => {
        if (acao.rota) onNavigate(acao.rota);
      }}
    >
      <View style={[styles.acaoIconWrap, { backgroundColor: acao.bg }]}>
        <Ionicons name={acao.icon} size={24} color={colors.textOnDark} />
      </View>
      <Text style={styles.acaoLabel}>{acao.label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: layout.screenPaddingH,
    rowGap: space.md,
  },
  acoesGrid: {
    flexDirection: 'row',
    columnGap: space.sm,
  },
  acaoBtn: {
    width: '22%',
    alignItems: 'center',
    rowGap: space.xs,
  },
  acaoIconWrap: {
    width: 56,
    height: 56,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  acaoLabel: {
    fontSize: typography.caption.fontSize,
    fontWeight: typography.caption.fontWeight,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});