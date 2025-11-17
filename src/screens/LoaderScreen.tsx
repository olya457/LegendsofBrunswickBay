import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, ImageBackground, Image, Animated } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { WebView } from 'react-native-webview';
import { RootStackParamList } from '../navigation/RootNavigator';

const backgroundImage = require('../assets/background.png');
const logoImage = require('../assets/logo.png');

const LOADER_HTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
  html, body {
    margin: 0;
    padding: 0;
    background: transparent;
    overflow: hidden;
  }

  .container {
    left: 50%;
    margin: auto -50px;
    position: absolute;
    top: 50%;
    transform: translate(-50%, -50%);
    font-size: 20px;
  }

  .swing div {
    border-radius: 50%;
    float: left;
    height: 1em;
    width: 1em;
  }

  .swing div:nth-of-type(1) {
    background: linear-gradient(to right, #385c78 0%, #325774 100%);
  }

  .swing div:nth-of-type(2) {
    background: linear-gradient(to right, #325774 0%, #47536a 100%);
  }

  .swing div:nth-of-type(3) {
    background: linear-gradient(to right, #4a5369 0%, #6b4d59 100%);
  }

  .swing div:nth-of-type(4) {
    background: linear-gradient(to right, #744c55 0%, #954646 100%);
  }

  .swing div:nth-of-type(5) {
    background: linear-gradient(to right, #614b14ff 0%, #4b431cff 100%);
  }

  .swing div:nth-of-type(6) {
    background: linear-gradient(to right, #c8b251ff 0%, #acb417ff 100%);
  }

  .swing div:nth-of-type(7) {
    background: linear-gradient(to right, #c4eb16ff 0%, #a1be2cff 100%);
  }

  .shadow {
    clear: left;
    padding-top: 1.5em;
  }

  .shadow div {
    filter: blur(1px);
    float: left;
    width: 1em;
    height: .25em;
    border-radius: 50%;
    background: #e3dbd2;
  }

  .shadow .shadow-l {
    background: #d5d8d6;
  }

  .shadow .shadow-r {
    background: #eed3ca;
  }

  @keyframes ball-l53 {
    0%, 50% {
      transform: rotate(0) translateX(0);
    }
    100% {
      transform: rotate(50deg) translateX(-2.5em);
    }
  }

  @keyframes ball-r53 {
    0% {
      transform: rotate(-50deg) translateX(2.5em);
    }
    50%, 100% {
      transform: rotate(0) translateX(0);
    }
  }

  @keyframes shadow-l-n53 {
    0%, 50% {
      opacity: .5;
      transform: translateX(0);
    }
    100% {
      opacity: .125;
      transform: translateX(-1.75em);
    }
  }

  @keyframes shadow-r-n53 {
    0% {
      opacity: .125;
      transform: translateX(1.75em);
    }
    50%, 100% {
      opacity: .5;
      transform: translateX(0);
    }
  }

  .swing-l {
    animation: ball-l53 .425s ease-in-out infinite alternate;
  }

  .swing-r {
    animation: ball-r53 .425s ease-in-out infinite alternate;
  }

  .shadow-l {
    animation: shadow-l-n53 .425s ease-in-out infinite alternate;
  }

  .shadow-r {
    animation: shadow-r-n53 .425s ease-in-out infinite alternate;
  }
</style>
</head>
<body>
  <div class="container">
    <div class="swing">
      <div class="swing-l"></div>
      <div></div><div></div><div></div><div></div><div></div>
      <div class="swing-r"></div>
    </div>
    <div class="shadow">
      <div class="shadow-l"></div>
      <div></div><div></div><div></div><div></div><div></div>
      <div class="shadow-r"></div>
    </div>
  </div>
</body>
</html>
`;

type Props = NativeStackScreenProps<RootStackParamList, 'Loader'>;

const LoaderScreen: React.FC<Props> = ({ navigation }) => {
  const logoAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Onboarding');
    }, 3000);

    Animated.timing(logoAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    return () => clearTimeout(timer);
  }, [navigation, logoAnim]);

  const logoAnimatedStyle = {
    opacity: logoAnim,
    transform: [
      {
        translateY: logoAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [80, 40],
        }),
      },
    ],
  };

  return (
    <View style={styles.root}>
      <ImageBackground source={backgroundImage} style={styles.background}>
        <View style={styles.logoContainer}>
          <Animated.View style={logoAnimatedStyle}>
            <Image source={logoImage} style={styles.logo} resizeMode="contain" />
          </Animated.View>
        </View>

        <WebView
          originWhitelist={['*']}
          source={{ html: LOADER_HTML }}
          style={styles.webview}
          scrollEnabled={false}
          javaScriptEnabled
          automaticallyAdjustContentInsets={false}
        />
      </ImageBackground>
    </View>
  );
};

export default LoaderScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000814',
  },
  background: {
    flex: 1,
  },
  logoContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 300,
    height: 250,
    borderRadius: 60, 
  },
  webview: {
    width: '80%', 
    alignSelf: 'center', 
    position: 'absolute',
    bottom: 24,
    height: 140,
    backgroundColor: 'transparent',
  },
});