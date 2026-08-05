/**
 * Patel Hotel — Authentic 100% Pure Vegetarian Menu Data
 * Transcribed directly from Official Menu Cards for AC Hall & Non-AC Hall.
 */

const _PATEL_HOTEL_MENU = {
  categories: [
    { id: 'starters', name: 'Khane Se Pehle', icon: '🥗', nameGu: 'ખાને સે પહેલે' },
    { id: 'paneer', name: 'Paneer Ka Khajana', icon: '🧀', nameGu: 'પનીર કા ખજાના' },
    { id: 'kaju', name: 'Taste of Kaju', icon: '🥜', nameGu: 'ઓફ કાજુ' },
    { id: 'patel_veg', name: 'Sp. Patel Veg. Sabji', icon: '👑', nameGu: 'સ્પે. પટેલ વેજ. સબ્જી' },
    { id: 'veg_sabji', name: 'Veg. Sabji & Kathiyawadi', icon: '🌿', nameGu: 'વેજ. સબ્જી' },
    { id: 'dal', name: 'Sp. Dal Ka Tadka', icon: '🫕', nameGu: 'સ્પે. દાલ તડકા' },
    { id: 'rice', name: 'Rice Magic', icon: '🍚', nameGu: 'રાઇસ મેજીક' },
    { id: 'roti', name: 'Roti Ki Mithas', icon: '🫓', nameGu: 'રોટી કી મીઠાસ' },
    { id: 'paratha', name: 'Paratha Special', icon: '🥞', nameGu: 'પરોઠા' },
    { id: 'icecream', name: 'Ice Cream', icon: '🍨', nameGu: 'આઇસક્રીમ' },
    { id: 'thali', name: 'Fix Thali', icon: '🍛', nameGu: 'ફિક્સ થાળી' }
  ],

  items: [
    // ─── KHANE SE PEHLE ─────────────────────────────────────────
    { id: 101, category: 'starters', name: 'Rosted Papad', price: 20, priceAC: 25, type: 'veg', desc: 'Crispy roasted papad' },
    { id: 102, category: 'starters', name: 'Fry Papad', price: 30, priceAC: 30, type: 'veg', desc: 'Deep fried crispy papad' },
    { id: 103, category: 'starters', name: 'Masala Papad', price: 40, priceAC: 40, type: 'veg', desc: 'Papad topped with spiced onion tomato mixture' },
    { id: 104, category: 'starters', name: 'Rosted Masala Papad', price: 35, priceAC: 35, type: 'veg', desc: 'Roasted papad with spicy masala salad' },
    { id: 105, category: 'starters', name: 'Cheese Masala Papad', price: 60, priceAC: 60, type: 'veg', desc: 'Masala papad generously loaded with grated cheese' },
    { id: 106, category: 'starters', name: 'Green Salad', price: 70, priceAC: 70, type: 'veg', desc: 'Fresh cucumber, carrot & garden greens' },
    { id: 107, category: 'starters', name: 'Tomato Salad', price: 60, priceAC: 60, type: 'veg', desc: 'Fresh juicy sliced tomatoes with seasoning' },
    { id: 108, category: 'starters', name: 'Kachumber Salad', price: 60, priceAC: 80, type: 'veg', desc: 'Diced onions, tomatoes, cucumber with lemon dressing' },
    { id: 109, category: 'starters', name: 'Veg. Rayta', price: 100, priceAC: 100, type: 'veg', desc: 'Chilled curd blended with cucumber & mild spices' },
    { id: 110, category: 'starters', name: 'Butter Milk (Chaas)', price: 20, priceAC: 25, type: 'veg', desc: 'Refreshingly spiced Gujarati Chaas' },
    { id: 111, category: 'starters', name: 'Sp. Patel Lassi', price: 80, priceAC: 100, type: 'veg', desc: 'Rich & thick sweet creamy Special Patel Lassi' },

    // ─── PANEER KA KHAJANA ──────────────────────────────────────
    { id: 201, category: 'paneer', name: 'Paneer Tikka', price: 180, priceAC: 190, type: 'veg', desc: 'Tandoor grilled cottage cheese cubes' },
    { id: 202, category: 'paneer', name: 'Sp. Patel Paneer', price: 210, priceAC: 220, type: 'veg', desc: 'Chef\'s special rich paneer gravy creation' },
    { id: 203, category: 'paneer', name: 'Malai Kofta', price: 180, priceAC: 190, type: 'veg', desc: 'Soft cottage cheese balls in rich gravy' },
    { id: 204, category: 'paneer', name: 'Paneer Bhurji', price: 190, priceAC: 200, type: 'veg', desc: 'Scrambled paneer cooked with onion, tomato & spices' },
    { id: 205, category: 'paneer', name: 'Palak Paneer', price: 150, priceAC: 160, type: 'veg', desc: 'Paneer cubes cooked in healthy spinach gravy' },
    { id: 206, category: 'paneer', name: 'Matar Paneer', price: 160, priceAC: 170, type: 'veg', desc: 'Paneer & green peas in aromatic tomato gravy' },
    { id: 207, category: 'paneer', name: 'Chana Paneer', price: 150, priceAC: 160, type: 'veg', desc: 'Spiced chickpeas cooked with soft paneer' },
    { id: 208, category: 'paneer', name: 'Paneer Angara', price: 190, priceAC: 200, type: 'veg', desc: 'Smoky spiced paneer in fiery Red Angara gravy' },
    { id: 209, category: 'paneer', name: 'Paneer Tufani', price: 190, priceAC: 200, type: 'veg', desc: 'Spicy & flavorful storm of paneer masala' },
    { id: 210, category: 'paneer', name: 'Paneer Handi', price: 190, priceAC: 200, type: 'veg', desc: 'Paneer cooked in traditional clay pot style gravy' },
    { id: 211, category: 'paneer', name: 'Paneer Kadhai', price: 190, priceAC: 200, type: 'veg', desc: 'Paneer cooked with bell peppers in wok kadhai spices' },
    { id: 212, category: 'paneer', name: 'Paneer Cheese Masala', price: 200, priceAC: 210, type: 'veg', desc: 'Paneer gravy loaded with melted cheese' },
    { id: 213, category: 'paneer', name: 'Paneer Butter Masala', price: 190, priceAC: 200, type: 'veg', desc: 'Classic paneer in smooth tomato butter sauce' },
    { id: 214, category: 'paneer', name: 'Cheese Butter Masala', price: 200, priceAC: 210, type: 'veg', desc: 'Rich cheese cubes in makhani butter gravy' },
    { id: 215, category: 'paneer', name: 'Paneer Pasanda', price: 180, priceAC: 190, type: 'veg', desc: 'Stuffed paneer sandwiches in royal gravy' },
    { id: 216, category: 'paneer', name: 'Paneer Chingari', price: 200, priceAC: 210, type: 'veg', desc: 'Spicy sizzling paneer delicacy' },
    { id: 217, category: 'paneer', name: 'Paneer Rajwadi', price: 180, priceAC: 190, type: 'veg', desc: 'Royal Rajasthani style rich paneer curry' },
    { id: 218, category: 'paneer', name: 'Paneer Tava Masala', price: 190, priceAC: 200, type: 'veg', desc: 'Semi-dry paneer cooked on iron tava' },
    { id: 219, category: 'paneer', name: 'Paneer Hydrabadi', price: 190, priceAC: 200, type: 'veg', desc: 'Hyderabadi spiced green & yellow paneer gravy' },
    { id: 220, category: 'paneer', name: 'Paneer Kaju Badam Masala', price: 220, priceAC: 230, type: 'veg', desc: 'Ultra rich paneer cooked with cashews & almonds' },
    { id: 221, category: 'paneer', name: 'Paneer Mashroom Masala', price: 210, priceAC: 220, type: 'veg', desc: 'Button mushrooms & paneer in rich spicy gravy' },
    { id: 222, category: 'paneer', name: 'Paneer Silsila', price: 200, priceAC: 210, type: 'veg', desc: 'Exotic multi-layered paneer special' },
    { id: 223, category: 'paneer', name: 'Shahi Paneer', price: 180, priceAC: 190, type: 'veg', desc: 'Mughlai style sweet & creamy royal paneer' },
    { id: 224, category: 'paneer', name: 'Paneer Chatpata', price: 180, priceAC: 190, type: 'veg', desc: 'Tangy spiced mouth-watering paneer curry' },
    { id: 225, category: 'paneer', name: 'Paneer Divani Handi', price: 190, priceAC: 200, type: 'veg', desc: 'Creamy mixed vegetable & paneer handi gravy' },
    { id: 226, category: 'paneer', name: 'Paneer Maharaja', price: 180, priceAC: 190, type: 'veg', desc: 'Grand royal gravy fit for a King' },
    { id: 227, category: 'paneer', name: 'Paneer Masala', price: 170, priceAC: 180, type: 'veg', desc: 'Traditional North Indian paneer curry' },
    { id: 228, category: 'paneer', name: 'Paneer Kofta', price: 180, priceAC: 190, type: 'veg', desc: 'Stuffed paneer balls served in rich gravy' },
    { id: 229, category: 'paneer', name: 'Paneer Kaju Cheese Butter Masala', price: 200, priceAC: 210, type: 'veg', desc: 'Supreme combo of paneer, cashews & cheese' },

    // ─── TASTE OF KAJU ──────────────────────────────────────────
    { id: 301, category: 'kaju', name: 'Kaju Handi Masala', price: 190, priceAC: 200, type: 'veg', desc: 'Whole cashews cooked in rich handi gravy' },
    { id: 302, category: 'kaju', name: 'Kaju Masala', price: 190, priceAC: 200, type: 'veg', desc: 'Fried cashews in spiced tomato onion gravy' },
    { id: 303, category: 'kaju', name: 'Kaju Butter Masala', price: 200, priceAC: 210, type: 'veg', desc: 'Cashews in velvety smooth makhani sauce' },
    { id: 304, category: 'kaju', name: 'Kaju Kari', price: 190, priceAC: 200, type: 'veg', desc: 'Traditional royal cashew curry' },
    { id: 305, category: 'kaju', name: 'Kaju Paneer Butter Masala', price: 190, priceAC: 200, type: 'veg', desc: 'Cashew & paneer combo in butter gravy' },
    { id: 306, category: 'kaju', name: 'Malai Kofta (Sweet)', price: 180, priceAC: 190, type: 'veg', desc: 'Mild sweet rich creamy malai kofta' },
    { id: 307, category: 'kaju', name: 'Kashmiri Kofta', price: 180, priceAC: 190, type: 'veg', desc: 'Royal Kashmiri style fruit & nut kofta gravy' },
    { id: 308, category: 'kaju', name: 'Kaju Kofta (Sweet)', price: 180, priceAC: 190, type: 'veg', desc: 'Sweet cashew dumplings in velvety gravy' },
    { id: 309, category: 'kaju', name: 'Paneer Kaju Masala', price: 180, priceAC: 190, type: 'veg', desc: 'Paneer cubes & cashews tossed in Indian spices' },

    // ─── SP. PATEL VEG. SABJI ────────────────────────────────────
    { id: 401, category: 'patel_veg', name: 'Sp. Patel Veg.', price: 200, priceAC: 200, type: 'veg', desc: 'House special signature mixed vegetable delight' },
    { id: 402, category: 'patel_veg', name: 'Veg. Toofani', price: 190, priceAC: 190, type: 'veg', desc: 'Spicy storm of exotic vegetables' },
    { id: 403, category: 'patel_veg', name: 'Veg. Mashroom', price: 190, priceAC: 190, type: 'veg', desc: 'Fresh mushrooms & veggies in rich curry' },
    { id: 404, category: 'patel_veg', name: 'Veg. Jaipuri', price: 170, priceAC: 170, type: 'veg', desc: 'Rajasthani style veggies topped with papad' },
    { id: 405, category: 'patel_veg', name: 'Veg. Hydrabadi', price: 180, priceAC: 180, type: 'veg', desc: 'Hyderabadi spiced spinach & veg curry' },
    { id: 406, category: 'patel_veg', name: 'Veg. Hungama', price: 180, priceAC: 180, type: 'veg', desc: 'Sizzling fiery mixed vegetable preparation' },
    { id: 407, category: 'patel_veg', name: 'Mashroom Masala', price: 190, priceAC: 190, type: 'veg', desc: 'Button mushrooms cooked in thick onion gravy' },
    { id: 408, category: 'patel_veg', name: 'Veg. Handi', price: 180, priceAC: 180, type: 'veg', desc: 'Veggies simmered in slow cooked clay pot gravy' },
    { id: 409, category: 'patel_veg', name: 'Veg. Angara', price: 180, priceAC: 180, type: 'veg', desc: 'Smoky red hot veg gravy' },
    { id: 410, category: 'patel_veg', name: 'Veg. Kadhai', price: 180, priceAC: 180, type: 'veg', desc: 'Diced capsicum & veggies in kadhai spices' },
    { id: 411, category: 'patel_veg', name: 'Veg. Maharaja', price: 170, priceAC: 170, type: 'veg', desc: 'Royal rich gravy with garden vegetables' },
    { id: 412, category: 'patel_veg', name: 'Veg. Kolhapuri', price: 190, priceAC: 190, type: 'veg', desc: 'Extra spicy Kolhapuri style veg curry' },
    { id: 413, category: 'patel_veg', name: 'Veg. Tawa Masala', price: 180, priceAC: 180, type: 'veg', desc: 'Semi-dry veggies sizzled on iron griddle' },

    // ─── VEG. SABJI & KATHIYAWADI ────────────────────────────────
    { id: 501, category: 'veg_sabji', name: 'Chana Masala', price: 130, priceAC: 140, type: 'veg', desc: 'North Indian style spiced chickpeas' },
    { id: 502, category: 'veg_sabji', name: 'Mung Masala', price: 120, priceAC: 130, type: 'veg', desc: 'Healthy green mung beans in Gujarati spices' },
    { id: 503, category: 'veg_sabji', name: 'Aloo Masala', price: 120, priceAC: 130, type: 'veg', desc: 'Diced potatoes in aromatic masala gravy' },
    { id: 504, category: 'veg_sabji', name: 'Bhindi Masala', price: 130, priceAC: 140, type: 'veg', desc: 'Tender okra cooked with onions & spices' },
    { id: 505, category: 'veg_sabji', name: 'Begun Masala', price: 120, priceAC: 130, type: 'veg', desc: 'Spiced brinjal / eggplant curry' },
    { id: 506, category: 'veg_sabji', name: 'Aloo Gobi Dry', price: 130, priceAC: 140, type: 'veg', desc: 'Classic dry potato & cauliflower stir fry' },
    { id: 507, category: 'veg_sabji', name: 'Aloo Matar', price: 120, priceAC: 130, type: 'veg', desc: 'Potatoes & green peas in light curry' },
    { id: 508, category: 'veg_sabji', name: 'Aloo Flower', price: 120, priceAC: 130, type: 'veg', desc: 'Potato & cauliflower in homestyle gravy' },
    { id: 509, category: 'veg_sabji', name: 'Aloo Begun', price: 120, priceAC: 130, type: 'veg', desc: 'Potato & brinjal cooked with Kathiyawadi spices' },
    { id: 510, category: 'veg_sabji', name: 'Aloo Tamatar', price: 120, priceAC: 130, type: 'veg', desc: 'Tangy potato & tomato curry' },
    { id: 511, category: 'veg_sabji', name: 'Aloo Chana', price: 120, priceAC: 130, type: 'veg', desc: 'Potato & chickpeas tossed together' },
    { id: 512, category: 'veg_sabji', name: 'Aloo Sukhi Bhaji', price: 120, priceAC: 130, type: 'veg', desc: 'Dry tempered turmeric potato bhaji' },
    { id: 513, category: 'veg_sabji', name: 'Aloo Palak', price: 120, priceAC: 130, type: 'veg', desc: 'Potato cubes in smooth spinach puree' },
    { id: 514, category: 'veg_sabji', name: 'Dum Aloo', price: 180, priceAC: 190, type: 'veg', desc: 'Baby potatoes deep fried & slow cooked in gravy' },
    { id: 515, category: 'veg_sabji', name: 'Sev Tamatar', price: 120, priceAC: 130, type: 'veg', desc: 'Famous Kathiyawadi crisp sev in tomato curry' },
    { id: 516, category: 'veg_sabji', name: 'Sev Masala', price: 120, priceAC: 130, type: 'veg', desc: 'Crispy sev in spiced onion tomato masala' },
    { id: 517, category: 'veg_sabji', name: 'Sev Milk', price: 140, priceAC: 150, type: 'veg', desc: 'Kathiyawadi special sev cooked in fresh milk' },
    { id: 518, category: 'veg_sabji', name: 'Dahi Tadka', price: 140, priceAC: 150, type: 'veg', desc: 'Tempered hung curd with mustard & garlic' },
    { id: 519, category: 'veg_sabji', name: 'Dahi Bhindi', price: 140, priceAC: 150, type: 'veg', desc: 'Bhindi cooked in creamy spiced curd gravy' },
    { id: 520, category: 'veg_sabji', name: 'Sev Pyaj', price: 130, priceAC: 140, type: 'veg', desc: 'Crisp sev cooked with caramelized onions' },
    { id: 521, category: 'veg_sabji', name: 'Plain Palak', price: 120, priceAC: 130, type: 'veg', desc: 'Healthy garlic tempered spinach curry' },
    { id: 522, category: 'veg_sabji', name: 'Bhindi Fry', price: 150, priceAC: 140, type: 'veg', desc: 'Crispy deep fried masala bhindi' },
    { id: 523, category: 'veg_sabji', name: 'Mix Sabji', price: 120, priceAC: 130, type: 'veg', desc: 'Homestyle mixed seasonal vegetables' },
    { id: 524, category: 'veg_sabji', name: 'Lasun Chutni', price: 130, priceAC: 140, type: 'veg', desc: 'Fiery Kathiyawadi garlic red chilli chutney' },
    { id: 525, category: 'veg_sabji', name: 'Tamatar Chutni', price: 120, priceAC: 130, type: 'veg', desc: 'Sweet & tangy Kathiyawadi tomato chutney' },
    { id: 526, category: 'veg_sabji', name: 'Lasaniya Bataka', price: 140, priceAC: 150, type: 'veg', desc: 'Spicy garlic baby potatoes' },
    { id: 527, category: 'veg_sabji', name: 'Begun Bharta', price: 130, priceAC: 140, type: 'veg', desc: 'Fire roasted brinjal mash with Kathiyawadi masala' },
    { id: 528, category: 'veg_sabji', name: 'Sev Lasaniya', price: 130, priceAC: 140, type: 'veg', desc: 'Garlic loaded crisp sev curry' },

    // ─── SP. DAL KA TADKA ────────────────────────────────────────
    { id: 601, category: 'dal', name: 'Dal Tadka (Full)', price: 130, priceAC: 140, type: 'veg', desc: 'Yellow lentils tempered with ghee, cumin & garlic (Full portion)' },
    { id: 6015, category: 'dal', name: 'Dal Tadka (Half)', price: 85, priceAC: 95, type: 'veg', desc: 'Yellow lentils tempered with ghee, cumin & garlic (Half portion)' },
    { id: 602, category: 'dal', name: 'Dal Fry (Full)', price: 120, priceAC: 130, type: 'veg', desc: 'Classic yellow dal cooked with onion & tomatoes (Full portion)' },
    { id: 6025, category: 'dal', name: 'Dal Fry (Half)', price: 80, priceAC: 90, type: 'veg', desc: 'Classic yellow dal cooked with onion & tomatoes (Half portion)' },
    { id: 603, category: 'dal', name: 'Dal Fry Butter', price: 140, priceAC: 150, type: 'veg', desc: 'Rich dal fry topped with melting butter' },
    { id: 604, category: 'dal', name: 'Dal Palak', price: 130, priceAC: 140, type: 'veg', desc: 'Nourishing dal blended with fresh spinach' },
    { id: 605, category: 'dal', name: 'Dal Makhani', price: 170, priceAC: 180, type: 'veg', desc: 'Slow cooked black lentils with cream & butter' },
    { id: 606, category: 'dal', name: 'Dal Makhani (Lasun Ka Tadka)', price: 180, priceAC: 190, type: 'veg', desc: 'Rich Dal Makhani infused with garlic tadka' },

    // ─── RICE MAGIC ─────────────────────────────────────────────
    { id: 701, category: 'rice', name: 'Plain Rice (Full)', price: 100, priceAC: 100, type: 'veg', desc: 'Steamed fragrant Basmati rice (Full portion)' },
    { id: 7015, category: 'rice', name: 'Plain Rice (Half)', price: 70, priceAC: 70, type: 'veg', desc: 'Steamed fragrant Basmati rice (Half portion)' },
    { id: 702, category: 'rice', name: 'Jira Rice (Full)', price: 120, priceAC: 130, type: 'veg', desc: 'Basmati rice tempered with cumin seeds & ghee (Full portion)' },
    { id: 7025, category: 'rice', name: 'Jira Rice (Half)', price: 80, priceAC: 80, type: 'veg', desc: 'Basmati rice tempered with cumin seeds & ghee (Half portion)' },
    { id: 703, category: 'rice', name: 'Masala Rice (Full)', price: 130, priceAC: 140, type: 'veg', desc: 'Spiced aromatic rice with whole spices (Full portion)' },
    { id: 7035, category: 'rice', name: 'Masala Rice (Half)', price: 80, priceAC: 80, type: 'veg', desc: 'Spiced aromatic rice with whole spices (Half portion)' },
    { id: 704, category: 'rice', name: 'Veg. Pulav (Full)', price: 140, priceAC: 150, type: 'veg', desc: 'Flavorful rice tossed with garden vegetables (Full portion)' },
    { id: 7045, category: 'rice', name: 'Veg. Pulav (Half)', price: 90, priceAC: 90, type: 'veg', desc: 'Flavorful rice tossed with garden vegetables (Half portion)' },
    { id: 705, category: 'rice', name: 'Cheese Pulav', price: 180, priceAC: 190, type: 'veg', desc: 'Veg pulav generously topped with melted cheese' },
    { id: 706, category: 'rice', name: 'Paneer Pulav', price: 180, priceAC: 190, type: 'veg', desc: 'Soft paneer cubes tossed with pulav rice' },
    { id: 707, category: 'rice', name: 'Kaju Pulav', price: 180, priceAC: 190, type: 'veg', desc: 'Royal rice cooked with fried cashews' },
    { id: 708, category: 'rice', name: 'Cheese Butter Pulav', price: 180, priceAC: 190, type: 'veg', desc: 'Rich butter pulav loaded with grated cheese' },
    { id: 709, category: 'rice', name: 'Veg. Hydrabadi Pulav', price: 170, priceAC: 180, type: 'veg', desc: 'Spicy Hyderabadi green herbs pulav' },
    { id: 710, category: 'rice', name: 'Veg. Hydrabadi Biryani', price: 180, priceAC: 190, type: 'veg', desc: 'Authentic dum cooked Hyderabadi veg biryani' },
    { id: 711, category: 'rice', name: 'Patel Sp. Biryani', price: 200, priceAC: 200, type: 'veg', desc: 'Chef\'s special rich biryani with nuts & paneer' },
    { id: 712, category: 'rice', name: 'Veg. Handi Biryani', price: 170, priceAC: 180, type: 'veg', desc: 'Biryani slow cooked in clay pot handi' },
    { id: 713, category: 'rice', name: 'Veg. Biryani', price: 160, priceAC: 170, type: 'veg', desc: 'Classic layered vegetable biryani' },
    { id: 714, category: 'rice', name: 'Dum Biryani', price: 180, priceAC: 190, type: 'veg', desc: 'Sealed dum cooked aromatic vegetable biryani' },

    // ─── ROTI KI MITHAS ──────────────────────────────────────────
    { id: 801, category: 'roti', name: 'Plain Chapati', price: 13, priceAC: 15, type: 'veg', desc: 'Soft wheat chapati' },
    { id: 802, category: 'roti', name: 'Butter Chapati', price: 15, priceAC: 17, type: 'veg', desc: 'Chapati brushed with fresh butter' },
    { id: 803, category: 'roti', name: 'Plain Tandoori', price: 15, priceAC: 17, type: 'veg', desc: 'Clay oven baked crisp tandoori roti' },
    { id: 804, category: 'roti', name: 'Butter Tandoori', price: 17, priceAC: 20, type: 'veg', desc: 'Tandoori roti slathered with butter' },
    { id: 805, category: 'roti', name: 'Naan', price: 60, priceAC: 70, type: 'veg', desc: 'Leavened soft flatbread baked in tandoor' },
    { id: 806, category: 'roti', name: 'Butter Naan', price: 80, priceAC: 90, type: 'veg', desc: 'Rich tandoori naan brushed with butter' },
    { id: 807, category: 'roti', name: 'Cheese Naan', price: 100, priceAC: 110, type: 'veg', desc: 'Stuffed cheese tandoori naan' },

    // ─── PARATHA SPECIAL ─────────────────────────────────────────
    { id: 901, category: 'paratha', name: 'Plain Paratha', price: 40, priceAC: 45, type: 'veg', desc: 'Layered shallow fried flatbread' },
    { id: 902, category: 'paratha', name: 'Plain Paratha Butter', price: 50, priceAC: 55, type: 'veg', desc: 'Plain paratha topped with extra butter' },
    { id: 903, category: 'paratha', name: 'Aloo Paratha', price: 80, priceAC: 85, type: 'veg', desc: 'Paratha stuffed with spiced mashed potatoes' },
    { id: 904, category: 'paratha', name: 'Aloo Paratha Butter', price: 90, priceAC: 95, type: 'veg', desc: 'Aloo paratha served with dollop of butter' },
    { id: 905, category: 'paratha', name: 'Paneer Paratha', price: 100, priceAC: 110, type: 'veg', desc: 'Grated paneer stuffed paratha' },
    { id: 906, category: 'paratha', name: 'Cheese Paratha', price: 110, priceAC: 120, type: 'veg', desc: 'Melted cheese stuffed paratha' },
    { id: 907, category: 'paratha', name: 'Flower Paratha', price: 90, priceAC: 95, type: 'veg', desc: 'Spiced cauliflower (Gobi/Flower) stuffed paratha' },

    // ─── ICE CREAM ──────────────────────────────────────────────
    { id: 1001, category: 'icecream', name: 'Raj Bhog', price: 60, priceAC: 60, type: 'veg', desc: 'Royal dry fruit saffron ice cream' },
    { id: 1002, category: 'icecream', name: 'Vanila', price: 40, priceAC: 40, type: 'veg', desc: 'Classic smooth vanilla ice cream' },
    { id: 1003, category: 'icecream', name: 'Butter Scotch', price: 50, priceAC: 50, type: 'veg', desc: 'Crunchy caramel butterscotch ice cream' },
    { id: 1004, category: 'icecream', name: 'Kesar Pista', price: 60, priceAC: 60, type: 'veg', desc: 'Saffron & pistachio flavored cream' },
    { id: 1005, category: 'icecream', name: 'Chocolate', price: 50, priceAC: 50, type: 'veg', desc: 'Rich chocolate ice cream' },
    { id: 1006, category: 'icecream', name: 'Casaata', price: 70, priceAC: 70, type: 'veg', desc: 'Multi-layer slice ice cream cake' },
    { id: 1007, category: 'icecream', name: 'Mango Dolly', price: 30, priceAC: 30, type: 'veg', desc: 'Juicy mango candy stick' },
    { id: 1008, category: 'icecream', name: 'Zulubar', price: 35, priceAC: 35, type: 'veg', desc: 'Crunchy chocolate ice cream bar' },
    { id: 1009, category: 'icecream', name: 'Chocobar', price: 30, priceAC: 30, type: 'veg', desc: 'Classic chocolate coated ice cream stick' },
    { id: 1010, category: 'icecream', name: 'Pista Cone', price: 45, priceAC: 45, type: 'veg', desc: 'Pistachio ice cream waffle cone' },
    { id: 1011, category: 'icecream', name: 'Butter Scotch Cone', price: 45, priceAC: 45, type: 'veg', desc: 'Butterscotch waffle cone with chocolate tip' },
    { id: 1012, category: 'icecream', name: 'Chocolate Cone', price: 45, priceAC: 45, type: 'veg', desc: 'Crispy waffle cone filled with chocolate ice cream' },
    { id: 1013, category: 'icecream', name: 'Mava Kulfi', price: 40, priceAC: 40, type: 'veg', desc: 'Traditional rich mava kulfi' },
    { id: 1014, category: 'icecream', name: 'Matka Kulfi', price: 60, priceAC: 60, type: 'veg', desc: 'Earthen pot served rich dry fruit kulfi' },

    // ─── FIX THALI ───────────────────────────────────────────────
    { id: 1101, category: 'thali', name: 'Gujarati Fix Thali', price: 130, priceAC: 150, type: 'veg', desc: 'Authentic Gujarati Thali (Rotli, Sabji, Dal, Rice, Papad)' },
    { id: 1102, category: 'thali', name: 'Punjabi Fix Thali', price: 150, priceAC: 170, type: 'veg', desc: 'Rich Punjabi Thali (Paneer Sabji, Veg Sabji, Roti, Dal Fry, Rice, Papad)' },
    { id: 1103, category: 'thali', name: 'Sp. Patel Fix Thali', price: 200, priceAC: 210, type: 'veg', desc: 'Grand Patel Special Thali (Paneer, Kaju, Sweet, Roti, Dal Tadka, Pulav, Lassi/Chaash)' }
  ]
};

