// Your shop settings. Edit this file to change the number, prices and abayas.
const SHOP = {
  whatsapp: "971554472282", // where orders go: your number, starting with the country code
  currency: "AED",
  sizes: ["52", "54", "56", "58", "60"], // length in inches
};

// Example prices and Pexels stock photos. Replace them with your own before selling.
// image: a file in the images folder. Use a different one for each abaya, because its
// name is also that abaya's link: navy-silver.webp opens at ammisabaya.onrender.com/#navy-silver
const PRODUCTS = [
  // pexels.com/photo/35263645
  { name: "Navy abaya, teal cuffs", price: 320, image: "navy-teal-cuffs.webp", description: "Navy abaya with teal geometric embroidery on wide cuffs, worn with a teal scarf" },
  // pexels.com/photo/35344027
  { name: "Navy abaya, silver embroidery", price: 340, image: "navy-silver.webp", description: "Deep navy abaya with silver floral embroidery on the sleeves, worn with a pale scarf" },
  // pexels.com/photo/36765972
  { name: "Taupe abaya, gold flowers", price: 380, image: "taupe-gold.webp", description: "Taupe abaya with gold and black floral embroidery across the shoulders" },
  // pexels.com/photo/13776527
  { name: "Black open abaya, ivory border", price: 350, image: "black-ivory.webp", description: "Glossy black open abaya with a wide ivory border and beading at the hem" },
  // pexels.com/photo/13791331
  { name: "Black open abaya, beaded edge", price: 330, image: "black-beaded.webp", description: "Black open abaya with a beaded line down the front and around the sleeves" },
  // pexels.com/photo/13791310
  { name: "Black lace abaya", price: 360, image: "black-lace.webp", description: "Light black abaya with lace trim down the front and along the hem" },
  // pexels.com/photo/13791306
  { name: "Black abaya, sheer hem", price: 310, image: "black-sheer-hem.webp", description: "Black abaya with full sleeves, scalloped beading and a sheer hem" },
  // pexels.com/photo/32279506
  { name: "Black fringed abaya", price: 370, image: "black-fringed.webp", description: "Long open black abaya with fringed texture, worn over a dark dress" },
  // pexels.com/photo/8422398
  { name: "Plain black abaya", price: 220, image: "plain-black.webp", description: "Plain loose black abaya with wide sleeves, worn with a black scarf" },
];
