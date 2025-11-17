import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Share,
  Animated,
} from 'react-native';
import MapView, { Marker, Region, MapPressEvent } from 'react-native-maps';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useFavorites } from '../context/FavoritesContext';

type RootNav = NativeStackNavigationProp<RootStackParamList>;

type LocationItem = {
  id: string;
  title: string;
  coordinatesText: string;
  latitude: number;
  longitude: number;
  image: any;
  description: string;
  isLocked: boolean;
};

const pinDefault = require('../assets/pin_default.png');
const pinLocked = require('../assets/pin_locked.png');
const pinSaved = require('../assets/pin_saved.png');

const locations: LocationItem[] = [
  {
    id: 'old-baldy',
    title: 'Old Baldy Lighthouse',
    coordinatesText: '33.8611° N, 77.9969° W',
    latitude: 33.8611,
    longitude: -77.9969,
    image: require('../assets/location_old_baldy.png'),
    isLocked: false,
    description:
      'Standing tall since 1817, Old Baldy is the oldest lighthouse in North Carolina. Built of brick and plastered with oyster-shell mortar, it guided sailors through storms long before the region had charts or radios. During the Civil War, the lighthouse served as a lookout for Confederate troops, sending signals across the Cape Fear River. Today the tower no longer shines, but visitors who climb its spiral stairs say they can feel the cool draft of the Atlantic and sometimes hear distant footsteps echoing from the past.',
  },
  {
    id: 'fort-anderson',
    title: 'Fort Anderson Ruins',
    coordinatesText: '34.0567° N, 77.9517° W',
    latitude: 34.0567,
    longitude: -77.9517,
    image: require('../assets/location_fort_anderson.png'),
    isLocked: false,
    description:
      'The ruins of Fort Anderson rest quietly along the Cape Fear River, surrounded by pine and marsh. Built on the foundations of the colonial town of Brunswick, it became a Confederate stronghold during the Civil War. In 1865 Union forces shelled the fort for two days before taking it. Archaeologists still uncover musket balls, pottery, and fragments of everyday life. It is more than a battlefield: layers of colonial trade, wartime defense, and peaceful preservation all meet in one place.',
  },
  {
    id: 'southport-waterfront',
    title: 'Southport Waterfront',
    coordinatesText: '33.9180° N, 78.0173° W',
    latitude: 33.918,
    longitude: -78.0173,
    image: require('../assets/location_southport_waterfront.png'),
    isLocked: false,
    description:
      'Southport’s waterfront is where stories meet the sea. Once a bustling port for traders, privateers, and smugglers, its wooden docks have seen everything from pirate ships to fishing boats. By the late 1800s the harbor became a refuge for sailors caught in hurricanes, earning the nickname "Harbor of Rest." Today the breeze carries laughter from cafés and the quiet rhythm of the tide, yet in thick fog some swear they hear unseen chains clinking on the docks after dark.',
  },
  {
    id: 'orton-plantation',
    title: 'Orton Plantation Gardens',
    coordinatesText: '34.0426° N, 77.9480° W',
    latitude: 34.0426,
    longitude: -77.948,
    image: require('../assets/location_orton_plantation.png'),
    isLocked: false,
    description:
      'Orton Plantation lies beneath massive live oaks along the Cape Fear River. Built in the early 1700s, it is surrounded by some of the oldest formal gardens in the South, filled with camellias, azaleas, and moss-covered paths. Behind the beauty stands a long history of struggle and survival, shaped by generations of enslaved workers who tended the land. Visitors often describe the place as serene yet haunting, and some tell of a faint figure in white walking toward the river at dusk, a reminder that Orton’s story is about endurance as much as elegance.',
  },
  {
    id: 'brunswick-cemetery',
    title: 'Brunswick Town Cemetery',
    coordinatesText: '34.0483° N, 77.9488° W',
    latitude: 34.0483,
    longitude: -77.9488,
    image: require('../assets/location_brunswick_cemetery.png'),
    isLocked: false,
    description:
      'Overlooking the ruins of Brunswick Town, this small cemetery holds some of the oldest marked graves in the region. The earliest stones date back to the 1730s and bear worn symbols of faith and farewell. The site has survived wars and hurricanes, including a storm that destroyed nearby fortifications while leaving each gravestone standing in its original place. By day Spanish moss sways softly above the stones; at night some travelers report a glimmer of candlelight between the graves, as if someone is still keeping watch.',
  },
  {
    id: 'sunset-beach-pier',
    title: 'Sunset Beach Pier',
    coordinatesText: '33.8771° N, 78.5129° W',
    latitude: 33.8771,
    longitude: -78.5129,
    image: require('../assets/location_sunset_beach_pier.png'),
    isLocked: false,
    description:
      'Sunset Beach Pier stretches far into the Atlantic and is one of the most scenic spots on the Carolina coast. Locals come to fish, visitors to take photos, and everyone to watch the sky fade into gold and crimson. The pier is also known for the so-called mystery lights that sometimes flicker over the water. Some say they are reflections from ships or planes; others insist they move with intent, gliding just above the waves. Old fishermen claim they have seen the same lights since childhood and call it the bay remembering.',
  },
  {
    id: 'oak-island-lighthouse',
    title: 'Oak Island Lighthouse',
    coordinatesText: '33.8887° N, 77.9896° W',
    latitude: 33.8887,
    longitude: -77.9896,
    image: require('../assets/location_oak_island_lighthouse.png'),
    isLocked: false,
    description:
      'Built in 1958, Oak Island Lighthouse is one of the youngest lighthouses in the United States, yet its beam reaches 24 nautical miles into the Atlantic. Black, white, and gray bands make the tower instantly recognizable. Inside, narrow metal stairs lead to a sweeping view of breakers, shoals, and open sky. Climbers often speak of the strange calm at the top, where only the wind and the hum of the beacon can be heard, a reminder that guidance sometimes comes not from the past but from the light you create yourself.',
  },
  {
    id: 'fort-caswell',
    title: 'Fort Caswell',
    coordinatesText: '33.9089° N, 77.9671° W',
    latitude: 33.9089,
    longitude: -77.9671,
    image: require('../assets/location_fort_caswell.png'),
    isLocked: true,
    description:
      'Fort Caswell stands on a windswept point where the Cape Fear River meets the Atlantic. For nearly two centuries its thick walls and tunnels have watched over the river mouth. Once a powerful coastal defense and later a naval training base, the fort now hosts retreats and quiet gatherings. Waves echo through its corridors like long, slow breaths. At sunset, light pours through broken windows and along the ramparts, and some visitors like to imagine the soldiers are still standing guard.',
  },
  {
    id: 'kindred-spirits-mailbox',
    title: 'Kindred Spirits Mailbox',
    coordinatesText: '33.8657° N, 78.5121° W',
    latitude: 33.8657,
    longitude: -78.5121,
    image: require('../assets/location_kindred_spirits_mailbox.png'),
    isLocked: true,
    description:
      'Hidden among the dunes of Bird Island stands an ordinary mailbox with an extraordinary purpose. For decades strangers have come here to leave letters addressed simply to "Kindred Spirit": confessions, hopes, farewells, and wishes. There is no lock and no promise of reply, yet thousands visit every year to read and to write. Many say that after placing their words inside, they feel lighter, as if the ocean itself has accepted their burdens. The mailbox is proof that even in silence, connection can endure.',
  },
  {
    id: 'ghost-tree',
    title: 'Ghost Tree at Holden Beach',
    coordinatesText: '33.9161° N, 78.3183° W',
    latitude: 33.9161,
    longitude: -78.3183,
    image: require('../assets/location_ghost_tree.png'),
    isLocked: true,
    description:
      'At the far end of Holden Beach stands a dead oak, bleached pale by salt and years of wind. Locals call it the Ghost Tree. On clear nights its trunk seems to shimmer, catching moonlight in a way no other tree does. Some say the glow comes from phosphorescent fungus; others believe it is the spirit of a sailor who never made it home. Whatever the cause, the Ghost Tree has become a quiet symbol for travelers, a reminder that endings can still be beautiful and that things long gone can still glow in the dark.',
  },
];

