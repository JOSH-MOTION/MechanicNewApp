// lib/firebase.js
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where, addDoc } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';
import { Platform } from 'react-native';

// Use the MechanicWik Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAlaEtlIEGpsK5Fvp7ifNrxBXdaytlVZZM",
  authDomain: "mechanicwik-a64a4.firebaseapp.com",
  projectId: "mechanicwik-a64a4",
  storageBucket: "mechanicwik-a64a4.appspot.com",
  messagingSenderId: "1006067306383",
  appId: "1:1006067306383:web:5ea986d78af0391e1b85fa",
  measurementId: "G-45DCX55GBJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Initialize Analytics only on web
let analytics = null;
if (Platform.OS === 'web') {
  analytics = getAnalytics(app);
}

// Cloudinary Configuration
const CLOUDINARY_CONFIG = {
  cloudName: 'dfff3hdrf',
  uploadPreset: 'mechanic',
  apiKey: '686678299839343',
};

// Upload Image to Cloudinary
export const uploadImageToCloudinary = async (fileUri) => {
  try {
    const formData = new FormData();
    
    if (Platform.OS === 'web') {
      formData.append('file', fileUri);
    } else {
      // For React Native
      const filename = fileUri.split('/').pop();
      const match = /\.(\w+)$/.exec(filename);
      const type = match ? `image/${match[1]}` : 'image/jpeg';
      
      formData.append('file', {
        uri: fileUri,
        name: filename,
        type: type,
      });
    }
    
    formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
    formData.append('api_key', CLOUDINARY_CONFIG.apiKey);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`,
      {
        method: 'POST',
        body: formData,
      }
    );

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Cloudinary upload error:', errorData);
      throw new Error('Failed to upload image to Cloudinary.');
    }

    const data = await response.json();
    return data.secure_url; // Return the secure URL
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

// Create User
export const createUser = async (email, password, username, avatarUri = null) => {
  try {
    // Create auth user
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Upload avatar to Cloudinary if provided
    let avatarUrl = null;
    if (avatarUri) {
      avatarUrl = await uploadImageToCloudinary(avatarUri);
    }

    // Create user document in Firestore
    await setDoc(doc(db, 'users', user.uid), {
      uid: user.uid,
      email: email,
      username: username,
      avatar: avatarUrl,
      createdAt: new Date().toISOString(),
    });

    return {
      uid: user.uid,
      email: email,
      username: username,
      avatar: avatarUrl,
    };
  } catch (error) {
    console.error('Error creating user:', error);
    throw new Error(error.message);
  }
};

// Sign In
export const signIn = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get user data from Firestore
    const userData = await getCurrentUser();
    return { user, userData };
  } catch (error) {
    console.error('Error signing in:', error);
    throw new Error(error.message);
  }
};

// Get Current User
export const getCurrentUser = async () => {
  try {
    const user = auth.currentUser;
    if (!user) return null;

    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (userDoc.exists()) {
      return { uid: user.uid, ...userDoc.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Update User Profile (including avatar)
export const updateUserProfile = async (userId, updates) => {
  try {
    // If there's an avatar URI, upload it first
    if (updates.avatarUri) {
      const avatarUrl = await uploadImageToCloudinary(updates.avatarUri);
      updates.avatar = avatarUrl;
      delete updates.avatarUri;
    }

    await setDoc(doc(db, 'users', userId), updates, { merge: true });
    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Register Mechanic
export const registerMechanic = async (name, mechanicEmail, mechanicId, latitude, longitude, contact, specialization, imageUri) => {
  try {
    // Upload image to Cloudinary if provided
    let imageUrl = null;
    if (imageUri) {
      imageUrl = await uploadImageToCloudinary(imageUri.uri || imageUri);
    }

    const mechanicData = {
      mechanicname: name,
      mechanic_email: mechanicEmail,
      mechanicId: mechanicId,
      latitude: latitude,
      longitude: longitude,
      contact: contact,
      specialization: specialization,
      image: imageUrl,
      rating: 0,
      createdAt: new Date().toISOString(),
    };

    const docRef = await addDoc(collection(db, 'mechanics'), mechanicData);
    return { id: docRef.id, ...mechanicData };
  } catch (error) {
    console.error('Error registering mechanic:', error);
    throw new Error(error.message);
  }
};

// Get Mechanics
export const getMechanics = async (searchQuery = null) => {
  try {
    let mechanicsQuery = collection(db, 'mechanics');
    
    if (searchQuery) {
      // Note: Firebase doesn't have built-in text search, this is a simple implementation
      // For production, consider using Algolia or similar
      mechanicsQuery = query(
        collection(db, 'mechanics'),
        where('mechanicname', '>=', searchQuery),
        where('mechanicname', '<=', searchQuery + '\uf8ff')
      );
    }

    const querySnapshot = await getDocs(mechanicsQuery);
    const mechanics = [];
    querySnapshot.forEach((doc) => {
      mechanics.push({ $id: doc.id, ...doc.data() });
    });
    
    return mechanics;
  } catch (error) {
    console.error('Error getting mechanics:', error);
    throw error;
  }
};

// Get Bookings
export const getBookings = async () => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error('No user logged in');

    const bookingsQuery = query(
      collection(db, 'bookings'),
      where('userId', '==', user.uid)
    );

    const querySnapshot = await getDocs(bookingsQuery);
    const bookings = [];
    querySnapshot.forEach((doc) => {
      bookings.push({ id: doc.id, ...doc.data() });
    });
    
    return bookings;
  } catch (error) {
    console.error('Error getting bookings:', error);
    throw error;
  }
};

// Logout
export const logout = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error logging out:', error);
    throw error;
  }
};

// Auth State Observer
export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

export { auth, db, analytics };