import { Product, productsApi } from '@/utils/productsApi';
import { Venue, venueApi, VenuePackage } from '@/utils/venueApi';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    AlertCircle,
    ArrowLeft,
    Bookmark,
    Calendar,
    Heart,
    MapPin,
    MessageCircle,
    Package,
    Phone,
    Star,
} from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function VenueDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [venue, setVenue] = useState<Venue | null>(null);
  const [packages, setPackages] = useState<VenuePackage[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (id) {
      loadVenueDetails();
      loadVenuePackages();
      loadVenueProducts();
    }
  }, [id]);

  const loadVenueDetails = async () => {
    try {
      if (!id) return;
      const data = await venueApi.getVenueById(id);
      setVenue(data);
    } catch (error: any) {
      console.error('Error loading venue details:', error);
      Alert.alert('Error', error.message || 'Failed to load venue details');
    } finally {
      setLoading(false);
    }
  };

  const loadVenuePackages = async () => {
    try {
      if (!id) return;
      const data = await venueApi.getVenuePackages(id);
      setPackages(data);
    } catch (error: any) {
      console.error('Error loading packages:', error);
      // Don't show error alert for packages as they might not be available
    }
  };

  const loadVenueProducts = async () => {
    try {
      if (!id) return;
      const data = await productsApi.getProductsByVenue(id);
      setProducts(data.filter(p => p.is_active)); // Only show active products
    } catch (error: any) {
      console.error('Error loading products:', error);
      // Don't show error alert for products as they might not be available
    }
  };

  const handleToggleFavorite = async () => {
    if (!id) return;
    setFavoriteLoading(true);
    try {
      if (isFavorite) {
        await venueApi.removeFromFavorites(id);
        setIsFavorite(false);
        Alert.alert('Success', 'Removed from favorites');
      } else {
        await venueApi.addToFavorites(id);
        setIsFavorite(true);
        Alert.alert('Success', 'Added to favorites');
      }
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      Alert.alert('Error', error.message || 'Failed to update favorites');
    } finally {
      setFavoriteLoading(false);
    }
  };

  const handleCall = () => {
    if (venue?.phone) {
      Linking.openURL(`tel:${venue.phone}`);
    }
  };

  const handleWhatsApp = () => {
    if (venue?.whatsapp) {
      Linking.openURL(`whatsapp://send?phone=${venue.whatsapp}`);
    }
  };

  const handleBooking = () => {
    if (venue?.id) {
      router.push(`/(bookings)/create?venueId=${venue.id}`);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading venue details...</Text>
      </View>
    );
  }

  if (!venue) {
    return (
      <View style={styles.centerContainer}>
        <AlertCircle size={48} color="#ef4444" />
        <Text style={styles.errorText}>Venue not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.fixedHeader}>
        <TouchableOpacity style={styles.headerButton} onPress={() => router.back()}>
          <ArrowLeft size={24} color="#ffffff" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleToggleFavorite}
          disabled={favoriteLoading}
        >
          {favoriteLoading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Heart
              size={24}
              color="#ef4444"
              fill={isFavorite ? '#ef4444' : 'transparent'}
              strokeWidth={2}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Venue Image */}
        {venue.cover_image_url ? (
          <Image source={{ uri: venue.cover_image_url }} style={styles.venueImage} />
        ) : (
          <View style={[styles.venueImage, styles.placeholderImage]}>
            <MapPin size={60} color="#64748b" />
          </View>
        )}

        {/* Venue Info */}
        <View style={styles.venueInfo}>
          {/* Title & Status */}
          <View style={styles.titleSection}>
            <View style={styles.titleRow}>
              <Text style={styles.venueName}>{venue.name}</Text>
              {venue.has_promo && (
                <View style={styles.promoBadge}>
                  <Star size={16} color="#ffffff" fill="#ffffff" />
                </View>
              )}
            </View>
            <View style={[styles.statusBadge, venue.status === 'open' ? styles.openBadge : styles.closedBadge]}>
              <Text style={styles.statusText}>{venue.status?.toUpperCase() || 'UNKNOWN'}</Text>
            </View>
          </View>

          {/* Description */}
          <Text style={styles.description}>{venue.description}</Text>

          {/* Promo Description */}
          {venue.has_promo && venue.promo_description && (
            <View style={styles.promoSection}>
              <Star size={20} color="#fbbf24" fill="#fbbf24" />
              <Text style={styles.promoDescription}>{venue.promo_description}</Text>
            </View>
          )}

          {/* Features */}
          <View style={styles.featuresSection}>
            <Text style={styles.sectionTitle}>Features</Text>
            <View style={styles.featureGrid}>
              {venue.supports_booking && (
                <View style={styles.featureItem}>
                  <Calendar size={20} color="#10b981" />
                  <Text style={styles.featureText}>
                    Booking Available {venue.booking_mode && `(${venue.booking_mode})`}
                  </Text>
                </View>
              )}
              {venue.line_skip_enabled && (
                <View style={styles.featureItem}>
                  <Bookmark size={20} color="#8b5cf6" />
                  <Text style={styles.featureText}>
                    Line Skip - ${venue.line_skip_price}
                  </Text>
                </View>
              )}
              {venue.has_cover && (
                <View style={styles.featureItem}>
                  <AlertCircle size={20} color="#f59e0b" />
                  <Text style={styles.featureText}>Cover Charge Required</Text>
                </View>
              )}
            </View>
          </View>

          {/* Contact Info */}
          <View style={styles.contactSection}>
            <Text style={styles.sectionTitle}>Contact</Text>
            <View style={styles.contactItem}>
              <MapPin size={20} color="#94a3b8" />
              <Text style={styles.contactText}>{venue.address}</Text>
            </View>
            {venue.phone && (
              <TouchableOpacity style={styles.contactItem} onPress={handleCall}>
                <Phone size={20} color="#94a3b8" />
                <Text style={[styles.contactText, styles.linkText]}>{venue.phone}</Text>
              </TouchableOpacity>
            )}
            {venue.whatsapp && (
              <TouchableOpacity style={styles.contactItem} onPress={handleWhatsApp}>
                <MessageCircle size={20} color="#25D366" />
                <Text style={[styles.contactText, styles.linkText]}>{venue.whatsapp}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Packages */}
          {packages.length > 0 && (
            <View style={styles.packagesSection}>
              <Text style={styles.sectionTitle}>Available Packages</Text>
              {packages.map((pkg) => (
                <View key={pkg.id} style={styles.packageCard}>
                  <View style={styles.packageHeader}>
                    <Text style={styles.packageName}>{pkg.name}</Text>
                    <Text style={styles.packagePrice}>${pkg.price}</Text>
                  </View>
                  {pkg.description && (
                    <Text style={styles.packageDescription}>{pkg.description}</Text>
                  )}
                  {pkg.features && pkg.features.length > 0 && (
                    <View style={styles.packageFeatures}>
                      {pkg.features.map((feature: string, index: number) => (
                        <Text key={index} style={styles.packageFeature}>
                          • {feature}
                        </Text>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* Products */}
          {products.length > 0 && (
            <View style={styles.productsSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Available Products</Text>
                <TouchableOpacity
                  style={styles.viewAllButton}
                  onPress={() => router.push(`/(tabs)/products?venue_id=${id}`)}
                >
                  <Text style={styles.viewAllText}>View All</Text>
                </TouchableOpacity>
              </View>
              {products.slice(0, 3).map((product) => (
                <View key={product.id} style={styles.productCard}>
                  <View style={styles.productIcon}>
                    <Package size={24} color="#3b82f6" />
                  </View>
                  <View style={styles.productInfo}>
                    <View style={styles.productRow}>
                      <Text style={styles.productName}>{product.name}</Text>
                      <View style={styles.productTypeBadge}>
                        <Text style={styles.productTypeText}>{product.type}</Text>
                      </View>
                    </View>
                    {product.description && (
                      <Text style={styles.productDescription} numberOfLines={1}>
                        {product.description}
                      </Text>
                    )}
                    <Text style={styles.productPrice}>
                      {productsApi.formatPrice(product.price_idr)}
                    </Text>
                  </View>
                </View>
              ))}
              {products.length > 3 && (
                <TouchableOpacity
                  style={styles.showMoreButton}
                  onPress={() => router.push(`/(tabs)/products?venue_id=${id}`)}
                >
                  <Text style={styles.showMoreText}>
                    Show {products.length - 3} more products
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Action Buttons */}
      {venue.supports_booking && (
        <View style={styles.actionBar}>
          <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
            <Calendar size={20} color="#ffffff" />
            <Text style={styles.bookButtonText}>Book Now</Text>
          </TouchableOpacity>
        </View>
      )}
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
    gap: 16,
  },
  loadingText: {
    color: '#94a3b8',
    fontSize: 16,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 18,
    fontWeight: '600',
  },
  backButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  backButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 50,
    paddingBottom: 16,
    zIndex: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(30, 41, 59, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollView: {
    flex: 1,
  },
  venueImage: {
    width: '100%',
    height: 300,
    backgroundColor: '#1e293b',
  },
  placeholderImage: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  venueInfo: {
    padding: 20,
  },
  titleSection: {
    marginBottom: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  venueName: {
    flex: 1,
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  promoBadge: {
    backgroundColor: '#ef4444',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  openBadge: {
    backgroundColor: '#10b981',
  },
  closedBadge: {
    backgroundColor: '#ef4444',
  },
  statusText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  description: {
    fontSize: 16,
    color: '#cbd5e1',
    lineHeight: 24,
    marginBottom: 20,
  },
  promoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
  },
  promoDescription: {
    flex: 1,
    fontSize: 14,
    color: '#fbbf24',
    lineHeight: 20,
  },
  featuresSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 12,
  },
  featureGrid: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#cbd5e1',
  },
  contactSection: {
    marginBottom: 24,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
  },
  contactText: {
    flex: 1,
    fontSize: 14,
    color: '#cbd5e1',
  },
  linkText: {
    color: '#3b82f6',
    textDecorationLine: 'underline',
  },
  packagesSection: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  viewAllButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  packageCard: {
    backgroundColor: '#1e293b',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  packageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  packageName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  packagePrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10b981',
  },
  packageDescription: {
    fontSize: 14,
    color: '#94a3b8',
    marginBottom: 12,
    lineHeight: 20,
  },
  packageFeatures: {
    gap: 6,
  },
  packageFeature: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 18,
  },
  productsSection: {
    marginBottom: 24,
  },
  productCard: {
    flexDirection: 'row',
    backgroundColor: '#1e293b',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  productIcon: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  productName: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginRight: 8,
  },
  productTypeBadge: {
    backgroundColor: '#334155',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  productTypeText: {
    fontSize: 10,
    color: '#94a3b8',
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  productDescription: {
    fontSize: 13,
    color: '#94a3b8',
    marginBottom: 4,
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10b981',
  },
  showMoreButton: {
    backgroundColor: '#334155',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  showMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#cbd5e1',
  },
  actionBar: {
    padding: 16,
    backgroundColor: '#1e293b',
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  bookButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#3b82f6',
    paddingVertical: 16,
    borderRadius: 12,
  },
  bookButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
  },
});