const initialRegion: Region = {
  latitude: 33.93,
  longitude: -78.1,
  latitudeDelta: 0.5,
  longitudeDelta: 0.5,
};

const MapScreen: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'saved'>('all');
  const [selected, setSelected] = useState<LocationItem | null>(null);

  const rootNavigation = useNavigation<RootNav>();
  const { favorites, toggleFavorite } = useFavorites();

  const cardAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (selected) {
      Animated.timing(cardAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(cardAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }).start();
    }
  }, [selected, cardAnim]);

  const visibleLocations: LocationItem[] =
    filter === 'all'
      ? locations
      : locations.filter(loc => favorites.includes(loc.id));

  const getPinForLocation = (loc: LocationItem) => {
    if (favorites.includes(loc.id) && !loc.isLocked) {
      return pinSaved;
    }
    if (loc.isLocked) {
      return pinLocked;
    }
    return pinDefault;
  };

  const handleToggleSave = (loc: LocationItem) => {
    if (loc.isLocked) {
      return;
    }
    toggleFavorite(loc.id);
  };

  const handleShare = async (loc: LocationItem) => {
    try {
      await Share.share({
        message: `${loc.title}\n${loc.coordinatesText}`,
      });
    } catch {
   
    }
  };

  const handleOpen = () => {
    if (!selected) return;
    rootNavigation.navigate('LocationDetail', { id: selected.id });
  };

  const handleMapPress = (e: MapPressEvent) => {
    if (e.nativeEvent.action !== 'marker-press') {
      setSelected(null);
    }
  };

  const cardTranslateY = cardAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [150, 0],
  });

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={initialRegion}
        onPress={handleMapPress}
      >
        {visibleLocations.map(loc => (
          <Marker
            key={loc.id}
            coordinate={{ latitude: loc.latitude, longitude: loc.longitude }}
            onPress={() => setSelected(loc)}
            image={getPinForLocation(loc)}
          />
        ))}
      </MapView>

      <View style={styles.overlay} pointerEvents="box-none">
        <View style={styles.topBar}>
          <View style={styles.segmentWrapper}>
            <TouchableOpacity
              style={[
                styles.segmentTab,
                filter === 'all' && styles.segmentTabActive,
              ]}
              onPress={() => setFilter('all')}
            >
              <Text
                style={[
                  styles.segmentText,
                  filter === 'all' && styles.segmentTextActive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.segmentTab,
                filter === 'saved' && styles.segmentTabActive,
              ]}
              onPress={() => setFilter('saved')}
            >
              <Text
                style={[
                  styles.segmentText,
                  filter === 'saved' && styles.segmentTextActive,
                ]}
              >
                Saved
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {filter === 'saved' && favorites.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No saved locations yet</Text>
            <Text style={styles.emptyText}>
              Explore the map in All tab and add places to your Saved list.
            </Text>
          </View>
        )}

        <Animated.View
          style={[
            styles.cardWrapper,
            {
              opacity: cardAnim,
              transform: [{ translateY: cardTranslateY }],
            },
          ]}
          pointerEvents={selected ? 'auto' : 'none'}
        >
          {selected && (
            <View style={styles.card}>
              <Image source={selected.image} style={styles.cardImage} />
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={1}>
                  {selected.title}
                </Text>
                <Text style={styles.cardCoords}>
                  {selected.coordinatesText}
                </Text>

                <View style={styles.cardButtonsRow}>
                  <TouchableOpacity
                    style={[
                      styles.primaryButton,
                      selected.isLocked && styles.buttonDisabled,
                    ]}
                    disabled={selected.isLocked}
                    onPress={() => handleToggleSave(selected)}
                  >
                    <Text
                      style={[
                        styles.primaryButtonText,
                        selected.isLocked && styles.buttonTextDisabled,
                      ]}
                    >
                      Add to Saved
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => handleShare(selected)}
                  >
                    <Text style={styles.secondaryButtonText}>Share</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.openButton}
                    onPress={handleOpen}
                  >
                    <Text style={styles.openButtonText}>Open</Text>
                  </TouchableOpacity>
                </View>

                {selected.isLocked && (
                  <Text style={styles.lockNote}>
                    This location is locked. Unlock it as you progress.
                  </Text>
                )}
              </View>
            </View>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

