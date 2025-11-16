// lib/firebase.js
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  initializeAuth,
  getReactNativePersistence
} from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, query, where, addDoc } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyD7CsSkBEU2Qs8bND2UwS_4-JvaPUerD7U",
  authDomain: "photomobi-7fad4.firebaseapp.com",
  projectId: "photomobi-7fad4",
  storageBucket: "photomobi-7fad4.firebasestorage.app",
  messagingSenderId: "148055284050",
  appId: "1:148055284050:web:7dd7539745c23d8201428b",
  measurementId: "G-86KJZ3FTK4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
let auth;
if (Platform.OS === 'web') {
  auth = getAuth(app);
} else {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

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
    return data.secure_url;
  } catch (error) {
    console.error('Error uploading to Cloudinary:', error);
    throw error;
  }
};

// Create User - FIXED VERSION
export const createUser = async (email, password, username, avatarUri = null) => {
  try {
    console.log('Starting user creation...');
    
    // Step 1: Create auth user first
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log('Auth user created:', user.uid);

    // Step 2: Upload avatar to Cloudinary if provided
    let avatarUrl = null;
    if (avatarUri) {
      try {
        console.log('Uploading avatar...');
        avatarUrl = await uploadImageToCloudinary(avatarUri);
        console.log('Avatar uploaded:', avatarUrl);
      } catch (uploadError) {
        console.warn('Avatar upload failed, continuing without avatar:', uploadError);
      }
    }

    // Step 3: Create user document with EXACT required fields from Firestore rules
    const userData = {
      uid: user.uid,        // Required by rules
      email: email,         // Required by rules
      username: username,   // Required by rules
      avatar: avatarUrl,
      isMechanic: false,    // Add this field for mechanic checks
      createdAt: new Date().toISOString(),
    };

    console.log('Creating Firestore document with data:', userData);
    await setDoc(doc(db, 'users', user.uid), userData);
    console.log('User document created successfully');

    return userData;
  } catch (error) {
    console.error('Error creating user:', error);
    console.error('Error code:', error.code);
    console.error('Error message:', error.message);
    
    // Provide more specific error messages
    if (error.code === 'auth/email-already-in-use') {
      throw new Error('This email is already registered. Please sign in instead.');
    } else if (error.code === 'auth/weak-password') {
      throw new Error('Password should be at least 6 characters.');
    } else if (error.code === 'auth/invalid-email') {
      throw new Error('Invalid email address.');
    } else if (error.code === 'permission-denied') {
      throw new Error('Permission denied. Please check your Firestore rules or try again.');
    }
    
    throw new Error(error.message || 'Failed to create account. Please try again.');
  }
};

// Sign In
export const signIn = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    
    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    
    if (!userDoc.exists()) {
      // If user document doesn't exist, create it (for legacy users)
      const userData = {
        uid: user.uid,
        email: user.email,
        username: user.email.split('@')[0],
        avatar: null,
        isMechanic: false,
        createdAt: new Date().toISOString(),
      };
      
      await setDoc(doc(db, 'users', user.uid), userData);
      
      return { user, userData };
    }
    
    const userData = { uid: user.uid, ...userDoc.data() };
    return { user, userData };
  } catch (error) {
    console.error('Error signing in:', error);
    
    if (error.code === 'auth/user-not-found') {
      throw new Error('No account found with this email. Please sign up first.');
    } else if (error.code === 'auth/wrong-password') {
      throw new Error('Incorrect password. Please try again.');
    } else if (error.code === 'auth/invalid-email') {
      throw new Error('Invalid email address.');
    } else if (error.code === 'auth/user-disabled') {
      throw new Error('This account has been disabled.');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('Too many failed login attempts. Please try again later.');
    } else if (error.code === 'auth/invalid-credential') {
      throw new Error('Invalid email or password. Please try again.');
    }
    
    throw new Error(error.message || 'Failed to sign in. Please try again.');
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
    
    // If document doesn't exist, create it
    const userData = {
      uid: user.uid,
      email: user.email,
      username: user.email.split('@')[0],
      avatar: null,
      isMechanic: false,
      createdAt: new Date().toISOString(),
    };
    
    await setDoc(doc(db, 'users', user.uid), userData);
    return userData;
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

    // Remove uid and email from updates as they shouldn't be changed
    const { uid, email, ...safeUpdates } = updates;

    await setDoc(doc(db, 'users', userId), safeUpdates, { merge: true });
    return true;
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
};

// Register Mechanic
export const registerMechanic = async (name, mechanicEmail, mechanicId, latitude, longitude, contact, specialization, imageUri) => {
  try {
    console.log('Starting mechanic registration...');
    
    // Upload image to Cloudinary if provided
    let imageUrl = null;
    if (imageUri) {
      console.log('Uploading mechanic image...');
      imageUrl = await uploadImageToCloudinary(imageUri);
      console.log('Image uploaded:', imageUrl);
    }

    const mechanicData = {
      mechanicname: name,
      mechanic_email: mechanicEmail,
      mechanicId: mechanicId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      contact: contact,
      specialization: specialization,
      image: imageUrl,
      rating: 4.5,
      serviceType: specialization,
      createdAt: new Date().toISOString(),
    };

    console.log('Creating mechanic document...');
    const docRef = await addDoc(collection(db, 'mechanics'), mechanicData);
    console.log('Mechanic registered successfully:', docRef.id);
    
    // Update user document to mark as mechanic
    if (mechanicId) {
      await setDoc(doc(db, 'users', mechanicId), { isMechanic: true }, { merge: true });
    }
    
    return { id: docRef.id, ...mechanicData };
  } catch (error) {
    console.error('Error registering mechanic:', error);
    throw new Error(error.message || 'Failed to register mechanic');
  }
};

// Get Mechanics - FIXED to handle empty results
export const getMechanics = async (searchQuery = null) => {
  try {
    console.log('Fetching mechanics...');
    let mechanicsQuery = collection(db, 'mechanics');
    
    if (searchQuery) {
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
    
    console.log(`Fetched ${mechanics.length} mechanics`);
    return mechanics;
  } catch (error) {
    console.error('Error getting mechanics:', error);
    // Return empty array instead of throwing error
    return [];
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
    return []; // Return empty array instead of throwing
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