function getActiveMenuData() {
  let baseData = JSON.parse(JSON.stringify(_PATEL_HOTEL_MENU));

  // Merge custom categories from localStorage
  try {
    const customCats = localStorage.getItem('patelhotel_custom_categories');
    if (customCats) {
      const parsedCats = JSON.parse(customCats);
      if (Array.isArray(parsedCats)) {
        parsedCats.forEach(c => {
          if (!baseData.categories.find(existing => existing.id === c.id)) {
            baseData.categories.push(c);
          }
        });
      }
    }
  } catch(e) {}

  // Merge custom / updated items from localStorage
  try {
    const customItems = localStorage.getItem('patelhotel_custom_items');
    if (customItems) {
      const parsedItems = JSON.parse(customItems);
      if (Array.isArray(parsedItems)) {
        parsedItems.forEach(item => {
          const existingIdx = baseData.items.findIndex(e => Number(e.id) === Number(item.id));
          if (existingIdx !== -1) {
            baseData.items[existingIdx] = { ...baseData.items[existingIdx], ...item };
          } else {
            baseData.items.push(item);
          }
        });
      }
    }
  } catch(e) {}

  // Exclude deleted items
  try {
    const deletedIds = JSON.parse(localStorage.getItem('patelhotel_deleted_item_ids') || '[]');
    if (Array.isArray(deletedIds) && deletedIds.length > 0) {
      baseData.items = baseData.items.filter(item => !deletedIds.includes(Number(item.id)));
    }
  } catch(e) {}

  // Exclude deleted categories (built-in ones admin marked for deletion)
  try {
    const deletedCatIds = JSON.parse(localStorage.getItem('patelhotel_deleted_categories') || '[]');
    if (Array.isArray(deletedCatIds) && deletedCatIds.length > 0) {
      baseData.categories = baseData.categories.filter(c => !deletedCatIds.includes(c.id));
    }
  } catch(e) {}

  return baseData;
}

if (typeof window !== 'undefined') {
  window.MENU_DATA = getActiveMenuData();
  window.getActiveMenuData = getActiveMenuData;
}
var MENU_DATA = getActiveMenuData();

function getItemsByCategory(catId) {
  const m = getActiveMenuData();
  if (!m || !m.items) return [];
  return m.items.filter(item => item.category === catId);
}

function getItemById(id) {
  const m = getActiveMenuData();
  if (!m || !m.items) return null;
  return m.items.find(item => Number(item.id) === Number(id));
}

/**
 * Get effective item price based on table section (AC Hall vs Non-AC Hall)
 */
function getItemPrice(item, tableId = '') {
  if (!item) return 0;
  if (typeof tableId === 'string' && tableId.toUpperCase().startsWith('AC')) {
    return item.priceAC || item.price || 0;
  }
  return item.price || 0;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { MENU_DATA: getActiveMenuData(), getItemPrice, getItemsByCategory, getItemById, getActiveMenuData };
}
