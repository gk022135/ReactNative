import { Venue, venueApi } from '@/utils/venueApi';
import { useRouter } from 'expo-router';
import { Heart, MapPin, Phone } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function FavoriteVenuesScreen() {
  const [favorites, setFavorites] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const router = useRouter();

  useEffect(() => {
    loadFavorites();
  }, []);

  const loadFavorites = async () => {
    try {
      const data = await venueApi.getMyFavorites();
      setFavorites(data);
    } catch (error: any) {
      console.error('Error loading favorites:', error);
      Alert.alert('Error', error.message || 'Failed to load favorites');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadFavorites();
  };

  const handleRemoveFavorite = async (venueId: string) => {
    Alert.alert(
      'Remove Favorite',
      'Are you sure you want to remove this venue from favorites?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await venueApi.removeFromFavorites(venueId);
              setFavorites(favorites.filter((v) => v.id !== venueId));
              Alert.alert('Success', 'Removed from favorites');
            } catch (error: any) {
              console.error('Error removing favorite:', error);
              Alert.alert('Error', error.message || 'Failed to remove from favorites');
            }
          },
        },
      ]
    );
  };

  const renderVenueCard = ({ item }: { item: Venue }) => (
    <TouchableOpacity
      style={styles.venueCard}
      onPress={() => router.push(`/(tabs)/venue-details?id=${item.id}`)}
    >
      {item.cover_image_url ? (
        <Image source={{ uri: item.cover_image_url }} style={styles.venueImage} />
      ) : (
        <View style={[styles.venueImage, styles.placeholderImage]}>
          <MapPin size={40} color="#64748b" />
        </View>
      )}

      <TouchableOpacity
        style={styles.favoriteButton}
        onPress={() => handleRemoveFavorite(item.id)}
      >
        <Heart size={20} color="#ef4444" fill="#ef4444" />
      </TouchableOpacity>

      <View style={styles.venueInfo}>
        <Text style={styles.venueName}>{item.name}</Text>
        <Text style={styles.venueDescription} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.venueDetails}>
          <View style={styles.detailRow}>
            <MapPin size={14} color="#94a3b8" />
            <Text style={styles.detailText} numberOfLines={1}>
              {item.address}
            </Text>
          </View>

          {item.phone && (
            <View style={styles.detailRow}>
              <Phone size={14} color="#94a3b8" />
              <Text style={styles.detailText}>{item.phone}</Text>
            </View>
          )}
        </View>

        <View style={styles.featureBadges}>
          {item.supports_booking && (
            <View style={[styles.badge, styles.bookingBadge]}>
              <Text style={styles.badgeText}>Booking</Text>
            </View>
          )}
          {item.line_skip_enabled && (
            <View style={[styles.badge, styles.lineSkipBadge]}>
              <Text style={styles.badgeText}>Line Skip</Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading favorites...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTitleContainer}>
          <Heart size={28} color="#ef4444" fill="#ef4444" />
          <Text style={styles.headerTitle}>My Favorites</Text>
        </View>
        <Text style={styles.headerSubtitle}>{favorites.length} venues</Text>
      </View>

      <FlatList
        data={favorites}
        renderItem={renderVenueCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3b82f6" />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Heart size={64} color="#64748b" />
            <Text style={styles.emptyText}>No favorite venues yet</Text>
            <Text style={styles.emptySubtext}>
              Browse venues and tap the heart icon to add them to your favorites
            </Text>
            <TouchableOpacity
              style={styles.browseButton}
              onPress={() => router.push('/(tabs)/venues')}
            >
              <Text style={styles.browseButtonText}>Browse Venues</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f172a',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0f172a',
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
    marginTop: 12,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#1e293b',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#94a3b8',
  },
  listContent: {
    padding: 16,
  },
  venueCard: {
    backgroundColor: '#1e293b',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  venueImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#0f172a',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  venueInfo: {
    padding: 16,
  },
  venueName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  venueDescription: {
    fontSize: 14,
    color: '#94a3b8',
    lineHeight: 20,
    marginBottom: 12,
  },
  venueDetails: {
    gap: 8,
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    flex: 1,
    fontSize: 14,
    color: '#cbd5e1',
  },
  featureBadges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  bookingBadge: {
    backgroundColor: '#10b981',
  },
  lineSkipBadge: {
    backgroundColor: '#8b5cf6',
  },
  badgeText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '600',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    color: '#cbd5e1',
    marginTop: 20,
    fontWeight: '600',
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 20,
  },
  browseButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
  browseButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
