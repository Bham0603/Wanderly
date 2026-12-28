import {useState} from "react";
import photos from "./pinPhotos.json";
import {format} from "./tripFormat";
import {stops} from "./stopData";
import {places} from "./places";

const visits = {
  "Van Vihar": ["₹25 on foot for Indian visitors · ₹50 for foreign visitors","Sat–Thu · 6:30 am–6 pm in winter, extended hours in warmer months","https://www.vanviharnationalpark.org/public/tourist/timing","https://www.vanviharnationalpark.org/public/tourist/gate-charges"],
  "Tribal Museum": ["₹20 Indian · ₹400 foreign (age 10+)","Tue–Sun · noon–8 pm, except national holidays","https://mptribalmuseum.com/english/"],
  "Sanchi Stupa": ["₹40 Indian · ₹600 standard foreign","Sunrise to sunset","https://asi.nic.in/pages/WorldHeritageBuddhistMonumentsatSanchi"],
  "Taj Mahal": ["₹50 Indian · ₹1,100 standard foreign · mausoleum ₹200 extra","Sat–Thu · 30 min before sunrise to 30 min before sunset","https://tajmahal.gov.in/visiting-hours.aspx"],
  "Qutub Minar": ["Indian tickets ₹35 online or ₹50 at the gate","Sunrise to 8 pm","https://delhitourism.gov.in/tourist_place/qutab_minar.html"],
  "Red Fort": ["Indian tickets ₹35 online or ₹50 at the gate","Tue–Sun · sunrise to 9 pm","https://www.asi.nic.in/pages/WorldHeritageRedFort"],
  "Humayun’s Tomb": ["₹35 Indian · ₹550 foreign","Sunrise to 7:30 pm","https://www.delhitourism.gov.in/dt/explore_the_city/humayuns_tomb.html"],
  "Dilli Haat INA": ["₹20 adult · ₹10 child","11 am–8 pm","https://www.delhitourism.gov.in/tourist_place/dilli_haat_INA.html"],
};

export default function PinVisit({pin,trips,onAdd}) {
  const {stop,place,landmark}=pin;
  const [failed,setFailed]=useState(false);
  const photo=!failed && photos[(landmark?"":place.name)+"|"+stop.name];
  const hill=place.name==="Mussoorie" && stops[stop.index];
  const [fee,hours,source,prices]=visits[stop.name]||[hill?.fee,hill?.hours,hill?.source];
  const lookup="https://www.google.com/search?q="+encodeURIComponent(stop.name+" "+(landmark?pin.area:place.name)+" entry fees opening hours");
  const match=trips.find(t=>String(t.dest)===String(place.id));
  const [tripId,pick]=useState(String(match?.id??""));
  const trip=trips.find(t=>String(t.id)===tripId);
  const [day,setDay]=useState(1);
  const exists=trip?.items.some(item=>item.name===stop.name && Number(item.day)===day);
  return <>
    <figure className="visitPhoto">
      <img src={photo?photo[0]:place.image} alt={photo?stop.name:place.name} onError={()=>setFailed(true)}/>
      <figcaption>{photo?<a href={"https://commons.wikimedia.org/wiki/File:"+encodeURIComponent(photo[1])} target="_blank" rel="noreferrer">Photo credits</a>:place.name+" · Destination preview"}</figcaption>
    </figure>
    <h3>{stop.name}</h3>
    <div>{landmark?place.state:place.name} · {pin.area}</div>
    <dl className="visitFacts">
      <dt>Entry fee</dt><dd>{fee||<a href={lookup} target="_blank" rel="noreferrer">Check current fees ↗</a>}</dd>
      <dt>Opening hours</dt><dd>{hours||<a href={lookup} target="_blank" rel="noreferrer">Check opening hours ↗</a>}</dd>
      <dt>Best time to visit</dt><dd>{place.season} · {place.name} season</dd>
    </dl>
    {source && <div className="visitSources"><a href={source} target="_blank" rel="noreferrer">Visitor information ↗</a>{prices&&<a href={prices} target="_blank" rel="noreferrer">Ticket prices ↗</a>}</div>}
    <form className="pinTrip" onSubmit={e=>{e.preventDefault();onAdd(pin,trip,day)}}>
      <label>Trip<select value={tripId} onChange={e=>{pick(e.target.value);setDay(1)}}>
        <option value="">New trip to {place.name}</option>
        {trips.map((t,i)=><option key={t.id} value={t.id}>{t.guide?.name||places[t.dest]?.name} · {t.start||"Flexible dates"} · {t.days} days (#{i+1})</option>)}
      </select></label>
      <label>Day{trip?<select value={day} onChange={e=>setDay(Number(e.target.value))}>
        {Array.from({length:Number(trip.days)},(_,i)=><option key={i} value={i+1}>Day {i+1}{trip.start?" · "+format(trip.start,i):""}</option>)}
      </select>:<input aria-label="Day" type="number" required min="1" max="365" value={day} onChange={e=>setDay(e.target.value===""?"":Number(e.target.value))}/>}</label>
      <button className="primary">{exists?"Already added · View day "+day:"Add to my trip"}</button>
    </form>
  </>;
}
