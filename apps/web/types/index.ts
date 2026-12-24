export type Role = 'customer' | 'vendor' | 'admin';

export type User = { id: string; name: string; email: string; role: Role };
export type AuthResponse = { accessToken: string; user: User };
export type LoginInput = { email: string; password: string };
export type RegisterInput = {
  name: string;
  email: string;
  password: string;
  role: 'customer' | 'vendor';
};

export type VendorStatus = 'pending' | 'approved' | 'suspended';
export type Vendor = {
  _id: string;
  businessName: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  address?: { street?: string; city?: string; state?: string };
  isOpen: boolean;
  status: VendorStatus;
};
export type CreateVendorInput = {
  businessName: string;
  description?: string;
  logoUrl?: string;
  coverUrl?: string;
  address?: { street?: string; city?: string; state?: string };
};
export type UpdateVendorInput = Partial<CreateVendorInput> & { isOpen?: boolean };

export type Paginated<T> = { items: T[]; total: number; page: number; pages: number };

export type Category = { _id: string; name: string; sortOrder: number };
export type CreateCategoryInput = { name: string; sortOrder?: number };

export type MenuItem = {
  _id: string;
  name: string;
  description?: string;
  price: number; // kobo
  imageUrl?: string;
  isAvailable: boolean;
  category: string | { _id: string; name: string }; // populated on "mine"
};
export type CreateMenuItemInput = {
  categoryId: string;
  name: string;
  description?: string;
  price: number; // kobo
  imageUrl?: string;
  isAvailable?: boolean;
};
export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;
export type MenuGroup = { category: Category; items: MenuItem[] };