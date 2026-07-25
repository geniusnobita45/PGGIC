export interface PageNavTab {
  id: string;
  label: string;
}

export const SCHOOL_PROFILE = {
  name: 'Pandit Guru Prasad Gaya Prasad Inter College',
  shortName: 'PGGIC Nauranga',
  hindiName: 'पंडित गुरु प्रसाद गया प्रसाद इंटर कॉलेज',
  location: 'Nauranga, Ghatampur, Kanpur Nagar, Uttar Pradesh - 209206',
  locality: 'Nauranga, Ghatampur, Kanpur Nagar',
  established: '2013',
  classes: 'VI–XII',
  type: 'Co-educational day school',
  udise: '09340803605',
  facebook: 'https://www.facebook.com/gayaprasad381658/',
  directions: 'https://www.google.com/maps/search/?api=1&query=Pandit+Guru+Prasad+Gaya+Prasad+Inter+College+Nauranga+Kanpur+Nagar+209206',
  publicProfiles: {
    schoolsOrg: 'https://schools.org.in/kanpur-nagar/09340803605/pandit-guru-prasad-gaya-prasad-inter-college.html',
    ddZone: 'https://school.dd.zone/schools/pandit-guru-prasad-gaya-prasad-ic-nauranga-ghatampur',
    justDial: 'https://www.justdial.com/Ghatampur/Pandit-Guru-Prasad-Gaya-Prasad-Inter-College-Nauranga/0512PX512-X512-171001123904-B2J1_BZDET',
  },
} as const;

export const NAV_ITEMS: PageNavTab[] = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'academics', label: 'Academics' },
  { id: 'admissions', label: 'Admissions' },
  { id: 'campus-life', label: 'Student Life' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'contact', label: 'Contact' },
];

export interface StatItem {
  number: string;
  label: string;
  icon: string;
}

export const STATS_DATA: StatItem[] = [
  { number: '2013', label: 'Established', icon: 'GraduationCap' },
  { number: 'VI–XII', label: 'Classes Listed', icon: 'Users' },
  { number: 'Co-Ed', label: 'Day School', icon: 'UserCheck' },
  { number: 'Nauranga', label: 'Kanpur Nagar', icon: 'School' },
  { number: '09340803605', label: 'UDISE Code', icon: 'Trophy' },
];

// The current project uses curated education imagery as visual placeholders.
// Replace these URLs with official college photographs supplied by the institution before launch.
export const IMAGES = {
  heroMain: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?q=80&w=1600&auto=format&fit=crop',
  heroStudents: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=1600&auto=format&fit=crop',
  principal: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1000&auto=format&fit=crop',
  facultyGroup: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=1200&auto=format&fit=crop',
  smartClassroom: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?q=80&w=1000&auto=format&fit=crop',
  scienceLab: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?q=80&w=1000&auto=format&fit=crop',
  computerLab: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1000&auto=format&fit=crop',
  library: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=1000&auto=format&fit=crop',
  auditorium: 'https://images.unsplash.com/photo-1469488865564-c2de10f69f96?q=80&w=1000&auto=format&fit=crop',
  transport: 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?q=80&w=1000&auto=format&fit=crop',
  sportsGround: 'https://images.unsplash.com/photo-1526232761682-d26e03ac148e?q=80&w=1000&auto=format&fit=crop',
  medicalRoom: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?q=80&w=1000&auto=format&fit=crop',
  culturalEvent: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=1000&auto=format&fit=crop',
  trophyWin: 'https://images.unsplash.com/photo-1567427017947-545c5f8d16ad?q=80&w=1000&auto=format&fit=crop',
  sportsDay: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop',
  studentsStudying: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=1000&auto=format&fit=crop',
  chessPlayer: 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=1000&auto=format&fit=crop',
  runningTrack: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?q=80&w=1000&auto=format&fit=crop',
  debateComp: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?q=80&w=1000&auto=format&fit=crop',
  campusAerial: 'https://images.unsplash.com/photo-1562774053-701939374585?q=80&w=1000&auto=format&fit=crop',
  yogaDay: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?q=80&w=1000&auto=format&fit=crop',
  studentAvatar: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?q=80&w=300&auto=format&fit=crop',
};

