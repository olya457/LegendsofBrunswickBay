import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import RootNavigator from './src/navigation/RootNavigator';
import { FavoritesProvider } from './src/context/FavoritesContext';

const App = () => {
  return (
    <FavoritesProvider>
      <NavigationContainer>
        <RootNavigator />
      </NavigationContainer>
    </FavoritesProvider>
  );
};

export default App;
