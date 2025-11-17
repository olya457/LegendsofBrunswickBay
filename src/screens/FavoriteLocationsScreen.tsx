import React, { useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  Animated,
  Share,
  ImageBackground,
} from 'react-native';
import { useFavorites } from '../context/FavoritesContext';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

type LocationRow = {
  id: string;
  title: string;
  coordinatesText: string;
  image: any;
};

const BG_IMAGE = require('../assets/background.png');

const locationsList: LocationRow[] = [
  {
    id: 'old-baldy',
    title: 'Old Baldy Lighthouse',
    coordinatesText: '33.8611° N, 77.9969° W',
    image: require('../assets/location_old_baldy.png'),
  },
  {
    id: 'fort-anderson',
    title: 'Fort Anderson Ruins',
    coordinatesText: '34.0567° N, 77.9517° W',
    image: require('../assets/location_fort_anderson.png'),
  },
  {
    id: 'southport-waterfront',
    title: 'Southport Waterfront',
    coordinatesText: '33.9180° N, 78.0173° W',
    image: require('../assets/location_southport_waterfront.png'),
  },
  {
    id: 'orton-plantation',
    title: 'Orton Plantation Gardens',
    coordinatesText: '34.0426° N, 77.9480° W',
    image: require('../assets/location_orton_plantation.png'),
  },
  {
    id: 'brunswick-cemetery',
    title: 'Brunswick Town Cemetery',
    coordinatesText: '34.0483° N, 77.9488° W',
    image: require('../assets/location_brunswick_cemetery.png'),
  },
  {
    id: 'sunset-beach-pier',
    title: 'Sunset Beach Pier',
    coordinatesText: '33.8771° N, 78.5129° W',
    image: require('../assets/location_sunset_beach_pier.png'),
  },
  {
    id: 'oak-island-lighthouse',
    title: 'Oak Island Lighthouse',
    coordinatesText: '33.8887° N, 77.9896° W',
    image: require('../assets/location_oak_island_lighthouse.png'),
  },
  {
    id: 'fort-caswell',
    title: 'Fort Caswell',
    coordinatesText: '33.9089° N, 77.9671° W',
    image: require('../assets/location_fort_caswell.png'),
  },
  {
    id: 'kindred-spirits-mailbox',
    title: 'Kindred Spirits Mailbox',
    coordinatesText: '33.8657° N, 78.5121° W',
    image: require('../assets/location_kindred_spirits_mailbox.png'),
  },
  {
    id: 'ghost-tree',
    title: 'Ghost Tree at Holden Beach',
    coordinatesText: '33.9161° N, 78.3183° W',
    image: require('../assets/location_ghost_tree.png'),
  },
];

const FavoriteLocationsScreen: React.FC = () => {
  const { favorites, toggleFavorite } = useFavorites();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const isFocused = useIsFocused();

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    if (!isFocused) return;

    fadeAnim.setValue(0);
    translateAnim.setValue(18);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(translateAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused, fadeAnim, translateAnim]);

  const favoriteLocations = useMemo(
    () => locationsList.filter(loc => favorites.includes(loc.id)),
    [favorites],
  );

  const handleShare = async (loc: LocationRow) => {
    try {
      await Share.share({
        message: `${loc.title}\n${loc.coordinatesText}`,
      });
    } catch (e) {
      console.log('share error', e);
    }
  };

  const renderItem = ({ item }: { item: LocationRow }) => (
    <View style={styles.card}>
      <View style={styles.row}>
        <View style={styles.imageWrapper}>
          <Image source={item.image} style={styles.image} />
        </View>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={styles.coords}>{item.coordinatesText}</Text>

          <View style={styles.buttonsRow}>
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => toggleFavorite(item.id)}
            >
              <Image
                source={require('../assets/icon_bookmark_white.png')}
                style={styles.icon}
              />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.openButton}
              onPress={() =>
                navigation.navigate('LocationDetail', { id: item.id })
              }
            >
              <Text style={styles.openText}>Open</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => handleShare(item)}
            >
              <Image
                source={require('../assets/icon_share_white.png')}
                style={styles.icon}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyRoot}>
      <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>No saved locations yet</Text>
        <Text style={styles.emptyText}>
          Mark places you want to revisit – they&apos;ll appear here once saved.
        </Text>
      </View>

      <View style={styles.emptyBookmarkWrapper}>
        <Image
          source={require('../assets/icon_bookmark_white.png')}
          style={styles.emptyBookmarkIcon}
        />
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Favorite Locations</Text>
      </View>

      <ImageBackground
        source={BG_IMAGE}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        <View style={styles.overlay}>
          {favoriteLocations.length === 0 ? (
            <View style={styles.emptyContainer}>{renderEmpty()}</View>
          ) : (
            <Animated.View
              style={{
                flex: 1,
                opacity: fadeAnim,
                transform: [{ translateY: translateAnim }],
              }}
            >
              <FlatList
                data={favoriteLocations}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
              />
            </Animated.View>
          )}
        </View>
      </ImageBackground>
    </View>
  );
};

export default FavoriteLocationsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090369ff',
  },
  header: {
    height: 88,
    paddingTop: 44,
    backgroundColor: '#090369ff',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },
  bg: {
    flex: 1,
  },
  bgImage: {
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  listContent: {
    padding: 16,
    paddingBottom: 52,
  },
  card: {
    backgroundColor: '#090369ff',
    borderRadius: 18,
    padding: 10,
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imageWrapper: {
    width: 110,
    height: 82,
    borderRadius: 14,
    overflow: 'hidden',
    marginRight: 10,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  info: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  coords: {
    color: '#0f168dff',
    fontSize: 12,
    marginTop: 2,
    marginBottom: 6,
  },
  buttonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ead02dff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
  },
  icon: {
    width: 18,
    height: 18,
    resizeMode: 'contain',
  },
  openButton: {
    flex: 1,
    backgroundColor: '#6ba3e4ff',
    borderRadius: 18,
    paddingVertical: 6,
    alignItems: 'center',
  },
  openText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyRoot: {
    width: '100%',
    alignItems: 'center',
  },
  emptyCard: {
    backgroundColor: '#090369ff',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
    textAlign: 'center',
  },
  emptyText: {
    color: '#FFE4C4',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyBookmarkWrapper: {
    width: 96,
    height: 96,
    borderRadius: 24,
    borderWidth: 4,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBookmarkIcon: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
    tintColor: '#FFFFFF',
  },
});
