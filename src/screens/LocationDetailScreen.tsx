import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Animated,
  Share,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';
import { useFavorites } from '../context/FavoritesContext';

type Props = NativeStackScreenProps<RootStackParamList, 'LocationDetail'>;

type LocationDetail = {
  id: string;
  title: string;
  coordinates: string;
  description: string;
  quiz: {
    question: string;
    answers: string[];
    correctIndex: number;
  };
};

type QuizStage = 'initial' | 'question' | 'correct' | 'wrong';

const PROGRESS_KEY = 'bbay.progress';
const CONFIRMED_LOCATIONS_KEY = 'bbay.confirmedLocationIds';
const QUIZ_CORRECT_KEY = 'bbay.quizCorrectIds';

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

const LOCATION_IMAGES: Record<string, any> = {
  'old-baldy': require('../assets/location_old_baldy.png'),
  'fort-anderson': require('../assets/location_fort_anderson.png'),
  'southport-waterfront': require('../assets/location_southport_waterfront.png'),
  'orton-plantation': require('../assets/location_orton_plantation.png'),
  'brunswick-cemetery': require('../assets/location_brunswick_cemetery.png'),
  'sunset-beach-pier': require('../assets/location_sunset_beach_pier.png'),
  'oak-island-lighthouse': require('../assets/location_oak_island_lighthouse.png'),
  'fort-caswell': require('../assets/location_fort_caswell.png'),
  'kindred-spirits-mailbox': require('../assets/location_kindred_spirits_mailbox.png'),
  'ghost-tree': require('../assets/location_ghost_tree.png'),
};

