import React from "react";
import { Tabs } from "expo-router";
import { FontAwesomeIcon } from "@fortawesome/react-native-fontawesome";
import {
  faHome,
  faMapMarkerAlt,
  faHistory,
  faBell,
  faUser,
  faWrench,
} from "@fortawesome/free-solid-svg-icons";
import { View, Text } from "react-native";

const TabIcon = ({ icon, color, focused, name }) => {
  return (
    <View
      style={{
        justifyContent: "center",
        alignItems: "center",
        gap: 2, // spacing between icon and text
      }}
    >
      <FontAwesomeIcon icon={icon} size={20} color={color} />
      <Text
        style={{
          fontSize: 10,
          fontWeight: focused ? "600" : "400",
          color,
          marginTop: 2,
        }}
      >
        {name}
      </Text>
    </View>
  );
};

const _layout = () => {
  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#FFA001",
        tabBarInactiveTintColor: "#888",
        tabBarStyle: {
          height: 70,
          position: "absolute",
          bottom: 15,
          left: 15,
          right: 15,
          borderRadius: 25,
          backgroundColor: "rgba(255,255,255,0.85)", // glossy frosted glass
          backdropFilter: "blur(20px)", // iOS style frosted glass
          shadowColor: "#000",
          shadowOpacity: 0.1,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 5 },
          elevation: 10,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faHome} color={color} focused={focused} name="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="map"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faMapMarkerAlt} color={color} focused={focused} name="Map" />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faHistory} color={color} focused={focused} name="History" />
          ),
        }}
      />
      <Tabs.Screen
        name="notification"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faBell} color={color} focused={focused} name="Alerts" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faUser} color={color} focused={focused} name="Profile" />
          ),
        }}
      />
      <Tabs.Screen
        name="registration"
        options={{
          headerShown: false,
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={faWrench} color={color} focused={focused} name="Register" />
          ),
        }}
      />
    </Tabs>
  );
};

export default _layout;
