import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getCurrentUser, updateUserProfile } from '../../lib/firebase';
import * as ImagePicker from 'expo-image-picker';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCamera, faUser, faEnvelope, faIdCard } from '@fortawesome/free-solid-svg-icons';

const ProfileScreen = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const userData = await getCurrentUser();
      if (userData) {
        setUser(userData);
      }
    } catch (error) {
      console.log('Error fetching user:', error);
      Alert.alert('Error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await updateProfileImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const updateProfileImage = async (imageUri) => {
    setUploading(true);
    try {
      await updateUserProfile(user.uid, { avatarUri: imageUri });
      
      // Refresh user data
      await fetchUser();
      Alert.alert('Success', 'Profile picture updated successfully!');
    } catch (error) {
      console.error('Error updating profile image:', error);
      Alert.alert('Error', 'Failed to update profile picture');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-black">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#FFA001" />
          <Text className="text-white mt-4">Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="bg-black h-full">
      <ScrollView>
        <View className="w-full justify-center min-h-[85vh] px-4 my-6">
          {/* Profile Image Section */}
          <View className="flex items-center mb-8">
            <TouchableOpacity 
              onPress={pickImage}
              disabled={uploading}
              className="relative"
            >
              <View className="w-32 h-32 rounded-full bg-gray-800 justify-center items-center overflow-hidden border-4 border-secondary">
                {user?.avatar ? (
                  <Image 
                    source={{ uri: user.avatar }} 
                    className="w-full h-full"
                  />
                ) : (
                  <FontAwesomeIcon icon={faUser} size={50} color="#9CA3AF" />
                )}
              </View>
              
              {/* Camera Icon Overlay */}
              <View className="absolute bottom-0 right-0 bg-secondary rounded-full p-3 border-2 border-black">
                <FontAwesomeIcon icon={faCamera} size={18} color="#161622" />
              </View>

              {/* Loading Overlay */}
              {uploading && (
                <View className="absolute inset-0 bg-black bg-opacity-50 rounded-full justify-center items-center">
                  <ActivityIndicator size="large" color="#FFA001" />
                </View>
              )}
            </TouchableOpacity>
            
            <Text className="text-white text-xl font-bold mt-4">
              {user?.username || 'Guest'}
            </Text>
            <Text className="text-gray-400 text-sm">
              {uploading ? 'Updating...' : 'Tap photo to change'}
            </Text>
          </View>

          <Text className="text-white text-3xl font-bold text-center mb-6">
            Profile Information
          </Text>

          {user ? (
            <View className="space-y-4">
              {/* Username Card */}
              <View className="bg-gray-800 p-5 rounded-lg flex-row items-center">
                <View className="bg-secondary rounded-full p-3 mr-4">
                  <FontAwesomeIcon icon={faUser} size={20} color="#161622" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">Username</Text>
                  <Text className="text-white text-lg font-semibold mt-1">
                    {user.username}
                  </Text>
                </View>
              </View>

              {/* Email Card */}
              <View className="bg-gray-800 p-5 rounded-lg flex-row items-center">
                <View className="bg-secondary rounded-full p-3 mr-4">
                  <FontAwesomeIcon icon={faEnvelope} size={20} color="#161622" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">Email</Text>
                  <Text className="text-white text-lg font-semibold mt-1">
                    {user.email}
                  </Text>
                </View>
              </View>

              {/* Account ID Card */}
              <View className="bg-gray-800 p-5 rounded-lg flex-row items-center">
                <View className="bg-secondary rounded-full p-3 mr-4">
                  <FontAwesomeIcon icon={faIdCard} size={20} color="#161622" />
                </View>
                <View className="flex-1">
                  <Text className="text-gray-400 text-sm">Account ID</Text>
                  <Text className="text-white text-sm font-semibold mt-1 font-mono">
                    {user.uid}
                  </Text>
                </View>
              </View>

              {/* Member Since */}
              {user.createdAt && (
                <View className="bg-gray-800 p-5 rounded-lg">
                  <Text className="text-gray-400 text-sm">Member Since</Text>
                  <Text className="text-white text-lg font-semibold mt-1">
                    {new Date(user.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <Text className="text-white text-lg text-center mt-4">
              No user data found
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;