const LOCATION_DETAILS: LocationDetail[] = [
  {
    id: 'old-baldy',
    title: 'Old Baldy Lighthouse',
    coordinates: '33.8611° N, 77.9969° W',
    description:
      'Standing tall since 1817, Old Baldy is the oldest lighthouse in North Carolina. Built of brick and plastered with oyster-shell mortar, it guided sailors through storms long before the region had charts or radios. Its light was once visible more than sixteen miles out to sea. During the Civil War, the lighthouse served as a lookout for Confederate troops. Visitors who climb its spiral stairs say they can feel the cool draft of the Atlantic and, sometimes, hear distant footsteps echoing from the past.',
    quiz: {
      question: 'When was Old Baldy built?',
      answers: ['1889', '1817', '1912'],
      correctIndex: 1,
    },
  },
  {
    id: 'fort-anderson',
    title: 'Fort Anderson Ruins',
    coordinates: '34.0567° N, 77.9517° W',
    description:
      'Fort Anderson was built over the remains of the colonial port town of Brunswick. During the Civil War its earthworks guarded the Cape Fear River against Union ships. Cannon fire and bombardment severely damaged the fort, and after the war the site was abandoned. Today visitors walk quiet trails among the ruins, imagining the boom of artillery where only birds and wind are heard now.',
    quiz: {
      question: 'What war damaged Fort Anderson?',
      answers: ['Civil War', 'World War I', 'War of 1812'],
      correctIndex: 0,
    },
  },
  {
    id: 'southport-waterfront',
    title: 'Southport Waterfront',
    coordinates: '33.9180° N, 78.0173° W',
    description:
      'Southport’s waterfront once bustled with traders, privateers and sailors seeking shelter from Atlantic storms. Hidden coves and twisting channels made it a convenient hideout for smugglers who slipped in under cover of fog. Today the harbor is peaceful, lined with benches, fishing piers and views that stretch toward the open sea.',
    quiz: {
      question: 'What was Southport once known for?',
      answers: ['Shipbuilding', 'Smugglers', 'Farming'],
      correctIndex: 1,
    },
  },
  {
    id: 'orton-plantation',
    title: 'Orton Plantation Gardens',
    coordinates: '34.0426° N, 77.9480° W',
    description:
      'Orton Plantation is famous for its historic gardens. Paths wind beneath centuries-old live oaks draped in Spanish moss, and seasonal blooms reflect in nearby marsh creeks. From the riverbank visitors can watch changing tides and imagine the ships that once sailed past these quiet lawns.',
    quiz: {
      question: 'What is Orton famous for?',
      answers: ['Tea fields', 'Historic gardens', 'Silver mines'],
      correctIndex: 1,
    },
  },
  {
    id: 'brunswick-cemetery',
    title: 'Brunswick Town Cemetery',
    coordinates: '34.0483° N, 77.9488° W',
    description:
      'On a low hill above the river lies the old cemetery of Brunswick Town. Some of the region’s oldest marked graves rest here, with dates reaching back to the 1730s. Weathered stone crosses lean slightly with age, while nearby ruins of homes and streets remind visitors how fragile coastal life once was.',
    quiz: {
      question: 'What marks the oldest graves?',
      answers: ['Stone crosses', 'Metal plaques', 'Wooden signs'],
      correctIndex: 0,
    },
  },
  {
    id: 'sunset-beach-pier',
    title: 'Sunset Beach Pier',
    coordinates: '33.8771° N, 78.5129° W',
    description:
      'Sunset Beach Pier stretches out into calm water, a favorite spot for fishing and evening walks. On certain nights, visitors report strange lights drifting over the waves—glowing orbs that appear briefly and vanish without a trace. Whether you believe in legends or not, the sunsets from this pier are unforgettable.',
    quiz: {
      question: 'What mysterious thing is seen here?',
      answers: ['Strange lights', 'Whales', 'Flying lanterns'],
      correctIndex: 0,
    },
  },
  {
    id: 'oak-island-lighthouse',
    title: 'Oak Island Lighthouse',
    coordinates: '33.8887° N, 77.9896° W',
    description:
      'Oak Island Lighthouse is a mid-20th-century guardian of the Cape Fear coast. Its distinctive bands of black, white and gray rise boldly against the sky. The powerful lamp can be seen up to 24 nautical miles away, warning ships of shifting shoals and strong currents.',
    quiz: {
      question: 'What colors mark the lighthouse?',
      answers: ['Blue and white', 'Black, white, gray', 'Red and gold'],
      correctIndex: 1,
    },
  },
  {
    id: 'fort-caswell',
    title: 'Fort Caswell',
    coordinates: '33.9089° N, 77.9671° W',
    description:
      'Fort Caswell stands by the ocean at the entrance to the Cape Fear River. Built as a coastal defense fort, it later served as a training base and retreat center. Waves crash on nearby rocks while the old brick walls look out toward the Atlantic, as if still on watch.',
    quiz: {
      question: 'Where is Fort Caswell located?',
      answers: ['Mountain pass', 'City square', 'By the ocean'],
      correctIndex: 2,
    },
  },
  {
    id: 'kindred-spirits-mailbox',
    title: 'Kindred Spirits Mailbox',
    coordinates: '33.8657° N, 78.5121° W',
    description:
      'Hidden among the dunes, the Kindred Spirits Mailbox waits for visitors who come with hopes, questions, and memories. Inside are handwritten letters left by people from around the world. Some say that writing to the mailbox feels like sharing a secret with the sea itself.',
    quiz: {
      question: 'What do visitors leave here?',
      answers: ['Photos', 'Letters', 'Coins'],
      correctIndex: 1,
    },
  },
  {
    id: 'ghost-tree',
    title: 'Ghost Tree at Holden Beach',
    coordinates: '33.9161° N, 78.3183° W',
    description:
      'At the edge of Holden Beach stands a pale, twisted tree bleached by salt and sun. After dark, a soft glow sometimes clings to its bark—thought to be phosphorescent fungus feeding on the damp wood. Locals call it the Ghost Tree and tell stories of lights that flicker nearby on foggy nights.',
    quiz: {
      question: 'What makes the tree glow?',
      answers: ['Fireflies', 'Phosphorescent fungus', 'Sea salt'],
      correctIndex: 1,
    },
  },
];

async function registerCorrectAnswer(locationId: string) {
  try {
    const [[, progressStr], [, confirmedStr], [, quizStr]] =
      await AsyncStorage.multiGet([
        PROGRESS_KEY,
        CONFIRMED_LOCATIONS_KEY,
        QUIZ_CORRECT_KEY,
      ]);

    const progress: Progress = progressStr
      ? JSON.parse(progressStr)
      : defaultProgress;

    let confirmedIds: string[] = confirmedStr ? JSON.parse(confirmedStr) : [];
    let quizIds: string[] = quizStr ? JSON.parse(quizStr) : [];

    let changed = false;

    if (!confirmedIds.includes(locationId)) {
      confirmedIds.push(locationId);
      changed = true;
    }

    if (!quizIds.includes(locationId)) {
      quizIds.push(locationId);
      changed = true;
    }

    if (!changed) {
      return;
    }

    const updatedProgress: Progress = {
      confirmedLocations: confirmedIds.length,
      quizCorrectAnswers: quizIds.length,
      unlockedLocations: confirmedIds.length,
    };

    await AsyncStorage.multiSet([
      [PROGRESS_KEY, JSON.stringify(updatedProgress)],
      [CONFIRMED_LOCATIONS_KEY, JSON.stringify(confirmedIds)],
      [QUIZ_CORRECT_KEY, JSON.stringify(quizIds)],
    ]);
  } catch {
  }
}

