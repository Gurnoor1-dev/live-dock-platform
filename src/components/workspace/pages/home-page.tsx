"use client";
import { useEffect,useMemo,useState } from "react";
import { Plane,X,ArrowRight,Clock3,Gauge,Navigation,Activity,Users } from "lucide-react";
import { useWorkspace } from "../workspace-context";
import { aircraftImages } from "@/lib/aircraft-images.generated";
type Filter="all"|"flight"|"stopped"|"ground"|"ready";
function freshPosition(pos:{updatedAt?:string}|undefined,now:number){return !pos?.updatedAt||!now||now-new Date(pos.updatedAt).getTime()<=12*60*60*1000;}
function aircraftStatus(item:{visibility:number},pos:{state:number;updatedAt?:string}|undefined,now:number){
 if(item.visibility===2)return {label:"Virtual hangar",tone:"hangared"};
 if(!pos)return {label:"Position unavailable",tone:"offline"};
 const age=pos.updatedAt&&now?now-new Date(pos.updatedAt).getTime():0;
 if(age>12*60*60*1000)return {label:"Inactive position",tone:"offline"};
 if(pos.state===2)return {label:"In flight",tone:"flight"};
 if(pos.state===4)return {label:"Stopped",tone:"stopped"};
 if(pos.state===1)return {label:"On ground",tone:"ground"};
 return {label:"Position unavailable",tone:"offline"};
}
export function HomePage(){
 const [clockNow,setClockNow]=useState(0);
 useEffect(()=>{const initial=window.setTimeout(()=>setClockNow(Date.now()),0);const interval=window.setInterval(()=>setClockNow(Date.now()),60000);return()=>{window.clearTimeout(initial);window.clearInterval(interval);};},[]);
 const w=useWorkspace();
 const {aircraft,schedules,positions,selectedAircraft,selectedPosition,selectedActiveSchedule,selectedNextSchedule,selectedPhotos,photoIndex,routeProgress,flightHistory,parkedAirport,query,setQuery,mapContainer,setSelectedAircraft,navigatePage,dateTime,snapshotData,mapFilter,setMapFilter}=w;
 const previousFlight=flightHistory[0];
 const currentSchedule:{callsign?:string;originIcao?:string;destinationIcao?:string;scheduledDepartureUtc?:string}|undefined=selectedPosition?.state===4?(previousFlight?{...previousFlight,scheduledDepartureUtc:previousFlight.actualDepartureUtc}:undefined):selectedPosition?.state===1?selectedNextSchedule:selectedActiveSchedule||selectedNextSchedule;
 const parkedLabel=selectedPosition?.airportIcao||parkedAirport||"Airport not identified";
 const inactiveFor=selectedPosition?.updatedAt&&clockNow?Math.max(0,clockNow-new Date(selectedPosition.updatedAt).getTime()):0;
 const inactiveLabel=selectedPosition?.updatedAt?(inactiveFor>=86400000?Math.floor(inactiveFor/86400000)+"d "+Math.floor(inactiveFor%86400000/3600000)+"h":Math.floor(inactiveFor/3600000)+"h "+Math.floor(inactiveFor%3600000/60000)+"m"):"duration unavailable";
 const status=selectedAircraft?aircraftStatus(selectedAircraft,selectedPosition,clockNow):null;
 const serviceAircraft=aircraft.filter(a=>a.status===0&&a.visibility!==2);
 const hangaredAircraft=aircraft.filter(a=>a.visibility===2);
 const flying=aircraft.filter(a=>a.visibility!==2&&positions[a.id]?.state===2&&freshPosition(positions[a.id],clockNow));
 const stopped=aircraft.filter(a=>a.visibility!==2&&positions[a.id]?.state===4&&freshPosition(positions[a.id],clockNow));
 const onGround=aircraft.filter(a=>a.visibility!==2&&positions[a.id]?.state===1&&freshPosition(positions[a.id],clockNow));
 const readyIds=useMemo(()=>new Set(aircraft.filter(a=>{
  if(a.visibility===2||positions[a.id]?.state!==1||!freshPosition(positions[a.id],clockNow))return false;
  const candidates=schedules.filter(s=>s.aircraftId===a.id&&s.status===1);
  const timed=candidates.filter(s=>!s.isTimeless&&new Date(s.scheduledDepartureUtc).getTime()>=clockNow).sort((x,y)=>new Date(x.scheduledDepartureUtc).getTime()-new Date(y.scheduledDepartureUtc).getTime())[0];
  const next=timed||candidates.find(s=>s.isTimeless);
  return Boolean(next&&(!next.crew||next.crew.length===0));
 }).map(a=>a.id)),[aircraft,positions,schedules,clockNow]);
 const total=aircraft.length,readyCount=readyIds.size;
 const updatedAt=snapshotData.refreshedAt?new Intl.DateTimeFormat(undefined,{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZoneName:"short"}).format(new Date(snapshotData.refreshedAt)):"—";
 const percent=(n:number)=>total?(n/total*100)+"%":"0%";
 const filters:{id:Filter;label:string;value:number;detail:string}[]=[
  {id:"all",label:"All aircraft",value:total,detail:serviceAircraft.length+" in service · "+hangaredAircraft.length+" in virtual hangars"},
  {id:"flight",label:"Inflight airplanes",value:flying.length,detail:flying.length+" flying · "+stopped.length+" stopped"},
  {id:"ground",label:"On ground",value:onGround.length,detail:"Aircraft currently on the ground"},
  {id:"ready",label:"Ready to fly",value:readyCount,detail:"On ground · next leg has no pilot"}
 ];
 useEffect(()=>{if(!selectedAircraft)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old;};},[selectedAircraft]);
 return <div className="home-dashboard-layout"><div className="home-dashboard-main">
  <section className="fleet-welcome"><div><p className="eyebrow">VIRTUAL BLUE</p><h1>Virtual Blue Fleet</h1><p className="fleet-updated"><span>{total.toLocaleString()} aircraft</span><i/> Updated at {updatedAt}</p></div><button className="outline-button all-schedules-button" onClick={()=>navigatePage("Schedules")}>All schedules <ArrowRight size={15}/></button></section>
  <div className="fleet-stats-grid" aria-label="Fleet statistics">{filters.map(item=><button key={item.id} className={"fleet-stat-card "+(mapFilter===item.id?"selected":"")} onClick={()=>setMapFilter(item.id)} aria-pressed={mapFilter===item.id}><span className="fleet-stat-label">{item.label}</span><strong>{item.value.toLocaleString()}</strong><small>{item.detail}</small></button>)}</div>
  <div className="fleet-status-bar" role="img" aria-label={flying.length+" in flight, "+stopped.length+" stopped, "+onGround.length+" on ground"}><span className="fleet-status-segment flight" style={{width:percent(flying.length)}}/><span className="fleet-status-segment stopped" style={{width:percent(stopped.length)}}/><span className="fleet-status-segment ground" style={{width:percent(onGround.length)}}/></div>
  <div className="fleet-status-summary"><span><i className="legend-flight"/>In flight <b>{flying.length}</b></span><span><i className="legend-stopped"/>Stopped <b>{stopped.length}</b></span><span><i className="legend-ground"/>On ground <b>{onGround.length}</b></span></div>
  <section className="section-card fleet-map-card home-map-card"><div className="section-head"><h2>Live map</h2></div><div className="map-legend map-filter-legend">
   <button className={mapFilter==="flight"?"active":""} onClick={()=>setMapFilter(mapFilter==="flight"?"all":"flight")}><i className="legend-flight"/>In flight</button>
   <button className={mapFilter==="stopped"?"active":""} onClick={()=>setMapFilter(mapFilter==="stopped"?"all":"stopped")}><i className="legend-stopped"/>Stopped</button>
   <button className={mapFilter==="ground"?"active":""} onClick={()=>setMapFilter(mapFilter==="ground"?"all":"ground")}><i className="legend-ground"/>On ground</button>
   <span><i className="legend-hub"/>Hub</span>
  </div><div ref={mapContainer} className="fleet-map" aria-label="Virtual Blue live aircraft map"/></section>
 </div>
 {selectedAircraft&&<><button className="aircraft-popup-backdrop" aria-label="Close aircraft details" onClick={()=>setSelectedAircraft(null)}/><section className="aircraft-detail-card map-aircraft-popup" aria-label="Selected aircraft details">
  <div className="aircraft-popup-header"><div><p className="eyebrow">AIRCRAFT</p><div className="aircraft-popup-title"><h2>{selectedAircraft.registration}</h2><span className={"aircraft-status-chip "+status?.tone}><i/>{status?.label}</span></div><p className="aircraft-popup-subtitle">{selectedPosition?.state===1?"Parked at "+parkedLabel:selectedPosition?.state===4?"Stopped · last flight shown below":selectedAircraft.visibility===2?"Virtual hangar · "+inactiveLabel:"Fleet aircraft · #"+selectedAircraft.fleetRank}</p></div><button className="icon-button aircraft-popup-close" onClick={()=>setSelectedAircraft(null)} aria-label="Close aircraft details"><X size={20}/></button></div>
  <div className="aircraft-popup-photo">{selectedPhotos.length>0?<img key={selectedPhotos[photoIndex]?.id} src={selectedPhotos[photoIndex]?.url} alt={selectedPhotos[photoIndex]?.altText||selectedAircraft.registration}/>:aircraftImages[selectedAircraft.registration.toUpperCase()]?<img src={aircraftImages[selectedAircraft.registration.toUpperCase()]} alt={selectedAircraft.registration}/>:<div className="aircraft-photo-placeholder"><Plane size={48}/><span>{selectedAircraft.registration}</span></div>}{selectedPhotos[photoIndex]?.caption&&<span className="photo-caption">{selectedPhotos[photoIndex].caption}</span>}{selectedPhotos[photoIndex]?.credit?.displayText&&<span className="photo-credit">{selectedPhotos[photoIndex].credit.displayText}</span>}</div>
  <div className="aircraft-popup-route"><div className="aircraft-route-kicker"><span>{selectedPosition?.state===2?"IN THE AIR NOW":selectedPosition?.state===4?"LAST OPERATED FLIGHT":selectedPosition?.state===1?"NEXT SCHEDULED FLIGHT":selectedAircraft.visibility===2?"HANGARED AIRCRAFT":"FLIGHT INFORMATION"}</span><b>{currentSchedule?.callsign||"NO FLIGHTS"}</b></div><div className="aircraft-route-points"><div><b>{currentSchedule?.originIcao||"—"}</b><small>{selectedPosition?.state===4?"Previous departure":"Origin"}</small></div><span className="route-dash"><i/><ArrowRight size={17}/></span><div className="destination"><b>{currentSchedule?.destinationIcao||"—"}</b><small>{selectedPosition?.state===4?"Last arrival":selectedPosition?.state===1?"Next destination":"Destination"}</small></div></div><div className="aircraft-route-meta"><span>{currentSchedule?(selectedPosition?.state===4?dateTime(previousFlight?.actualDepartureUtc):dateTime(currentSchedule.scheduledDepartureUtc)):selectedAircraft.visibility===2?"No schedules for this registration":"No flights — no schedules for this registration"}</span><span>{selectedPosition?.state===1?"Currently at "+parkedLabel:selectedAircraft.visibility===2?"Inactive for "+inactiveLabel:routeProgress===null?"Live route progress unavailable":routeProgress+"% complete"}</span></div></div>
  <div className="aircraft-popup-facts"><div><small><Gauge size={13}/> Altitude</small><b>{selectedPosition?Math.round(selectedPosition.altitude).toLocaleString()+" ft":"—"}</b></div><div><small><Activity size={13}/> Ground speed</small><b>{selectedPosition?Math.round(selectedPosition.speed)+" kt":"—"}</b></div><div><small><Activity size={13}/> Vertical speed</small><b>{selectedPosition?Math.round(selectedPosition.verticalSpeed).toLocaleString()+" ft/min":"—"}</b></div><div><small><Navigation size={13}/> Heading</small><b>{selectedPosition?Math.round(selectedPosition.heading)+"°":"—"}</b></div><div><small><Users size={13}/> Flown by</small><b>{selectedPosition?.lastPilotUsername||"—"}</b></div><div><small><Clock3 size={13}/> Last update</small><b>{selectedPosition?.updatedAt?dateTime(selectedPosition.updatedAt):"—"}</b></div></div>
  <div className="aircraft-popup-actions"><button className="outline-button" onClick={()=>{setQuery(selectedAircraft.registration);setSelectedAircraft(null);navigatePage("Schedules");}}>View schedules</button><button className="outline-button" onClick={()=>{setSelectedAircraft(null);navigatePage("History");}}>Flight history</button></div>
 </section></>}
 </div>;
}
