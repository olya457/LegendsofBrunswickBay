import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  Animated,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';

const BG_IMAGE = require('../assets/background.png');

const ICON_EXPLORER1 = require('../assets/ach_explorer1.png');
const ICON_EXPLORER1_LOCKED = require('../assets/ach_explorer1_locked.png');

const ICON_EXPLORER2 = require('../assets/ach_explorer2.png');
const ICON_EXPLORER2_LOCKED = require('../assets/ach_explorer2_locked.png');

const ICON_QUIZ = require('../assets/ach_quiz_master.png');
const ICON_QUIZ_LOCKED = require('../assets/ach_quiz_master_locked.png');

const ICON_GRAND = require('../assets/ach_grand_voyager.png');
const ICON_GRAND_LOCKED = require('../assets/ach_grand_voyager_locked.png');

const PROGRESS_KEY = 'bbay.progress';
const SEEN_ACHIEVEMENTS_KEY = 'bbay.seenAchievements';

type Progress = {
  confirmedLocations: number;
  quizCorrectAnswers: number;
  unlockedLocations: number;
};

type AchievementId = 'explorer1' | 'explorer2' | 'quizMaster' | 'grandVoyager';

type AchievementConfig = {
  id: AchievementId;
  title: string;
  subtitle: string;
  requirement: string;
  icon: any;
  iconLocked: any;
  isUnlocked: boolean;
  isNew: boolean;
};

const defaultProgress: Progress = {
  confirmedLocations: 0,
  quizCorrectAnswers: 0,
  unlockedLocations: 0,
};

