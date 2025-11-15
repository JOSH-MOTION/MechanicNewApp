import { View, Text, ScrollView, Image, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { images } from '../../constants';
import FormField from '../components/FormField';
import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import CustomButton from '../components/CustomButton';
import { Link, router } from 'expo-router';
import { createUser } from '../../lib/firebase';
import * as ImagePicker from 'expo-image-picker';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCamera } from '@fortawesome/free-solid-svg-icons';

const Signup = () => {
  const [form, setForm] = useState({
    username: "",
    email: "",
    password: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [avatarUri, setAvatarUri] = useState(null);

  const pickImage = async () => {
    try {
      // Request permission
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (permissionResult.granted === false) {
        Alert.alert('Permission Required', 'Permission to access camera roll is required!');
        return;
      }

      // Launch image picker
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setAvatarUri(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const submit = async () => {
    if (!form.username || !form.email || !form.password) {
      Alert.alert('Error', 'Please fill in all the fields');
      return;
    }

    setIsSubmitting(true);

    try {
      await createUser(form.email, form.password, form.username, avatarUri);
      Alert.alert('Success', 'Account created successfully!');
      router.replace('/home');
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="bg-primary h-full">
      <ScrollView>
        <View className="w-full justify-center min-h-[85vh] px-4 my-6">
          <Image 
            source={images.settingW} 
            resizeMode='contain'
            className="w-[120px] h-[80px]"
          />
          <Text className="text-xl text-white text-semibold mt-2 font-light">
            Sign up to MechanicWik
          </Text>

          {/* Avatar Upload Section */}
          <View className="items-center my-5">
            <TouchableOpacity 
              onPress={pickImage}
              className="relative"
            >
              <View className="w-32 h-32 rounded-full bg-gray-700 justify-center items-center overflow-hidden">
                {avatarUri ? (
                  <Image 
                    source={{ uri: avatarUri }} 
                    className="w-full h-full"
                  />
                ) : (
                  <FontAwesomeIcon icon={faCamera} size={40} color="#9CA3AF" />
                )}
              </View>
              <View className="absolute bottom-0 right-0 bg-secondary rounded-full p-2">
                <FontAwesomeIcon icon={faCamera} size={16} color="#161622" />
              </View>
            </TouchableOpacity>
            <Text className="text-gray-400 text-sm mt-2">
              {avatarUri ? 'Tap to change photo' : 'Tap to add profile photo'}
            </Text>
          </View>

          <FormField 
            title="Username"
            value={form.username}
            handleChangeText={(e) => setForm({ ...form, username: e })}
            otherStyles="mt-5"
          />
          
          <FormField 
            title="Email"
            value={form.email}
            handleChangeText={(e) => setForm({ ...form, email: e })}
            otherStyles="mt-3"
            keyboardType="email-address"
          />
          
          <FormField 
            title="Password"
            value={form.password}
            handleChangeText={(e) => setForm({ ...form, password: e })}
            otherStyles="mt-3"
          />
          
          <CustomButton 
            title="Sign up"
            handlePress={submit}
            containerStyles="mt-3"
            isLoading={isSubmitting}
          />
          
          <View className="justify-center pt-2 flex-row gap-2">
            <Text className="text-sm text-white font-normal">
              Have an account already?
            </Text>
            <Link href="/sign-in" className='text-sm font-pbold text-secondary'>
              Sign in
            </Link>
          </View>
        </View>
      </ScrollView>
      <StatusBar backgroundColor='#161622' style='light' />
    </SafeAreaView>
  );
};

export default Signup;