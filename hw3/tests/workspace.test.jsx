// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ChatWorkspace from '../src/ChatWorkspace.jsx';
const auth=vi.hoisted(()=>({user:{uid:'test',displayName:'Member'},loading:false,error:'',getToken:vi.fn(),login:vi.fn(),logout:vi.fn()}));
vi.mock('../../hw1/src/auth.jsx',()=>({useAuth:()=>auth}));
vi.mock('../src/hooks/useRealtimeRoom.js',()=>({useRealtimeRoom:()=>({status:'ready',error:'',realtimeAvailable:true,retry:vi.fn()}),chatRequest:vi.fn(async()=>({message:{_id:'1',roomId:'community-appeal',senderName:'Member',text:'<img src=x onerror=alert(1)>',createdAt:'2026-01-01T00:00:00Z'}}))}));
afterEach(cleanup);
describe('human chat accessibility and inert content',()=>{
 it('keeps drawer visibility and aria-expanded synchronized with keyboard focus target',()=>{
  render(<ChatWorkspace/>);
  const toggle=screen.getByRole('button',{name:'Hide rooms'});
  expect(toggle.getAttribute('aria-expanded')).toBe('true');
  fireEvent.click(toggle);
  expect(screen.queryByRole('navigation',{name:'Chat rooms'})).toBe(null);
  expect(toggle.getAttribute('aria-expanded')).toBe('false');
  fireEvent.click(toggle);
  fireEvent.click(screen.getByRole('button',{name:/Hen Ho/}));
  expect(document.activeElement).toBe(toggle);
  expect(screen.getByRole('heading',{name:'Hen Ho Nhung Khong Yeu'})).toBeTruthy();
 });
 it('renders persisted injection text as inert text and labels composer',async()=>{
  const {container}=render(<ChatWorkspace/>);
  fireEvent.change(screen.getByLabelText(/Message to/),{target:{value:'test'}});
  fireEvent.click(screen.getByRole('button',{name:'Send message'}));
  expect(await screen.findByText('<img src=x onerror=alert(1)>')).toBeTruthy();
  expect(container.querySelector('img')).toBe(null);
  expect(screen.getByRole('list',{name:'Room messages'}).getAttribute('aria-live')).toBe('polite');
 });
});
