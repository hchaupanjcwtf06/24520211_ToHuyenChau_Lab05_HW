import {createContext,useContext,useEffect,useState,useCallback} from 'react';
import {initializeApp,getApps} from 'firebase/app';
import {getAuth,GoogleAuthProvider,onAuthStateChanged,signInWithPopup,signOut} from 'firebase/auth';
const AuthContext=createContext(null);
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID};
const configured=Object.values(config).every(Boolean);
const auth=configured?getAuth(getApps()[0]||initializeApp(config)):null;
export function AuthProvider({children}){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(Boolean(auth)),[error,setError]=useState('');
 useEffect(()=>{if(!auth)return;return onAuthStateChanged(auth,u=>{setUser(u);setLoading(false);},()=>{setError('Authentication unavailable');setLoading(false);});},[]);
 const login=useCallback(async()=>{setError('');if(!auth){setError('Configure Firebase in .env to sign in');return;}try{await signInWithPopup(auth,new GoogleAuthProvider());}catch{setError('Sign in failed. Please retry.');}},[]);
 const logout=useCallback(async()=>{try{if(auth)await signOut(auth);}catch{setError('Sign out failed');}},[]);
 const getToken=useCallback(async()=>{if(!auth?.currentUser)throw new Error('Sign in required');return auth.currentUser.getIdToken();},[]);
 return <AuthContext.Provider value={{user,loading,error,login,logout,getToken}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
export function AuthControls(){const{user,loading,error,login,logout}=useAuth();return <div>{loading?<span role="status">Checking sign in…</span>:<button onClick={user?logout:login}>{user?'Sign out':'Sign in with Google'}</button>}{user&&<span> {user.displayName||'Signed-in member'}</span>}{error&&<p role="alert">{error}</p>}</div>;}
