// @vitest-environment jsdom
import React from 'react';
import {describe,it,expect} from 'vitest';
import {render,fireEvent,screen,cleanup} from '@testing-library/react';
import {AppProvider,appReducer,initialState,useAppDispatch,useAppState} from './AppProvider.jsx';
describe('pure shared state',()=>{
 it('preserves unknown actions and resets pagination on filtering',()=>{expect(appReducer(initialState,{type:'unknown'})).toBe(initialState);expect(appReducer({...initialState,page:4},{type:'player',value:'Himass'})).toMatchObject({page:1,player:'Himass'});expect(initialState.player).toBe('');});
 it('does not rerender dispatch-only consumer on page changes',()=>{let renders=0;function Dispatch(){renders++;const d=useAppDispatch();return <button onClick={()=>d({type:'page',value:2})}>Next</button>;}function State(){return <span>{useAppState().page}</span>;}render(<AppProvider><Dispatch/><State/></AppProvider>);const before=renders;fireEvent.click(screen.getByText('Next'));expect(screen.getByText('2')).toBeTruthy();expect(renders).toBe(before);cleanup();});
});