const AchievementsScreen: React.FC = () => {
  const isFocused = useIsFocused();

  const [progress, setProgress] = useState<Progress>(defaultProgress);
  const [seenAchievements, setSeenAchievements] = useState<AchievementId[]>([]);
  const [showFireworks, setShowFireworks] = useState(false);

  const fireworksAnim = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;

  const loadFromStorage = async () => {
    try {
      const [savedProgress, savedSeen] = await Promise.all([
        AsyncStorage.getItem(PROGRESS_KEY),
        AsyncStorage.getItem(SEEN_ACHIEVEMENTS_KEY),
      ]);

      if (savedProgress) {
        const raw = JSON.parse(savedProgress);

        const normalized: Progress = {
          confirmedLocations: Number(raw.confirmedLocations ?? 0),
          quizCorrectAnswers: Number(raw.quizCorrectAnswers ?? 0),
          unlockedLocations: Number(raw.unlockedLocations ?? 0),
        };
        setProgress(normalized);
      } else {
        setProgress(defaultProgress);
      }

      if (savedSeen) {
        setSeenAchievements(JSON.parse(savedSeen));
      } else {
        setSeenAchievements([]);
      }
    } catch {
      setProgress(defaultProgress);
      setSeenAchievements([]);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadFromStorage();
      contentFadeAnim.setValue(0);
      Animated.timing(contentFadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isFocused, contentFadeAnim]);

  const achievements = useMemo<AchievementConfig[]>(() => {
    const a1Unlocked = progress.confirmedLocations >= 3;
    const a2Unlocked = progress.confirmedLocations >= 7;
    const a3Unlocked = progress.quizCorrectAnswers >= 7;
    const a4Unlocked = progress.unlockedLocations >= 10;

    const make = (
      id: AchievementId,
      title: string,
      subtitle: string,
      requirement: string,
      unlocked: boolean,
      icon: any,
      iconLocked: any,
    ): AchievementConfig => ({
      id,
      title,
      subtitle,
      requirement,
      icon,
      iconLocked,
      isUnlocked: unlocked,
      isNew: unlocked && !seenAchievements.includes(id),
    });

    return [
      make(
        'explorer1',
        'Explorer I',
        'For confirming 3 locations',
        'Unlocks location #8',
        a1Unlocked,
        ICON_EXPLORER1,
        ICON_EXPLORER1_LOCKED,
      ),
      make(
        'explorer2',
        'Explorer II',
        'For confirming 7 locations',
        'Unlocks location #9',
        a2Unlocked,
        ICON_EXPLORER2,
        ICON_EXPLORER2_LOCKED,
      ),
      make(
        'quizMaster',
        'Quiz Master',
        'For 7 correct answers',
        'Unlocks location #10',
        a3Unlocked,
        ICON_QUIZ,
        ICON_QUIZ_LOCKED,
      ),
      make(
        'grandVoyager',
        'Grand Voyager',
        'For unlocking all 10 locations',
        'Final achievement',
        a4Unlocked,
        ICON_GRAND,
        ICON_GRAND_LOCKED,
      ),
    ];
  }, [progress, seenAchievements]);

  useEffect(() => {
    const newlyUnlocked = achievements.filter(a => a.isNew).map(a => a.id);
    if (newlyUnlocked.length === 0) {
      return;
    }

    setShowFireworks(true);
    fireworksAnim.setValue(0);

    Animated.timing(fireworksAnim, {
      toValue: 1,
      duration: 1400,
      useNativeDriver: true,
    }).start(() => {
      setShowFireworks(false);
    });

    const markSeen = async () => {
      try {
        const updated = Array.from(
          new Set<AchievementId>([...seenAchievements, ...newlyUnlocked]),
        );
        setSeenAchievements(updated);
        await AsyncStorage.setItem(
          SEEN_ACHIEVEMENTS_KEY,
          JSON.stringify(updated),
        );
      } catch {
      }
    };

    markSeen();
  }, [achievements, fireworksAnim, seenAchievements]);

  const renderAchievement = (ach: AchievementConfig) => {
    const locked = !ach.isUnlocked;
    const iconSource = locked ? ach.iconLocked : ach.icon;

    return (
      <View key={ach.id} style={styles.badgeCell}>
        <Image source={iconSource} style={styles.medalImage} />

        <Text
          style={[
            styles.badgeTitle,
            locked && styles.badgeTitleLocked,
          ]}
        >
          {ach.title}
        </Text>

        <Text
          style={[
            styles.badgeSubtitle,
            locked && styles.badgeSubtitleLocked,
          ]}
        >
          {ach.subtitle}
        </Text>

        <Text
          style={[
            styles.badgeRequirement,
            locked && styles.badgeRequirementLocked,
          ]}
        >
          {ach.requirement}
        </Text>
      </View>
    );
  };

  const cardTranslateY = contentFadeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [50, 0],
  });

  return (
    <ImageBackground
      source={BG_IMAGE}
      style={styles.bg}
      imageStyle={styles.bgImage}
    >
      <View style={styles.overlay}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Achievements</Text>
        </View>

        <View style={styles.cardWrapper}>
          <Animated.View
            style={[
              styles.card,
              {
                opacity: contentFadeAnim,
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <View style={styles.row}>
              {renderAchievement(achievements[0])}
              {renderAchievement(achievements[1])}
            </View>
            <View style={styles.row}>
              {renderAchievement(achievements[2])}
              {renderAchievement(achievements[3])}
            </View>

            {showFireworks && (
              <View pointerEvents="none" style={styles.fireworksOverlay}>
                {Array.from({ length: 26 }).map((_, i) => {
                  const angle = (Math.PI * 2 * i) / 26;
                  const radius = 90 + (i % 3) * 10;

                  const translateX = fireworksAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.cos(angle) * radius],
                  });
                  const translateY = fireworksAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0, Math.sin(angle) * radius],
                  });
                  const opacity = fireworksAnim.interpolate({
                    inputRange: [0, 0.5, 1],
                    outputRange: [0, 1, 0],
                  });

                  return (
                    <Animated.View
                      key={i.toString()}
                      style={[
                        styles.spark,
                        {
                          opacity,
                          transform: [{ translateX }, { translateY }],
                        },
                      ]}
                    />
                  );
                })}
              </View>
            )}
          </Animated.View>
        </View>
      </View>
    </ImageBackground>
  );
};

export default AchievementsScreen;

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
    paddingHorizontal: 18,
    paddingVertical: 18,
    overflow: 'hidden',
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  badgeCell: {
    flex: 1,
    alignItems: 'center',
  },

  medalImage: {
    width: 140,
    height: 140,
    resizeMode: 'contain',
    marginBottom: 6,
  },

  badgeTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  badgeTitleLocked: {
    opacity: 0.7,
  },
  badgeSubtitle: {
    color: '#FFF5E6',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 2,
  },
  badgeSubtitleLocked: {
    opacity: 0.6,
  },
  badgeRequirement: {
    color: '#FDF2C0',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 2,
  },
  badgeRequirementLocked: {
    opacity: 0.6,
  },

  fireworksOverlay: {
    position: 'absolute',
    left: '50%',
    top: '35%',
    width: 0,
    height: 0,
  },
  spark: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFF9C4',
  },
});