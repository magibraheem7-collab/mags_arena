// Curated reviews styled to mirror MAG Sports Arena's Google profile.
// (Live Google Places API can be wired later — see README.)

export interface Review {
  name: string;
  rating: number;
  date: string;
  text: string;
  avatarColor: string;
}

export const REVIEWS: Review[] = [
  {
    name: "Rahul Verma",
    rating: 5,
    date: "2 weeks ago",
    text: "Best turf in Upperpally! The floodlights make night football amazing. Booking online was super smooth and the ground is always well maintained.",
    avatarColor: "#0ea5e9",
  },
  {
    name: "Sai Teja",
    rating: 5,
    date: "1 month ago",
    text: "We play box cricket here every weekend. Great pitch quality, clean surroundings and friendly staff. Highly recommend for groups and corporate matches.",
    avatarColor: "#f97316",
  },
  {
    name: "Mohammed Arif",
    rating: 4,
    date: "1 month ago",
    text: "Spacious ground and the turf feels premium. Open 24 hours which is perfect for late night games with friends. Parking could be slightly better.",
    avatarColor: "#22c55e",
  },
  {
    name: "Priya Reddy",
    rating: 5,
    date: "2 months ago",
    text: "Organised our office sports day here. The team helped us with slots and everything was professionally handled. Everyone had a fantastic time!",
    avatarColor: "#a855f7",
  },
  {
    name: "Karthik Naidu",
    rating: 5,
    date: "3 months ago",
    text: "Lighting under the floodlights is top class. Felt like playing in a stadium. Will definitely come back with my club for practice sessions.",
    avatarColor: "#ef4444",
  },
  {
    name: "Aravind Kumar",
    rating: 4,
    date: "3 months ago",
    text: "Good value for money and easy hourly booking. The green turf is well kept and the night games are a different vibe altogether. Worth it.",
    avatarColor: "#14b8a6",
  },
];
