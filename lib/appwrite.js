// lib/appwrite.js
import { Client, Account, ID, Avatars, Databases, Query, Storage } from 'react-native-appwrite';
import { Platform } from 'react-native';

export const config = {
  endpoint: 'https://cloud.appwrite.io/v1',
  platform: 'com.wik.mechanic',
  projectId: '66ed62870009e6f6aad4',
  databaseId: '66ed650e000e6e6054b6',
  userCollectionId: '66ed655200197a1885d8',
  mechanicCollectionId: '66ed6598002cba328e16',
  storageId: '66ed67bd0028c165ff88',
};

// Init SDK
const client = new Client()
  .setEndpoint(config.endpoint)
  .setProject(config.projectId)
  .setPlatform(config.platform);

export const account = new Account(client);
export const avatars = new Avatars(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

// Create User
export const createUser = async (email, password, username) => {
  try {
    const newAccount = await account.create(ID.unique(), email, password, username);
    const avatarUrl = avatars.getInitials(username);
    await signIn(email, password);

    const newUser = await databases.createDocument(
      config.databaseId,
      config.userCollectionId,
      ID.unique(),
      { accountid: newAccount.$id, email, username, avatar: avatarUrl }
    );
    return newUser;
  } catch (error) {
    throw new Error(error.message);
  }
};

// Sign In
export const signIn = async (email, password) => {
  try {
    const session = await account.createEmailPasswordSession(email, password);
    const userData = await getCurrentUser();
    return { session, userData };
  } catch (error) {
    throw new Error(error.message);
  }
};

// Get Current User
export const getCurrentUser = async () => {
  try {
    const currentAccount = await account.get();
    const response = await databases.listDocuments(
      config.databaseId,
      config.userCollectionId,
      [Query.equal('accountid', currentAccount.$id)]
    );
    return response.documents[0] || null;
  } catch (error) {
    console.log('getCurrentUser error:', error);
    return null;
  }
};

// Upload Avatar (Fixed Blob for Native)
export const uploadAvatar = async (fileUri) => {
  try {
    let file;
    if (Platform.OS === 'web') {
      file = fileUri;
    } else {
      const resp = await fetch(fileUri);
      file = await resp.blob();
    }

    const fileId = ID.unique();
    const uploaded = await storage.createFile(config.storageId, fileId, file);
    return storage.getFileView(config.storageId, uploaded.$id).href;
  } catch (error) {
    throw new Error('Avatar upload failed');
  }
};

// Register Mechanic
export const registerMechanic = async (data, imageUri) => {
  try {
    const imageUrl = imageUri ? await uploadAvatar(imageUri) : null;

    return await databases.createDocument(
      config.databaseId,
      config.mechanicCollectionId,
      ID.unique(),
      { ...data, image: imageUrl }
    );
  } catch (error) {
    throw new Error(error.message);
  }
};

// Logout
export const logout = async () => {
  await account.deleteSession('current');
};

// Get Mechanics
export const getMechanics = async () => {
  const res = await databases.listDocuments(config.databaseId, config.mechanicCollectionId);
  return res.documents;
};