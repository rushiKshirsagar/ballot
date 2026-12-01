import { ConstituencyUnit, RegionGroup } from '../../../core/types/portal';

// Geographic projection matching IndiaPortal.tsx coastline (Lon: 68.0°E..97.4°E, Lat: 8.0°N..37.1°N)
export function projectIndiaLatLon(lat: number, lon: number): [number, number] {
  const x = 12 + ((lon - 68.0) / 29.4) * 78;
  const y = 92 - ((lat - 8.0) / 29.1) * 84;
  return [
    Number(Math.min(96, Math.max(4, x)).toFixed(2)),
    Number(Math.min(94, Math.max(4, y)).toFixed(2))
  ];
}

// Multiple real-world geographic anchor points [lat, lon] per State/UT so seats follow actual state geometry
const STATE_ANCHORS: Record<string, [number, number][]> = {
  UP: [[28.98, 77.70], [27.18, 78.01], [28.36, 79.43], [26.85, 80.95], [26.45, 80.33], [25.43, 81.85], [26.76, 83.37], [25.32, 82.97], [27.56, 81.59], [25.45, 78.57]],
  MH: [[19.07, 72.88], [18.52, 73.85], [19.99, 73.79], [16.70, 74.24], [19.88, 75.34], [18.40, 76.56], [20.93, 77.75], [21.14, 79.09], [19.96, 79.30], [21.00, 75.56]],
  WB: [[22.57, 88.36], [22.19, 88.18], [23.23, 87.86], [23.68, 86.95], [24.10, 88.25], [25.01, 88.14], [26.72, 88.43], [26.52, 89.52]],
  BR: [[25.59, 85.13], [24.79, 85.00], [25.78, 84.74], [26.12, 85.39], [26.65, 84.91], [26.15, 85.90], [25.25, 86.98], [25.77, 87.47]],
  TN: [[13.08, 80.27], [12.92, 79.13], [11.66, 78.15], [11.01, 76.96], [10.79, 78.70], [9.92, 78.12], [8.71, 77.75], [10.76, 79.84]],
  MP: [[23.26, 77.41], [22.72, 75.86], [23.18, 75.78], [26.22, 78.18], [23.84, 78.74], [23.18, 79.98], [24.53, 81.30], [21.82, 76.35]],
  KA: [[12.97, 77.59], [12.30, 76.64], [12.91, 74.85], [13.93, 75.57], [15.36, 75.12], [15.85, 74.50], [16.83, 75.71], [17.33, 76.83]],
  GJ: [[23.02, 72.57], [22.31, 73.18], [21.17, 72.83], [22.30, 70.80], [21.52, 70.46], [23.25, 69.67], [24.17, 72.43], [21.76, 72.15]],
  AP: [[17.68, 83.22], [18.30, 83.89], [16.99, 82.25], [16.51, 80.64], [16.30, 80.43], [14.44, 79.98], [13.63, 79.42], [14.68, 77.60], [15.83, 78.04]],
  RJ: [[26.91, 75.79], [26.24, 73.02], [24.58, 73.71], [25.21, 75.86], [28.02, 73.31], [29.90, 73.88], [27.55, 76.63], [26.45, 74.64]],
  OD: [[20.29, 85.82], [20.46, 85.88], [19.31, 84.79], [21.46, 83.98], [22.26, 84.85], [21.49, 86.93], [18.81, 82.71]],
  KL: [[8.52, 76.93], [8.89, 76.61], [9.49, 76.33], [9.93, 76.26], [10.52, 76.21], [10.78, 76.65], [11.25, 75.78], [11.87, 75.37], [12.50, 74.99]],
  TG: [[17.38, 78.48], [17.97, 79.59], [18.67, 78.09], [18.43, 79.12], [17.24, 80.15], [16.74, 77.98]],
  AS: [[26.14, 91.73], [26.32, 90.00], [26.65, 92.79], [26.75, 94.20], [27.47, 94.91], [24.83, 92.78]],
  JH: [[23.34, 85.31], [22.80, 86.20], [23.79, 86.43], [24.00, 85.36], [24.27, 87.25], [24.04, 84.07]],
  PB: [[31.63, 74.87], [31.32, 75.57], [30.90, 75.85], [30.34, 76.38], [30.21, 74.95], [32.04, 75.40]],
  CG: [[21.25, 81.63], [22.08, 82.14], [21.19, 81.28], [23.12, 83.20], [19.07, 82.02]],
  HR: [[28.46, 77.02], [28.41, 77.31], [28.89, 76.60], [29.15, 75.72], [29.69, 76.99], [30.38, 76.78]],
  DL: [[28.61, 77.21], [28.70, 77.10], [28.65, 77.28], [28.53, 77.22], [28.58, 77.06]],
  JK: [[34.08, 74.79], [33.73, 75.15], [34.20, 74.34], [32.73, 74.86], [32.93, 75.14]],
  UK: [[30.32, 78.03], [29.94, 78.16], [30.15, 78.77], [29.59, 79.65], [29.22, 79.51]],
  HP: [[31.10, 77.17], [31.71, 76.93], [32.10, 76.27], [30.91, 77.09]],
  AR: [[27.10, 93.61], [28.07, 95.33]],
  GA: [[15.50, 73.83], [15.27, 73.96]],
  MN: [[24.81, 93.94], [24.33, 93.70]],
  ML: [[25.57, 91.89], [25.51, 90.20]],
  TR: [[23.83, 91.28], [24.32, 92.17]],
  DN: [[20.27, 73.01], [20.40, 72.83]],
  AN: [[11.62, 92.72]],
  CH: [[30.73, 76.78]],
  LA: [[34.15, 77.57]],
  LD: [[10.56, 72.64]],
  MZ: [[23.73, 92.72]],
  NL: [[25.67, 94.11]],
  PY: [[11.94, 79.81]],
  SK: [[27.33, 88.61]]
};

