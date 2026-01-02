import { useRouter } from 'expo-router'
import {
    ArrowRight,
    Crown,
    MapPin,
    Sparkles,
    Star,
    Zap,
} from 'lucide-react-native'
import { useEffect } from 'react'
import {
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native'
// import { useAuth } from '../hooks/useAuth'

export default function LandingScreen() {
  const router = useRouter()
//   const { user } = useAuth()

    const user =  "gkjsf"

  // Redirect logged-in users
  useEffect(() => {
    if (user) {
    //   router.replace('/home')
    }
  }, [user])

  const features = [
    {
      icon: MapPin,
      title: 'Discover Venues',
      description: 'Find the hottest clubs, rooftops, and lounges near you',
    },
    {
      icon: Zap,
      title: 'Skip the Line',
      description: 'Get instant access with our line skip passes',
    },
    {
      icon: Crown,
      title: 'VIP Packages',
      description: 'Book premium tables and exclusive experiences',
    },
  ]

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoContainer}>
            <Sparkles size={20} color="#fff" />
          </View>
          <TouchableOpacity onPress={() => router.push('/')}>
            <Text style={styles.signIn}>Sign In</Text>
          </TouchableOpacity>
        </View>

        {/* Hero */}
        <View style={styles.hero}>
          <View style={styles.badge}>
            <Star size={14} color="#6366f1" />
            <Text style={styles.badgeText}>
              Jakarta's #1 Nightlife App
            </Text>
          </View>

          <Text style={styles.title}>
            Your Night,{'\n'}
            <Text style={styles.gradientText}>Elevated</Text>
          </Text>

          <Text style={styles.subtitle}>
            Discover the best venues, skip lines instantly, and book VIP
            experiences — all in one app.
          </Text>

          {/* CTA */}
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/')}
            >
              <Text style={styles.primaryText}>Get Started</Text>
              <ArrowRight size={16} color="#fff" />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push('/')}
            >
              <Text style={styles.secondaryText}>Explore Venues</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Features */}
        <View style={styles.features}>
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <View key={index} style={styles.featureCard}>
                <View style={styles.featureIcon}>
                  <Icon size={22} color="#6366f1" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>
                    {feature.title}
                  </Text>
                  <Text style={styles.featureDesc}>
                    {feature.description}
                  </Text>
                </View>
              </View>
            )
          })}
        </View>

        {/* Social Proof */}
        <View style={styles.social}>
          <View style={styles.avatars}>
            {[1, 2, 3, 4, 5].map((i) => (
              <View key={i} style={styles.avatar}>
                <Text style={styles.avatarText}>
                  {String.fromCharCode(64 + i)}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star key={i} size={16} color="#6366f1" fill="#6366f1" />
            ))}
          </View>

          <Text style={styles.socialText}>
            <Text style={styles.bold}>10,000+</Text> party-goers trust
            us for their nights out
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}


const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },

  header: {
    paddingHorizontal: 20,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  logoContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },

  signIn: {
    color: '#cbd5f5',
    fontSize: 14,
  },

  hero: {
    paddingHorizontal: 24,
    paddingTop: 48,
    alignItems: 'center',
  },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1e293b',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginBottom: 20,
  },

  badgeText: {
    color: '#e5e7eb',
    fontSize: 13,
    marginLeft: 6,
  },

  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 12,
  },

  gradientText: {
    color: '#6366f1',
  },

  subtitle: {
    color: '#94a3b8',
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },

  actions: {
    width: '100%',
    gap: 12,
  },

  primaryButton: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },

  primaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  secondaryButton: {
    borderWidth: 1,
    borderColor: '#334155',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },

  secondaryText: {
    color: '#cbd5f5',
    fontSize: 15,
  },

  features: {
    marginTop: 48,
    paddingHorizontal: 20,
    gap: 12,
  },

  featureCard: {
    flexDirection: 'row',
    backgroundColor: '#020617',
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },

  featureIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#1e293b',
    alignItems: 'center',
    justifyContent: 'center',
  },

  featureTitle: {
    color: '#fff',
    fontWeight: '600',
    marginBottom: 4,
  },

  featureDesc: {
    color: '#94a3b8',
    fontSize: 13,
  },

  social: {
    marginTop: 56,
    paddingHorizontal: 24,
    paddingBottom: 40,
    alignItems: 'center',
  },

  avatars: {
    flexDirection: 'row',
    marginBottom: 12,
  },

  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: -6,
  },

  avatarText: {
    color: '#fff',
    fontWeight: '700',
  },

  stars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 8,
  },

  socialText: {
    color: '#94a3b8',
    fontSize: 13,
    textAlign: 'center',
  },

  bold: {
    color: '#fff',
    fontWeight: '700',
  },
})

