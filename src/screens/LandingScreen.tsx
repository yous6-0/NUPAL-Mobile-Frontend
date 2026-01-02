import React from 'react';
import { View, Text, StyleSheet, ImageBackground, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';


const { width, height } = Dimensions.get('window');

export function LandingScreen() {
  const navigation = useNavigation();

  const handleGetStarted = () => {
    (navigation as any).navigate('Login');
  };

  return (
    <ImageBackground
      source={require('../../assets/NUV04282.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <BlurView intensity={7} style={styles.overlay}>
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
          {/* Logo */}
          <View style={styles.logoContainer}>
            <Text style={styles.logoText}>
              <Text style={styles.logoNU}>NU</Text>
              <Text style={styles.logoPal}>Pal</Text>
            </Text>
          </View>

          {/* Hero Content */}
          <View style={styles.content}>
            <Text style={styles.heroTitle}>
              Your Academic Journey,{'\n'}
              <Text style={styles.heroHighlight}>Simplified</Text>
            </Text>

            {/* Button */}
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleGetStarted}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>GET STARTED</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </BlurView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  logoContainer: {
    paddingTop: 20,
    alignItems: 'flex-start',
  },
  logoText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  logoNU: {
    color: '#2F80ED',
  },
  logoPal: {
    color: '#0F172A',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 100,
  },
  heroTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 32,
    lineHeight: 48,
  },
  heroHighlight: {
    color: '#60a5fa',
  },
  primaryButton: {
    backgroundColor: '#60a5fa',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