export default MapScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#001219',
  },
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'flex-start',
  },
  topBar: {
    paddingTop: 44,
    paddingHorizontal: 16,
  },
  segmentWrapper: {
    flexDirection: 'row',
    backgroundColor: '#58b5f3ff',
    borderRadius: 6,
    overflow: 'hidden',
  },
  segmentTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabActive: {
    backgroundColor: '#2952f6ff',
  },
  segmentText: {
    color: '#F2F2F2',
    fontSize: 14,
    fontWeight: '500',
  },
  segmentTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  cardWrapper: {
    marginTop: 16,
    paddingHorizontal: 16,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#090369ff',
    borderRadius: 18,
    overflow: 'hidden',
  },
  cardImage: {
    width: 110,
    height: 96,
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  cardCoords: {
    color: '#FFE4C4',
    fontSize: 12,
    marginBottom: 10,
  },
  cardButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  primaryButton: {
    flex: 1,
    marginRight: 6,
    backgroundColor: '#ead02dff',
    borderRadius: 18,
    paddingVertical: 6,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    marginHorizontal: 6,
    backgroundColor: '#ead02dff',
    borderRadius: 18,
    paddingVertical: 6,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  openButton: {
    flex: 1,
    marginLeft: 6,
    backgroundColor: '#6ba3e4ff',
    borderRadius: 18,
    paddingVertical: 6,
    alignItems: 'center',
  },
  openButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  buttonDisabled: {
    backgroundColor: '#6ba3e4ff',
  },
  buttonTextDisabled: {
    color: '#E5E5E5',
  },
  lockNote: {
    marginTop: 4,
    fontSize: 11,
    color: '#FFE4C4',
  },
  emptyState: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptyText: {
    color: '#E5E5E5',
    fontSize: 13,
  },
});