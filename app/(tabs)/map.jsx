import React, { useEffect, useState, useRef } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  View, 
  Text, 
  TextInput, 
  ActivityIndicator, 
  Modal, 
  Image,
  TouchableOpacity,
  ScrollView,
  Animated,
  Alert,
  PanResponder,
  Dimensions,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { router } from 'expo-router';
import { getMechanics } from '../../lib/firebase';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faLocationDot,
  faStar,
  faPhone,
  faMapMarkerAlt,
  faTimes,
  faWrench,
  faClock,
  faCheckCircle,
  faChevronUp,
  faChevronDown,
} from '@fortawesome/free-solid-svg-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const BOTTOM_SHEET_MIN_HEIGHT = 180;
const BOTTOM_SHEET_MAX_HEIGHT = SCREEN_HEIGHT * 0.7;

const MapPage = () => {
  const [mechanics, setMechanics] = useState([]);
  const [filteredMechanics, setFilteredMechanics] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState({
    latitude: 5.6037,
    longitude: -0.1870,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  
  // Bottom sheet animation
  const bottomSheetHeight = useRef(new Animated.Value(BOTTOM_SHEET_MIN_HEIGHT)).current;
  const [isExpanded, setIsExpanded] = useState(false);

  // Pan responder for dragging
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        const newHeight = BOTTOM_SHEET_MIN_HEIGHT - gestureState.dy;
        if (newHeight >= BOTTOM_SHEET_MIN_HEIGHT && newHeight <= BOTTOM_SHEET_MAX_HEIGHT) {
          bottomSheetHeight.setValue(newHeight);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy < -50) {
          // Swipe up - expand
          expandBottomSheet();
        } else if (gestureState.dy > 50) {
          // Swipe down - collapse
          collapseBottomSheet();
        } else {
          // Return to current state
          if (isExpanded) {
            expandBottomSheet();
          } else {
            collapseBottomSheet();
          }
        }
      },
    })
  ).current;

  const expandBottomSheet = () => {
    setIsExpanded(true);
    Animated.spring(bottomSheetHeight, {
      toValue: BOTTOM_SHEET_MAX_HEIGHT,
      useNativeDriver: false,
    }).start();
  };

  const collapseBottomSheet = () => {
    setIsExpanded(false);
    Animated.spring(bottomSheetHeight, {
      toValue: BOTTOM_SHEET_MIN_HEIGHT,
      useNativeDriver: false,
    }).start();
  };

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    setLoading(true);
    setError('');
    try {
      console.log('Fetching mechanics from Firebase...');
      const fetchedMechanics = await getMechanics();
      console.log('Fetched mechanics:', fetchedMechanics.length);
      
      if (fetchedMechanics.length === 0) {
        setError('No mechanics found. Be the first to register!');
      } else {
        const validMechanics = fetchedMechanics.filter(m => 
          m.latitude && m.longitude && 
          !isNaN(parseFloat(m.latitude)) && 
          !isNaN(parseFloat(m.longitude))
        );
        
        if (validMechanics.length === 0) {
          setError('No mechanics with valid locations found.');
        } else {
          console.log('Valid mechanics:', validMechanics.length);
          setMechanics(validMechanics);
          setFilteredMechanics(validMechanics);
          
          if (validMechanics.length > 0) {
            setRegion({
              latitude: parseFloat(validMechanics[0].latitude),
              longitude: parseFloat(validMechanics[0].longitude),
              latitudeDelta: 0.5,
              longitudeDelta: 0.5,
            });
          }
        }
      }
    } catch (error) {
      console.error('Error fetching mechanics:', error);
      setError('Failed to load mechanics.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      const results = mechanics.filter(m => 
        m.mechanicname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.specialization?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredMechanics(results);
      
      if (results.length === 0) {
        Alert.alert('No Results', `No mechanics found matching "${searchQuery}"`);
      }
    } else {
      setFilteredMechanics(mechanics);
    }
  };

  const handleMechanicSelect = (mechanic) => {
    setSelectedMechanic(mechanic);
    setModalVisible(true);
  };

  const handleBooking = () => {
    if (!selectedMechanic) return;
    
    router.push({
      pathname: '/booking',
      params: {
        mechanicId: selectedMechanic.$id,
        mechanicName: selectedMechanic.mechanicname,
        mechanicEmail: selectedMechanic.mechanic_email,
        specialization: selectedMechanic.specialization,
      }
    });
    setModalVisible(false);
  };

  const closeModal = () => {
    setModalVisible(false);
    setSelectedMechanic(null);
  };

  return (
    <View className="flex-1 bg-gray-900">
      {/* Map Container */}
      <MapView
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={false}
        onRegionChangeComplete={setRegion}
      >
        {filteredMechanics.map((mechanic, index) => {
          const lat = parseFloat(mechanic.latitude);
          const lon = parseFloat(mechanic.longitude);
          
          if (isNaN(lat) || isNaN(lon)) return null;
          
          return (
            <Marker
              key={mechanic.$id || index}
              coordinate={{ latitude: lat, longitude: lon }}
              onPress={() => handleMechanicSelect(mechanic)}
            >
              <View className="items-center">
                <View className="bg-blue-500 px-3 py-2 rounded-full shadow-lg">
                  <FontAwesomeIcon icon={faWrench} size={16} color="white" />
                </View>
                <View className="w-2 h-2 bg-blue-500 rounded-full mt-1" />
              </View>
            </Marker>
          );
        })}
      </MapView>

      {/* Floating Search Bar */}
      <View className="absolute top-14 left-5 right-5">
        <View className="bg-white rounded-2xl shadow-2xl flex-row items-center px-4 py-4">
          <FontAwesomeIcon icon={faSearch} size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-base text-gray-900"
            placeholder="Search mechanics..."
            placeholderTextColor="#94a3b8"
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
          <TouchableOpacity 
            className="bg-blue-500 w-10 h-10 rounded-xl items-center justify-center ml-2"
            onPress={() => setFilterVisible(!filterVisible)}
          >
            <FontAwesomeIcon icon={faFilter} size={18} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Loading Indicator */}
      {loading && (
        <View className="absolute inset-0 bg-black/50 items-center justify-center">
          <View className="bg-white p-6 rounded-3xl">
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text className="mt-3 text-gray-700 font-semibold">Loading...</Text>
          </View>
        </View>
      )}

      {/* Error Message */}
      {error && !loading && (
        <View className="absolute top-32 left-5 right-5 bg-red-500 p-4 rounded-2xl shadow-lg">
          <Text className="text-white font-semibold text-center">{error}</Text>
          <TouchableOpacity 
            onPress={fetchMechanics}
            className="mt-2 bg-white py-2 rounded-xl"
          >
            <Text className="text-red-500 font-bold text-center">Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Draggable Bottom Sheet */}
      {!loading && filteredMechanics.length > 0 && (
        <Animated.View 
          style={{ 
            height: bottomSheetHeight,
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
          }}
          className="bg-white rounded-t-3xl shadow-2xl"
        >
          {/* Drag Handle */}
          <View 
            {...panResponder.panHandlers}
            className="items-center pt-3 pb-2"
          >
            <View className="w-12 h-1.5 bg-gray-300 rounded-full mb-2" />
            <TouchableOpacity 
              onPress={isExpanded ? collapseBottomSheet : expandBottomSheet}
              className="py-1"
            >
              <FontAwesomeIcon 
                icon={isExpanded ? faChevronDown : faChevronUp} 
                size={16} 
                color="#9ca3af" 
              />
            </TouchableOpacity>
          </View>
          
          <ScrollView 
            showsVerticalScrollIndicator={false}
            className="flex-1 px-5"
          >
            <Text className="text-xl font-bold text-gray-900 mb-4">
              {filteredMechanics.length} Mechanics Found
            </Text>

            {filteredMechanics.map((mechanic, idx) => (
              <TouchableOpacity
                key={mechanic.$id || idx}
                onPress={() => handleMechanicSelect(mechanic)}
                className="bg-gray-50 rounded-2xl p-4 mb-3 border border-gray-200"
              >
                <View className="flex-row items-start">
                  <View className="w-16 h-16 bg-blue-500 rounded-2xl items-center justify-center mr-3">
                    {mechanic.image ? (
                      <Image 
                        source={{ uri: mechanic.image }}
                        className="w-full h-full rounded-2xl"
                        resizeMode="cover"
                      />
                    ) : (
                      <FontAwesomeIcon icon={faWrench} size={24} color="white" />
                    )}
                  </View>
                  
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-base mb-1">
                      {mechanic.mechanicname}
                    </Text>
                    <View className="flex-row items-center mb-2">
                      <FontAwesomeIcon icon={faStar} size={12} color="#fbbf24" />
                      <Text className="text-gray-600 text-sm ml-1">{mechanic.rating || '4.5'}</Text>
                      <View className="bg-green-100 px-2 py-0.5 rounded-full ml-2">
                        <Text className="text-green-700 text-xs font-semibold">Available</Text>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-xs" numberOfLines={1}>
                      {mechanic.specialization || 'General Repair'}
                    </Text>
                  </View>

                  <TouchableOpacity 
                    className="bg-blue-500 px-4 py-2 rounded-xl"
                    onPress={() => handleMechanicSelect(mechanic)}
                  >
                    <Text className="text-white font-semibold text-xs">View</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))}

            <View className="h-20" />
          </ScrollView>
        </Animated.View>
      )}

      {/* My Location Button */}
      <TouchableOpacity 
        className="absolute right-5 bg-white w-14 h-14 rounded-full items-center justify-center shadow-xl"
        style={{ bottom: BOTTOM_SHEET_MIN_HEIGHT + 20 }}
      >
        <FontAwesomeIcon icon={faLocationDot} size={24} color="#3b82f6" />
      </TouchableOpacity>

      {/* Mechanic Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View className="flex-1 bg-black/70 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[85%]">
            {selectedMechanic && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <View className="relative">
                  {selectedMechanic.image ? (
                    <Image 
                      source={{ uri: selectedMechanic.image }} 
                      className="w-full h-64"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="w-full h-64 bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center">
                      <FontAwesomeIcon icon={faWrench} size={80} color="white" />
                    </View>
                  )}
                  
                  <TouchableOpacity 
                    onPress={closeModal}
                    className="absolute top-4 right-4 bg-white/90 w-10 h-10 rounded-full items-center justify-center shadow-lg"
                  >
                    <FontAwesomeIcon icon={faTimes} size={20} color="#1f2937" />
                  </TouchableOpacity>

                  <View className="absolute bottom-4 left-4 bg-white/95 backdrop-blur px-4 py-2 rounded-full">
                    <View className="flex-row items-center">
                      <FontAwesomeIcon icon={faStar} size={14} color="#fbbf24" />
                      <Text className="text-gray-900 font-bold ml-1">
                        {selectedMechanic.rating || '4.5'}
                      </Text>
                    </View>
                  </View>
                </View>

                <View className="p-6">
                  <Text className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedMechanic.mechanicname}
                  </Text>
                  
                  <Text className="text-gray-600 text-base mb-4">
                    {selectedMechanic.specialization || 'Professional Auto Repair'}
                  </Text>

                  <View className="flex-row gap-3 mb-6">
                    <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faMapMarkerAlt} size={20} color="#3b82f6" />
                      <Text className="text-gray-900 font-semibold mt-2">2.3 km</Text>
                      <Text className="text-gray-500 text-xs">Distance</Text>
                    </View>
                    
                    <View className="flex-1 bg-green-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faClock} size={20} color="#10b981" />
                      <Text className="text-gray-900 font-semibold mt-2">Available</Text>
                      <Text className="text-gray-500 text-xs">Now</Text>
                    </View>
                    
                    <View className="flex-1 bg-purple-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faCheckCircle} size={20} color="#8b5cf6" />
                      <Text className="text-gray-900 font-semibold mt-2">Verified</Text>
                      <Text className="text-gray-500 text-xs">Licensed</Text>
                    </View>
                  </View>

                  <View className="bg-gray-50 p-4 rounded-2xl mb-6">
                    <Text className="font-semibold text-gray-900 mb-2">Contact</Text>
                    <Text className="text-gray-600">{selectedMechanic.mechanic_email}</Text>
                    <Text className="text-blue-600 font-semibold mt-1">
                      {selectedMechanic.contact || 'Contact via app'}
                    </Text>
                  </View>

                  <View className="flex-row gap-3 mb-6">
                    <TouchableOpacity 
                      className="flex-1 bg-blue-500 py-4 rounded-2xl shadow-lg"
                      onPress={handleBooking}
                    >
                      <Text className="text-white font-bold text-center text-base">Book Now</Text>
                    </TouchableOpacity>
                    
                    {selectedMechanic.contact && (
                      <TouchableOpacity 
                        className="bg-gray-100 px-6 py-4 rounded-2xl"
                        onPress={() => {
                          const { Linking } = require('react-native');
                          Linking.openURL(`tel:${selectedMechanic.contact}`);
                        }}
                      >
                        <FontAwesomeIcon icon={faPhone} size={20} color="#3b82f6" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

      {/* Results Counter */}
      {!loading && filteredMechanics.length > 0 && (
        <View className="absolute top-32 left-5 bg-blue-500 px-4 py-2 rounded-full shadow-lg">
          <Text className="text-white font-semibold">
            {filteredMechanics.length} nearby
          </Text>
        </View>
      )}
    </View>
  );
};

export default MapPage;