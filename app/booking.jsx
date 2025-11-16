import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import {
  faArrowLeft,
  faCalendar,
  faClock,
  faWrench,
  faCheckCircle,
  faChevronRight,
} from '@fortawesome/free-solid-svg-icons';
import { StatusBar } from 'expo-status-bar';
import { useGlobalContext } from '../context/GlobalProvider';
import { db } from '../lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { LinearGradient } from 'expo-linear-gradient';

const BookingScreen = () => {
  const params = useLocalSearchParams();
  const { user } = useGlobalContext();
  
  const [loading, setLoading] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedService, setSelectedService] = useState('');
  const [notes, setNotes] = useState('');

  const services = [
    { id: 1, name: 'Oil Change', icon: '🛢️', duration: '30 min' },
    { id: 2, name: 'Brake Service', icon: '🛑', duration: '45 min' },
    { id: 3, name: 'Engine Repair', icon: '⚙️', duration: '2 hours' },
    { id: 4, name: 'Tire Service', icon: '🛞', duration: '40 min' },
    { id: 5, name: 'AC Service', icon: '❄️', duration: '1 hour' },
    { id: 6, name: 'Battery Replace', icon: '🔋', duration: '20 min' },
    { id: 7, name: 'Inspection', icon: '🔍', duration: '30 min' },
    { id: 8, name: 'Other', icon: '🔧', duration: 'Varies' },
  ];

  const timeSlots = [
    '08:00 AM', '09:00 AM', '10:00 AM', '11:00 AM',
    '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM',
    '04:00 PM', '05:00 PM',
  ];

  // Generate next 30 days
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.getDate(),
        month: date.toLocaleString('default', { month: 'short' }),
        day: date.toLocaleString('default', { weekday: 'short' }),
        fullDate: date.toLocaleDateString('en-GB'),
        dateObj: date,
      });
    }
    return dates;
  };

  const availableDates = generateDates();

  const handleBooking = async () => {
    if (!selectedDate) {
      Alert.alert('Missing Info', 'Please select a date');
      return;
    }
    if (!selectedTime) {
      Alert.alert('Missing Info', 'Please select a time');
      return;
    }
    if (!selectedService) {
      Alert.alert('Missing Info', 'Please select a service');
      return;
    }

    setLoading(true);

    try {
      const bookingData = {
        userId: user.uid,
        userName: user.username,
        userEmail: user.email,
        mechanicId: params.mechanicId,
        mechanicName: params.mechanicName,
        mechanicEmail: params.mechanicEmail,
        service: selectedService,
        date: selectedDate.fullDate,
        time: selectedTime,
        notes: notes,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      console.log('Creating booking:', bookingData);
      const docRef = await addDoc(collection(db, 'bookings'), bookingData);
      console.log('Booking created with ID:', docRef.id);

      Alert.alert(
        'Booking Confirmed! 🎉',
        `Your appointment is scheduled for ${selectedDate.fullDate} at ${selectedTime}`,
        [
          {
            text: 'View My Bookings',
            onPress: () => router.push('/history'),
          },
          {
            text: 'Done',
            onPress: () => router.push('/home'),
            style: 'cancel',
          },
        ]
      );

      setSelectedDate(null);
      setSelectedTime('');
      setSelectedService('');
      setNotes('');
      setCurrentStep(1);
    } catch (error) {
      console.error('Booking error:', error);
      Alert.alert('Error', 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const canProceedToNextStep = () => {
    if (currentStep === 1) return selectedService;
    if (currentStep === 2) return selectedDate && selectedTime;
    if (currentStep === 3) return true;
    return true;
  };

  const renderStepIndicator = () => (
    <View className="flex-row items-center justify-center px-5 mb-6">
      {[1, 2, 3].map((step) => (
        <React.Fragment key={step}>
          <View
            className={`w-10 h-10 rounded-full items-center justify-center ${
              currentStep >= step ? 'bg-blue-500' : 'bg-gray-200'
            }`}
          >
            {currentStep > step ? (
              <FontAwesomeIcon icon={faCheckCircle} size={18} color="white" />
            ) : (
              <Text
                className={`font-bold ${
                  currentStep >= step ? 'text-white' : 'text-gray-400'
                }`}
              >
                {step}
              </Text>
            )}
          </View>
          {step < 3 && (
            <View
              className={`h-0.5 w-16 mx-2 ${
                currentStep > step ? 'bg-blue-500' : 'bg-gray-200'
              }`}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const renderServiceSelection = () => (
    <View className="px-5">
      <Text className="text-2xl font-bold text-gray-900 mb-2">
        What service do you need?
      </Text>
      <Text className="text-gray-500 mb-6">
        Select the type of service you want to book
      </Text>

      <View className="flex-row flex-wrap justify-between">
        {services.map((service) => (
          <TouchableOpacity
            key={service.id}
            onPress={() => setSelectedService(service.name)}
            className={`w-[48%] mb-4 rounded-3xl p-4 border-2 ${
              selectedService === service.name
                ? 'bg-blue-500 border-blue-500'
                : 'bg-white border-gray-200'
            }`}
            style={{
              shadowColor: selectedService === service.name ? '#3b82f6' : '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: selectedService === service.name ? 0.3 : 0.1,
              shadowRadius: 4,
              elevation: 3,
            }}
          >
            <Text className="text-4xl mb-2">{service.icon}</Text>
            <Text
              className={`font-bold text-base mb-1 ${
                selectedService === service.name ? 'text-white' : 'text-gray-900'
              }`}
            >
              {service.name}
            </Text>
            <Text
              className={`text-xs ${
                selectedService === service.name ? 'text-blue-100' : 'text-gray-500'
              }`}
            >
              {service.duration}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderDateSelection = () => (
    <View className="px-5">
      <Text className="text-2xl font-bold text-gray-900 mb-2">
        When would you like to come?
      </Text>
      <Text className="text-gray-500 mb-6">
        Select a date that works best for you
      </Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mx-5 px-5 mb-4"
      >
        {availableDates.map((dateItem, index) => {
          const isSelected =
            selectedDate?.fullDate === dateItem.fullDate;
          const isToday = index === 0;

          return (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedDate(dateItem)}
              className={`mr-3 rounded-3xl p-4 min-w-[80px] items-center border-2 ${
                isSelected
                  ? 'bg-blue-500 border-blue-500'
                  : 'bg-white border-gray-200'
              }`}
              style={{
                shadowColor: isSelected ? '#3b82f6' : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isSelected ? 0.3 : 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <Text
                className={`text-xs font-semibold mb-1 ${
                  isSelected ? 'text-blue-100' : 'text-gray-500'
                }`}
              >
                {dateItem.day}
              </Text>
              <Text
                className={`text-3xl font-bold mb-1 ${
                  isSelected ? 'text-white' : 'text-gray-900'
                }`}
              >
                {dateItem.date}
              </Text>
              <Text
                className={`text-xs ${
                  isSelected ? 'text-blue-100' : 'text-gray-500'
                }`}
              >
                {dateItem.month}
              </Text>
              {isToday && (
                <View className="mt-1 bg-orange-500 px-2 py-0.5 rounded-full">
                  <Text className="text-white text-xs font-bold">Today</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {selectedDate && (
        <View className="bg-blue-50 rounded-2xl p-4 border border-blue-200">
          <View className="flex-row items-center">
            <FontAwesomeIcon icon={faCalendar} size={20} color="#3b82f6" />
            <Text className="ml-3 text-blue-900 font-semibold">
              Selected: {selectedDate.day}, {selectedDate.month} {selectedDate.date}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  

  const renderTimeSelection = () => (
    <View className="px-5">
      <Text className="text-2xl font-bold text-gray-900 mb-2">
        What time works for you?
      </Text>
      <Text className="text-gray-500 mb-6">
        Choose your preferred time slot
      </Text>

      <View className="flex-row flex-wrap justify-between">
        {timeSlots.map((time, index) => {
          const isSelected = selectedTime === time;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => setSelectedTime(time)}
              className={`w-[48%] mb-3 rounded-2xl p-4 border-2 ${
                isSelected
                  ? 'bg-blue-500 border-blue-500'
                  : 'bg-white border-gray-200'
              }`}
              style={{
                shadowColor: isSelected ? '#3b82f6' : '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: isSelected ? 0.3 : 0.1,
                shadowRadius: 4,
                elevation: 3,
              }}
            >
              <View className="flex-row items-center justify-center">
                <FontAwesomeIcon
                  icon={faClock}
                  size={16}
                  color={isSelected ? 'white' : '#64748b'}
                />
                <Text
                  className={`ml-2 font-bold ${
                    isSelected ? 'text-white' : 'text-gray-900'
                  }`}
                >
                  {time}
                </Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {selectedTime && (
        <View className="bg-blue-50 rounded-2xl p-4 mt-4 border border-blue-200">
          <View className="flex-row items-center">
            <FontAwesomeIcon icon={faClock} size={20} color="#3b82f6" />
            <Text className="ml-3 text-blue-900 font-semibold">
              Selected: {selectedTime}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  const renderReview = () => (
    <View className="px-5">
      <Text className="text-2xl font-bold text-gray-900 mb-2">
        Review Your Booking
      </Text>
      <Text className="text-gray-500 mb-6">
        Confirm your appointment details
      </Text>

      {/* Mechanic Card */}
      <View className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-3xl p-5 mb-4">
        <View className="flex-row items-center mb-3">
          <View className="bg-white/20 w-12 h-12 rounded-2xl items-center justify-center mr-3">
            <FontAwesomeIcon icon={faWrench} size={24} color="white" />
          </View>
          <View className="flex-1">
            <Text className="text-white font-bold text-lg">
              {params.mechanicName}
            </Text>
            <Text className="text-blue-100 text-sm">
              {params.specialization}
            </Text>
          </View>
        </View>
      </View>

      {/* Booking Summary */}
      <View className="bg-white rounded-3xl p-5 mb-4 border border-gray-200">
        <Text className="text-lg font-bold text-gray-900 mb-4">
          Booking Details
        </Text>

        <View className="mb-3 flex-row items-center">
          <View className="bg-blue-50 w-10 h-10 rounded-xl items-center justify-center">
            <Text className="text-2xl">🔧</Text>
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-gray-500 text-xs">Service</Text>
            <Text className="text-gray-900 font-semibold">{selectedService}</Text>
          </View>
        </View>

        <View className="mb-3 flex-row items-center">
          <View className="bg-green-50 w-10 h-10 rounded-xl items-center justify-center">
            <FontAwesomeIcon icon={faCalendar} size={18} color="#10b981" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-gray-500 text-xs">Date</Text>
            <Text className="text-gray-900 font-semibold">
              {selectedDate?.day}, {selectedDate?.month} {selectedDate?.date}
            </Text>
          </View>
        </View>

        <View className="flex-row items-center">
          <View className="bg-purple-50 w-10 h-10 rounded-xl items-center justify-center">
            <FontAwesomeIcon icon={faClock} size={18} color="#8b5cf6" />
          </View>
          <View className="ml-3 flex-1">
            <Text className="text-gray-500 text-xs">Time</Text>
            <Text className="text-gray-900 font-semibold">{selectedTime}</Text>
          </View>
        </View>
      </View>

      {/* Additional Notes */}
      <View className="mb-4">
        <Text className="text-gray-900 font-bold text-base mb-3">
          Additional Notes (Optional)
        </Text>
        <View className="bg-gray-50 rounded-2xl px-4 py-4 border border-gray-200">
          <TextInput
            className="text-base text-gray-900 min-h-[80px]"
            placeholder="Any special requirements or details..."
            placeholderTextColor="#94a3b8"
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            value={notes}
            onChangeText={setNotes}
          />
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <StatusBar style="dark" />

      {/* Header */}
      <View className="bg-white px-5 py-4 flex-row items-center justify-between border-b border-gray-200">
        <TouchableOpacity
          onPress={() => {
            if (currentStep > 1) {
              setCurrentStep(currentStep - 1);
            } else {
              router.back();
            }
          }}
          className="w-10 h-10 rounded-full bg-gray-100 items-center justify-center"
        >
          <FontAwesomeIcon icon={faArrowLeft} size={20} color="#1f2937" />
        </TouchableOpacity>
        
        <Text className="text-lg font-bold text-gray-900">
          Book Appointment
        </Text>
        
        <View className="w-10" />
      </View>

      {/* Step Indicator */}
      <View className="bg-white py-4">
        {renderStepIndicator()}
        <Text className="text-center text-gray-500 text-sm">
          Step {currentStep} of 3 - {currentStep === 1 ? 'Service' : currentStep === 2 ? 'Date & Time' : 'Review'}
        </Text>
      </View>

      {/* Content */}
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        <View className="py-6">
          {currentStep === 1 && renderServiceSelection()}
          {currentStep === 2 && renderDateSelection()}
          {currentStep === 2 && selectedDate && renderTimeSelection()}
          {currentStep === 3 && renderReview()}
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View className="absolute bottom-6 left-0 right-0 bg-white border-t border-gray-200 px-5 pt-4 pb-2">
        <View className="flex-row gap-3">
          {currentStep > 1 && (
            <TouchableOpacity
              onPress={() => setCurrentStep(currentStep - 1)}
              className="flex-1 bg-gray-100 py-4 rounded-2xl"
            >
              <Text className="text-gray-900 font-bold text-center">
                Back
              </Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => {
              if (currentStep < 3) {
                if (canProceedToNextStep()) {
                  setCurrentStep(currentStep + 1);
                } else {
                  Alert.alert('Please complete this step first');
                }
              } else {
                handleBooking();
              }
            }}
            disabled={loading || !canProceedToNextStep()}
            className={`flex-1 rounded-2xl ${
              !canProceedToNextStep()
                ? 'bg-gray-300'
                : 'bg-blue-500'
            }`}
            style={{
              shadowColor: '#3b82f6',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 6,
            }}
          >
            {loading ? (
              <View className="py-4">
                <ActivityIndicator color="white" />
              </View>
            ) : (
              <View className="py-4 flex-row items-center justify-center">
                <Text className="text-white font-bold text-base mr-2">
                  {currentStep < 3 ? 'Continue' : 'Confirm Booking'}
                </Text>
                <FontAwesomeIcon
                  icon={currentStep < 3 ? faChevronRight : faCheckCircle}
                  size={16}
                  color="white"
                />
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default BookingScreen;