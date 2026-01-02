import { useRouter } from 'expo-router';
import { Heart, MapPin } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';


export default function ExploreScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Explore</Text>
        <Text style={styles.subtitle}>Discover venues and restaurants</Text>
      </View>

      <View style={styles.cardsContainer}>
        <TouchableOpacity
          style={[styles.card, styles.venuesCard]}
          onPress={() => router.push('/(tabs)/venues')}
        >
          <View style={styles.cardIcon}>
            <MapPin size={32} color="#ffffff" />
          </View>
          <Text style={styles.cardTitle}>Browse Venues</Text>
          <Text style={styles.cardDescription}>
            Explore all available venues with filters and search
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.favoritesCard]}
          onPress={() => router.push('/(tabs)/favorites')}
        >
          <View style={styles.cardIcon}>
            <Heart size={32} color="#ffffff" fill="#ffffff" />
          </View>
          <Text style={styles.cardTitle}>My Favorites</Text>
          <Text style={styles.cardDescription}>
            View your saved favorite venues
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#1e293b',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  cardsContainer: {
    padding: 16,
    gap: 16,
  },
  card: {
    padding: 24,
    borderRadius: 16,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  venuesCard: {
    backgroundColor: '#3b82f6',
  },
  favoritesCard: {
    backgroundColor: '#ef4444',
  },
  cardIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    color: '#ffffff',
    opacity: 0.9,
    lineHeight: 20,
  },
});
