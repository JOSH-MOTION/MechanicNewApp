import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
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
  faClock
} from "@fortawesome/free-solid-svg-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from 'expo-status-bar';
import { useGlobalContext } from '../../context/GlobalProvider';
import { LinearGradient } from 'expo-linear-gradient';

const HomeScreen = () => {
  const { user } = useGlobalContext();
  const [loading, setLoading] = useState(true);
  const [mechanics, setMechanics] = useState([]);
  const [originalMechanics, setOriginalMechanics] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");

  useEffect(() => {
    fetchMechanics();
  }, []);

  const fetchMechanics = async () => {
    try {
      const data = await getMechanics();
      setMechanics(data);
      setOriginalMechanics(data);
    } catch (error) {
      console.log("Fetch error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    const results = originalMechanics.filter((m) =>
      m.mechanicname.toLowerCase().includes(text.toLowerCase())
    );
    setMechanics(results);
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
        <ActivityIndicator size="large" color="#FF6B35" />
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
                  />
                ) : (
                  <FontAwesomeIcon icon={faUser} size={26} color="#FFF" />
                )}
              </View>
            </Link>

            <TouchableOpacity
              onPress={() => router.replace("/sign-in")}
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
              { name: "Brakes", icon: "🛑" },
              { name: "Tires", icon: "🛞" },
              { name: "Electric", icon: "⚡" },
              { name: "Body", icon: "🎨" },
            ].map((cat, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setActiveCategory(cat.name)}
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

        {/* Top Mechanics */}
        <View className="mt-8 px-5 mb-24">
          <View className="flex-row items-center justify-between mb-4">
            <Text className="text-xl font-bold text-gray-900">Top Mechanics</Text>
            <TouchableOpacity>
              <Text className="text-slate-900 font-semibold">View All</Text>
            </TouchableOpacity>
          </View>

          {mechanics.map((m, index) => (
            <TouchableOpacity
              key={index}
              className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-100"
            >
              <View className="flex-row">
                {/* Mechanic Image */}
                <View className="mr-4">
                  <Image
                    source={images.mecha}
                    className="w-20 h-20 rounded-2xl"
                    resizeMode="cover"
                  />
                  <View className="absolute -top-2 -right-2 bg-green-500 w-6 h-6 rounded-full border-2 border-white" />
                </View>

                {/* Info */}
                <View className="flex-1">
                  <View className="flex-row items-center justify-between mb-2">
                    <Text className="text-lg font-bold text-gray-900 flex-1">
                      {m.mechanicname}
                    </Text>
                    <View className="bg-amber-50 px-3 py-1 rounded-full flex-row items-center">
                      <FontAwesomeIcon icon={faStar} size={12} color="#F59E0B" />
                      <Text className="text-amber-600 font-bold text-sm ml-1">4.8</Text>
                    </View>
                  </View>

                  <Text className="text-gray-500 text-sm mb-3">
                    {m.serviceType || "General Repair & Maintenance"}
                  </Text>

                  <View className="flex-row items-center gap-4">
                    <View className="flex-row items-center">
                      <FontAwesomeIcon icon={faMapMarkerAlt} size={12} color="#64748b" />
                      <Text className="text-gray-600 text-xs ml-1 font-medium">2.5 km</Text>
                    </View>
                    <View className="flex-row items-center">
                      <FontAwesomeIcon icon={faClock} size={12} color="#64748b" />
                      <Text className="text-gray-600 text-xs ml-1 font-medium">Open Now</Text>
                    </View>
                    <TouchableOpacity className="ml-auto bg-slate-900 px-4 py-2 rounded-xl">
                      <Text className="text-white font-semibold text-xs">Book</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        onPress={() => router.push("/search")}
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
        <FontAwesomeIcon icon={faSearch} size={24} color="white" />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default HomeScreen;