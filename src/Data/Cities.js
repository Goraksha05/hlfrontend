// src/data/cities.js

export const STATE_CITY_DATA = {
  "Maharashtra": [
    "Ahmadnagar","Akola","Amravati","Aurangabad","Bhandara","Bhusawal","Bid",
    "Buldhana","Chandrapur","Daulatabad","Dhule","Jalgaon","Kalyan","Kolhapur",
    "Mahabaleshwar","Malegaon","Matheran","Mumbai","Nagpur","Nanded","Nashik",
    "Osmanabad","Pandharpur","Parbhani","Pune","Ratnagiri","Sangli","Satara",
    "Sevagram","Solapur","Thane","Ulhasnagar","Vasai-Virar","Wardha","Yavatmal"
  ],

  "Karnataka": [
    "Bengaluru","Mysuru","Mangaluru","Hubballi-Dharwad","Belagavi","Kalaburagi",
    "Ballari","Davangere","Shivamogga","Tumakuru"
  ],

  "Tamil Nadu": [
    "Chennai","Coimbatore","Madurai","Salem","Tiruchchirappalli","Tiruppur",
    "Thoothukudi","Vellore"
  ],

  "Telangana": [
    "Hyderabad","Karimnagar","Khammam","Mahbubnagar","Nizamabad","Warangal"
  ],

  "Delhi": [
    "Delhi","New Delhi"
  ],

  "Gujarat": [
    "Ahmedabad","Surat","Rajkot","Vadodara","Bhavnagar","Jamnagar"
  ],

  "West Bengal": [
    "Kolkata","Asansol","Durgapur","Siliguri"
  ],

  "Uttar Pradesh": [
    "Lucknow","Kanpur","Ghaziabad","Agra","Varanasi","Meerut","Prayagraj"
  ]
};


// Flatten city list for dropdown
export const ALL_CITIES = Object.values(STATE_CITY_DATA).flat();


// Add city helper
export const addCity = (state, city) => {
  if (!STATE_CITY_DATA[state]) {
    STATE_CITY_DATA[state] = [];
  }

  if (!STATE_CITY_DATA[state].includes(city)) {
    STATE_CITY_DATA[state].push(city);
  }
};