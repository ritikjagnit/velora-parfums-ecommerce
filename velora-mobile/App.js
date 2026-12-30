import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Home, Search, ShoppingBag, User } from 'lucide-react-native';

import { AuthProvider } from './src/context/AuthContext';
import { CartProvider, useCart } from './src/context/CartContext';
import { WishlistProvider } from './src/context/WishlistContext';
import { COLORS } from './src/theme/tokens';

import HomeScreen from './src/screens/HomeScreen';
import ShopScreen from './src/screens/ShopScreen';
import ProductDetailScreen from './src/screens/ProductDetailScreen';
import CartScreen from './src/screens/CartScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import AccountScreen from './src/screens/AccountScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderTrackingScreen from './src/screens/OrderTrackingScreen';
import WishlistScreen from './src/screens/WishlistScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function Tabs() {
  const { cart } = useCart();
  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.ivory },
        headerTintColor: COLORS.charcoal,
        headerTitleStyle: { fontWeight: '600', letterSpacing: 2 },
        tabBarStyle: { backgroundColor: COLORS.ivory, borderTopColor: COLORS.border },
        tabBarActiveTintColor: COLORS.burgundy,
        tabBarInactiveTintColor: COLORS.charcoalMuted,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={{
          title: 'VELORA',
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Shop"
        component={ShopScreen}
        options={{
          title: 'Shop',
          tabBarIcon: ({ color, size }) => <Search size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="Bag"
        component={CartScreen}
        options={{
          title: 'Your Bag',
          tabBarLabel: 'Bag',
          tabBarBadge: cart.totalItems > 0 ? cart.totalItems : undefined,
          tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} />,
        }}
      />
      <Tab.Screen
        name="AccountTab"
        component={AccountScreen}
        options={{
          title: 'Account',
          tabBarLabel: 'Account',
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <NavigationContainer>
              <StatusBar style="dark" />
              <Stack.Navigator
                screenOptions={{
                  headerStyle: { backgroundColor: COLORS.ivory },
                  headerTintColor: COLORS.charcoal,
                  headerBackTitleVisible: false,
                }}
              >
                <Stack.Screen name="Main" component={Tabs} options={{ headerShown: false }} />
                <Stack.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Fragrance' }} />
                <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
                <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'My Orders' }} />
                <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} options={{ title: 'Track Order' }} />
                <Stack.Screen name="Wishlist" component={WishlistScreen} options={{ title: 'Wishlist' }} />
              </Stack.Navigator>
            </NavigationContainer>
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
