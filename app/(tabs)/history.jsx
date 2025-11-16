import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import { getBookings } from '../../lib/firebase'; // FIXED: Changed from appwrite to firebase
import { StatusBar } from 'expo-status-bar';
import { FontAwesomeIcon } from '@fortawesome/react-native-fontawesome';
import { faCalendar, faClock, faCheckCircle, faHourglassHalf, faTimesCircle } from '@fortawesome/free-solid-svg-icons';

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const result = await getBookings();
      setBookings(result);
    } catch (error) {
      console.log('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed':
        return { icon: faCheckCircle, color: '#10b981' };
      case 'pending':
        return { icon: faHourglassHalf, color: '#f59e0b' };
      case 'cancelled':
        return { icon: faTimesCircle, color: '#ef4444' };
      default:
        return { icon: faHourglassHalf, color: '#6b7280' };
    }
  };

  const getStatusColor = (status) => {
    switch(status?.toLowerCase()) {
      case 'completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'cancelled':
        return 'bg-red-50 text-red-700 border-red-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <SafeAreaView className="bg-white h-full">
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text className="mt-4 text-gray-600 text-base">Loading bookings...</Text>
        </View>
        <StatusBar style="dark" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="bg-gray-50 h-full">
      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="px-5 pt-6 pb-24">
          {/* Header */}
          <View className="mb-6">
            <Text className="text-3xl font-bold text-gray-900">Your Bookings</Text>
            <Text className="text-gray-500 mt-1">
              {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'} found
            </Text>
          </View>

          {/* Bookings List */}
          {bookings.length > 0 ? (
            bookings.map((booking) => {
              const statusInfo = getStatusIcon(booking.status);
              
              return (
                <TouchableOpacity
                  key={booking.id}
                  className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-gray-100"
                >
                  {/* Header */}
                  <View className="flex-row items-start justify-between mb-4">
                    <View className="flex-1">
                      <Text className="text-xl font-bold text-gray-900 mb-1">
                        {booking.mechanicName || 'Unknown Mechanic'}
                      </Text>
                      <Text className="text-gray-600 text-sm">
                        {booking.service || 'Service not specified'}
                      </Text>
                    </View>
                    
                    {/* Status Badge */}
                    <View className={`px-3 py-1.5 rounded-full border ${getStatusColor(booking.status)}`}>
                      <View className="flex-row items-center">
                        <FontAwesomeIcon 
                          icon={statusInfo.icon} 
                          size={12} 
                          color={statusInfo.color} 
                        />
                        <Text className={`ml-1.5 text-xs font-semibold capitalize`}>
                          {booking.status || 'pending'}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Details */}
                  <View className="bg-gray-50 rounded-2xl p-4">
                    <View className="flex-row items-center mb-3">
                      <View className="bg-white w-10 h-10 rounded-xl items-center justify-center">
                        <FontAwesomeIcon icon={faCalendar} size={18} color="#3b82f6" />
                      </View>
                      <View className="ml-3 flex-1">
                        <Text className="text-gray-500 text-xs">Date</Text>
                        <Text className="text-gray-900 font-semibold">
                          {booking.date || 'Not specified'}
                        </Text>
                      </View>
                    </View>

                    {booking.time && (
                      <View className="flex-row items-center">
                        <View className="bg-white w-10 h-10 rounded-xl items-center justify-center">
                          <FontAwesomeIcon icon={faClock} size={18} color="#3b82f6" />
                        </View>
                        <View className="ml-3 flex-1">
                          <Text className="text-gray-500 text-xs">Time</Text>
                          <Text className="text-gray-900 font-semibold">
                            {booking.time}
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>

                  {/* Additional Info */}
                  {booking.notes && (
                    <View className="mt-4">
                      <Text className="text-gray-500 text-xs mb-1">Notes</Text>
                      <Text className="text-gray-700 text-sm">{booking.notes}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })
          ) : (
            <View className="flex-1 items-center justify-center py-20">
              <View className="bg-gray-100 w-24 h-24 rounded-full items-center justify-center mb-4">
                <Text className="text-5xl">📅</Text>
              </View>
              <Text className="text-xl font-bold text-gray-900 mb-2">No Bookings Yet</Text>
              <Text className="text-center text-gray-500 px-8">
                You haven't made any bookings yet. Find a mechanic and book a service to get started!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
      <StatusBar style="dark" />
    </SafeAreaView>
  );
};

export default Bookings;