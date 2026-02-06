import { StyleSheet, Text, View, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Dimensions, Alert, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { useState } from 'react';
import FondoInicio from '../../assets/images/FondoInicio.avif';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '@/constants/config';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Por favor ingresa usuario y contraseña');
      return;
    }

    setLoading(true);

    try {
      // 1. Intentar Login como Usuario
      const userResponse = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, gethash: true }),
      });

      const userData = await userResponse.json();

      if (userResponse.ok) {
        await AsyncStorage.setItem('token', userData.token); // Store token
        await AsyncStorage.setItem('user', JSON.stringify(userData.user)); // Store user
        await AsyncStorage.setItem('role', 'user');
        console.log('Login Exitoso Usuario:', userData);
        router.replace('/(user)/dashboard');
        return;
      }

      // 2. Si falla usuario, verificar si es porque NO EXISTE (404 + Mensaje específico)
      if (userResponse.status === 404 && userData.message === 'El usuario no existe') {
        const adminResponse = await fetch(`${API_URL}/admin/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, gethash: true }),
        });

        const adminData = await adminResponse.json();

        if (adminResponse.ok && adminData.token) {
          await AsyncStorage.setItem('token', adminData.token); // Store token
          await AsyncStorage.setItem('role', 'admin');
          console.log('Login Exitoso Admin:', adminData);
          router.replace('/admin' as any);
          return;
        } else {
          Alert.alert('Error', 'Usuario no encontrado o error en credenciales');
          return;
        }
      }

      // Si llegamos aquí, es un error del usuario (ej. contraseña incorrecta)
      Alert.alert('Error', userData.message || 'Error al iniciar sesión');

    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={estilos.container}>
      <Image
        source={FondoInicio}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={1000}
      />
      {/* Dark Overlay */}
      <View style={estilos.overlay} />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={estilos.content}
      >
        <View style={estilos.formContainer}>
          <Text style={estilos.title}>Musicfly</Text>
          <Text style={estilos.subtitle}>Bienvenido de nuevo</Text>

          <View style={estilos.inputContainer}>
            <Ionicons name="person-outline" size={20} color="#ccc" style={estilos.icon} />
            <TextInput
              style={estilos.input}
              placeholder="Usuario o Email"
              placeholderTextColor="#aaa"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
            />
          </View>

          <View style={estilos.inputContainer}>
            <Ionicons name="lock-closed-outline" size={20} color="#ccc" style={estilos.icon} />
            <TextInput
              style={estilos.input}
              placeholder="Contraseña"
              placeholderTextColor="#aaa"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity style={estilos.loginButton} onPress={handleLogin} disabled={loading}>
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={estilos.loginButtonText}>Iniciar Sesión</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity style={estilos.forgotButton}>
            <Text style={estilos.forgotText}>¿Olvidaste tu contraseña?</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  formContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)', // Glassmorphism background
    padding: 30,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    width: '100%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 16,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 32,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 15,
    marginBottom: 16,
    paddingHorizontal: 16,
    height: 55,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#fff',
    fontSize: 16,
    height: '100%',
  },
  loginButton: {
    backgroundColor: '#fff',
    height: 55,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  loginButtonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '700',
  },
  forgotButton: {
    alignItems: 'center',
  },
  forgotText: {
    color: '#aaa',
    fontSize: 14,
  },
});
