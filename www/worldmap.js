// Реальные аэропорты ICAO (наш выбор из 100+)
export const AIRPORTS = [
  // Европа
  {icao:'EGLL',name:'London Heathrow',lat:51.4700,lon:-0.4543,city:'London',country:'UK',elevation:83},
  {icao:'LFPG',name:'Charles de Gaulle',lat:49.0097,lon:2.5479,city:'Paris',country:'FR',elevation:119},
  {icao:'EDDF',name:'Frankfurt',lat:50.0333,lon:8.5706,city:'Frankfurt',country:'DE',elevation:111},
  {icao:'LEMD',name:'Madrid Barajas',lat:40.4719,lon:-3.5626,city:'Madrid',country:'ES',elevation:610},
  {icao:'LIRF',name:'Rome Fiumicino',lat:41.8001,lon:12.2389,city:'Rome',country:'IT',elevation:15},
  {icao:'EHAM',name:'Amsterdam Schiphol',lat:52.3086,lon:4.7639,city:'Amsterdam',country:'NL',elevation:-3},
  {icao:'UUEE',name:'Moscow Sheremetyevo',lat:55.9726,lon:37.4146,city:'Moscow',country:'RU',elevation:192},
  {icao:'UUDD',name:'Moscow Domodedovo',lat:55.4088,lon:37.9064,city:'Moscow',country:'RU',elevation:179},
  {icao:'ULLI',name:'St Petersburg Pulkovo',lat:59.8003,lon:30.2625,city:'St Petersburg',country:'RU',elevation:24},
  // Азия
  {icao:'RJTT',name:'Tokyo Haneda',lat:35.5494,lon:139.7798,city:'Tokyo',country:'JP',elevation:11},
  {icao:'RKSI',name:'Seoul Incheon',lat:37.4602,lon:126.4407,city:'Seoul',country:'KR',elevation:7},
  {icao:'ZBAA',name:'Beijing Capital',lat:40.0801,lon:116.5846,city:'Beijing',country:'CN',elevation:35},
  {icao:'VHHH',name:'Hong Kong',lat:22.3080,lon:113.9185,city:'Hong Kong',country:'HK',elevation:9},
  {icao:'WSSS',name:'Singapore Changi',lat:1.3644,lon:103.9915,city:'Singapore',country:'SG',elevation:7},
  {icao:'OMDB',name:'Dubai',lat:25.2532,lon:55.3657,city:'Dubai',country:'AE',elevation:62},
  {icao:'VIDP',name:'Delhi',lat:28.5562,lon:77.1000,city:'Delhi',country:'IN',elevation:237},
  // Америка
  {icao:'KJFK',name:'New York JFK',lat:40.6413,lon:-73.7781,city:'New York',country:'US',elevation:4},
  {icao:'KLAX',name:'Los Angeles',lat:33.9425,lon:-118.4081,city:'Los Angeles',country:'US',elevation:38},
  {icao:'KATL',name:'Atlanta Hartsfield',lat:33.6407,lon:-84.4277,city:'Atlanta',country:'US',elevation:313},
  {icao:'KORD',name:'Chicago O\'Hare',lat:41.9742,lon:-87.9073,city:'Chicago',country:'US',elevation:201},
  {icao:'CYYZ',name:'Toronto Pearson',lat:43.6777,lon:-79.6248,city:'Toronto',country:'CA',elevation:173},
  {icao:'SBGR',name:'São Paulo Guarulhos',lat:-23.4356,lon:-46.4731,city:'São Paulo',country:'BR',elevation:750},
  // Океания/Африка
  {icao:'YSSY',name:'Sydney',lat:-33.9399,lon:151.1753,city:'Sydney',country:'AU',elevation:21},
  {icao:'FAOR',name:'Johannesburg OR Tambo',lat:-26.1392,lon:28.2460,city:'Johannesburg',country:'ZA',elevation:1694},
  {icao:'HECA',name:'Cairo',lat:30.1219,lon:31.4056,city:'Cairo',country:'EG',elevation:116},
  // СНГ
  {icao:'UACC',name:'Astana',lat:51.0222,lon:71.4669,city:'Astana',country:'KZ',elevation:355},
  {icao:'UAAA',name:'Almaty',lat:43.3521,lon:77.0405,city:'Almaty',country:'KZ',elevation:681},
  {icao:'UTTT',name:'Tashkent',lat:41.2579,lon:69.2812,city:'Tashkent',country:'UZ',elevation:447},
  {icao:'UGGG',name:'Baku',lat:40.4675,lon:50.0467,city:'Baku',country:'AZ',elevation:3},
  {icao:'UMMS',name:'Minsk',lat:53.8825,lon:28.0307,city:'Minsk',country:'BY',elevation:204},
  {icao:'UKBB',name:'Kyiv Boryspil',lat:50.3450,lon:30.8947,city:'Kyiv',country:'UA',elevation:130},
];

// Great circle distance (km)
export function distance(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const h = Math.sin(dLat/2)**2 + Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Bearing (degrees)
export function bearing(a, b) {
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const y = Math.sin(dLon) * Math.cos(lat2);
  const x = Math.cos(lat1)*Math.sin(lat2) - Math.sin(lat1)*Math.cos(lat2)*Math.cos(dLon);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

// ETE (estimated time en route) hours for given speed km/h
export function ete(distKm, speedKmh) {
  return distKm / speedKmh;
}
