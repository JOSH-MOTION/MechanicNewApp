import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  ScrollView, 
  Image,
  Alert,
  ActivityIndicator,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { 
  faCamera, 
  faMapMarkerAlt, 
  faEnvelope,
  faPhone,
  faBriefcase,
  faUser,
  faLocationCrosshairs,
  faCheck,
  faTimes,
  faWrench
} from '@fortawesome/free-solid-svg-icons';
import { registerMechanic } from '../../lib/firebase';
import { useGlobalContext } from '../../context/GlobalProvider';

const MechanicRegistration = () => {
  const { user } = useGlobalContext();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [mapVisible, setMapVisible] = useState(false);
  
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: user?.email || '',
    contact: '',
    specialization: '',
    location: {
      latitude: 5.6037,
      longitude: -0.1870,
      address: ''
    },
    image: null
  });

  const [region, setRegion] = useState({
    latitude: 5.6037,
    longitude: -0.1870,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        getCurrentLocation();
      } else {
        Alert.alert('Permission Denied', 'Location permission is required to register as a mechanic');
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
    }
  };

  const getCurrentLocation = async () => {
    setLocationLoading(true);
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      
      const { latitude, longitude } = location.coords;
      
      // Reverse geocode to get address
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      const address = addresses[0] 
        ? `${addresses[0].street || ''}, ${addresses[0].city || ''}, ${addresses[0].region || ''}`
        : 'Current Location';

      setFormData(prev => ({
        ...prev,
        location: { latitude, longitude, address }
      }));

      setRegion({
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to get current location');
      console.error(error);
    } finally {
      setLocationLoading(false);
    }
  };

  const handleMapPress = async (event) => {
    const { latitude, longitude } = event.nativeEvent.coordinate;
    
    try {
      const addresses = await Location.reverseGeocodeAsync({ latitude, longitude });
      const address = addresses[0]
        ? `${addresses[0].street || ''}, ${addresses[0].city || ''}, ${addresses[0].region || ''}`
        : 'Selected Location';

      setFormData(prev => ({
        ...prev,
        location: { latitude, longitude, address }
      }));
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Camera roll permission is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setFormData(prev => ({ ...prev, image: result.assets[0].uri }));
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
      console.error(error);
    }
  };

  const validateStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.name || !formData.email) {
          Alert.alert('Required', 'Please fill in all basic information');
          return false;
        }
        break;
      case 2:
        if (!formData.contact || !formData.specialization) {
          Alert.alert('Required', 'Please fill in contact and specialization');
          return false;
        }
        break;
      case 3:
        if (!formData.location.latitude || !formData.location.longitude) {
          Alert.alert('Required', 'Please set your location');
          return false;
        }
        break;
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleRegister = async () => {
    if (!validateStep()) return;

    setLoading(true);
    try {
      const mechanicId = user?.uid || 'anonymous';
      
      await registerMechanic(
        formData.name,
        formData.email,
        mechanicId,
        formData.location.latitude,
        formData.location.longitude,
        formData.contact,
        formData.specialization,
        formData.image
      );

      Alert.alert(
        'Success!', 
        'Your mechanic profile has been created successfully',
        [{ text: 'OK', onPress: () => resetForm() }]
      );
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to register. Please try again.');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setCurrentStep(1);
    setFormData({
      name: '',
      email: user?.email || '',
      contact: '',
      specialization: '',
      location: {
        latitude: 5.6037,
        longitude: -0.1870,
        address: ''
      },
      image: null
    });
  };

  const specializations = [
    'Engine Repair',
    'Brake Service',
    'Transmission',
    'Electrical',
    'AC/Heating',
    'Tire Service',
    'Oil Change',
    'General Maintenance'
  ];

  const renderStepIndicator = () => (
    <View className="flex-row justify-between mb-8 px-4">
      {[1, 2, 3, 4].map((step) => (
        <View key={step} className="items-center flex-1">
          <View className={`w-12 h-12 rounded-full items-center justify-center ${
            currentStep >= step ? 'bg-blue-500' : 'bg-gray-200'
          }`}>
            {currentStep > step ? (
              <FontAwesomeIcon icon={faCheck} size={20} color="white" />
            ) : (
              <Text className={`font-bold text-lg ${
                currentStep >= step ? 'text-white' : 'text-gray-400'
              }`}>{step}</Text>
            )}
          </View>
          <Text className={`text-xs mt-2 ${
            currentStep >= step ? 'text-blue-500 font-semibold' : 'text-gray-400'
          }`}>
            {step === 1 ? 'Basic' : step === 2 ? 'Details' : step === 3 ? 'Location' : 'Review'}
          </Text>
          {step < 4 && (
            <View className={`absolute top-6 left-1/2 w-full h-0.5 ${
              currentStep > step ? 'bg-blue-500' : 'bg-gray-200'
            }`} style={{ left: '50%' }} />
          )}
        </View>
      ))}
    </View>
  );

  const renderStep1 = () => (
    <View className="px-6">
      <Text className="text-3xl font-bold text-gray-900 mb-2">Basic Information</Text>
      <Text className="text-gray-500 mb-8">Let's start with your business details</Text>

      {/* Profile Image */}
      <View className="items-center mb-8">
        <TouchableOpacity 
          onPress={pickImage}
          className="relative"
        >
          <View className="w-32 h-32 rounded-3xl bg-gradient-to-br from-blue-500 to-indigo-600 items-center justify-center overflow-hidden shadow-xl">
            {formData.image ? (
              <Image source={{ uri: formData.image }} className="w-full h-full" />
            ) : (
              <FontAwesomeIcon icon={faWrench} size={50} color="white" />
            )}
          </View>
          <View className="absolute bottom-0 right-0 bg-white rounded-full p-3 shadow-lg">
            <FontAwesomeIcon icon={faCamera} size={18} color="#3b82f6" />
          </View>
        </TouchableOpacity>
        <Text className="text-gray-500 text-sm mt-3">
          {formData.image ? 'Tap to change photo' : 'Tap to add business photo'}
        </Text>
      </View>

      {/* Business Name */}
      <View className="mb-6">
        <Text className="text-gray-700 font-semibold mb-2">Business Name *</Text>
        <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-200">
          <FontAwesomeIcon icon={faUser} size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-base text-gray-900"
            placeholder="e.g., John's Auto Repair"
            value={formData.name}
            onChangeText={(text) => setFormData({ ...formData, name: text })}
          />
        </View>
      </View>

      {/* Email */}
      <View className="mb-6">
        <Text className="text-gray-700 font-semibold mb-2">Email Address *</Text>
        <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-200">
          <FontAwesomeIcon icon={faEnvelope} size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-base text-gray-900"
            placeholder="business@example.com"
            value={formData.email}
            onChangeText={(text) => setFormData({ ...formData, email: text })}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View className="px-6">
      <Text className="text-3xl font-bold text-gray-900 mb-2">Contact Details</Text>
      <Text className="text-gray-500 mb-8">How can customers reach you?</Text>

      {/* Contact Number */}
      <View className="mb-6">
        <Text className="text-gray-700 font-semibold mb-2">Phone Number *</Text>
        <View className="flex-row items-center bg-gray-50 rounded-2xl px-4 py-4 border border-gray-200">
          <FontAwesomeIcon icon={faPhone} size={20} color="#64748b" />
          <TextInput
            className="flex-1 ml-3 text-base text-gray-900"
            placeholder="+233 XX XXX XXXX"
            value={formData.contact}
            onChangeText={(text) => setFormData({ ...formData, contact: text })}
            keyboardType="phone-pad"
          />
        </View>
      </View>

      {/* Specialization */}
      <View className="mb-6">
        <Text className="text-gray-700 font-semibold mb-2">Specialization *</Text>
        <View className="bg-gray-50 rounded-2xl p-4 border border-gray-200">
          <View className="flex-row flex-wrap">
            {specializations.map((spec, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setFormData({ ...formData, specialization: spec })}
                className={`m-1 px-4 py-2 rounded-full ${
                  formData.specialization === spec
                    ? 'bg-blue-500'
                    : 'bg-white border border-gray-300'
                }`}
              >
                <Text className={`text-sm ${
                  formData.specialization === spec
                    ? 'text-white font-semibold'
                    : 'text-gray-700'
                }`}>
                  {spec}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View className="px-6">
      <Text className="text-3xl font-bold text-gray-900 mb-2">Your Location</Text>
      <Text className="text-gray-500 mb-6">Where is your workshop located?</Text>

      {/* Current Location Button */}
      <TouchableOpacity
        onPress={getCurrentLocation}
        disabled={locationLoading}
        className="bg-blue-500 rounded-2xl p-4 mb-4 flex-row items-center justify-center shadow-lg"
      >
        {locationLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <>
            <FontAwesomeIcon icon={faLocationCrosshairs} size={20} color="white" />
            <Text className="text-white font-bold text-base ml-2">Use Current Location</Text>
          </>
        )}
      </TouchableOpacity>

      {/* Selected Location Display */}
      {formData.location.address && (
        <View className="bg-green-50 rounded-2xl p-4 mb-4 border border-green-200">
          <View className="flex-row items-start">
            <FontAwesomeIcon icon={faMapMarkerAlt} size={20} color="#10b981" />
            <View className="flex-1 ml-3">
              <Text className="text-green-900 font-semibold mb-1">Selected Location</Text>
              <Text className="text-green-700 text-sm">{formData.location.address}</Text>
              <Text className="text-green-600 text-xs mt-1">
                {formData.location.latitude.toFixed(4)}, {formData.location.longitude.toFixed(4)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Map Preview */}
      <TouchableOpacity
        onPress={() => setMapVisible(true)}
        className="bg-gray-100 rounded-2xl overflow-hidden shadow-md"
        style={{ height: 250 }}
      >
        <MapView
          provider={PROVIDER_GOOGLE}
          style={{ flex: 1 }}
          region={region}
          scrollEnabled={false}
          zoomEnabled={false}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          <Marker
            coordinate={{
              latitude: formData.location.latitude,
              longitude: formData.location.longitude
            }}
          >
            <View className="bg-blue-500 p-3 rounded-full shadow-lg">
              <FontAwesomeIcon icon={faWrench} size={20} color="white" />
            </View>
          </Marker>
        </MapView>
        <View className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur px-4 py-3 rounded-xl">
          <Text className="text-gray-900 font-semibold text-center">
            Tap to adjust location on map
          </Text>
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderStep4 = () => (
    <View className="px-6">
      <Text className="text-3xl font-bold text-gray-900 mb-2">Review & Submit</Text>
      <Text className="text-gray-500 mb-8">Please review your information</Text>

      {/* Profile Card */}
      <View className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl p-6 mb-6 shadow-xl">
        <View className="flex-row items-center mb-4">
          <View className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur items-center justify-center overflow-hidden">
            {formData.image ? (
              <Image source={{ uri: formData.image }} className="w-full h-full" />
            ) : (
              <FontAwesomeIcon icon={faWrench} size={30} color="white" />
            )}
          </View>
          <View className="flex-1 ml-4">
            <Text className="text-white text-2xl font-bold">{formData.name}</Text>
            <Text className="text-blue-100 text-sm">{formData.specialization}</Text>
          </View>
        </View>

        <View className="bg-white/10 backdrop-blur rounded-2xl p-4">
          <View className="flex-row items-center mb-3">
            <FontAwesomeIcon icon={faEnvelope} size={16} color="white" />
            <Text className="text-white ml-3">{formData.email}</Text>
          </View>
          <View className="flex-row items-center mb-3">
            <FontAwesomeIcon icon={faPhone} size={16} color="white" />
            <Text className="text-white ml-3">{formData.contact}</Text>
          </View>
          <View className="flex-row items-start">
            <FontAwesomeIcon icon={faMapMarkerAlt} size={16} color="white" />
            <Text className="text-white ml-3 flex-1">{formData.location.address}</Text>
          </View>
        </View>
      </View>

      {/* Info Box */}
      <View className="bg-blue-50 rounded-2xl p-4 mb-6 border border-blue-200">
        <Text className="text-blue-900 font-semibold mb-2">📋 What happens next?</Text>
        <Text className="text-blue-700 text-sm mb-2">• Your profile will be visible to customers</Text>
        <Text className="text-blue-700 text-sm mb-2">• You'll start receiving booking requests</Text>
        <Text className="text-blue-700 text-sm">• You can update your profile anytime</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="pt-6 pb-10">
          {renderStepIndicator()}

          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}
          {currentStep === 4 && renderStep4()}

          {/* Navigation Buttons */}
          <View className="px-6 mt-8 flex-row gap-3">
            {currentStep > 1 && (
              <TouchableOpacity
                onPress={() => setCurrentStep(prev => prev - 1)}
                className="flex-1 bg-gray-100 py-4 rounded-2xl"
              >
                <Text className="text-gray-700 font-bold text-center text-base">Back</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity
              onPress={currentStep === 4 ? handleRegister : handleNext}
              disabled={loading}
              className={`flex-1 bg-blue-500 py-4 rounded-2xl shadow-lg ${
                loading ? 'opacity-50' : ''
              }`}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white font-bold text-center text-base">
                  {currentStep === 4 ? 'Submit Registration' : 'Continue'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Full Map Modal */}
      <Modal
        visible={mapVisible}
        animationType="slide"
        onRequestClose={() => setMapVisible(false)}
      >
        <View className="flex-1">
          <MapView
            provider={PROVIDER_GOOGLE}
            style={{ flex: 1 }}
            region={region}
            onPress={handleMapPress}
            showsUserLocation={true}
          >
            <Marker
              coordinate={{
                latitude: formData.location.latitude,
                longitude: formData.location.longitude
              }}
              draggable
              onDragEnd={(e) => handleMapPress(e)}
            >
              <View className="bg-blue-500 p-4 rounded-full shadow-xl">
                <FontAwesomeIcon icon={faWrench} size={24} color="white" />
              </View>
            </Marker>
          </MapView>

          {/* Map Controls */}
          <View className="absolute top-14 left-5 right-5 bg-white rounded-2xl shadow-xl p-4">
            <Text className="text-gray-900 font-semibold mb-2">Adjust Your Location</Text>
            <Text className="text-gray-600 text-sm">
              Tap on the map or drag the marker to set your exact location
            </Text>
          </View>

          {/* Close Button */}
          <TouchableOpacity
            onPress={() => setMapVisible(false)}
            className="absolute bottom-8 left-5 right-5 bg-blue-500 py-4 rounded-2xl shadow-xl"
          >
            <Text className="text-white font-bold text-center text-base">Confirm Location</Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default MechanicRegistration;