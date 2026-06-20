import mongoose from 'mongoose';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';
import User from '../models/User';
import VendorProfile from '../models/VendorProfile';
import Product from '../models/Product';
import Order from '../models/Order';
import Earning from '../models/Earning';

// Connect to MongoDB
async function connectDB() {
  try {
    await mongoose.connect(config.mongodb.uri);
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
}

// Clear existing data
async function clearData() {
  console.log('\n🗑️  Clearing existing data...');
  await User.deleteMany({});
  await VendorProfile.deleteMany({});
  await Product.deleteMany({});
  await Order.deleteMany({});
  await Earning.deleteMany({});
  console.log('✅ Data cleared');
}

// Seed data
async function seed() {
  try {
    await connectDB();
    await clearData();

    console.log('\n🌱 Starting seed process...\n');

    // 1. Create Buyers
    console.log('👥 Creating buyers...');
    const buyers = await User.insertMany([
      {
        phoneNumber: '+2348122200011',
        name: 'Tunde Okafor',
        role: 'buyer',
        isActive: true,
      },
      {
        phoneNumber: '+2348033441122',
        name: 'Amina Bello',
        role: 'buyer',
        isActive: true,
      },
      {
        phoneNumber: '+2348155667788',
        name: 'Chinyere Eze',
        role: 'buyer',
        isActive: true,
      },
    ]);
    console.log(`✅ Created ${buyers.length} buyers`);

    // 2. Create Riders
    console.log('\n🏍️  Creating riders...');
    const riders = await User.insertMany([
      {
        phoneNumber: '+2348099887766',
        name: 'Seun Adeyemi',
        role: 'rider',
        isActive: true,
        riderAverageRating: 4.8,
        riderTotalRatings: 45,
      },
      {
        phoneNumber: '+2348077665544',
        name: 'Emeka Nwosu',
        role: 'rider',
        isActive: true,
        riderAverageRating: 4.9,
        riderTotalRatings: 38,
      },
    ]);
    console.log(`✅ Created ${riders.length} riders`);

    // 3. Create Vendors with Products
    console.log('\n🏪 Creating vendors and products...');

    const vendorsData = [
      {
        shopName: 'Mama Titi Provision Store',
        category: 'Groceries',
        landmark: 'Beside First Bank, Redemption City gate',
        products: [
          { name: '🍜 Indomie Noodles', price: 200, description: 'Pack of 5' },
          { name: '🥛 Peak Milk', price: 650, description: 'Tin 380g' },
          { name: '🐟 Titus Sardine', price: 800, description: '125g tin' },
          { name: '🧼 Sunlight Soap', price: 400, description: 'Bar soap 200g' },
        ],
      },
      {
        shopName: 'Uncle Bayo Drinks & More',
        category: 'Drinks',
        landmark: 'Opposite RCCG youth church, block C',
        products: [
          { name: '🥤 Coke 60cl', price: 400, description: 'Chilled bottle' },
          { name: '⚡ Fearless Energy', price: 600, description: '250ml can' },
          { name: '💧 Eva Water', price: 250, description: '75cl bottle' },
          { name: '🍺 Malt 6-pack', price: 2400, description: 'Amstel Malta' },
        ],
      },
      {
        shopName: 'Iya Risi Canteen',
        category: 'Food',
        landmark: 'Beside Youth Centre, Redemption City',
        products: [
          { name: '🍚 Smoky Jollof', price: 4000, description: 'Party jollof rice with chicken' },
          { name: '🍲 Fufu & Egusi', price: 4000, description: 'Pounded yam with egusi soup' },
          { name: '🍗 Peppered Chicken', price: 3200, description: 'Full chicken grilled' },
          { name: '🍝 Creamy Pasta', price: 3500, description: 'Spaghetti with cream sauce' },
        ],
      },
      {
        shopName: 'Omo Igbo Store',
        category: 'Groceries',
        landmark: 'Opposite Jubilee Gate',
        products: [
          { name: '🌾 Mama Gold Rice 5kg', price: 6200, description: 'Nigerian rice' },
          { name: '🫗 Groundnut Oil 1L', price: 2900, description: 'Kings oil' },
          { name: '🍺 Malt Pack', price: 3400, description: '12 bottles' },
          { name: '🥣 Semovita 2kg', price: 3100, description: 'Golden Penny' },
        ],
      },
      {
        shopName: 'Iya Fatima Fruit Stand',
        category: 'Fresh Produce',
        landmark: 'Near Old Auditorium Road',
        products: [
          { name: '🍌 Ripe Plantain', price: 1800, description: 'Bunch of 6' },
          { name: '🍅 Tomatoes (basket)', price: 2500, description: 'Fresh tomatoes' },
          { name: '🥒 Cucumber pack', price: 1200, description: '5 pieces' },
          { name: '🍊 Oranges x10', price: 1500, description: 'Sweet oranges' },
        ],
      },
      {
        shopName: 'Olayinka Frozen Food',
        category: 'Frozen Food',
        landmark: 'Behind Manna Prayer Mountain',
        products: [
          { name: '🍗 Frozen Chicken 1kg', price: 5600, description: 'Whole chicken' },
          { name: '🦃 Turkey Wings 1kg', price: 6500, description: 'Premium turkey' },
          { name: '🐟 Tilapia Fish', price: 4200, description: '1kg fresh tilapia' },
          { name: '🥩 Ponmo', price: 2800, description: '1kg cow skin' },
        ],
      },
      {
        shopName: 'Mallam Salisu Spices',
        category: 'Seasonings',
        landmark: 'Near the community mosque, block A',
        products: [
          { name: '🌶️ Cameroon Pepper', price: 800, description: '100g pack' },
          { name: '🦐 Crayfish (cup)', price: 600, description: 'Ground crayfish' },
          { name: '🫘 Locust Beans', price: 500, description: 'Iru 50g' },
          { name: '✨ Mixed Spice', price: 700, description: 'Curry & thyme' },
        ],
      },
      {
        shopName: 'Pastor Gbenga Bread',
        category: 'Bakery',
        landmark: 'Beside Winners Chapel gate',
        products: [
          { name: '🍞 Agege Bread', price: 700, description: 'Fresh white bread' },
          { name: '🥖 Butter Bread', price: 900, description: 'Sweet bread' },
          { name: '🥐 Sweet Bun x6', price: 1200, description: 'Soft buns' },
          { name: '🌭 Sausage Roll x3', price: 1500, description: 'Beef sausage' },
        ],
      },
      {
        shopName: 'Auntie Ngozi Electronics',
        category: 'Electronics',
        landmark: 'Opposite community hall',
        products: [
          { name: '🔌 Phone charger', price: 2500, description: 'Fast charging USB-C' },
          { name: '🔋 Power bank 10000mah', price: 8500, description: 'Oraimo brand' },
          { name: '🎧 Earphones', price: 3200, description: 'In-ear earbuds' },
          { name: '🔗 USB cable', price: 1500, description: 'Type-C cable 1m' },
        ],
      },
      {
        shopName: 'Redemption Pharmacy',
        category: 'Pharmacy',
        landmark: 'Ground floor, Block D community centre',
        products: [
          { name: '💊 Paracetamol strip', price: 300, description: '10 tablets' },
          { name: '🍊 Vitamin C', price: 500, description: '30 tablets' },
          { name: '🩹 Plaster pack', price: 400, description: 'Band-aid 20pcs' },
          { name: '🧴 Hand sanitizer', price: 800, description: '500ml bottle' },
        ],
      },
    ];

    const allVendors = [];
    const allProducts = [];

    for (const vendorData of vendorsData) {
      // Create vendor user
      const vendorUser = await User.create({
        phoneNumber: `+234${Math.floor(8000000000 + Math.random() * 1000000000)}`,
        name: vendorData.shopName.split(' ')[0],
        role: 'vendor',
        isActive: true,
      });

      // Create vendor profile
      const vendorProfile = await VendorProfile.create({
        userId: vendorUser._id,
        shopName: vendorData.shopName,
        category: vendorData.category,
        landmark: vendorData.landmark,
        isOperational: true,
        averageRating: 4.5 + Math.random() * 0.5,
        totalRatings: Math.floor(10 + Math.random() * 40),
      });

      allVendors.push(vendorProfile);

      // Create products
      for (const productData of vendorData.products) {
        const product = await Product.create({
          vendorId: vendorProfile._id,
          name: productData.name,
          price: productData.price,
          description: productData.description,
          inStock: true,
        });
        allProducts.push(product);
      }

      console.log(`✅ ${vendorData.shopName} with ${vendorData.products.length} products`);
    }

    console.log(`\n✅ Created ${allVendors.length} vendors with ${allProducts.length} total products`);

    // 4. Create Sample Orders
    console.log('\n📦 Creating sample orders...');

    const orders = [
      {
        buyerId: buyers[0]._id,
        vendorId: allVendors[2]._id, // Iya Risi Canteen
        riderId: riders[0]._id,
        items: [
          {
            productId: allProducts[8]._id, // Smoky Jollof
            productName: '🍚 Smoky Jollof',
            quantity: 1,
            price: 4000,
          },
        ],
        totalAmount: 4550,
        status: 'DELIVERED',
        deliveryLocation: {
          landmark: 'Yellow gate opposite RCCG youth church',
          description: 'Beside the mallam selling fruits',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'PAID',
        paystackReference: undefined, // Will be set after creation
        paidAt: new Date(),
        amountPaidKobo: 4550 * 100,
        bankAccount: {
          bank: 'Wema Bank',
          accountNumber: '0123456789',
          accountName: 'Oja Platform',
        },
      },
      {
        buyerId: buyers[1]._id,
        vendorId: allVendors[1]._id, // Uncle Bayo Drinks
        riderId: riders[1]._id,
        items: [
          {
            productId: allProducts[4]._id, // Coke
            productName: '🥤 Coke 60cl',
            quantity: 2,
            price: 400,
          },
          {
            productId: allProducts[7]._id, // Malt
            productName: '🍺 Malt 6-pack',
            quantity: 1,
            price: 2400,
          },
        ],
        totalAmount: 3750,
        status: 'OUT_FOR_DELIVERY',
        deliveryLocation: {
          landmark: 'Salisu Street junction',
          description: 'Blue fence, 3rd house after the borehole',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'UNPAID',
      },
      {
        buyerId: buyers[2]._id,
        vendorId: allVendors[0]._id, // Mama Titi
        items: [
          {
            productId: allProducts[0]._id, // Indomie
            productName: '🍜 Indomie Noodles',
            quantity: 3,
            price: 200,
          },
          {
            productId: allProducts[1]._id, // Peak Milk
            productName: '🥛 Peak Milk',
            quantity: 1,
            price: 650,
          },
        ],
        totalAmount: 1800,
        status: 'READY_FOR_PICKUP',
        deliveryLocation: {
          landmark: 'Near Phase 1 gate',
          description: 'Ask for Mama Ngozi house, everyone knows it',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'UNPAID',
      },
      {
        buyerId: buyers[0]._id,
        vendorId: allVendors[3]._id, // Omo Igbo Store
        items: [
          {
            productId: allProducts[12]._id, // Rice
            productName: '🌾 Mama Gold Rice 5kg',
            quantity: 1,
            price: 6200,
          },
          {
            productId: allProducts[13]._id, // Oil
            productName: '🫗 Groundnut Oil 1L',
            quantity: 1,
            price: 2900,
          },
        ],
        totalAmount: 9650,
        status: 'PENDING_ACCEPTANCE',
        deliveryLocation: {
          landmark: 'Block B street 3',
          description: 'White gate with flower pots',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'UNPAID',
      },
      {
        buyerId: buyers[1]._id,
        vendorId: allVendors[5]._id, // Olayinka Frozen
        riderId: riders[0]._id,
        items: [
          {
            productId: allProducts[20]._id, // Chicken
            productName: '🍗 Frozen Chicken 1kg',
            quantity: 1,
            price: 5600,
          },
        ],
        totalAmount: 6150,
        status: 'DELIVERED',
        deliveryLocation: {
          landmark: 'Beside the community primary school',
          description: 'Call when close, gate is usually locked',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'PAID',
        paystackReference: undefined, // Will be set after creation
        paidAt: new Date(),
        amountPaidKobo: 6150 * 100,
        bankAccount: {
          bank: 'Wema Bank',
          accountNumber: '0987654321',
          accountName: 'Oja Platform',
        },
      },
      {
        buyerId: buyers[2]._id,
        vendorId: allVendors[4]._id, // Iya Fatima Fruit
        items: [
          {
            productId: allProducts[16]._id, // Plantain
            productName: '🍌 Ripe Plantain',
            quantity: 2,
            price: 1800,
          },
          {
            productId: allProducts[17]._id, // Tomatoes
            productName: '🍅 Tomatoes (basket)',
            quantity: 1,
            price: 2500,
          },
        ],
        totalAmount: 6650,
        status: 'CANCELLED',
        deliveryLocation: {
          landmark: 'Phase 3 water tank area',
          description: 'Yellow bungalow opposite the borehole',
        },
        verificationToken: uuidv4(),
        paymentStatus: 'UNPAID',
        cancellationReason: 'Customer not available',
      },
    ];

    const createdOrders = await Order.insertMany(orders);
    
    // Update paystackReference for DELIVERED orders to use their _id
    await Order.updateOne(
      { _id: createdOrders[0]._id },
      { paystackReference: createdOrders[0]._id.toString() }
    );
    await Order.updateOne(
      { _id: createdOrders[4]._id },
      { paystackReference: createdOrders[4]._id.toString() }
    );
    
    console.log(`✅ Created ${createdOrders.length} sample orders`);

    // 5. Create Earnings for Delivered Orders
    console.log('\n💰 Creating earnings records...');
    
    const earnings = [
      {
        riderId: riders[0]._id,
        orderId: createdOrders[0]._id,
        amount: 500,
        status: 'settled',
      },
      {
        riderId: riders[0]._id,
        orderId: createdOrders[4]._id,
        amount: 500,
        status: 'settled',
      },
      {
        riderId: riders[1]._id,
        orderId: createdOrders[1]._id,
        amount: 500,
        status: 'pending',
      },
    ];

    const createdEarnings = await Earning.insertMany(earnings);
    console.log(`✅ Created ${createdEarnings.length} earnings records`);

    console.log('\n✨ Seed completed successfully!\n');
    console.log('📊 Summary:');
    console.log(`   - ${buyers.length} buyers`);
    console.log(`   - ${riders.length} riders`);
    console.log(`   - ${allVendors.length} vendors`);
    console.log(`   - ${allProducts.length} products`);
    console.log(`   - ${createdOrders.length} orders`);
    console.log(`   - ${createdEarnings.length} earnings`);
    console.log('\n🎉 Ready for hackathon demo!\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
}

// Run seed
seed();
