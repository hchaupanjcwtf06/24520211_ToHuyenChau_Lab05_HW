import React from 'react';
import {createRoot} from 'react-dom/client';
import {useState} from 'react';
import {AppProvider,useAppState,useAppDispatch,ThemeToggle} from './context/AppProvider.jsx';
import {AuthProvider,AuthControls} from './auth.jsx';
import ReelsFeed from './ReelsFeed.jsx';
import Copilot from '../../hw2/src/Copilot.jsx';
import ChatWorkspace from '../../hw3/src/ChatWorkspace.jsx';
import './Reels.css';
function App(){const state=useAppState(),dispatch=useAppDispatch();const[paused,setPaused]=useState(false);return <><header className="app-header"><a href="#content">Skip to content</a><strong>Lab 05</strong><nav className="app-nav" aria-label="Workspace">{['reels','copilot','chat'].map(tab=><button key={tab} aria-pressed={state.tab===tab} onClick={()=>dispatch({type:'tab',value:tab})}>{tab[0].toUpperCase()+tab.slice(1)}</button>)}</nav><ThemeToggle/><AuthControls/></header><main id="content" tabIndex={-1}><div className="marquee" data-paused={paused}><span>#JusticeForHimassTanVuu · Community review · Source transparency · Consent before action</span></div><button onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{paused?'Resume':'Pause'} banner</button>{state.tab==='reels'?<ReelsFeed/>:state.tab==='copilot'?<Copilot/>:<ChatWorkspace/>}</main></>;}
createRoot(document.getElementById('root')).render(<React.StrictMode><AuthProvider><AppProvider><App/></AppProvider></AuthProvider></React.StrictMode>);
