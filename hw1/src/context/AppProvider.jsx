import {createContext, useContext, useEffect, useReducer} from 'react';
export const initialState = {theme:'dark',tab:'reels',roomId:'community-appeal',evidence:[],player:'',stage:'',page:1};
export function appReducer(state, action) {
  switch(action.type) {
    case 'theme': return {...state,theme:state.theme === 'dark' ? 'light' : 'dark'};
    case 'tab': return ['reels','copilot','chat'].includes(action.value) ? {...state,tab:action.value} : state;
    case 'room': return {...state,roomId:action.value};
    case 'loaded': return {...state,evidence:action.value};
    case 'player': case 'stage': return {...state,[action.type]:action.value,page:1};
    case 'page': return {...state,page:Math.max(1,action.value)};
    case 'endorsed': return {...state,evidence:state.evidence.map(r=>r._id===action.value._id?action.value:r)};
    default: return state;
  }
}
export const AppStateContext = createContext(null);
export const AppDispatchContext = createContext(null);
export const useAppState = () => useContext(AppStateContext);
export const useAppDispatch = () => useContext(AppDispatchContext);
export function AppProvider({children}) {
  const [state,dispatch] = useReducer(appReducer,initialState);
  useEffect(()=>{document.documentElement.dataset.theme=state.theme;},[state.theme]);
  return <AppDispatchContext.Provider value={dispatch}><AppStateContext.Provider value={state}>{children}</AppStateContext.Provider></AppDispatchContext.Provider>;
}
export function ThemeToggle(){const dispatch=useAppDispatch();return <button onClick={()=>dispatch({type:'theme'})}>Toggle theme</button>;}