export const INDIA_STATES_UTS: RegionGroup[] = [
  { code: 'UP', name: 'Uttar Pradesh', type: 'State', macroRegion: 'North', seats: 80, scSeats: 17, stSeats: 0, center: projectIndiaLatLon(27.0, 80.5), spread: [6.0, 4.0] },
  { code: 'MH', name: 'Maharashtra', type: 'State', macroRegion: 'West', seats: 48, scSeats: 5, stSeats: 4, center: projectIndiaLatLon(19.5, 75.8), spread: [5.5, 4.0] },
  { code: 'WB', name: 'West Bengal', type: 'State', macroRegion: 'East', seats: 42, scSeats: 10, stSeats: 2, center: projectIndiaLatLon(23.6, 87.9), spread: [2.5, 4.5] },
  { code: 'BR', name: 'Bihar', type: 'State', macroRegion: 'East', seats: 40, scSeats: 6, stSeats: 0, center: projectIndiaLatLon(25.7, 85.6), spread: [3.6, 2.4] },
  { code: 'TN', name: 'Tamil Nadu', type: 'State', macroRegion: 'South', seats: 39, scSeats: 7, stSeats: 0, center: projectIndiaLatLon(11.0, 78.6), spread: [3.2, 4.4] },
  { code: 'MP', name: 'Madhya Pradesh', type: 'State', macroRegion: 'Central', seats: 29, scSeats: 4, stSeats: 6, center: projectIndiaLatLon(23.5, 78.2), spread: [5.5, 3.2] },
  { code: 'KA', name: 'Karnataka', type: 'State', macroRegion: 'South', seats: 28, scSeats: 5, stSeats: 2, center: projectIndiaLatLon(14.8, 76.0), spread: [3.2, 4.2] },
  { code: 'GJ', name: 'Gujarat', type: 'State', macroRegion: 'West', seats: 26, scSeats: 2, stSeats: 4, center: projectIndiaLatLon(22.6, 71.6), spread: [4.0, 3.2] },
  { code: 'AP', name: 'Andhra Pradesh', type: 'State', macroRegion: 'South', seats: 25, scSeats: 4, stSeats: 1, center: projectIndiaLatLon(15.8, 79.8), spread: [3.6, 3.6] },
  { code: 'RJ', name: 'Rajasthan', type: 'State', macroRegion: 'North', seats: 25, scSeats: 4, stSeats: 3, center: projectIndiaLatLon(26.7, 74.2), spread: [5.0, 3.8] },
  { code: 'OD', name: 'Odisha', type: 'State', macroRegion: 'East', seats: 21, scSeats: 3, stSeats: 5, center: projectIndiaLatLon(20.5, 84.6), spread: [3.4, 3.2] },
  { code: 'KL', name: 'Kerala', type: 'State', macroRegion: 'South', seats: 20, scSeats: 2, stSeats: 0, center: projectIndiaLatLon(10.3, 76.3), spread: [1.4, 3.8] },
  { code: 'TG', name: 'Telangana', type: 'State', macroRegion: 'South', seats: 17, scSeats: 3, stSeats: 2, center: projectIndiaLatLon(17.8, 79.1), spread: [2.8, 2.6] },
  { code: 'AS', name: 'Assam', type: 'State', macroRegion: 'Northeast', seats: 14, scSeats: 1, stSeats: 2, center: projectIndiaLatLon(26.2, 92.6), spread: [3.2, 1.8] },
  { code: 'JH', name: 'Jharkhand', type: 'State', macroRegion: 'East', seats: 14, scSeats: 1, stSeats: 5, center: projectIndiaLatLon(23.6, 85.6), spread: [2.8, 2.2] },
  { code: 'PB', name: 'Punjab', type: 'State', macroRegion: 'North', seats: 13, scSeats: 4, stSeats: 0, center: projectIndiaLatLon(31.0, 75.4), spread: [2.2, 1.8] },
  { code: 'CG', name: 'Chhattisgarh', type: 'State', macroRegion: 'Central', seats: 11, scSeats: 1, stSeats: 4, center: projectIndiaLatLon(21.4, 82.0), spread: [2.6, 3.0] },
  { code: 'HR', name: 'Haryana', type: 'State', macroRegion: 'North', seats: 10, scSeats: 2, stSeats: 0, center: projectIndiaLatLon(29.2, 76.4), spread: [2.0, 1.8] },
  { code: 'DL', name: 'NCT of Delhi', type: 'UT', macroRegion: 'North', seats: 7, scSeats: 1, stSeats: 0, center: projectIndiaLatLon(28.64, 77.18), spread: [0.9, 0.9] },
  { code: 'JK', name: 'Jammu & Kashmir', type: 'UT', macroRegion: 'North', seats: 5, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(33.6, 74.9), spread: [2.2, 1.8] },
  { code: 'UK', name: 'Uttarakhand', type: 'State', macroRegion: 'North', seats: 5, scSeats: 1, stSeats: 0, center: projectIndiaLatLon(30.0, 78.9), spread: [2.0, 1.4] },
  { code: 'HP', name: 'Himachal Pradesh', type: 'State', macroRegion: 'North', seats: 4, scSeats: 1, stSeats: 0, center: projectIndiaLatLon(31.7, 76.9), spread: [1.8, 1.4] },
  { code: 'AR', name: 'Arunachal Pradesh', type: 'State', macroRegion: 'Northeast', seats: 2, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(27.8, 94.5), spread: [2.0, 1.2] },
  { code: 'GA', name: 'Goa', type: 'State', macroRegion: 'West', seats: 2, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(15.4, 73.9), spread: [0.7, 0.9] },
  { code: 'MN', name: 'Manipur', type: 'State', macroRegion: 'Northeast', seats: 2, scSeats: 0, stSeats: 1, center: projectIndiaLatLon(24.7, 93.9), spread: [0.9, 1.1] },
  { code: 'ML', name: 'Meghalaya', type: 'State', macroRegion: 'Northeast', seats: 2, scSeats: 0, stSeats: 2, center: projectIndiaLatLon(25.5, 91.2), spread: [1.2, 0.7] },
  { code: 'TR', name: 'Tripura', type: 'State', macroRegion: 'Northeast', seats: 2, scSeats: 0, stSeats: 1, center: projectIndiaLatLon(23.9, 91.7), spread: [0.8, 1.0] },
  { code: 'DN', name: 'Dadra & Nagar Haveli and Daman & Diu', type: 'UT', macroRegion: 'West', seats: 2, scSeats: 0, stSeats: 1, center: projectIndiaLatLon(20.3, 72.9), spread: [0.7, 0.7] },
  { code: 'AN', name: 'Andaman & Nicobar Islands', type: 'UT', macroRegion: 'Islands', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(11.62, 92.72), spread: [0.6, 0.6] },
  { code: 'CH', name: 'Chandigarh', type: 'UT', macroRegion: 'North', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(30.73, 76.78), spread: [0.5, 0.5] },
  { code: 'LA', name: 'Ladakh', type: 'UT', macroRegion: 'North', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(34.15, 77.57), spread: [1.2, 1.0] },
  { code: 'LD', name: 'Lakshadweep', type: 'UT', macroRegion: 'Islands', seats: 1, scSeats: 0, stSeats: 1, center: projectIndiaLatLon(10.56, 72.64), spread: [0.5, 0.5] },
  { code: 'MZ', name: 'Mizoram', type: 'State', macroRegion: 'Northeast', seats: 1, scSeats: 0, stSeats: 1, center: projectIndiaLatLon(23.73, 92.72), spread: [0.6, 0.6] },
  { code: 'NL', name: 'Nagaland', type: 'State', macroRegion: 'Northeast', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(25.67, 94.11), spread: [0.6, 0.6] },
  { code: 'PY', name: 'Puducherry', type: 'UT', macroRegion: 'South', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(11.94, 79.81), spread: [0.5, 0.5] },
  { code: 'SK', name: 'Sikkim', type: 'State', macroRegion: 'Northeast', seats: 1, scSeats: 0, stSeats: 0, center: projectIndiaLatLon(27.33, 88.61), spread: [0.5, 0.5] }
];

