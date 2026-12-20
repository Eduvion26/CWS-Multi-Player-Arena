import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';
const SUPABASE_URL='https://dahqhlvnhxsxydxpekax.supabase.co';
const SUPABASE_KEY='sb_publishable_43SbqueivWx_9ipbjdFVdw_clb_1AgY';
const COLOR_DASH_URL='https://cwscolor-dash.vercel.app';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY),$=id=>document.getElementById(id);
const playerId='P-'+crypto.randomUUID().slice(0,6).toUpperCase(),playerName='Player '+Math.floor(10+Math.random()*90);
let roomId='',channel=null,host=false,roster=[],hostId='',connecting=false;
const entry=$('entry'),lobby=$('lobby');
function code(){const chars='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const bytes=crypto.getRandomValues(new Uint8Array(4));return 'CWS-'+[...bytes].map(n=>chars[n%chars.length]).join('')}
function paint(){const state=channel?.presenceState()||{};roster=Object.values(state).flat().filter(p=>p?.playerId);roster=[...new Map(roster.map(p=>[p.playerId,p])).values()].slice(0,4);$('count').textContent=roster.length+'/4';$('players').innerHTML=roster.map(p=>'<div class="player"><b>🎮 '+p.name+'</b><span class="you">'+(p.playerId===playerId?'YOU':p.playerId===hostId?'HOST':'READY')+'</span></div>').join('');$('startBtn').disabled=!host||roster.length<2;$('lobbyStatus').textContent=roster.length<2?'Invite at least one friend to start.':host?'Everyone is here. Start the game!':'Waiting for the host to start.'}
async function connectRoom(id,isHost=false){
 if(connecting)return;connecting=true;
 if(channel){await channel.unsubscribe();channel=null}
 roomId=id;host=isHost;if(host)hostId=playerId;
 entry.classList.add('hidden');lobby.classList.remove('hidden');
 $('roomCode').textContent=roomId;$('count').textContent='0/4';$('players').innerHTML='';
 $('lobbyStatus').textContent='Room created. Connecting to multiplayer…';
 $('startBtn').disabled=true;
 try{
  channel=supabase.channel('cws-room:'+roomId,{config:{presence:{key:playerId},broadcast:{self:false}}});
  channel.on('presence',{event:'sync'},paint);
  channel.on('presence',{event:'join'},paint);
  channel.on('presence',{event:'leave'},paint);
  channel.on('broadcast',{event:'start-game'},({payload})=>launchGame(payload.mode||'competitive'));
  channel.subscribe(async status=>{
   if(status==='SUBSCRIBED'){
    const existing=Object.values(channel.presenceState()).flat();
    if(existing.length>=4&&!existing.some(p=>p.playerId===playerId)){
     $('lobbyStatus').textContent='This room is full (maximum 4 players).';
     await channel.unsubscribe();channel=null;connecting=false;return;
    }
    try{await channel.track({playerId,name:playerName,joinedAt:Date.now()});$('lobbyStatus').textContent='Connected! Share your room code with friends.';paint();setTimeout(paint,350)}
    catch(err){$('lobbyStatus').textContent='Room created, but joining failed. Please refresh and try again.';console.error(err)}
    connecting=false;
   }else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED'){
    $('lobbyStatus').textContent='Room code is ready, but multiplayer connection failed. Check your internet and try again.';
    connecting=false;console.error('Supabase Realtime status:',status);
   }
  });
 }catch(err){
  $('lobbyStatus').textContent='Room code is ready, but multiplayer could not connect. Please try again.';
  connecting=false;console.error(err);
 }
}
function launchGame(mode){const url=new URL(COLOR_DASH_URL);url.searchParams.set('room',roomId);url.searchParams.set('player',playerId);url.searchParams.set('name',playerName);url.searchParams.set('host',host?'1':'0');url.searchParams.set('mode',mode);lobby.classList.add('hidden');$('gameFramePanel').classList.remove('hidden');$('gameFrame').src=url.toString()}
$('createBtn').onclick=()=>connectRoom(code(),true);
$('joinBtn').onclick=()=>{const v=$('roomInput').value.trim().toUpperCase();if(!/^CWS-[A-Z0-9]{4}$/.test(v)){$('status').textContent='Enter a valid room code, e.g. CWS-A1B2.';return}connectRoom(v,false)};
$('copyBtn').onclick=async()=>{try{await navigator.clipboard.writeText(roomId);$('lobbyStatus').textContent='Room code copied!'}catch{$('lobbyStatus').textContent='Your room code is '+roomId}};
$('leaveBtn').onclick=async()=>{if(channel)await channel.unsubscribe();channel=null;connecting=false;lobby.classList.add('hidden');entry.classList.remove('hidden');$('status').textContent='You left the room.'};
$('startBtn').onclick=async()=>{if(!host||roster.length<2||!channel)return;await channel.send({type:'broadcast',event:'start-game',payload:{mode:'competitive'}});launchGame('competitive')};
$('backBtn').onclick=()=>{$('gameFrame').src='about:blank';$('gameFramePanel').classList.add('hidden');lobby.classList.remove('hidden')};