const LocationDetailScreen: React.FC<Props> = ({ route, navigation }) => {
  const { id } = route.params;
  const { favorites, toggleFavorite } = useFavorites();

  const location = useMemo(
    () => LOCATION_DETAILS.find(item => item.id === id),
    [id],
  );

  const [stage, setStage] = useState<QuizStage>('initial');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const shakeAnim = useRef(new Animated.Value(0)).current;
  const confettiAnim = useRef(new Animated.Value(0)).current;
  const contentFadeAnim = useRef(new Animated.Value(0)).current;
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    Animated.timing(contentFadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [contentFadeAnim]);

  if (!location) {
    return (
      <ImageBackground
        source={BG_IMAGE}
        style={styles.bg}
        imageStyle={styles.bgImage}
      >
        <View style={styles.overlay}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.headerBackButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.headerBackText}>{'‹'}</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Locations List</Text>
          </View>

          <View style={styles.centerFallback}>
            <Text style={styles.cardTitle}>Unknown location</Text>
            <Text style={styles.cardBody}>
              We could not find this place. Please return to the list and try
              again.
            </Text>
          </View>
        </View>
      </ImageBackground>
    );
  }

  const isFavorite = favorites.includes(location.id);
  const imageSource = LOCATION_IMAGES[location.id];

  const triggerShake = () => {
    shakeAnim.setValue(0);
    Animated.sequence([
      Animated.timing(shakeAnim, {
        toValue: -8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 8,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: -5,
        duration: 60,
        useNativeDriver: true,
      }),
      Animated.timing(shakeAnim, {
        toValue: 0,
        duration: 60,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const triggerConfetti = () => {
    setShowConfetti(true);
    confettiAnim.setValue(0);
    Animated.timing(confettiAnim, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: true,
    }).start(() => {
      setShowConfetti(false);
    });
  };

  const handleMainButtonPress = () => {
    if (stage === 'initial') {
      setStage('question');
      setSelectedAnswer(null);
      return;
    }

    if (stage === 'question') {
      if (selectedAnswer === null) {
        return;
      }
      const correct = selectedAnswer === location.quiz.correctIndex;
      if (correct) {
        setStage('correct');
        triggerConfetti();
        registerCorrectAnswer(location.id);
      } else {
        setStage('wrong');
        triggerShake();
      }
      return;
    }

    if (stage === 'wrong') {
      setStage('question');
      setSelectedAnswer(null);
      return;
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `${location.title}\n${location.coordinates}\n\n${location.description}`,
      });
    } catch {
    }
  };

  const buttonLabel =
    stage === 'initial'
      ? 'Confirm Location'
      : stage === 'question'
      ? 'Confirm Answer'
      : stage === 'correct'
      ? 'Location confirmed'
      : 'Try again';

  let buttonDisabled = false;
  if (stage === 'question' && selectedAnswer === null) {
    buttonDisabled = true;
  }
  if (stage === 'correct') {
    buttonDisabled = true;
  }

  let statusText: string | null = null;
  if (stage === 'correct') {
    statusText = 'Location confirmed. Quiz unlocked.';
  } else if (stage === 'wrong') {
    statusText =
      "Couldn’t confirm your location. Something went wrong. Please try again later.";
  }

  const contentTranslateY = contentFadeAnim.interpolate({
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
          <TouchableOpacity
            style={styles.headerBackButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.headerBackText}>{'‹'}</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Locations List</Text>
        </View>

        <View style={styles.cardWrapper}>
          <Animated.View
            style={[
              styles.card,
              {
                opacity: contentFadeAnim,
                transform: [
                  { translateY: contentTranslateY },
                  { translateX: shakeAnim },
                ],
              },
            ]}
          >
            <View style={styles.cardTop}>
              <TouchableOpacity
                style={[
                  styles.sideIconButton,
                  isFavorite && styles.sideIconButtonActive,
                ]}
                onPress={() => toggleFavorite(location.id)}
              >
                <Image
                  source={require('../assets/icon_bookmark_white.png')}
                  style={styles.sideIcon}
                />
              </TouchableOpacity>

              <View style={styles.mainImageWrapper}>
                <Image source={imageSource} style={styles.mainImage} />
              </View>

              <TouchableOpacity
                style={styles.sideIconButton}
                onPress={handleShare}
              >
                <Image
                  source={require('../assets/icon_share_white.png')}
                  style={styles.sideIcon}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.cardTitle}>{location.title}</Text>
            <Text style={styles.cardCoords}>{location.coordinates}</Text>

            <Text style={styles.cardBody}>{location.description}</Text>

            {statusText && (
              <Text
                style={[
                  styles.statusText,
                  stage === 'wrong'
                    ? styles.statusTextError
                    : styles.statusTextSuccess,
                ]}
              >
                {statusText}
              </Text>
            )}

            {(stage === 'question' ||
              stage === 'correct' ||
              stage === 'wrong') && (
              <>
                <Text style={styles.quizQuestion}>
                  {location.quiz.question}
                </Text>

                <View style={styles.answersRow}>
                  {location.quiz.answers.map((answer, index) => {
                    const isSelected = selectedAnswer === index;
                    const isCorrectAnswer =
                      stage === 'correct' &&
                      index === location.quiz.correctIndex;
                    const isWrongSelected =
                      stage === 'wrong' &&
                      isSelected &&
                      index !== location.quiz.correctIndex;

                    return (
                      <TouchableOpacity
                        key={index.toString()}
                        style={[
                          styles.answerButton,
                          isSelected && styles.answerSelected,
                          isCorrectAnswer && styles.answerCorrect,
                          isWrongSelected && styles.answerWrong,
                        ]}
                        onPress={() => {
                          if (stage === 'correct') return;
                          setSelectedAnswer(index);
                        }}
                      >
                        <Text style={styles.answerText}>{answer}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            )}

            <TouchableOpacity
              style={[
                styles.mainButton,
                buttonDisabled && styles.mainButtonDisabled,
              ]}
              activeOpacity={buttonDisabled ? 1 : 0.8}
              onPress={handleMainButtonPress}
            >
              <Text style={styles.mainButtonText}>{buttonLabel}</Text>
            </TouchableOpacity>

            {showConfetti && (
              <View pointerEvents="none" style={styles.confettiContainer}>
                {Array.from({ length: 18 }).map((_, i) => {
                  const translateY = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-10, 80 + i * 2],
                  });
                  const opacity = confettiAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 0],
                  });
                  const translateX = (i - 9) * 7;

                  return (
                    <Animated.View
                      key={i.toString()}
                      style={[
                        styles.confettiPiece,
                        {
                          opacity,
                          transform: [{ translateY }, { translateX }],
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

export default LocationDetailScreen;

const styles = StyleSheet.create({
  bg: {
    flex: 1,
  },
  bgImage: {
    resizeMode: 'cover',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
  },

  header: {
    height: 88,
    paddingTop: 44,
    backgroundColor: '#090369ff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  headerBackButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6ba3e4ff',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerBackText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    marginRight: 40,
  },

  cardWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    backgroundColor: '#090369ff',
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 18,
  },

  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sideIconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3da9ecff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideIconButtonActive: {
    backgroundColor: '#090369ff',
  },
  sideIcon: {
    width: 16,
    height: 16,
    resizeMode: 'contain',
  },
  mainImageWrapper: {
    flex: 1,
    marginHorizontal: 12,
    borderRadius: 16,
    overflow: 'hidden',
    height: 140,
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },

  cardTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
  },
  cardCoords: {
    color: '#FFE4C4',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 8,
  },
  cardBody: {
    color: '#FFF5E6',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
    textAlign: 'left',
  },

  statusText: {
    fontSize: 12,
    marginBottom: 10,
    textAlign: 'center',
  },
  statusTextSuccess: {
    color: '#FDF2C0',
  },
  statusTextError: {
    color: '#FFE4E6',
  },

  quizQuestion: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  answersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  answerButton: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#F0CAA0',
    paddingVertical: 8,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  answerSelected: {
    backgroundColor: '#6ba3e4ff',
    borderColor: '#6ba3e4ff',
  },
  answerCorrect: {
    backgroundColor: '#15803D',
    borderColor: '#15803D',
  },
  answerWrong: {
    backgroundColor: '#6ba3e4ff',
    borderColor: '#6ba3e4ff',
  },
  answerText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },

  mainButton: {
    marginTop: 4,
    borderRadius: 20,
    backgroundColor: '#582626ff',
    paddingVertical: 10,
    alignItems: 'center',
  },
  mainButtonDisabled: {
    backgroundColor: '#6ba3e4ff',
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  confettiContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 40,
    alignItems: 'center',
    pointerEvents: 'none',
  },
  confettiPiece: {
    position: 'absolute',
    width: 6,
    height: 10,
    borderRadius: 2,
    backgroundColor: '#FFD60A',
  },

  centerFallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
});