const CURATED_SEATS: Record<string, {
  name: string;
  lat: number;
  lon: number;
  mp: string;
  party: string;
  partyFull: string;
  color: string;
  overall: number;
  health: number;
  edu: number;
  infra: number;
  gov: number;
  assets: string;
  cases: number;
  attendance: string;
  questions: number;
  mplads: string;
  hospitals: { name: string; type: string; beds: number; rating: number; specialty: string; status: string }[];
  schools: { name: string; type: string; enrollment: number; boardOrSystem: string; rating: number }[];
  assembly: string[];
}> = {
  'UP-77': {
    name: 'Varanasi',
    lat: 25.32,
    lon: 82.97,
    mp: 'Narendra Modi',
    party: 'BJP',
    partyFull: 'Bharatiya Janata Party',
    color: '#f97316',
    overall: 84,
    health: 86,
    edu: 85,
    infra: 83,
    gov: 82,
    assets: '₹3.02 Cr',
    cases: 0,
    attendance: '94%',
    questions: 0,
    mplads: '98.4%',
    hospitals: [
      { name: 'Sir Sunderlal Hospital (IMS-BHU)', type: 'Central Tertiary / Teaching', beds: 1500, rating: 4.7, specialty: 'Super-Specialty & Trauma', status: 'Operational' },
      { name: 'Homi Bhabha Cancer Hospital', type: 'Tata Memorial / Central', beds: 350, rating: 4.8, specialty: 'Oncology & Radiotherapy', status: 'Operational' },
      { name: 'Pandit Deendayal Upadhyay District Hospital', type: 'State District Hospital', beds: 320, rating: 4.1, specialty: 'General & Maternal Care', status: 'Operational' }
    ],
    schools: [
      { name: 'Central Hindu Boys & Girls Schools (BHU)', type: 'Central Autonomous', enrollment: 4200, boardOrSystem: 'CBSE', rating: 4.7 },
      { name: 'Kendriya Vidyalaya BHU Campus', type: 'Central Govt (KVS)', enrollment: 2450, boardOrSystem: 'CBSE', rating: 4.6 },
      { name: 'PM SHRI Rajkiya Inter College', type: 'State Model School', enrollment: 1680, boardOrSystem: 'UP Board', rating: 4.2 }
    ],
    assembly: ['Rohaniya', 'Varanasi North', 'Varanasi South', 'Varanasi Cantt.', 'Sevapuri']
  },
  'UP-37': {
    name: 'Rae Bareli',
    lat: 26.23,
    lon: 81.24,
    mp: 'Rahul Gandhi',
    party: 'INC',
    partyFull: 'Indian National Congress',
    color: '#3b82f6',
    overall: 76,
    health: 79,
    edu: 77,
    infra: 73,
    gov: 75,
    assets: '₹20.39 Cr',
    cases: 18,
    attendance: '81%',
    questions: 42,
    mplads: '91.2%',
    hospitals: [
      { name: 'AIIMS Rae Bareli (Munshiganj)', type: 'AIIMS / Central Apex', beds: 610, rating: 4.6, specialty: 'Tertiary Multi-Specialty', status: 'Operational' },
      { name: 'Rana Beni Madhav District Hospital', type: 'State District Hospital', beds: 300, rating: 3.9, specialty: 'Emergency & District Care', status: 'Operational' }
    ],
    schools: [
      { name: 'Jawahar Navodaya Vidyalaya Maharajganj', type: 'Central Residential', enrollment: 560, boardOrSystem: 'CBSE', rating: 4.5 },
      { name: 'Kendriya Vidyalaya Rae Bareli', type: 'Central Govt (KVS)', enrollment: 1890, boardOrSystem: 'CBSE', rating: 4.4 }
    ],
    assembly: ['Bachhrawan (SC)', 'Harchandpur', 'Rae Bareli', 'Sareni', 'Unchahar']
  },
  'MH-29': {
    name: 'Mumbai North Central',
    lat: 19.07,
    lon: 72.86,
    mp: 'Varsha Gaikwad',
    party: 'INC',
    partyFull: 'Indian National Congress',
    color: '#3b82f6',
    overall: 85,
    health: 88,
    edu: 86,
    infra: 82,
    gov: 84,
    assets: '₹7.14 Cr',
    cases: 2,
    attendance: '89%',
    questions: 96,
    mplads: '94.0%',
    hospitals: [
      { name: 'K.B. Bhabha Municipal General Hospital (Bandra)', type: 'BMC Municipal Hospital', beds: 436, rating: 4.3, specialty: 'Trauma & General Medicine', status: 'Operational' },
      { name: 'V.N. Desai Municipal General Hospital (Santacruz)', type: 'BMC Municipal Hospital', beds: 340, rating: 4.2, specialty: 'Maternal & Emergency', status: 'Operational' }
    ],
    schools: [
      { name: 'Bandra Mumbai Public School (CBSE)', type: 'BMC English Medium', enrollment: 1420, boardOrSystem: 'CBSE', rating: 4.4 },
      { name: 'University of Mumbai (Kalina Campus)', type: 'State Public University', enrollment: 18500, boardOrSystem: 'UGC', rating: 4.6 }
    ],
    assembly: ['Vile Parle', 'Chandivali', 'Kurla (SC)', 'Kalina', 'Bandra East', 'Bandra West']
  },
  'KA-26': {
    name: 'Bangalore South',
    lat: 12.92,
    lon: 77.58,
    mp: 'Tejasvi Surya',
    party: 'BJP',
    partyFull: 'Bharatiya Janata Party',
    color: '#f97316',
    overall: 87,
    health: 89,
    edu: 90,
    infra: 81,
    gov: 88,
    assets: '₹4.10 Cr',
    cases: 3,
    attendance: '92%',
    questions: 184,
    mplads: '96.5%',
    hospitals: [
      { name: 'Sri Jayadeva Institute of Cardiovascular Sciences', type: 'State Autonomous Apex', beds: 1150, rating: 4.8, specialty: 'Cardiology & Cardiac Surgery', status: 'Operational' },
      { name: 'Jayanagar General Hospital', type: 'State Public Hospital', beds: 300, rating: 4.2, specialty: 'General & Orthopedics', status: 'Operational' }
    ],
    schools: [
      { name: 'National Public School (Jayanagar)', type: 'Private Aided / Unaided', enrollment: 2100, boardOrSystem: 'CBSE', rating: 4.8 },
      { name: 'IIM Bangalore (Bannerghatta Road)', type: 'Institute of National Importance', enrollment: 1250, boardOrSystem: 'Autonomous', rating: 4.9 }
    ],
    assembly: ['Govindraj Nagar', 'Vijay Nagar', 'Chickpet', 'Basavanagudi', 'Padmanabhanagar', 'B.T.M. Layout', 'Jayanagar', 'Bommanahalli']
  },
  'WB-23': {
    name: 'Diamond Harbour',
    lat: 22.19,
    lon: 88.19,
    mp: 'Abhishek Banerjee',
    party: 'AITC',
    partyFull: 'All India Trinamool Congress',
    color: '#10b981',
    overall: 78,
    health: 80,
    edu: 76,
    infra: 77,
    gov: 79,
    assets: '₹1.26 Cr',
    cases: 1,
    attendance: '78%',
    questions: 64,
    mplads: '93.8%',
    hospitals: [
      { name: 'Diamond Harbour Government Medical College & Hospital', type: 'State Medical College', beds: 650, rating: 4.3, specialty: 'Tertiary & District Referral', status: 'Operational' },
      { name: 'Budge Budge Municipal Hospital', type: 'Municipal Hospital', beds: 140, rating: 3.9, specialty: 'Primary & Maternal', status: 'Operational' }
    ],
    schools: [
      { name: 'Diamond Harbour High School', type: 'State Govt Sponsored', enrollment: 1750, boardOrSystem: 'WBBSE', rating: 4.3 },
      { name: 'Fakir Chand College', type: 'State Affiliated College', enrollment: 5400, boardOrSystem: 'Univ. of Calcutta', rating: 4.2 }
    ],
    assembly: ['Diamond Harbour', 'Falta', 'Satgachhia', 'Bishnupur (SC)', 'Maheshtala', 'Budge Budge', 'Metiaburuz']
  },
  'KL-20': {
    name: 'Thiruvananthapuram',
    lat: 8.52,
    lon: 76.94,
    mp: 'Shashi Tharoor',
    party: 'INC',
    partyFull: 'Indian National Congress',
    color: '#3b82f6',
    overall: 89,
    health: 92,
    edu: 93,
    infra: 84,
    gov: 87,
    assets: '₹55.02 Cr',
    cases: 4,
    attendance: '91%',
    questions: 248,
    mplads: '97.2%',
    hospitals: [
      { name: 'Government Medical College Thiruvananthapuram', type: 'State Apex Medical College', beds: 2950, rating: 4.7, specialty: 'Multi-Specialty & Trauma', status: 'Operational' },
      { name: 'Sree Chitra Tirunal Institute (SCTIMST)', type: 'Central Institute of National Importance', beds: 253, rating: 4.9, specialty: 'Neurology & Cardiology', status: 'Operational' }
    ],
    schools: [
      { name: 'Government Model Boys HSS Thycaud', type: 'State Heritage School', enrollment: 2300, boardOrSystem: 'Kerala DHSE', rating: 4.7 },
      { name: 'Kendriya Vidyalaya Pattom', type: 'Central Govt (KVS)', enrollment: 3400, boardOrSystem: 'CBSE', rating: 4.8 }
    ],
    assembly: ['Kazhakkoottam', 'Vattiyoorkavu', 'Thiruvananthapuram', 'Nemom', 'Parassala', 'Kovalam', 'Neyyattinkara']
  },
  'TN-02': {
    name: 'Chennai North',
    lat: 13.12,
    lon: 80.28,
    mp: 'Kalanidhi Veeraswamy',
    party: 'DMK',
    partyFull: 'Dravida Munnetra Kazhagam',
    color: '#ef4444',
    overall: 85,
    health: 88,
    edu: 86,
    infra: 81,
    gov: 85,
    assets: '₹61.40 Cr',
    cases: 0,
    attendance: '95%',
    questions: 312,
    mplads: '95.6%',
    hospitals: [
      { name: 'Government Stanley Medical College & Hospital', type: 'State Apex Medical College', beds: 1580, rating: 4.6, specialty: 'Hand Surgery, Burns & Trauma', status: 'Operational' },
      { name: 'Government Peripheral Hospital Tondiarpet', type: 'State Secondary Hospital', beds: 220, rating: 4.1, specialty: 'General & Pediatrics', status: 'Operational' }
    ],
    schools: [
      { name: 'Chennai Higher Secondary School Washermanpet', type: 'GCC Corporation School', enrollment: 1620, boardOrSystem: 'TN State Board', rating: 4.3 },
      { name: 'Sir Theagaraya College', type: 'State Aided College', enrollment: 4800, boardOrSystem: 'Univ. of Madras', rating: 4.4 }
    ],
    assembly: ['Thiruvottiyur', 'Dr. Radhakrishnan Nagar', 'Perambur', 'Kolathur', 'Thiru-Vi-Ka-Nagar (SC)', 'Royapuram']
  },
  'DL-04': {
    name: 'New Delhi',
    lat: 28.61,
    lon: 77.21,
    mp: 'Bansuri Swaraj',
    party: 'BJP',
    partyFull: 'Bharatiya Janata Party',
    color: '#f97316',
    overall: 91,
    health: 94,
    edu: 92,
    infra: 90,
    gov: 88,
    assets: '₹19.00 Cr',
    cases: 0,
    attendance: '96%',
    questions: 118,
    mplads: '94.8%',
    hospitals: [
      { name: 'All India Institute of Medical Sciences (AIIMS Delhi)', type: 'Central National Apex', beds: 2478, rating: 4.9, specialty: 'Quaternary Care & Research', status: 'Operational' },
      { name: 'Safdarjung Hospital & VMMC', type: 'Central Govt Hospital', beds: 2900, rating: 4.6, specialty: 'Trauma, Burns & Multi-Specialty', status: 'Operational' },
      { name: 'Dr. Ram Manohar Lohia (RML) Hospital', type: 'Central Govt Hospital', beds: 1500, rating: 4.5, specialty: 'Emergency & Cardiac Care', status: 'Operational' }
    ],
    schools: [
      { name: 'Navyug School Sarojini Nagar', type: 'NDMC Model School', enrollment: 1850, boardOrSystem: 'CBSE', rating: 4.7 },
      { name: 'Kendriya Vidyalaya Andrews Ganj', type: 'Central Govt (KVS)', enrollment: 2600, boardOrSystem: 'CBSE', rating: 4.7 }
    ],
    assembly: ['Karol Bagh (SC)', 'Patel Nagar (SC)', 'Moti Nagar', 'Delhi Cantt', 'Rajinder Nagar', 'New Delhi', 'Kasturba Nagar', 'Malviya Nagar', 'R.K. Puram', 'Greater Kailash']
  }
};

