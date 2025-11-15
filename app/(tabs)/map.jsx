import React, { useEffect, useState } from 'react';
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
  Animated
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Link, router } from 'expo-router';
import { getMechanics } from '../../lib/appwrite';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faSearch, 
  faFilter, 
  faLocationDot,
  faStar,
  faPhone,
  faMapMarkerAlt,
  faTimes,
  faChevronDown,
  faWrench,
  faClock,
  faCheckCircle
} from '@fortawesome/free-solid-svg-icons';

const MapPage = () => {
  const [mechanics, setMechanics] = useState([]);
  const [filteredMechanics, setFilteredMechanics] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [region, setRegion] = useState({
    latitude: 7.75,
    longitude: -0.5,
    latitudeDelta: 5,
    longitudeDelta: 5,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [filterVisible, setFilterVisible] = useState(false);
  const slideAnim = useState(new Animated.Value(0))[0];

  useEffect(() => {
    const fetchMechanics = async () => {
      setLoading(true);
      try {
        const fetchedMechanics = await getMechanics();
        setMechanics(fetchedMechanics);
        setFilteredMechanics(fetchedMechanics);
      } catch (error) {
        setError('Failed to fetch mechanics. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchMechanics();
  }, []);

  const handleSearch = async () => {
    if (searchQuery) {
      const fetchedMechanics = await getMechanics(searchQuery);
      setFilteredMechanics(fetchedMechanics);
    } else {
      setFilteredMechanics(mechanics);
    }
  };

  const handleMechanicSelect = (mechanic) => {
    setSelectedMechanic(mechanic);
    setModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const closeModal = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setModalVisible(false);
      setSelectedMechanic(null);
    });
  };

  const customMapStyle = [
    {
      featureType: "poi",
      elementType: "labels",
      stylers: [{ visibility: "off" }]
    }
  ];

  return (
    <View className="flex-1 bg-gray-900">
      {/* Map Container */}
      <MapView
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        region={region}
        showsUserLocation={true}
        showsMyLocationButton={false}
        customMapStyle={customMapStyle}
      >
        {filteredMechanics.map((mechanic) => (
          <Marker
            key={mechanic.$id}
            coordinate={{ 
              latitude: mechanic.latitude, 
              longitude: mechanic.longitude 
            }}
            onPress={() => handleMechanicSelect(mechanic)}
          >
            <View className="items-center">
              <View className="bg-blue-500 px-3 py-2 rounded-full shadow-lg">
                <FontAwesomeIcon icon={faWrench} size={16} color="white" />
              </View>
              <View className="w-2 h-2 bg-blue-500 rounded-full mt-1" />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Floating Search Bar */}
      <View className="absolute top-14 left-5 right-5">
        <View className="bg-white rounded-2xl shadow-2xl flex-row items-center px-4 py-4">
          <FontAwesomeIcon icon={faSearch} size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-base text-gray-900"
            placeholder="Search mechanics, services..."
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

        {/* Filter Dropdown */}
        {filterVisible && (
          <View className="bg-white mt-2 rounded-2xl shadow-xl p-4">
            <Text className="font-bold text-gray-900 mb-3">Filter By</Text>
            {['All Services', 'Engine Repair', 'Brake Service', 'Tire Change', 'Oil Change'].map((filter, idx) => (
              <TouchableOpacity 
                key={idx}
                className="py-3 border-b border-gray-100"
              >
                <Text className="text-gray-700">{filter}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {/* Loading Indicator */}
      {loading && (
        <View className="absolute inset-0 bg-black/50 items-center justify-center">
          <View className="bg-white p-6 rounded-3xl">
            <ActivityIndicator size="large" color="#3b82f6" />
            <Text className="mt-3 text-gray-700 font-semibold">Finding mechanics...</Text>
          </View>
        </View>
      )}

      {/* Error Message */}
      {error && (
        <View className="absolute top-32 left-5 right-5 bg-red-500 p-4 rounded-2xl shadow-lg">
          <Text className="text-white font-semibold text-center">{error}</Text>
        </View>
      )}

      {/* Bottom Sheet - Mechanics List */}
      <View className="absolute bottom-0 left-0 right-0">
        <View className="bg-white rounded-t-3xl shadow-2xl">
          <View className="items-center pt-3 pb-2">
            <View className="w-12 h-1.5 bg-gray-300 rounded-full" />
          </View>
          
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            className="px-5 pb-6"
          >
            {filteredMechanics.slice(0, 5).map((mechanic, idx) => (
              <TouchableOpacity
                key={idx}
                onPress={() => handleMechanicSelect(mechanic)}
                className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 mr-4 w-72 shadow-sm border border-blue-100"
              >
                <View className="flex-row items-start">
                  <View className="w-16 h-16 bg-blue-500 rounded-2xl items-center justify-center mr-3">
                    <FontAwesomeIcon icon={faWrench} size={24} color="white" />
                  </View>
                  
                  <View className="flex-1">
                    <Text className="font-bold text-gray-900 text-base mb-1">
                      {mechanic.mechanicname}
                    </Text>
                    <View className="flex-row items-center mb-2">
                      <FontAwesomeIcon icon={faStar} size={12} color="#fbbf24" />
                      <Text className="text-gray-600 text-sm ml-1">{mechanic.rating || '4.5'}</Text>
                      <View className="bg-green-100 px-2 py-0.5 rounded-full ml-2">
                        <Text className="text-green-700 text-xs font-semibold">Open</Text>
                      </View>
                    </View>
                    <Text className="text-gray-500 text-xs" numberOfLines={1}>
                      {mechanic.serviceType || 'General Repair'}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>

      {/* My Location Button */}
      <TouchableOpacity className="absolute bottom-44 right-5 bg-white w-14 h-14 rounded-full items-center justify-center shadow-xl">
        <FontAwesomeIcon icon={faLocationDot} size={24} color="#3b82f6" />
      </TouchableOpacity>

      {/* Mechanic Detail Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={closeModal}
      >
        <View className="flex-1 bg-black/70">
          <TouchableOpacity 
            className="flex-1" 
            activeOpacity={1} 
            onPress={closeModal}
          />
          
          <Animated.View 
            style={{
              transform: [{
                translateY: slideAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [600, 0]
                })
              }]
            }}
            className="bg-white rounded-t-3xl"
          >
            {selectedMechanic && (
              <View>
                {/* Header Image */}
                <View className="relative">
                  {selectedMechanic.image ? (
                    <Image 
                      source={{ uri: selectedMechanic.image }} 
                      className="w-full h-64 rounded-t-3xl"
                      resizeMode="cover"
                    />
                  ) : (
                    <View className="w-full h-64 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-t-3xl items-center justify-center">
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
                      <Text className="text-gray-900 font-bold ml-1">{selectedMechanic.rating || '4.5'}</Text>
                      <Text className="text-gray-600 text-sm ml-1">(120 reviews)</Text>
                    </View>
                  </View>
                </View>

                {/* Details */}
                <View className="p-6">
                  <Text className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedMechanic.mechanicname}
                  </Text>
                  
                  <Text className="text-gray-600 text-base mb-4">
                    {selectedMechanic.serviceType || 'Professional Auto Repair Services'}
                  </Text>

                  {/* Info Cards */}
                  <View className="flex-row gap-3 mb-6">
                    <View className="flex-1 bg-blue-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faMapMarkerAlt} size={20} color="#3b82f6" />
                      <Text className="text-gray-900 font-semibold mt-2">2.3 km</Text>
                      <Text className="text-gray-500 text-xs">Distance</Text>
                    </View>
                    
                    <View className="flex-1 bg-green-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faClock} size={20} color="#10b981" />
                      <Text className="text-gray-900 font-semibold mt-2">Open</Text>
                      <Text className="text-gray-500 text-xs">8AM - 6PM</Text>
                    </View>
                    
                    <View className="flex-1 bg-purple-50 p-4 rounded-2xl">
                      <FontAwesomeIcon icon={faCheckCircle} size={20} color="#8b5cf6" />
                      <Text className="text-gray-900 font-semibold mt-2">Verified</Text>
                      <Text className="text-gray-500 text-xs">Licensed</Text>
                    </View>
                  </View>

                  {/* Contact Info */}
                  <View className="bg-gray-50 p-4 rounded-2xl mb-6">
                    <Text className="font-semibold text-gray-900 mb-2">Contact</Text>
                    <Text className="text-gray-600">{selectedMechanic.mechanic_email}</Text>
                    <Text className="text-blue-600 font-semibold mt-1">+233 XX XXX XXXX</Text>
                  </View>

                  {/* Action Buttons */}
                  <View className="flex-row gap-3">
                    <TouchableOpacity className="flex-1 bg-blue-500 py-4 rounded-2xl shadow-lg">
                      <Text className="text-white font-bold text-center text-base">Book Now</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity className="bg-gray-100 px-6 py-4 rounded-2xl">
                      <FontAwesomeIcon icon={faPhone} size={20} color="#3b82f6" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
          </Animated.View>
        </View>
      </Modal>

      {/* Results Counter */}
      {!loading && filteredMechanics.length > 0 && (
        <View className="absolute top-32 left-5 bg-blue-500 px-4 py-2 rounded-full shadow-lg">
          <Text className="text-white font-semibold">
            {filteredMechanics.length} mechanics nearby
          </Text>
        </View>
      )}
    </View>
  );
};

export default MapPage;