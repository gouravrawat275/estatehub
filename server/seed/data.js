const admin = {
  name: 'EstateHub Admin',
  email: 'admin@estatehub.com',
  phone: '9800000000',
  password: 'Admin@12345',
  role: 'ADMIN',
  avatar: 'https://i.pravatar.cc/300?img=68',
};

const owners = [
  { name: 'Rajesh Sharma', email: 'rajesh.sharma@estatehub.com', phone: '9811023456', password: 'Owner@1234', avatar: 'https://i.pravatar.cc/300?img=12' },
  { name: 'Priya Malhotra', email: 'priya.malhotra@estatehub.com', phone: '9822034567', password: 'Owner@1234', avatar: 'https://i.pravatar.cc/300?img=32' },
  { name: 'Vikram Singh', email: 'vikram.singh@estatehub.com', phone: '9833045678', password: 'Owner@1234', avatar: 'https://i.pravatar.cc/300?img=14' },
  { name: 'Ananya Rao', email: 'ananya.rao@estatehub.com', phone: '9844056789', password: 'Owner@1234', avatar: 'https://i.pravatar.cc/300?img=45' },
  { name: 'Suresh Iyer', email: 'suresh.iyer@estatehub.com', phone: '9855067890', password: 'Owner@1234', avatar: 'https://i.pravatar.cc/300?img=53' },
].map((o) => ({ ...o, role: 'OWNER' }));

const users = [
  { name: 'Aarav Gupta', email: 'aarav.gupta@example.com', phone: '9866011111', avatar: 5 },
  { name: 'Diya Patel', email: 'diya.patel@example.com', phone: '9866022222', avatar: 9 },
  { name: 'Kabir Khan', email: 'kabir.khan@example.com', phone: '9866033333', avatar: 15 },
  { name: 'Ishita Verma', email: 'ishita.verma@example.com', phone: '9866044444', avatar: 23 },
  { name: 'Rohan Mehta', email: 'rohan.mehta@example.com', phone: '9866055555', avatar: 29 },
  { name: 'Sanya Kapoor', email: 'sanya.kapoor@example.com', phone: '9866066666', avatar: 36 },
  { name: 'Arjun Nair', email: 'arjun.nair@example.com', phone: '9866077777', avatar: 41 },
  { name: 'Meera Joshi', email: 'meera.joshi@example.com', phone: '9866088888', avatar: 48 },
  { name: 'Karan Chawla', email: 'karan.chawla@example.com', phone: '9866099999', avatar: 58 },
  { name: 'Neha Reddy', email: 'neha.reddy@example.com', phone: '9866010001', avatar: 64 },
].map((u) => ({
  ...u,
  password: 'User@1234',
  role: 'USER',
  avatar: `https://i.pravatar.cc/300?img=${u.avatar}`,
}));

const categories = [
  { name: 'Apartment', description: 'Multi-storey residential units, ideal for urban living close to workplaces and transit.', isActive: true },
  { name: 'Villa', description: 'Independent luxury homes with private gardens, parking and premium amenities.', isActive: true },
  { name: 'House', description: 'Independent residential houses suited to families wanting more space and privacy.', isActive: true },
  { name: 'Plot', description: 'Open residential or commercial land parcels, ready for custom construction.', isActive: true },
  { name: 'Office', description: 'Commercial office spaces and business parks for companies of every size.', isActive: true },
  { name: 'Shop', description: 'Retail shops and showrooms in high-footfall commercial locations.', isActive: true },
  { name: 'Warehouse', description: 'Large-format storage, logistics and industrial spaces.', isActive: true },
];

// City reference data used by the property generator (see seed.js)
const cityData = [
  { city: 'Jaipur', state: 'Rajasthan', localities: ['Vaishali Nagar', 'Malviya Nagar', 'C-Scheme', 'Mansarovar', 'Jagatpura'], tier: 2 },
  { city: 'Delhi', state: 'Delhi', localities: ['Dwarka', 'Rohini', 'Saket', 'Vasant Kunj', 'Karol Bagh'], tier: 1 },
  { city: 'Gurgaon', state: 'Haryana', localities: ['Sector 49', 'DLF Phase 3', 'Sohna Road', 'Golf Course Road', 'Sector 82'], tier: 1 },
  { city: 'Noida', state: 'Uttar Pradesh', localities: ['Sector 62', 'Sector 137', 'Sector 50', 'Sector 78'], tier: 1 },
  { city: 'Mumbai', state: 'Maharashtra', localities: ['Andheri West', 'Powai', 'Thane West', 'Malad West'], tier: 1 },
  { city: 'Pune', state: 'Maharashtra', localities: ['Baner', 'Hinjewadi', 'Kharadi', 'Viman Nagar'], tier: 1 },
  { city: 'Bengaluru', state: 'Karnataka', localities: ['Whitefield', 'Indiranagar', 'Electronic City', 'HSR Layout'], tier: 1 },
  { city: 'Hyderabad', state: 'Telangana', localities: ['Gachibowli', 'Kondapur', 'Madhapur', 'Kukatpally'], tier: 1 },
  { city: 'Chandigarh', state: 'Punjab', localities: ['Sector 22', 'Sector 35', 'Sector 15'], tier: 2 },
];

const amenityPool = [
  'Parking', 'Swimming Pool', 'Gym', 'Security', 'Balcony', 'Garden',
  'Lift', 'Power Backup', 'Furnished', 'CCTV', 'Air Conditioning',
];

module.exports = { admin, owners, users, categories, cityData, amenityPool };
