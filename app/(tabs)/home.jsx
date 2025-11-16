import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Modal,
  Alert,
} from "react-native";
import { Link, router } from "expo-router";
import { getMechanics, logout } from "../../lib/firebase";
import { images } from "../../constants";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import { 
  faSignOutAlt, 
  faUser, 
  faSearch,
  faStar,
  faMapMarkerAlt,
  faPhone,
  faClock,
  faTimes,
  faCheckCircle,
  faWrench
} from "@fortawesome/free-solid-svg-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from 'expo-status-bar';
import { useGlobalContext } from '../../context/GlobalProvider';

const HomeScreen = () => {
  const { user } = useGlobalContext();
  const [loading, setLoading] = useState(true);
  const [mechanics, setMechanics] = useState([]);
  const [originalMechanics, setOriginalMechanics] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    try {
      setLoading(true);
      console.log('Fetching mechanics for home screen...');
      const data = await getMechanics();
      console.log('Fetched mechanics:', data.length);
      setMechanics(data);
      setOriginalMechanics(data);
    } catch (error) {
      console.log("Fetch error:", error);
      Alert.alert('Error', 'Failed to load mechanics');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    if (!text.trim()) {
      setMechanics(originalMechanics);
      return;
    }
    
    const results = originalMechanics.filter((m) =>
      m.mechanicname?.toLowerCase().includes(text.toLowerCase()) ||
      m.specialization?.toLowerCase().includes(text.toLowerCase())
    );
    setMechanics(results);
  };

  const filterByCategory = (category) => {
    setActiveCategory(category);
    
    if (category === "All") {
      setMechanics(originalMechanics);
      return;
    }
    
    const results = originalMechanics.filter((m) =>
      m.specialization?.toLowerCase().includes(category.toLowerCase())
    );
    setMechanics(results);
  };

  const handleMechanicPress = (mechanic) => {
    setSelectedMechanic(mechanic);
    setModalVisible(true);
  };

  const handleBooking = () => {
    if (!selectedMechanic) return;
    
    // Navigate to booking screen with mechanic data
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

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return "Good Morning";
    if (hours < 17) return "Good Afternoon";
    return "Good Evening";
  };

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-white">
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text className="mt-4 text-gray-600 text-base">Loading mechanics...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* GRADIENT HEADER */}
        <View style={{ backgroundColor: '#1e293b' }} className="pb-8 pt-4 px-5">
          {/* Top Bar */}
          <View className="flex-row items-center justify-between mb-6">
            <Link href="/profile" className="p-1">
              <View className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur justify-center items-center overflow-hidden border-2 border-white/30">
                {user?.avatar ? (
                  <Image 
                    source={{ uri: user.avatar }} 
                    className="w-full h-full"
                    resizeMode="cover"
                  />
                ) : (
                  <FontAwesomeIcon icon={faUser} size={26} color="#FFF" />
                )}
              </View>
            </Link>

            <TouchableOpacity
              onPress={async () => {
                try {
                  await logout();
                  router.replace("/sign-in");
                } catch (error) {
                  Alert.alert('Error', 'Failed to logout');
                }
              }}
              className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur justify-center items-center border border-white/30"
            >
              <FontAwesomeIcon icon={faSignOutAlt} size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Greeting */}
          <View className="mb-6">
            <Text className="text-white/80 text-base font-medium">
              {getGreeting()} 👋
            </Text>
            <Text className="text-white text-3xl font-bold mt-1">
              {user?.username || "Welcome Back"}
            </Text>
          </View>

          {/* Search Bar */}
          <View className="flex-row items-center bg-white rounded-2xl px-4 py-4 shadow-lg">
            <FontAwesomeIcon icon={faSearch} size={20} color="#64748b" />
            <TextInput
              placeholder="Search for mechanics or services..."
              placeholderTextColor="#94a3b8"
              className="ml-3 flex-1 text-base text-gray-900"
              onChangeText={handleSearch}
            />
          </View>

          {/* Quick Stats */}
          <View className="flex-row mt-6 gap-3">
            <View className="flex-1 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
              <Text className="text-white/70 text-xs font-medium">Available</Text>
              <Text className="text-white text-2xl font-bold mt-1">{mechanics.length}</Text>
            </View>
            <View className="flex-1 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
              <Text className="text-white/70 text-xs font-medium">Verified</Text>
              <Text className="text-white text-2xl font-bold mt-1">{Math.floor(mechanics.length * 0.8)}</Text>
            </View>
            <View className="flex-1 bg-white/10 backdrop-blur rounded-2xl p-4 border border-white/20">
              <Text className="text-white/70 text-xs font-medium">24/7</Text>
              <Text className="text-white text-2xl font-bold mt-1">{Math.floor(mechanics.length * 0.3)}</Text>
            </View>
          </View>
        </View>

        {/* Service Categories */}
        <View className="px-5 mt-6">
          <Text className="text-xl font-bold text-gray-900 mb-4">Services</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 px-5">
            {[
              { name: "All", icon: "🔧" },
              { name: "Engine", icon: "⚙️" },
              { name: "Brake", icon: "🛑" },
              { name: "Tire", icon: "🛞" },
              { name: "Electric", icon: "⚡" },
              { name: "Body", icon: "🎨" },
            ].map((cat, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => filterByCategory(cat.name)}
                className={`mr-3 px-5 py-3 rounded-2xl ${
                  activeCategory === cat.name
                    ? "bg-slate-900"
                    : "bg-white border border-gray-200"
                }`}
              >
                <View className="flex-row items-center">
                  <Text className="text-lg mr-2">{cat.icon}</Text>
                  <Text
                    className={`font-semibold ${
                      activeCategory === cat.name ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {cat.name}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Special Offer Banner */}
        <View className="px-5 mt-8">
          <View style={{ backgroundColor: '#f97316' }} className="rounded-3xl p-6 shadow-xl overflow-hidden">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <Text className="text-white text-sm font-semibold mb-1">SPECIAL OFFER</Text>
                <Text className="text-white text-2xl font-bold mb-2 leading-tight">
                  First Service{"\n"}20% OFF
                </Text>
                <TouchableOpacity className="bg-white rounded-full px-5 py-2 self-start mt-2">
                  <Text className="text-orange-500 font-bold text-sm">Claim Now</Text>
                </TouchableOpacity>
              </View>
              <Text className="text-8xl opacity-20">🚗</Text>
            </View>
          </View>
        </View>

        {/* Popular Car Brands */}
        <View className="mt-8 px-5">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-gray-900">Popular Brands</Text>
            <TouchableOpacity>
              <Text className="text-slate-900 font-semibold">See All</Text>
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-5 px-5">
            {[
              { name: "VW", image: images.Volkswagen },
              { name: "BMW", image: images.bmw },
              { name: "Benz", image: images.Benz },
              { name: "Toyota", image: images.toyota },
              { name: "Honda", image: images.honda },
              { name: "Hyundai", image: images.cars },
              { name: "Nissan", image: images.nissan },
              { name: "Kia", image: images.Kia },
            ].map((car, index) => (
              <TouchableOpacity
                key={index}
                className="mr-4 bg-white p-5 rounded-3xl items-center w-28 shadow-sm border border-gray-100"
              >
                <View className="w-16 h-16 bg-gray-50 rounded-2xl items-center justify-center mb-3">
                  <Image
                    source={car.image}
                    className="w-12 h-12"
                    resizeMode="contain"
                  />
                </View>
                <Text className="text-center text-sm font-semibold text-gray-800">
                  {car.name}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Top Mechanics - REAL DATA */}
        <View className="mt-8 px-5 mb-24">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-gray-900">
              {activeCategory === "All" ? "All Mechanics" : `${activeCategory} Mechanics`}
            </Text>
            <TouchableOpacity onPress={() => router.push('/map')}>
              <Text className="text-slate-900 font-semibold">View on Map</Text>
            </TouchableOpacity>
          </View>

          {mechanics.length > 0 ? (
            mechanics.map((m, index) => (
              <TouchableOpacity
                key={m.$id || index}
                className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-100"
                onPress={() => handleMechanicPress(m)}
              >
                <View className="flex-row">
                  {/* Mechanic Image */}
                  <View className="mr-4">
                    {m.image ? (
                      <Image
                        source={{ uri: m.image }}
                        className="w-20 h-20 rounded-2xl"
                        resizeMode="cover"
                      />
                    ) : (
                      <View className="w-20 h-20 rounded-2xl bg-blue-500 items-center justify-center">
                        <FontAwesomeIcon icon={faWrench} size={30} color="white" />
                      </View>
                    )}
                    <View className="absolute -top-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white" />
                  </View>

                  {/* Info */}
                  <View className="flex-1">
                    <View className="flex-row items-center justify-between mb-2">
                      <Text className="text-lg font-bold text-gray-900 flex-1" numberOfLines={1}>
                        {m.mechanicname}
                      </Text>
                      <View className="bg-amber-50 px-3 py-1 rounded-full flex-row items-center">
                        <FontAwesomeIcon icon={faStar} size={12} color="#F59E0B" />
                        <Text className="text-amber-600 font-bold text-sm ml-1">
                          {m.rating || '4.8'}
                        </Text>
                      </View>
                    </View>

                    <Text className="text-gray-500 text-sm mb-3" numberOfLines={1}>
                      {m.specialization || "General Repair & Maintenance"}
                    </Text>

                    <View className="flex-row items-center gap-4">
                      <View className="flex-row items-center">
                        <FontAwesomeIcon icon={faMapMarkerAlt} size={12} color="#64748b" />
                        <Text className="text-gray-600 text-xs ml-1 font-medium">2.5 km</Text>
                      </View>
                      <View className="flex-row items-center">
                        <FontAwesomeIcon icon={faClock} size={12} color="#64748b" />
                        <Text className="text-gray-600 text-xs ml-1 font-medium">Available</Text>
                      </View>
                      <TouchableOpacity 
                        className="ml-auto bg-slate-900 px-4 py-2 rounded-xl"
                        onPress={() => handleMechanicPress(m)}
                      >
                        <Text className="text-white font-semibold text-xs">Book</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          ) : (
            <View className="items-center py-20">
              <View className="bg-gray-100 w-24 h-24 rounded-full items-center justify-center mb-4">
                <FontAwesomeIcon icon={faWrench} size={40} color="#9ca3af" />
              </View>
              <Text className="text-xl font-bold text-gray-900 mb-2">No Mechanics Found</Text>
              <Text className="text-center text-gray-500 px-8 mb-4">
                {activeCategory === "All" 
                  ? "No mechanics are registered yet. Be the first to register!"
                  : `No mechanics found for "${activeCategory}". Try another category.`}
              </Text>
              <TouchableOpacity 
                className="bg-blue-500 px-6 py-3 rounded-xl"
                onPress={() => router.push('/registration')}
              >
                <Text className="text-white font-semibold">Register as Mechanic</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Mechanic Detail Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 bg-black/70 justify-end">
          <View className="bg-white rounded-t-3xl max-h-[85%]">
            {selectedMechanic && (
              <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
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
                    onPress={() => setModalVisible(false)}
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

                {/* Details */}
                <View className="p-6">
                  <Text className="text-3xl font-bold text-gray-900 mb-2">
                    {selectedMechanic.mechanicname}
                  </Text>
                  
                  <Text className="text-gray-600 text-base mb-4">
                    {selectedMechanic.specialization || 'Professional Auto Repair Services'}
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
                      <Text className="text-gray-900 font-semibold mt-2">Available</Text>
                      <Text className="text-gray-500 text-xs">Now</Text>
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
                    <Text className="text-blue-600 font-semibold mt-1">
                      {selectedMechanic.contact || 'Contact via app'}
                    </Text>
                  </View>

                  {/* Action Buttons */}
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

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => router.push("/map")}
        style={{ 
          backgroundColor: '#f97316',
          shadowColor: "#f97316",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 8,
        }}
        className="absolute bottom-8 right-6 w-16 h-16 rounded-2xl items-center justify-center"
      >
        <FontAwesomeIcon icon={faMapMarkerAlt} size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default HomeScreen;