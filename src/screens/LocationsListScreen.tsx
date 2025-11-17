import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Share,
  ImageBackground,
  Animated,
} from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { MainTabParamList } from '../navigation/MainTabNavigator';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useFavorites } from '../context/FavoritesContext';
import AsyncStorage from '@react-native-async-storage/async-storage';

type TabProps = BottomTabScreenProps<MainTabParamList, 'LocationsList'>;

type LocationRow = {
  id: string;
  title: string;
  coordinatesText: string;
  image: any;
  lockNote?: string;
};

const PROGRESS_KEY = 'bbay.progress';

type Progress = {
  confirmedLocations: number;
  quizCorrectAnswers: number;
  unlockedLocations: number;
};

const defaultProgress: Progress = {
  confirmedLocations: 0,
  quizCorrectAnswers: 0,
  unlockedLocations: 0,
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
    lockNote: 'Unlock after confirming 3 locations.',
  },
  {
    id: 'kindred-spirits-mailbox',
    title: 'Kindred Spirits Mailbox',
    coordinatesText: '33.8657° N, 78.5121° W',
    image: require('../assets/location_kindred_spirits_mailbox.png'),
    lockNote: 'Unlock after confirming 7 locations.',
  },
  {
    id: 'ghost-tree',
    title: 'Ghost Tree at Holden Beach',
    coordinatesText: '33.9161° N, 78.3183° W',
    image: require('../assets/location_ghost_tree.png'),
    lockNote: 'Unlock after 7 correct quiz answers.',
  },
];

const LocationsListScreen: React.FC<TabProps> = () => {
  const rootNavigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { favorites, toggleFavorite } = useFavorites();

  const isFocused = useIsFocused();
  const [progress, setProgress] = useState<Progress>(defaultProgress);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateAnim = useRef(new Animated.Value(18)).current;

  useEffect(() => {
    const loadProgress = async () => {
      try {
        const saved = await AsyncStorage.getItem(PROGRESS_KEY);
        if (saved) {
          const raw = JSON.parse(saved);
          const normalized: Progress = {
            confirmedLocations: Number(raw.confirmedLocations ?? 0),
            quizCorrectAnswers: Number(raw.quizCorrectAnswers ?? 0),
            unlockedLocations: Number(raw.unlockedLocations ?? 0),
          };
          setProgress(normalized);
        } else {
          setProgress(defaultProgress);
        }
      } catch {
        setProgress(defaultProgress);
      }
    };

    if (isFocused) {
      loadProgress();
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
    }
  }, [isFocused, fadeAnim, translateAnim]);

  const isLocationLocked = (id: string): boolean => {
    switch (id) {
      case 'fort-caswell':
        return progress.confirmedLocations < 3;
      case 'kindred-spirits-mailbox':
        return progress.confirmedLocations < 7;
      case 'ghost-tree':
        return progress.quizCorrectAnswers < 7;
      default:
        return false;
    }
  };

  const handleShare = async (item: LocationRow) => {
    try {
      await Share.share({
        message: `${item.title}\n${item.coordinatesText}`,
      });
    } catch {
    }
  };

  const renderItem = ({ item }: { item: LocationRow }) => {
    const disabled = isLocationLocked(item.id);
    const isFavorite = favorites.includes(item.id);

    return (
      <View style={styles.card}>
        <View style={styles.cardRow}>
          <View style={styles.imageWrapper}>
            <Image source={item.image} style={styles.image} />
            {disabled && (
              <View style={styles.lockOverlay}>
                <Image
                  source={require('../assets/icon_lock_white.png')}
                  style={styles.lockIcon}
                />
              </View>
            )}
          </View>

          <View style={styles.infoColumn}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.coords}>{item.coordinatesText}</Text>

            {disabled && item.lockNote ? (
              <Text style={styles.lockNote} numberOfLines={2}>
                {item.lockNote}
              </Text>
            ) : null}

            <View style={styles.buttonsRow}>
              <TouchableOpacity
                style={[
                  styles.iconButton,
                  isFavorite && !disabled && styles.iconButtonActive,
                  disabled && styles.iconButtonDisabled,
                ]}
                disabled={disabled}
                onPress={() => toggleFavorite(item.id)}
              >
                <Image
                  source={require('../assets/icon_bookmark_white.png')}
                  style={styles.icon}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.iconButton,
                  disabled && styles.iconButtonDisabled,
                ]}
                disabled={disabled}
                onPress={() => handleShare(item)}
              >
                <Image
                  source={require('../assets/icon_share_white.png')}
                  style={styles.icon}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.openButton,
                  disabled && styles.openButtonDisabled,
                ]}
                disabled={disabled}
                onPress={() =>
                  rootNavigation.navigate('LocationDetail', { id: item.id })
                }
              >
                <Text style={styles.openText}>Open</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Locations List</Text>
      </View>

      <ImageBackground
        source={BG_IMAGE}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        <View style={styles.overlay}>
          <Animated.View
            style={{
              flex: 1,
              opacity: fadeAnim,
              transform: [{ translateY: translateAnim }],
            }}
          >
            <FlatList
              data={locationsList}
              keyExtractor={item => item.id}
              contentContainerStyle={styles.listContent}
              renderItem={renderItem}
            />
          </Animated.View>
        </View>
      </ImageBackground>
    </View>
  );
};

export default LocationsListScreen;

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
    backgroundColor: 'rgba(0,0,0,0.55)',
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
  cardRow: {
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
  lockOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  lockIcon: {
    width: 32,
    height: 32,
    resizeMode: 'contain',
  },
  infoColumn: {
    flex: 1,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  coords: {
    color: '#FFE4C4',
    fontSize: 12,
    marginTop: 2,
    marginBottom: 4,
  },
  lockNote: {
    color: '#FFE4C4',
    fontSize: 11,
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
  iconButtonDisabled: {
    backgroundColor: '#ead02dff',
  },
  iconButtonActive: {
    backgroundColor: '#6ba3e4ff',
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
  openButtonDisabled: {
    backgroundColor: '#9F7049',
  },
  openText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
});
