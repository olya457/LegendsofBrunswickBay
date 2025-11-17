import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Image,
  Share,
  Animated,
  Easing,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFavorites } from '../context/FavoritesContext';

const BG_IMAGE = require('../assets/background.png');

const ICON_CLEAR = require('../assets/icon_clear_favorites.png');
const ICON_RESET = require('../assets/icon_reset_progress.png');
const ICON_SHARE = require('../assets/icon_share_white.png');

const FAVORITES_KEY = 'bbay.favorites';
const PROGRESS_KEY = 'bbay.progress';
const SEEN_ACHIEVEMENTS_KEY = 'bbay.seenAchievements';

const DEFAULT_PROGRESS = {
  confirmedLocations: 0,
  quizCorrectAnswers: 0,
  unlockedLocations: 0,
};

const SettingsScreen: React.FC = () => {
  const [showClearFavModal, setShowClearFavModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const [vibrationOn, setVibrationOn] = useState(true);
  const [notificationsOn, setNotificationsOn] = useState(true);

  const { favorites, toggleFavorite } = useFavorites();

  const contentAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 300,
      easing: Easing.out(Easing.ease),
      useNativeDriver: true,
    }).start();
  }, [contentAnim]);

  const handleShareApp = async () => {
    try {
      await Share.share({
        message:
          'Explore the legends of Brunswick Bay with this app. Download it and start your journey!',
      });
    } catch {
    }
  };

  const clearFavoritesInMemory = () => {
    const idsToClear = [...favorites];
    idsToClear.forEach(id => {
      toggleFavorite(id);
    });
  };

  const confirmClearFavorites = async () => {
    try {
      clearFavoritesInMemory();
      await AsyncStorage.removeItem(FAVORITES_KEY);
    } catch {
    } finally {
      setShowClearFavModal(false);
    }
  };

  const confirmResetProgress = async () => {
    try {
      clearFavoritesInMemory();

      await AsyncStorage.multiSet([
        [PROGRESS_KEY, JSON.stringify(DEFAULT_PROGRESS)],
        [SEEN_ACHIEVEMENTS_KEY, JSON.stringify([])],
      ]);

      await AsyncStorage.removeItem(FAVORITES_KEY);
    } catch {
    } finally {
      setShowResetModal(false);
    }
  };

  const renderSwitch = (isOn: boolean) => (
    <View style={[styles.switchTrack, isOn && styles.switchTrackOn]}>
      <View
        style={[
          styles.switchThumb,
          isOn ? styles.switchThumbOn : styles.switchThumbOff,
        ]}
      />
    </View>
  );

  const cardTranslateY = contentAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [50, 0],
  });

  const modalScale = contentAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1],
  });

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.bg}
      imageStyle={styles.bgImage}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>App Setup</Text>
        </View>

        <View style={styles.cardWrapper}>
          <Animated.View
            style={[
              styles.card,
              {
                opacity: contentAnim,
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.row}
              onPress={() => setVibrationOn(v => !v)}
              activeOpacity={0.8}
            >
              <Text style={styles.rowTitle}>Vibration</Text>
              {renderSwitch(vibrationOn)}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              onPress={() => setNotificationsOn(v => !v)}
              activeOpacity={0.8}
            >
              <Text style={styles.rowTitle}>Notifications</Text>
              {renderSwitch(notificationsOn)}
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              onPress={() => setShowClearFavModal(true)}
            >
              <Text style={styles.rowTitle}>Clear Favorites</Text>
              <View style={styles.rowRight}>
                <Image source={ICON_CLEAR} style={styles.rowIcon} />
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              onPress={() => setShowResetModal(true)}
            >
              <Text style={styles.rowTitle}>Reset Progress</Text>
              <View style={styles.rowRight}>
                <Image source={ICON_RESET} style={styles.rowIcon} />
              </View>
            </TouchableOpacity>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              onPress={handleShareApp}
            >
              <Text style={styles.rowTitle}>Share App</Text>
              <View style={styles.rowRight}>
                <Image source={ICON_SHARE} style={styles.rowIcon} />
              </View>
            </TouchableOpacity>
          </Animated.View>
        </View>

        {showClearFavModal && (
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.modalCard,
                {
                  opacity: contentAnim,
                  transform: [{ scale: modalScale }],
                },
              ]}
            >
              <Text style={styles.modalTitle}>Clear saved locations?</Text>
              <Text style={styles.modalText}>
                This will remove all saved places from your list.
              </Text>

              <View style={styles.modalButtonsRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonYes]}
                  onPress={confirmClearFavorites}
                >
                  <Text style={styles.modalButtonText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonNo]}
                  onPress={() => setShowClearFavModal(false)}
                >
                  <Text style={styles.modalButtonText}>No</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        )}

        {showResetModal && (
          <View style={styles.modalOverlay}>
            <Animated.View
              style={[
                styles.modalCard,
                {
                  opacity: contentAnim,
                  transform: [{ scale: modalScale }],
                },
              ]}
            >
              <Text style={styles.modalTitle}>Reset progress?</Text>
              <Text style={styles.modalText}>
                All confirmed locations and achievements will be lost.
              </Text>

              <View style={styles.modalButtonsRow}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonYes]}
                  onPress={confirmResetProgress}
                >
                  <Text style={styles.modalButtonText}>Yes</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.modalButtonNo]}
                  onPress={() => setShowResetModal(false)}
                >
                  <Text style={styles.modalButtonText}>No</Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </View>
        )}
      </View>
    </ImageBackground>
  );
};

export default SettingsScreen;

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  bgImage: {
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
  },

  header: {
    height: 88,
    paddingTop: 44,
    backgroundColor: '#090369ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
  },

  cardWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    borderRadius: 22,
    backgroundColor: '#090369ff',
    paddingHorizontal: 22,
    paddingVertical: 24,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  rowTitle: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowIcon: {
    width: 20,
    height: 20,
    resizeMode: 'contain',
  },

  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
    marginVertical: 4,
  },

  switchTrack: {
    width: 44,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 3,
    justifyContent: 'center',
  },
  switchTrackOn: {
    backgroundColor: '#1A2C38',
  },
  switchThumb: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
  },
  switchThumbOff: {
    alignSelf: 'flex-start',
  },
  switchThumbOn: {
    alignSelf: 'flex-end',
  },

  modalOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    width: '80%',
    borderRadius: 20,
    backgroundColor: '#1A2C38',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  modalTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalText: {
    color: '#FFF5E6',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 18,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  modalButton: {
    minWidth: 90,
    borderRadius: 18,
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  modalButtonYes: {
    backgroundColor: '#D91E07',
  },
  modalButtonNo: {
    backgroundColor: '#15803D',
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});