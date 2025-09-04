// seed.js
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { Shop, Product, User } = require("./src/models"); // ensure User is exported in models index
const { config } = require("./config/config");

const MONGO_URI = config.MONGO_URI;

// update these constants as needed
const TARGET_USER_EMAIL = "test@gmail.com";
const TARGET_USER_PASSWORD = "123456";
const TARGET_USER_NAME = "Test User";

const shopNames = [
    "FreshMart","Daily Needs","Green Basket","Urban Spices","Tech World",
    "Home Essentials","Mega Mart","Budget Bazaar","Organic Harvest",
    "Fashion Hub","Kids Corner","Quick Stop","Book Haven","Sports Central",
    "Beauty Palace","PharmaCare","Pet World","Gadget Garage","Furniture Loft",
    "Foodie's Paradise","Toy Galaxy","Mobile Plaza","Coffee Spot",
    "Stationery Hub","Hardware House","Luxury Living","Sweet Treats",
    "Auto Parts Pro","Fitness First","Smart Home Store"
];

const locations = [
    "New Delhi","Mumbai","Bengaluru","Hyderabad","Chennai","Pune",
    "Kolkata","Ahmedabad","Jaipur","Lucknow","Surat","Kanpur",
    "Nagpur","Indore","Bhopal","Patna","Vadodara","Ghaziabad",
    "Rajkot","Ludhiana","Agra","Nashik","Faridabad","Meerut",
    "Varanasi","Amritsar","Jodhpur","Coimbatore","Madurai","Guwahati"
];

const productNames = [
    "Rice Bag","Wheat Flour","Olive Oil","Shampoo","Conditioner",
    "Laptop","Smartphone","Bluetooth Speaker","Refrigerator","Microwave",
    "Sofa Set","Dining Table","T-shirt","Jeans","Sneakers","Wrist Watch",
    "Sunglasses","Handbag","Notebook","Pen Set","Cricket Bat","Football",
    "Protein Powder","Yoga Mat","Dog Food","Cat Litter","Coffee Powder",
    "Green Tea","Chocolate Box","Biscuits Pack","Cooking Spices","Detergent",
    "Face Cream","Toothpaste","Earphones","Smartwatch","Power Bank","LED Bulb",
    "Ceiling Fan","Gas Stove","Baby Diapers","Toys Set","Story Book","Camera",
    "Tripod","Vacuum Cleaner","Curtains","Bedsheet","Wall Clock"
];

function getRandomItem(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

async function ensureUser() {
    let user = await User.findOne({ email: TARGET_USER_EMAIL });
    if (!user) {
        user = await User.create({
            email: TARGET_USER_EMAIL,
            password: TARGET_USER_PASSWORD,
            name: TARGET_USER_NAME
        });
        console.log("✅ Created user:", TARGET_USER_EMAIL ,"with password:", TARGET_USER_PASSWORD);
    } else {
        console.log("ℹ️ User already exists:", TARGET_USER_EMAIL);
    }
    return user;
}

async function seedDatabase() {
    try {
        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log("✅ MongoDB connected");

        const user = await ensureUser();

        // Clean old shops/products only
        await Shop.deleteMany({ userId: user._id });
        await Product.deleteMany({ createdBy: user._id });

        // Create 30 shops tied to the user
        const shopsData = shopNames.map((name, i) => ({
            shopName: name,
            location: locations[i],
            userId: user._id,
            createdBy: user._id
        }));
        const shops = await Shop.insertMany(shopsData);
        console.log(`✅ Created ${shops.length} shops for ${user.email}`);

        // Create 1000 products
        const products = [];
        for (let i = 0; i < 1000; i++) {
            const shop = getRandomItem(shops);
            const productName = getRandomItem(productNames);
            products.push({
                productName,
                price: parseFloat((Math.random() * 5000 + 50).toFixed(2)),
                description: `High quality ${productName} available at ${shop.shopName}.`,
                quantity: Math.floor(Math.random() * 200) + 1,
                shopId: shop._id,
                createdBy: user._id
            });
        }
        await Product.insertMany(products);
        console.log("✅ Inserted 1000 products");

        console.log("🎉 Seeding complete");
        process.exit(0);
    } catch (err) {
        console.error("❌ Error seeding database:", err);
        process.exit(1);
    }
}

seedDatabase();
