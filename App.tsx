import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import CadastroScreen from './src/screens/Cadastro/CadastroScreen';
import HomeScreen from './src/screens/Home/HomeScreen';
import LoginScreen from './src/screens/Login/LoginScreen';
import AlertasScreen from './src/screens/Alertas/AlertasScreen';
import RegioesScreen from './src/screens/Regioes/RegioesScreen';
import OcorrenciasScreen from './src/screens/Ocorrencias/OcorrenciasScreen';
import NovaOcorrenciaScreen from './src/screens/NovaOcorrencia/NovaOcorrencia';
import AnalisesScreen from './src/screens/Analise/AnalisesScreen';
import { UsuarioResponse } from './src/types';
import PerfilScreen from './src/screens/Perfil/PerfilScreen';
import EditarPerfilScreen from './src/screens/EditarPerfil/EditarPerfilScreen';
import AlertaDetalheScreen from './src/screens/AlertaDetalhe/AlertaDetalheScree';
import RegiaoDetalheScreen from './src/screens/RegiaoDetalhe/RegiaoDetalheScreen';
import ImagensSatelitaisScreen from './src/screens/ImagensSatelitais/ImagensSatelitais';
import SatelitesScreen from './src/screens/Satelites/SatelitesScreen';
import RelatoriosScreen from './src/screens/Relatorios/RelatoriosScreen';
import NovoRelatorioScreen from './src/screens/NovoRelatorio/NovoRelatorioScreen';
import OrgaosAmbientaisScreen from './src/screens/OrgaoAmbiental/OrgaoAmbientalScreen';
import OcorrenciaDetalheScreen from './src/screens/OcorrenciaDetalhe/OcorrenciaDetalheScreen';
import RelatorioDetalheScreen from './src/screens/RelatorioDetalhe/RelatorioDetalheScreen';
import AnaliseDetalheScreen from './src/screens/AnaliseDetalhe/AnaliseDetalheScreen';
import NovaAnaliseScreen from './src/screens/NovaAnalise/NovaAnaliseScreen';
import NovoAlertaScreen from './src/screens/NovoAlerta/NovoAlertaScreen';

export type RootStackParamList = {
  Login:              undefined;
  Cadastro:           undefined;
  Home:               { usuario: UsuarioResponse };
  
  Alertas:            undefined;
  AlertaDetalhe:      { idAlerta: number };
  NovoAlerta:         undefined;

  Regioes:            undefined;
  RegiaoDetalhe:      { idRegiao: number };

  Ocorrencias:        undefined;
  NovaOcorrencia:     undefined;
  OcorrenciaDetalhe:  { idOcorrencia: number };

  Analises:           undefined;
  AnaliseDetalhe:     { idAnalise: number };
  NovaAnalise:  undefined;   

  ImagensSatelitais:  undefined;
  Satelites:          undefined;

  Perfil:             { usuario: UsuarioResponse };
  EditarPerfil:       { usuario: UsuarioResponse };
 
  Relatorios:         { usuarioId: number };
  NovoRelatorio:      { usuarioId: number };
  RelatorioDetalhe:   { idRelatorio: number };

  OrgaosAmbientais:   undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login"    component={LoginScreen} />
        <Stack.Screen name="Cadastro" component={CadastroScreen} />
        <Stack.Screen name="Home"     component={HomeScreen} />

        <Stack.Screen name="Alertas"       component={AlertasScreen} />
        <Stack.Screen name="AlertaDetalhe" component={AlertaDetalheScreen} />
        <Stack.Screen name="NovoAlerta"    component={NovoAlertaScreen} />

        <Stack.Screen name="Satelites"        component={SatelitesScreen} />
        <Stack.Screen name="ImagensSatelitais" component={ImagensSatelitaisScreen} />

        <Stack.Screen name="Regioes"       component={RegioesScreen} />
        <Stack.Screen name="RegiaoDetalhe" component={RegiaoDetalheScreen} />

        <Stack.Screen name="Ocorrencias"       component={OcorrenciasScreen} />
        <Stack.Screen name="NovaOcorrencia"    component={NovaOcorrenciaScreen} />
        <Stack.Screen name="OcorrenciaDetalhe" component={OcorrenciaDetalheScreen} />

        <Stack.Screen name="Analises"      component={AnalisesScreen} />
        <Stack.Screen name="AnaliseDetalhe"   component={AnaliseDetalheScreen} />
        <Stack.Screen name="NovaAnalise"    component={NovaAnaliseScreen} />
        
        <Stack.Screen name="Perfil"       component={PerfilScreen} />
        <Stack.Screen name="EditarPerfil" component={EditarPerfilScreen} />

        <Stack.Screen name="Relatorios"      component={RelatoriosScreen} />
        <Stack.Screen name="RelatorioDetalhe" component={RelatorioDetalheScreen} />
        <Stack.Screen name="NovoRelatorio"   component={NovoRelatorioScreen} />

        <Stack.Screen name="OrgaosAmbientais" component={OrgaosAmbientaisScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}