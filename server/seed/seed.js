require('dotenv').config({path: require('path').join(__dirname,'..','.env')});
const mongoose=require('mongoose'); const connectDB=require('../config/db');
const User=require('../models/User'); const Destination=require('../models/Destination'); const Hotel=require('../models/Hotel'); const Trip=require('../models/Trip'); const Review=require('../models/Review'); const Expense=require('../models/Expense');
const destinations=[
 {
  "name": "Goa",
  "country": "India",
  "state": "Goa",
  "description": "Sunny beaches, Portuguese heritage, vibrant nightlife and serene villages. Perfect for beach lovers, honeymoon and friends trips.",
  "tags": [
   "beach",
   "nightlife",
   "romantic",
   "food",
   "relaxation"
  ],
  "coordinates": {
   "lat": 15.2993,
   "lng": 74.124
  },
  "avgDailyCost": 3500,
  "budgetRange": {
   "min": 7000,
   "max": 24500
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.6,
  "ratingCount": 120,
  "popularity": 92,
  "images": [
   "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80",
   "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200&q=80",
   "https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=1200&q=80"
  ],
  "highlights": [
   "Explore Goa highlights",
   "Local food tour",
   "Sunset in Goa"
  ],
  "outdoorActivities": [
   "Goa sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Manali",
  "country": "India",
  "state": "Himachal Pradesh",
  "description": "Snow peaks, adventure sports, cafes and mountain serenity in the Himalayas.",
  "tags": [
   "mountain",
   "adventure",
   "honeymoon",
   "trek",
   "peaceful",
   "snow"
  ],
  "coordinates": {
   "lat": 32.2396,
   "lng": 77.1887
  },
  "avgDailyCost": 2800,
  "budgetRange": {
   "min": 5600,
   "max": 19600
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.5,
  "ratingCount": 137,
  "popularity": 88,
  "images": [
   "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
   "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
   "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&q=80"
  ],
  "highlights": [
   "Explore Manali highlights",
   "Local food tour",
   "Sunset in Manali"
  ],
  "outdoorActivities": [
   "Manali sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Jaipur",
  "country": "India",
  "state": "Rajasthan",
  "description": "The Pink City - forts, palaces, bazaars and royal heritage.",
  "tags": [
   "culture",
   "heritage",
   "history",
   "food",
   "shopping"
  ],
  "coordinates": {
   "lat": 26.9124,
   "lng": 75.7873
  },
  "avgDailyCost": 3000,
  "budgetRange": {
   "min": 6000,
   "max": 21000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.5,
  "ratingCount": 154,
  "popularity": 85,
  "images": [
   "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200&q=80",
   "https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&q=80",
   "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80"
  ],
  "highlights": [
   "Explore Jaipur highlights",
   "Local food tour",
   "Sunset in Jaipur"
  ],
  "outdoorActivities": [
   "Jaipur sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Kerala",
  "country": "India",
  "state": "Kerala",
  "description": "Gods Own Country - backwaters, houseboats, tea gardens, Ayurveda and peaceful nature.",
  "tags": [
   "peaceful",
   "nature",
   "backwater",
   "romantic",
   "relaxation",
   "food"
  ],
  "coordinates": {
   "lat": 10.8505,
   "lng": 76.2711
  },
  "avgDailyCost": 3200,
  "budgetRange": {
   "min": 6400,
   "max": 22400
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.7,
  "ratingCount": 171,
  "popularity": 90,
  "images": [
   "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&q=80",
   "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=1200&q=80",
   "https://images.unsplash.com/photo-1502082553048-f009c37129b9?w=1200&q=80"
  ],
  "highlights": [
   "Explore Kerala highlights",
   "Local food tour",
   "Sunset in Kerala"
  ],
  "outdoorActivities": [
   "Kerala sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Varanasi",
  "country": "India",
  "state": "Uttar Pradesh",
  "description": "Ancient spiritual city on the Ganges with ghats, temples and timeless rituals.",
  "tags": [
   "spiritual",
   "culture",
   "history",
   "peaceful"
  ],
  "coordinates": {
   "lat": 25.3176,
   "lng": 82.9739
  },
  "avgDailyCost": 2000,
  "budgetRange": {
   "min": 4000,
   "max": 14000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.4,
  "ratingCount": 188,
  "popularity": 78,
  "images": [
   "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200&q=80",
   "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80",
   "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=1200&q=80"
  ],
  "highlights": [
   "Explore Varanasi highlights",
   "Local food tour",
   "Sunset in Varanasi"
  ],
  "outdoorActivities": [
   "Varanasi sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Rishikesh",
  "country": "India",
  "state": "Uttarakhand",
  "description": "Yoga capital, Ganga rafting, temples and Himalayan foothills adventure.",
  "tags": [
   "adventure",
   "spiritual",
   "yoga",
   "trek",
   "peaceful"
  ],
  "coordinates": {
   "lat": 30.0869,
   "lng": 78.2676
  },
  "avgDailyCost": 2200,
  "budgetRange": {
   "min": 4400,
   "max": 15400
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.5,
  "ratingCount": 205,
  "popularity": 82,
  "images": [
   "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=1200&q=80",
   "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80",
   "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80"
  ],
  "highlights": [
   "Explore Rishikesh highlights",
   "Local food tour",
   "Sunset in Rishikesh"
  ],
  "outdoorActivities": [
   "Rishikesh sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Udaipur",
  "country": "India",
  "state": "Rajasthan",
  "description": "City of Lakes - romantic palaces, boat rides and royal charm.",
  "tags": [
   "romantic",
   "culture",
   "heritage",
   "relaxation",
   "luxury"
  ],
  "coordinates": {
   "lat": 24.5854,
   "lng": 73.7125
  },
  "avgDailyCost": 3500,
  "budgetRange": {
   "min": 7000,
   "max": 24500
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.6,
  "ratingCount": 222,
  "popularity": 84,
  "images": [
   "https://images.unsplash.com/photo-1568495248636-6caca4ff1e73?w=1200&q=80",
   "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200&q=80",
   "https://images.unsplash.com/photo-1548013146-72479768bada?w=1200&q=80"
  ],
  "highlights": [
   "Explore Udaipur highlights",
   "Local food tour",
   "Sunset in Udaipur"
  ],
  "outdoorActivities": [
   "Udaipur sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "INR",
  "language": "Local"
 },
 {
  "name": "Bali",
  "country": "Indonesia",
  "state": "",
  "description": "Tropical island paradise - beaches, temples, rice terraces, surf and spa culture.",
  "tags": [
   "beach",
   "romantic",
   "honeymoon",
   "adventure",
   "culture",
   "relaxation"
  ],
  "coordinates": {
   "lat": -8.4095,
   "lng": 115.1889
  },
  "avgDailyCost": 6000,
  "budgetRange": {
   "min": 12000,
   "max": 42000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.8,
  "ratingCount": 239,
  "popularity": 96,
  "images": [
   "https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=1200&q=80",
   "https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=1200&q=80",
   "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200&q=80"
  ],
  "highlights": [
   "Explore Bali highlights",
   "Local food tour",
   "Sunset in Bali"
  ],
  "outdoorActivities": [
   "Bali sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Dubai",
  "country": "UAE",
  "state": "",
  "description": "Futuristic skyline, luxury shopping, desert safari and world-class attractions.",
  "tags": [
   "luxury",
   "shopping",
   "family",
   "adventure",
   "modern"
  ],
  "coordinates": {
   "lat": 25.2048,
   "lng": 55.2708
  },
  "avgDailyCost": 9000,
  "budgetRange": {
   "min": 18000,
   "max": 63000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.7,
  "ratingCount": 256,
  "popularity": 94,
  "images": [
   "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&q=80",
   "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=1200&q=80",
   "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=1200&q=80"
  ],
  "highlights": [
   "Explore Dubai highlights",
   "Local food tour",
   "Sunset in Dubai"
  ],
  "outdoorActivities": [
   "Dubai sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Paris",
  "country": "France",
  "state": "",
  "description": "City of Love - Eiffel Tower, art, fashion, cafes and romantic streets.",
  "tags": [
   "romantic",
   "culture",
   "food",
   "luxury",
   "history"
  ],
  "coordinates": {
   "lat": 48.8566,
   "lng": 2.3522
  },
  "avgDailyCost": 11000,
  "budgetRange": {
   "min": 22000,
   "max": 77000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.8,
  "ratingCount": 273,
  "popularity": 95,
  "images": [
   "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200&q=80",
   "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?w=1200&q=80",
   "https://images.unsplash.com/photo-1508050919630-b135583b29ab?w=1200&q=80"
  ],
  "highlights": [
   "Explore Paris highlights",
   "Local food tour",
   "Sunset in Paris"
  ],
  "outdoorActivities": [
   "Paris sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Tokyo",
  "country": "Japan",
  "state": "",
  "description": "Neon modernity meets tradition - food, anime, shrines, shopping and tech.",
  "tags": [
   "modern",
   "food",
   "culture",
   "shopping",
   "family"
  ],
  "coordinates": {
   "lat": 35.6762,
   "lng": 139.6503
  },
  "avgDailyCost": 10000,
  "budgetRange": {
   "min": 20000,
   "max": 70000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.8,
  "ratingCount": 290,
  "popularity": 93,
  "images": [
   "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80",
   "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200&q=80",
   "https://images.unsplash.com/photo-1480796927426-f609979314bd?w=1200&q=80"
  ],
  "highlights": [
   "Explore Tokyo highlights",
   "Local food tour",
   "Sunset in Tokyo"
  ],
  "outdoorActivities": [
   "Tokyo sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Maldives",
  "country": "Maldives",
  "state": "",
  "description": "Overwater villas, crystal lagoons, diving and ultimate luxury honeymoon escape.",
  "tags": [
   "beach",
   "luxury",
   "romantic",
   "honeymoon",
   "relaxation"
  ],
  "coordinates": {
   "lat": 3.2028,
   "lng": 73.2207
  },
  "avgDailyCost": 15000,
  "budgetRange": {
   "min": 30000,
   "max": 105000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.9,
  "ratingCount": 307,
  "popularity": 91,
  "images": [
   "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=1200&q=80",
   "https://images.unsplash.com/photo-1573843981267-be1999de37cd?w=1200&q=80",
   "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80"
  ],
  "highlights": [
   "Explore Maldives highlights",
   "Local food tour",
   "Sunset in Maldives"
  ],
  "outdoorActivities": [
   "Maldives sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Singapore",
  "country": "Singapore",
  "state": "",
  "description": "Clean futuristic city - Gardens by the Bay, food hawker centres, family attractions.",
  "tags": [
   "family",
   "modern",
   "food",
   "shopping",
   "luxury"
  ],
  "coordinates": {
   "lat": 1.3521,
   "lng": 103.8198
  },
  "avgDailyCost": 9500,
  "budgetRange": {
   "min": 19000,
   "max": 66500
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.7,
  "ratingCount": 324,
  "popularity": 89,
  "images": [
   "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1200&q=80",
   "https://images.unsplash.com/photo-1565967511849-76a60a516170?w=1200&q=80",
   "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&q=80"
  ],
  "highlights": [
   "Explore Singapore highlights",
   "Local food tour",
   "Sunset in Singapore"
  ],
  "outdoorActivities": [
   "Singapore sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Bangkok",
  "country": "Thailand",
  "state": "",
  "description": "Temples, street food, nightlife, floating markets and budget-friendly fun.",
  "tags": [
   "food",
   "nightlife",
   "culture",
   "budget",
   "shopping"
  ],
  "coordinates": {
   "lat": 13.7563,
   "lng": 100.5018
  },
  "avgDailyCost": 4500,
  "budgetRange": {
   "min": 9000,
   "max": 31500
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.5,
  "ratingCount": 341,
  "popularity": 87,
  "images": [
   "https://images.unsplash.com/photo-1508009603885-50cf7c579365?w=1200&q=80",
   "https://images.unsplash.com/photo-1528181304800-259b08848526?w=1200&q=80",
   "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?w=1200&q=80"
  ],
  "highlights": [
   "Explore Bangkok highlights",
   "Local food tour",
   "Sunset in Bangkok"
  ],
  "outdoorActivities": [
   "Bangkok sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 },
 {
  "name": "Switzerland",
  "country": "Switzerland",
  "state": "",
  "description": "Alpine lakes, scenic trains, chocolate, skiing and picture-perfect villages.",
  "tags": [
   "mountain",
   "romantic",
   "luxury",
   "nature",
   "snow",
   "peaceful"
  ],
  "coordinates": {
   "lat": 46.8182,
   "lng": 8.2275
  },
  "avgDailyCost": 13000,
  "budgetRange": {
   "min": 26000,
   "max": 91000
  },
  "bestMonths": [
   1,
   2,
   3,
   10,
   11,
   12
  ],
  "rating": 4.9,
  "ratingCount": 358,
  "popularity": 90,
  "images": [
   "https://images.unsplash.com/photo-1527668752968-14dc70a27c95?w=1200&q=80",
   "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80",
   "https://images.unsplash.com/photo-1531210483974-4f8c1f33fd35?w=1200&q=80"
  ],
  "highlights": [
   "Explore Switzerland highlights",
   "Local food tour",
   "Sunset in Switzerland"
  ],
  "outdoorActivities": [
   "Switzerland sightseeing tour",
   "Nature walk",
   "Sunset viewpoint",
   "Local market walk"
  ],
  "indoorActivities": [
   "Local museum",
   "Spa and wellness",
   "Cooking class",
   "Cafe hopping"
  ],
  "cuisine": [
   "Local special thali",
   "Street food favourites",
   "Seafood / regional curry"
  ],
  "currency": "Local",
  "language": "Local"
 }
];

async function seed(){
 await connectDB();
 await Promise.all([User.deleteMany(),Destination.deleteMany(),Hotel.deleteMany(),Trip.deleteMany(),Review.deleteMany(),Expense.deleteMany()]);
 const dests=await Destination.insertMany(destinations);
 const users=await User.create([
   {name:'Demo User', email:'demo@travelmate.ai', password:'password123', interests:['beach','food','culture'], homeCity:'Delhi'},
   {name:'Admin', email:'admin@travelmate.ai', password:'password123', role:'admin', interests:['luxury','mountain']},
   {name:'Priya Sharma', email:'priya@example.com', password:'password123', interests:['romantic','peaceful','nature']},
   {name:'Arjun Mehta', email:'arjun@example.com', password:'password123', interests:['adventure','trek','food']}
 ]);
 const hotelNames=['Grand Palace Hotel','Seaside Resort','Mountain View Stay','Heritage Haveli','City Comfort Inn','Luxury Sky Suites','Backpacker Hostel','Lakeview Villa','Royal Orchid','Sunset Beach Resort','Green Valley Homestay','Urban Boutique Hotel'];
 const hotels=[];
 const HOTEL_POOL=['https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80','https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&q=80','https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80','https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80','https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1200&q=80','https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?w=1200&q=80','https://images.unsplash.com/photo-1590490360182-c33d57733427?w=1200&q=80','https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=1200&q=80','https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&q=80','https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&q=80'];
  for(let i=0;i<12;i++){ const d=dests[i%dests.length]; hotels.push({name:hotelNames[i]+' - '+d.name, destination:d._id, description:'Comfortable stay with great service in '+d.name, pricePerNight:1500+i*900, rating:4.1+(i%8)*0.1, ratingCount:80+i*23, stars:3+(i%3), amenities:['WiFi','Breakfast','Pool','AC','Parking'].slice(0,3+(i%3)), images:[HOTEL_POOL[i%HOTEL_POOL.length],HOTEL_POOL[(i+3)%HOTEL_POOL.length],HOTEL_POOL[(i+6)%HOTEL_POOL.length]], coordinates:d.coordinates, type:['hotel','resort','hostel','villa'][i%4]}); }
 const hotelDocs=await Hotel.insertMany(hotels);
 const trip=await Trip.create({title:'Goa Beach Trip with Friends', destination:dests[0]._id, owner:users[0]._id, members:[{user:users[0]._id,role:'owner',name:users[0].name,email:users[0].email},{user:users[2]._id,role:'editor',name:users[2].name,email:users[2].email},{user:users[3]._id,role:'editor',name:users[3].name,email:users[3].email}], budget:60000, travelers:3, interests:['beach','food'], startDate:new Date(Date.now()+14*86400000), endDate:new Date(Date.now()+18*86400000), comments:[{user:users[2]._id,name:users[2].name,text:'Lets add a sunset cruise!'}]});
 await Expense.create([{trip:trip._id,title:'Hotel advance',amount:15000,category:'stay',paidBy:users[0]._id,paidByName:users[0].name,splitType:'equal',splits:trip.members.map(m=>({name:m.name,amount:5000}))},{trip:trip._id,title:'Group dinner',amount:3600,category:'food',paidBy:users[2]._id,paidByName:users[2].name,splitType:'equal',splits:trip.members.map(m=>({name:m.name,amount:1200}))}]);
 await Review.create([
   {user:users[0]._id,targetType:'destination',destination:dests[0]._id,rating:5,title:'Amazing beaches',text:'Goa was perfect for our group - beaches, food and nightlife all top notch.'},
   {user:users[2]._id,targetType:'destination',destination:dests[7]._id,rating:5,title:'Dream honeymoon',text:'Bali temples and beaches were magical and peaceful.'},
   {user:users[3]._id,targetType:'hotel',hotel:hotelDocs[0]._id,rating:4,title:'Great stay',text:'Clean rooms, helpful staff, good breakfast.'},
   {user:users[0]._id,targetType:'destination',destination:dests[3]._id,rating:5,title:'So peaceful',text:'Kerala backwaters are a must-do once in life.'}
 ]);
 console.log('Seeded:', dests.length,'destinations,',hotelDocs.length,'hotels,',users.length,'users, 1 trip, reviews & expenses');
 console.log('Demo login: demo@travelmate.ai / password123');
 process.exit(0);
}
seed().catch(e=>{console.error(e);process.exit(1);});