export const CORE_VALUES = [
  {
    title: 'Discipline',
    description: 'Building regular study habits, punctuality and responsible conduct.',
    icon: 'ShieldCheck',
  },
  {
    title: 'Learning',
    description: 'Strengthening understanding through consistent classroom practice and guidance.',
    icon: 'Award',
  },
  {
    title: 'Respect',
    description: 'Valuing teachers, classmates, families and the wider community.',
    icon: 'Users',
  },
  {
    title: 'Curiosity',
    description: 'Encouraging questions, observation and thoughtful problem-solving.',
    icon: 'Lightbulb',
  },
  {
    title: 'Community',
    description: 'Growing together through participation, cooperation and shared responsibility.',
    icon: 'HeartHandshake',
  },
  {
    title: 'Accountability',
    description: 'Taking ownership of choices, effort and academic progress.',
    icon: 'CheckCircle2',
  },
];

export const JOURNEY_TIMELINE = [
  { year: '2013', text: 'The college was established in Nauranga, Kanpur Nagar.' },
  { year: 'VI–VIII', text: 'Middle-school learning builds strong academic foundations.' },
  { year: 'IX–X', text: 'Secondary classes focus on subject understanding and examination readiness.' },
  { year: 'XI–XII', text: 'Senior-secondary study supports focused academic progression.' },
  { year: 'Co-Ed', text: 'The public school profile lists the institution as co-educational.' },
  { year: 'Today', text: 'The college continues serving students from Nauranga and nearby communities.' },
];

export const STREAMS = [
  {
    id: 'middle',
    title: 'Middle School · VI–VIII',
    subjects: 'Foundation-building across languages, mathematics, science, social studies and general learning.',
    icon: 'BookOpenCheck',
  },
  {
    id: 'secondary',
    title: 'Secondary · IX–X',
    subjects: 'Structured subject learning, regular practice and preparation for secondary-level examinations.',
    icon: 'Atom',
  },
  {
    id: 'senior-secondary',
    title: 'Senior Secondary · XI–XII',
    subjects: 'Focused study for higher-secondary learners. Confirm current subjects and combinations with the college office.',
    icon: 'Building2',
  },
  {
    id: 'development',
    title: 'Student Development',
    subjects: 'Academic discipline, communication, participation and responsible citizenship alongside classroom learning.',
    icon: 'Laptop',
  },
];

export const GALLERY_ITEMS = [
  { id: '1', title: 'Learning Environment', category: 'Campus', image: IMAGES.campusAerial },
  { id: '2', title: 'Collaborative Study', category: 'Academics', image: IMAGES.studentsStudying },
  { id: '3', title: 'Science Learning', category: 'Academics', image: IMAGES.scienceLab },
  { id: '4', title: 'Cultural Participation', category: 'Events', image: IMAGES.culturalEvent },
  { id: '5', title: 'Student Achievement', category: 'Achievements', image: IMAGES.trophyWin },
  { id: '6', title: 'Sports and Fitness', category: 'Sports', image: IMAGES.sportsGround },
  { id: '7', title: 'Digital Learning', category: 'Academics', image: IMAGES.computerLab },
  { id: '8', title: 'Speaking and Expression', category: 'Events', image: IMAGES.debateComp },
];

export const FAQS = [
  {
    question: 'Which classes are listed for the college?',
    answer: 'Public school-directory information lists classes VI through XII. Families should confirm current class availability directly with the college before applying.',
  },
  {
    question: 'Where is the college located?',
    answer: 'The college is listed in Nauranga, Bhitergaon block, Kanpur Nagar district, Uttar Pradesh, PIN 209206.',
  },
  {
    question: 'Is the college co-educational?',
    answer: 'Yes. Public school profiles list the institution as a co-educational day school.',
  },
  {
    question: 'What is the UDISE code?',
    answer: 'The listed UDISE code is 09340803605.',
  },
  {
    question: 'How can I confirm fees, subjects or admission dates?',
    answer: 'These details may change by session. Please visit the college office or contact the institution through its official Facebook page before making any decision.',
  },
  {
    question: 'Are the photographs on this prototype official?',
    answer: 'The current design uses representative education photographs. Replace them with approved college photographs before publishing the final website.',
  },
];
