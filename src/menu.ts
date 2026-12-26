export type SectionId = "tiffin" | "meals" | "sweets" | "drinks";

export interface Dish {
  id: string;
  name: string;
  tamil: string;
  about: string;
  /** Rupees. */
  price: number;
  section: SectionId;
  veg: boolean;
}

export const sections: { id: SectionId; name: string; tamil: string }[] = [
  { id: "tiffin", name: "Tiffin", tamil: "டிபன்" },
  { id: "meals", name: "Meals", tamil: "சாப்பாடு" },
  { id: "sweets", name: "Sweets", tamil: "இனிப்பு" },
  { id: "drinks", name: "Drinks", tamil: "பானங்கள்" },
];

/** Sample menu for a kitchen that does not exist. */
export const dishes: Dish[] = [
  { id: "idli", name: "Idli", tamil: "இட்லி", about: "Three steamed rice cakes, sambar and coconut chutney", price: 45, section: "tiffin", veg: true },
  { id: "dosai", name: "Masala dosai", tamil: "மசாலா தோசை", about: "Crisp rolled dosai filled with potato masala", price: 85, section: "tiffin", veg: true },
  { id: "pongal", name: "Ven pongal", tamil: "வெண் பொங்கல்", about: "Rice and moong dal with pepper, ghee and cashews", price: 60, section: "tiffin", veg: true },
  { id: "vadai", name: "Medu vadai", tamil: "மெது வடை", about: "Three crisp urad dal rings, soft in the middle", price: 50, section: "tiffin", veg: true },
  { id: "poori", name: "Poori masala", tamil: "பூரி மசாலா", about: "Two puffed pooris with soft potato masala", price: 65, section: "tiffin", veg: true },
  { id: "uthappam", name: "Onion uthappam", tamil: "வெங்காய ஊத்தப்பம்", about: "Thick dosai topped with onion, tomato and green chilli", price: 75, section: "tiffin", veg: true },
  { id: "biryani", name: "Chicken biryani", tamil: "சிக்கன் பிரியாணி", about: "Spiced rice with chicken, mint and a boiled egg", price: 180, section: "meals", veg: false },
  { id: "parotta", name: "Parotta and salna", tamil: "பரோட்டா சால்னா", about: "Two flaky layered parottas with a spiced gravy", price: 90, section: "meals", veg: true },
  { id: "chicken65", name: "Chicken 65", tamil: "சிக்கன் 65", about: "Deep-fried chicken with curry leaves and lemon", price: 160, section: "meals", veg: false },
  { id: "lemonrice", name: "Lemon rice", tamil: "எலுமிச்சை சாதம்", about: "Tangy yellow rice with peanuts and curry leaves", price: 70, section: "meals", veg: true },
  { id: "curdrice", name: "Curd rice", tamil: "தயிர் சாதம்", about: "Cool rice and curd with mustard and pomegranate", price: 65, section: "meals", veg: true },
  { id: "kesari", name: "Rava kesari", tamil: "ரவா கேசரி", about: "Warm semolina sweet with ghee, cashews and raisins", price: 50, section: "sweets", veg: true },
  { id: "jangiri", name: "Jangiri", tamil: "ஜாங்கிரி", about: "Two urad dal swirls soaked in sugar syrup", price: 55, section: "sweets", veg: true },
  { id: "payasam", name: "Semiya payasam", tamil: "சேமியா பாயசம்", about: "Vermicelli in sweet milk with cardamom", price: 60, section: "sweets", veg: true },
  { id: "coffee", name: "Filter coffee", tamil: "ஃபில்டர் காபி", about: "Strong, milky and frothy, in a tumbler and davarah", price: 30, section: "drinks", veg: true },
  { id: "mor", name: "Neer mor", tamil: "நீர் மோர்", about: "Thin spiced buttermilk with ginger and curry leaves", price: 25, section: "drinks", veg: true },
];

export const findDish = (id: string) => dishes.find((dish) => dish.id === id);
