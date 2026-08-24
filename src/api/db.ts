import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  orderBy, 
  serverTimestamp,
  Timestamp,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { db } from '../firebase';

export interface HistoryItem {
  id: string;
  name: string;
  date: string;
  duration: string;
  key: string;
  tempo: string;
  timestamp: Date;
  analysisData?: any; // The full analysis result
}

/**
 * Saves a new analysis result to the user's history in Firestore.
 */
export async function saveAnalysisToHistory(userId: string, fileName: string, analysisData: any) {
  if (!userId) return null;
  
  try {
    const historyRef = collection(db, 'users', userId, 'history');
    
    // Format duration from seconds to MM:SS if possible
    let durationFormatted = "0:00";
    if (analysisData.duration) {
      const minutes = Math.floor(analysisData.duration / 60);
      const seconds = Math.floor(analysisData.duration % 60);
      durationFormatted = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    const docRef = await addDoc(historyRef, {
      name: fileName,
      duration: durationFormatted,
      key: analysisData.key || 'Inconnue',
      tempo: analysisData.tempo ? `${Math.round(analysisData.tempo)} BPM` : 'Inconnu',
      analysisData: analysisData,
      timestamp: serverTimestamp()
    });
    
    return docRef.id;
  } catch (error) {
    console.error("Error saving analysis to history: ", error);
    throw error;
  }
}

/**
 * Retrieves the user's analysis history from Firestore.
 */
export async function getUserHistory(userId: string): Promise<HistoryItem[]> {
  if (!userId) return [];
  
  try {
    const historyRef = collection(db, 'users', userId, 'history');
    const q = query(historyRef, orderBy('timestamp', 'desc'));
    
    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 5000));
    const querySnapshot = await Promise.race([getDocs(q), timeoutPromise]) as any;
    const history: HistoryItem[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      
      // Format the date
      let dateString = "Date inconnue";
      let dateObj = new Date();
      if (data.timestamp) {
        // Handle Firestore Timestamp
        dateObj = data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date(data.timestamp);
        
        // Simple relative formatting or locale string
        const now = new Date();
        const diffMs = now.getTime() - dateObj.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) {
          dateString = "Aujourd'hui";
        } else if (diffDays === 1) {
          dateString = "Hier";
        } else {
          dateString = dateObj.toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        }
      }
      
      history.push({
        id: doc.id,
        name: data.name || 'Sans titre',
        date: dateString,
        duration: data.duration || '--:--',
        key: data.key || 'Inconnue',
        tempo: data.tempo || 'Inconnu',
        timestamp: dateObj,
        analysisData: data.analysisData
      });
    });
    
    return history;
  } catch (error) {
    console.error("Error fetching user history: ", error);
    return [];
  }
}

/**
 * Clears all history documents for a specific user.
 */
export async function clearUserHistory(userId: string) {
  if (!userId) return;
  
  try {
    const historyRef = collection(db, 'users', userId, 'history');
    const querySnapshot = await getDocs(historyRef);
    
    const deletePromises = querySnapshot.docs.map(docSnapshot => 
      deleteDoc(docSnapshot.ref)
    );
    
    await Promise.all(deletePromises);
  } catch (error) {
    console.error("Error clearing user history: ", error);
    throw error;
  }
}

/**
 * Deletes a single history document for a specific user.
 */
export async function deleteHistoryItem(userId: string, itemId: string) {
  if (!userId || !itemId) return;
  
  try {
    const docRef = doc(db, 'users', userId, 'history', itemId);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting history item: ", error);
    throw error;
  }
}

/**
 * Saves user settings (including theme and analysis preferences)
 */
export async function saveUserSettings(userId: string, settings: any) {
  if (!userId) return;
  
  try {
    const settingsRef = doc(db, 'users', userId, 'preferences', 'settings');
    await setDoc(settingsRef, settings, { merge: true });
  } catch (error) {
    console.error("Error saving user settings: ", error);
    throw error;
  }
}

/**
 * Gets user settings
 */
export async function getUserSettings(userId: string) {
  if (!userId) return null;
  
  try {
    const settingsRef = doc(db, 'users', userId, 'preferences', 'settings');
    const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 5000));
    const docSnap = await Promise.race([getDoc(settingsRef), timeoutPromise]) as any;
    
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Error getting user settings: ", error);
    return null;
  }
}
