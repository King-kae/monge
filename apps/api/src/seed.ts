import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Model } from 'mongoose';
import { AppModule } from './app.module';
import { Category } from './categories/category.schema';
import { MenuItem } from './menu-items/menu-items.schema';
import { Role, User } from './users/user.schema';
import { Vendor, VendorStatus } from './vendors/vendor.schema';

const PASSWORD = 'Password123!'; // demo accounts only
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// prices are in kobo (₦1 = 100 kobo)
const VENDORS = [
  {
    email: 'mama@monge.dev', name: 'Mama Nkechi Kitchen', city: 'Lagos', state: 'Lagos',
    description: 'Home-style Nigerian meals cooked fresh every day.',
    menu: {
      'Rice dishes': [
        ['Jollof Rice & Chicken', 350000, 'Party jollof with grilled chicken'],
        ['Fried Rice & Turkey', 400000, 'Fried rice with peppered turkey'],
        ['Ofada Rice & Stew', 380000, 'Ofada rice with ayamase sauce'],
      ],
      Soups: [
        ['Egusi Soup & Pounded Yam', 450000, 'Rich egusi with assorted meat'],
        ['Efo Riro & Eba', 420000, 'Spinach stew with fish and ponmo'],
      ],
      Drinks: [
        ['Zobo', 50000, 'Chilled hibiscus drink'],
        ['Chapman', 120000, 'Classic Nigerian cocktail, non-alcoholic'],
      ],
    },
  },
  {
    email: 'suya@monge.dev', name: 'Suya Spot', city: 'Abuja', state: 'FCT',
    description: 'Charcoal-grilled suya with fresh yaji spice.',
    menu: {
      Grills: [
        ['Beef Suya', 300000, 'Thin-sliced beef with yaji, onions and tomato'],
        ['Chicken Suya', 320000, 'Spicy grilled chicken'],
        ['Kilishi', 250000, 'Dried spiced beef strips'],
      ],
      Sides: [
        ['Fried Plantain', 100000, 'Sweet, golden dodo'],
        ['Moi Moi', 80000, 'Steamed bean pudding'],
      ],
    },
  },
  {
    email: 'pizza@monge.dev', name: 'Island Pizza Co', city: 'Lagos', state: 'Lagos',
    description: 'Wood-fired pizzas and fresh pasta on the Island.',
    menu: {
      Pizza: [
        ['Margherita', 450000, 'Tomato, mozzarella, basil'],
        ['Pepperoni', 550000, 'Loaded with pepperoni and cheese'],
        ['BBQ Chicken', 580000, 'Smoky BBQ sauce, chicken, red onion'],
      ],
      Pasta: [
        ['Spaghetti Bolognese', 420000, 'Slow-cooked beef ragu'],
        ['Creamy Chicken Alfredo', 480000, 'Fettuccine in parmesan cream'],
      ],
      Drinks: [['Soft Drink', 40000, '50cl bottle']],
    },
  },
] as const;

async function run() {
  const app = await NestFactory.createApplicationContext(AppModule, { logger: ['error'] });
  const get = <T>(name: string) => app.get<Model<T>>(getModelToken(name), { strict: false });
  const users = get<User>(User.name);
  const vendors = get<Vendor>(Vendor.name);
  const categories = get<Category>(Category.name);
  const menuItems = get<MenuItem>(MenuItem.name);

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  const ensureUser = async (name: string, email: string, role: Role) =>
    (await users.findOne({ email })) ?? (await users.create({ name, email, passwordHash, role }));

  await ensureUser('Demo Customer', 'customer@monge.dev', Role.Customer);
  await ensureUser('Demo Admin', 'admin@monge.dev', Role.Admin);

  for (const v of VENDORS) {
    const slug = slugify(v.name);
    if (await vendors.exists({ slug })) {
      console.log(`Skipped ${v.name} (already exists)`);
      continue;
    }
    const owner = await ensureUser(`${v.name} Owner`, v.email, Role.Vendor);
    const vendor = await vendors.create({
      owner: owner._id,
      businessName: v.name,
      slug,
      description: v.description,
      address: { city: v.city, state: v.state },
      status: VendorStatus.Approved,
      isOpen: true,
    });

    let order = 0;
    for (const [catName, items] of Object.entries(v.menu)) {
      const category = await categories.create({ vendor: vendor._id, name: catName, sortOrder: order++ });
      for (const [name, price, description] of items) {
        await menuItems.create({
          vendor: vendor._id, category: category._id, name, price, description, isAvailable: true,
        });
      }
    }
    console.log(`Seeded ${v.name}`);
  }

  console.log(`\nDone. Log in with any of these (password: ${PASSWORD}):`);
  console.log('  customer@monge.dev | mama@monge.dev | suya@monge.dev | pizza@monge.dev | admin@monge.dev');
  await app.close();
}
run().catch((e) => {
  console.error(e);
  process.exit(1);
});