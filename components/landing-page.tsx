import React from 'react'
import {
    Image,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native'


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
    paddingHorizontal: 24,
    justifyContent: 'space-between',
  },

  header: {
    alignItems: 'center',
    marginTop: 40,
  },

  logo: {
    width: 64,
    height: 64,
    marginBottom: 12,
  },

  appName: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e5e7eb',
  },

  hero: {
    marginTop: 60,
  },

  title: {
    fontSize: 32,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 16,
  },

  subtitle: {
    fontSize: 16,
    color: '#cbd5f5',
    lineHeight: 24,
  },

  actions: {
    marginTop: 60,
  },

  primaryButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
  },

  primaryText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: '#6366f1',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },

  secondaryText: {
    color: '#a5b4fc',
    fontSize: 15,
  },

  footerText: {
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 12,
    marginBottom: 16,
  },
})


export default function LandingScreen() {
  return (
    <SafeAreaView style={styles.container}>
      {/* Header / Logo */}
      <View style={styles.header}>
        <Image
          source={{
            uri: 'https://cdn-icons-png.flaticon.com/512/5968/5968705.png',
          }}
          style={styles.logo}
        />
        <Text style={styles.appName}>BookEase</Text>
      </View>

      {/* Hero Section */}
      <View style={styles.hero}>
        <Text style={styles.title}>
          Book Your Perfect Experience
        </Text>
        <Text style={styles.subtitle}>
          Discover venues, make instant bookings, and manage everything
          from one place.
        </Text>
      </View>

      {/* CTA Buttons */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.primaryButton}>
          <Text style={styles.primaryText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>Already have an account?</Text>
        </TouchableOpacity>
      </View>

      {/* Footer */}
      <Text style={styles.footerText}>
        Powered by Supabase • Built with React Native
      </Text>
    </SafeAreaView>
  )
}
