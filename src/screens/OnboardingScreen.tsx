import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ImageBackground,
  Image,
  Animated,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const backgroundImage = require('../assets/background.png');

const PAGES = [
  {
    key: '1',
    title: 'Explore the Coastline',
    text: 'Discover ten mysterious landmarks hidden along the shores of Brunswick Bay. Each one holds a story waiting to be found.',
    image: require('../assets/onboarding_1.png'),
    scale: 1.15,
  },
  {
    key: '2',
    title: 'Confirm and Learn',
    text: 'Mark the places you visit and unlock fascinating facts about their history, legends, and secrets of the past.',
    image: require('../assets/onboarding_2.png'),
    scale: 1,
  },
  {
    key: '3',
    title: 'Confirm and Learn',
    text: 'Each confirmed visit opens a short quiz — test what you’ve learned and earn progress toward new discoveries.',
    image: require('../assets/onboarding_3.png'),
    scale: 1,
  },
  {
    key: '4',
    title: 'Collect and Complete',
    text: 'Unlock all locations, earn achievements, and reveal the full legend of Brunswick Bay. Your journey begins now.',
    image: require('../assets/onboarding_4.png'),
    scale: 1.15,
  },
];

const BASE_IMAGE_WIDTH = 260;
const BASE_IMAGE_HEIGHT = 400;

const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
  const [step, setStep] = useState(0);
  const page = PAGES[step];

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fadeAnim.setValue(0);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 450,
      useNativeDriver: true,
    }).start();
  }, [step, fadeAnim]);

  const handleNext = () => {
    if (step < PAGES.length - 1) {
      setStep(step + 1);
    } else {
      navigation.replace('MainTabs');
    }
  };

  const imageScale = page.scale ?? 1;
  const imageStyle = [
    styles.image,
    {
      width: BASE_IMAGE_WIDTH * imageScale,
      height: BASE_IMAGE_HEIGHT * imageScale,
    },
  ];

  const animatedStyle = {
    opacity: fadeAnim,
    transform: [
      {
        translateY: fadeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [30, 0],
        }),
      },
    ],
  };

  return (
    <ImageBackground source={backgroundImage} style={styles.background}>
      <View style={styles.overlay}>
        <Animated.View style={[styles.contentWrapper, animatedStyle]}>
          <View style={styles.imageContainer}>
            <Image source={page.image} style={imageStyle} resizeMode="contain" />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{page.title}</Text>
            <Text style={styles.cardText}>{page.text}</Text>

            <View style={styles.dotsRow}>
              {PAGES.map((item, index) => (
                <View
                  key={item.key}
                  style={[styles.dot, index === step && styles.dotActive]}
                />
              ))}
            </View>

            <TouchableOpacity style={styles.button} onPress={handleNext}>
              <Text style={styles.buttonText}>
                {step === PAGES.length - 1 ? 'Start' : 'Next'}
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </ImageBackground>
  );
};

export default OnboardingScreen;

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  contentWrapper: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  imageContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  image: {},
  card: {
    backgroundColor: '#090369ff',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    marginTop: -60,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 10,
  },
  cardText: {
    color: '#FFFFFF',
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1A2C38',
    marginHorizontal: 4,
    opacity: 0.5,
  },
  dotActive: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
    opacity: 1,
  },
  button: {
    alignSelf: 'center',
    marginTop: 4,
    backgroundColor: '#ead02dff',
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