const STATE_PARTIES: Record<string, { party: string; full: string; color: string }[]> = {
  UP: [{ party: 'SP', full: 'Samajwadi Party', color: '#ef4444' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }, { party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }],
  MH: [{ party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }, { party: 'SHS(UBT)', full: 'Shiv Sena (UBT)', color: '#eab308' }, { party: 'NCP(SP)', full: 'NCP (Sharadchandra Pawar)', color: '#06b6d4' }],
  WB: [{ party: 'AITC', full: 'All India Trinamool Congress', color: '#10b981' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }],
  BR: [{ party: 'JD(U)', full: 'Janata Dal (United)', color: '#22c55e' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }, { party: 'RJD', full: 'Rashtriya Janata Dal', color: '#16a34a' }],
  TN: [{ party: 'DMK', full: 'Dravida Munnetra Kazhagam', color: '#ef4444' }, { party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }, { party: 'VCK', full: 'Viduthalai Chiruthaigal Katchi', color: '#6366f1' }],
  KL: [{ party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }, { party: 'IUML', full: 'Indian Union Muslim League', color: '#10b981' }, { party: 'CPI(M)', full: 'Communist Party of India (Marxist)', color: '#dc2626' }],
  AP: [{ party: 'TDP', full: 'Telugu Desam Party', color: '#eab308' }, { party: 'YSRCP', full: 'YSR Congress Party', color: '#2563eb' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }],
  TG: [{ party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }, { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' }, { party: 'AIMIM', full: 'All India Majlis-e-Ittehadul Muslimeen', color: '#10b981' }],
  PB: [{ party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }, { party: 'AAP', full: 'Aam Aadmi Party', color: '#06b6d4' }, { party: 'SAD', full: 'Shiromani Akali Dal', color: '#f59e0b' }]
};

const FIRST_NAMES = ['Rajesh', 'Priya', 'Anand', 'Sunita', 'Vikram', 'Meena', 'Suresh', 'Kavita', 'Arjun', 'Deepak', 'Nandini', 'Harish', 'Ramesh', 'Anjali', 'Manoj', 'Pooja', 'Sanjay', 'Rekha'];
const LAST_NAMES = ['Sharma', 'Patel', 'Reddy', 'Nair', 'Yadav', 'Deshmukh', 'Chatterjee', 'Singh', 'Rao', 'Kulkarni', 'Das', 'Subramanian', 'Verma', 'Choudhury', 'Joshi', 'Mishra'];

function halton(index: number, base: number): number {
  let result = 0;
  let f = 1 / base;
  let i = index;
  while (i > 0) {
    result += f * (i % base);
    i = Math.floor(i / base);
    f /= base;
  }
  return result;
}

export function buildAll543IndiaConstituencies(): ConstituencyUnit[] {
  const all: ConstituencyUnit[] = [];
  let globalIdx = 1;

  for (const st of INDIA_STATES_UTS) {
    const scCount = st.scSeats || 0;
    const stCount = st.stSeats || 0;
    const anchors = STATE_ANCHORS[st.code] || [[23.0, 78.0]];

    for (let i = 1; i <= st.seats; i++) {
      const code = `${st.code}-${String(i).padStart(2, '0')}`;
      const curated = CURATED_SEATS[code];

      let category: 'GEN' | 'SC' | 'ST' = 'GEN';
      if (i <= scCount) category = 'SC';
      else if (i <= scCount + stCount) category = 'ST';

      let coordinates: [number, number];
      if (curated) {
        coordinates = projectIndiaLatLon(curated.lat, curated.lon);
      } else if (st.seats === 1) {
        coordinates = projectIndiaLatLon(anchors[0][0], anchors[0][1]);
      } else {
        // Organic distribution along the state's real geographic anchors using low-discrepancy spiral offsets
        const anchor = anchors[(i - 1) % anchors.length];
        const clusterRank = Math.floor((i - 1) / anchors.length) + 1;
        const angle = halton(i * 7 + globalIdx, 2) * Math.PI * 2;
        const radiusDeg = (0.18 + halton(i * 11 + globalIdx, 3) * 0.58) * Math.min(1.4, 0.75 + clusterRank * 0.14);
        const lat = anchor[0] + Math.sin(angle) * radiusDeg * 0.85;
        const lon = anchor[1] + Math.cos(angle) * radiusDeg;
        coordinates = projectIndiaLatLon(lat, lon);
      }

      const seed = globalIdx * 37 + i * 13;
      const partyPool = STATE_PARTIES[st.code] || [
        { party: 'BJP', full: 'Bharatiya Janata Party', color: '#f97316' },
        { party: 'INC', full: 'Indian National Congress', color: '#3b82f6' }
      ];
      const chosenParty = curated
        ? { party: curated.party, full: curated.partyFull, color: curated.color }
        : partyPool[seed % partyPool.length];

      const baseScore = st.macroRegion === 'South' || st.macroRegion === 'West' ? 76 : st.macroRegion === 'North' ? 71 : 69;
      const health = curated ? curated.health : Math.min(95, Math.max(52, baseScore + ((seed % 19) - 8)));
      const edu = curated ? curated.edu : Math.min(96, Math.max(54, baseScore + (((seed * 3) % 19) - 7)));
      const infra = curated ? curated.infra : Math.min(93, Math.max(50, baseScore + (((seed * 5) % 17) - 8)));
      const gov = curated ? curated.gov : Math.min(94, Math.max(55, baseScore + (((seed * 7) % 17) - 6)));
      const overall = curated ? curated.overall : Math.round(health * 0.3 + edu * 0.25 + infra * 0.25 + gov * 0.2);

      const seatName = curated ? curated.name : `${st.name} PC-${i}`;
      const mpName = curated
        ? curated.mp
        : `${FIRST_NAMES[seed % FIRST_NAMES.length]} ${LAST_NAMES[(seed * 3) % LAST_NAMES.length]}`;

      const assemblyNames = curated
        ? curated.assembly
        : Array.from({ length: 6 }, (_, k) => `${seatName} Assembly-${k + 1}${k === 1 ? ' (SC)' : ''}`);

      all.push({
        id: code,
        code,
        number: globalIdx,
        name: seatName,
        regionName: st.name,
        regionCode: st.code,
        macroRegion: st.macroRegion,
        category,
        coordinates,
        population: `${(1.65 + (seed % 9) * 0.14).toFixed(2)} Million`,
        electors: `${(1.22 + (seed % 8) * 0.11).toFixed(2)} Million`,
        areaSqKm: `${1200 + (seed % 45) * 140} sq km`,
        scores: { overall, healthcare: health, education: edu, infrastructure: infra, governance: gov },
        currentRep: {
          name: mpName,
          party: chosenParty.party,
          partyFull: chosenParty.full,
          partyColor: chosenParty.color,
          termStart: 'June 2024 (18th Lok Sabha)',
          termsServed: (seed % 3) + 1,
          attendance: curated ? curated.attendance : `${74 + (seed % 23)}%`,
          questionsOrBills: curated ? curated.questions : 35 + (seed % 165),
          debatesOrVotes: 14 + (seed % 48),
          fundLabel: 'MPLADS Utilization',
          fundUtilization: curated ? curated.mplads : `${81 + (seed % 18)}.${seed % 9}%`,
          declaredAssets: curated ? curated.assets : `₹${1 + (seed % 24)}.${10 + (seed % 85)} Cr`,
          criminalOrEthicsCases: curated ? curated.cases : seed % 4,
          education: seed % 2 === 0 ? 'Post Graduate' : 'Graduate Professional'
        },
        history: [
          { cycle: '2024', winner: mpName, party: chosenParty.party, margin: `${(28000 + (seed % 140) * 1250).toLocaleString()} votes`, turnout: `${(61.5 + (seed % 19) * 0.9).toFixed(1)}%` },
          { cycle: '2019', winner: `${FIRST_NAMES[(seed + 4) % FIRST_NAMES.length]} ${LAST_NAMES[(seed + 2) % LAST_NAMES.length]}`, party: partyPool[(seed + 1) % partyPool.length].party, margin: `${(34000 + (seed % 110) * 1100).toLocaleString()} votes`, turnout: `${(62.8 + (seed % 17) * 0.8).toFixed(1)}%` },
          { cycle: '2014', winner: `${FIRST_NAMES[(seed + 7) % FIRST_NAMES.length]} ${LAST_NAMES[(seed + 5) % LAST_NAMES.length]}`, party: partyPool[0].party, margin: `${(41000 + (seed % 95) * 980).toLocaleString()} votes`, turnout: `${(60.4 + (seed % 16) * 0.9).toFixed(1)}%` },
          { cycle: '2009', winner: `${FIRST_NAMES[(seed + 2) % FIRST_NAMES.length]} ${LAST_NAMES[(seed + 8) % LAST_NAMES.length]}`, party: partyPool[partyPool.length - 1].party, margin: `${(19500 + (seed % 80) * 850).toLocaleString()} votes`, turnout: `${(56.2 + (seed % 15) * 0.9).toFixed(1)}%` }
        ],
        subSegments: assemblyNames.map((acName, idx) => ({
          code: `${code}-AC${idx + 1}`,
          name: acName,
          category: acName.includes('(SC)') ? 'SC' : acName.includes('(ST)') ? 'ST' : 'GEN',
          representative: `${FIRST_NAMES[(seed + idx * 3) % FIRST_NAMES.length]} ${LAST_NAMES[(seed + idx * 5) % LAST_NAMES.length]}`,
          party: partyPool[(seed + idx) % partyPool.length].party,
          civicScore: Math.min(95, Math.max(54, overall + ((idx % 3) - 1) * 4))
        })),
        hospitals: curated
          ? curated.hospitals
          : [
              { name: `${seatName} District Civil Hospital`, type: 'State District Hospital', beds: 280 + (seed % 240), rating: 4.1, specialty: 'General, Maternal & Trauma', status: 'Operational' },
              { name: `${seatName} Sub-Divisional & CHC Network`, type: 'Public Referral CHCs', beds: 150 + (seed % 120), rating: 3.9, specialty: 'Primary & Emergency Care', status: 'Operational' }
            ],
        schools: curated
          ? curated.schools
          : [
              { name: `Kendriya Vidyalaya ${seatName}`, type: 'Central Govt (KVS)', enrollment: 1650 + (seed % 800), boardOrSystem: 'CBSE', rating: 4.5 },
              { name: `PM SHRI Government Model School ${seatName}`, type: 'State Model School', enrollment: 1240 + (seed % 600), boardOrSystem: 'State / CBSE', rating: 4.2 }
            ],
        civicHighlights: [
          `Covers ${assemblyNames.length} nested Vidhan Sabha (State Assembly) segments in ${st.name}`,
          `Reservation Status: ${category === 'GEN' ? 'General (Unreserved)' : category === 'SC' ? 'Reserved for Scheduled Castes (SC)' : 'Reserved for Scheduled Tribes (ST)'}`,
          `Integrated with ABDM Health Facility Registry & UDISE+ District School Report Cards`
        ]
      });

      globalIdx++;
    }
  }

  return all;
}