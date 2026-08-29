import { z } from 'zod';

const strongPassword = z
  .string()
  .min(8, 'At least 8 characters')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/[a-z]/, 'Add a lowercase letter')
  .regex(/[0-9]/, 'Add a number');

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Full name is required'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().trim().min(7, 'Enter a valid phone number'),
    password: strongPassword,
    confirmPassword: z.string(),
    role: z.enum(['USER', 'OWNER']),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Please enter a valid email'),
});

export const resetPasswordSchema = z
  .object({
    password: strongPassword,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const inquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email'),
  phone: z.string().trim().min(7, 'Enter a valid phone number'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().email('Please enter a valid email'),
  subject: z.string().trim().min(1, 'Subject is required'),
  message: z.string().trim().min(10, 'Message must be at least 10 characters'),
});

export const propertySchema = z.object({
  title: z.string().trim().min(1, 'Title is required'),
  description: z.string().trim().min(1, 'Description is required'),
  price: z.coerce.number().positive('Price must be positive'),
  propertyType: z.string().min(1, 'Select a property type'),
  listingType: z.string().min(1, 'Select a listing type'),
  bedrooms: z.coerce.number().min(0, 'Cannot be negative').default(0),
  bathrooms: z.coerce.number().min(0, 'Cannot be negative').default(0),
  area: z.coerce.number().positive('Area must be positive'),
  areaUnit: z.string().default('sqft'),
  address: z.string().trim().min(1, 'Address is required'),
  city: z.string().trim().min(1, 'City is required'),
  state: z.string().trim().min(1, 'State is required'),
  pincode: z.string().optional(),
});

export const profileSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  phone: z.string().trim().min(7, 'Enter a valid phone number'),
});
