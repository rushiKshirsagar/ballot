export interface HospitalFacility {
  name: string;
  type: string;
  beds: number;
  rating: number;
  specialty: string;
  status: string;
}

export interface SchoolFacility {
  name: string;
  type: string;
  enrollment: number;
  boardOrSystem: string;
  rating: number;
}

export interface ElectionRecord {
  cycle: string;
  winner: string;
  party: string;
  margin: string;
  turnout: string;
}

export interface SubSegment {
  code: string;
  name: string;
  category: string;
  representative: string;
  party: string;
  civicScore: number;
}

export interface ConstituencyUnit {
  id: string;
  code: string;
  number: number;
  name: string;
  regionName: string; // State / UT
  regionCode: string;
  macroRegion: string; // North, South, Northeast, Midwest, West, etc.
  category: 'GEN' | 'SC' | 'ST' | 'HOUSE' | 'AT-LARGE';
  coordinates: [number, number]; // [x, y] in 0-100 SVG space
  population: string;
  electors: string;
  areaSqKm: string;
  scores: {
    overall: number;
    healthcare: number;
    education: number;
    infrastructure: number;
    governance: number;
  };
  currentRep: {
    name: string;
    party: string;
    partyFull: string;
    partyColor: string;
    termStart: string;
    termsServed: number;
    attendance: string;
    questionsOrBills: number;
    debatesOrVotes: number;
    fundLabel: string;
    fundUtilization: string;
    declaredAssets: string;
    criminalOrEthicsCases: number;
    education: string;
  };
  upperHouseOrSecondary?: {
    title: string;
    members: { name: string; party: string; classOrTerm: string }[];
  };
  history: ElectionRecord[];
  subSegments: SubSegment[];
  hospitals: HospitalFacility[];
  schools: SchoolFacility[];
  civicHighlights: string[];
}

export interface RegionGroup {
  code: string;
  name: string;
  type: 'State' | 'UT' | 'Federal District';
  macroRegion: string;
  seats: number;
  scSeats?: number;
  stSeats?: number;
  center: [number, number];
  spread: [number, number];
  senators?: { name: string; party: string; nextElection: string }[];
}
